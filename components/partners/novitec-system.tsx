'use client';

import Image from 'next/image';
import { useLayoutEffect, useState } from 'react';
import type { ExhaustPart } from '@/lib/shop/novitec-system';
import { money } from '@/lib/shop/types';
import { partsTotal } from '@/lib/shop/capristo-system';
import { BuildControls, BuildSection, PartPrice, Summary } from './system-controls';
import s from './capristo-system.module.css';
import styles from './novitec-system.module.css';

type Group = ExhaustPart['group'];
type Choice = Partial<Record<Group, string>> & { preferredTips?: '70' | '11' };

function finishName(part: ExhaustPart) {
  return part.detail?.replace(/^Stainless Steel$/i, 'Stainless steel').replace('Gold Plated', 'Gold plated') ?? part.sku;
}

function PreviewPart({ part, stock }: { part: ExhaustPart; stock: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const suffix = part.sku.slice(-2);
  // Inconel shares the stainless geometry. Gold finishes have separate cutouts.
  const inconel = ['20', '21', '71'].includes(suffix);
  const photo = inconel ? part.code : suffix;
  return <figure data-group={part.group} data-stock={stock} data-code={photo}>
    <div className={styles.frame}>
      <Image src={'/images/partners/novitec-ferrari-system/' + photo + '.webp'} alt="" fill unoptimized
        style={{ objectFit: 'contain' }} onLoad={() => setLoaded(true)} data-ready={loaded}
        data-tone={inconel ? 'inconel' : undefined} />
    </div>
    <figcaption>{stock ? 'Select a NOVITEC part' : part.group === 'tips' ? 'NOVITEC tips' : part.title}</figcaption>
  </figure>;
}

function Visualizer({ pictures, stock }: { pictures: ExhaustPart[]; stock: boolean }) {
  return <div className={s.stage + ' ' + s.studio + ' ' + styles.stage}>
    <div className={s.catalogueAssembly + ' ' + styles.photos} data-count={pictures.length}>
      {pictures.map(part => <PreviewPart key={part.sku} part={part} stock={stock} />)}
    </div>
  </div>;
}

function finishPicker(active: ExhaustPart, options: ExhaustPart[], title: string, change: (part: ExhaustPart) => void) {
  return <fieldset className={s.detail + ' ' + styles.material}>
    <legend className="sr-only">{title}</legend>
    <div className={styles.finishes}>
      <div aria-hidden className={styles.readout}>
        <span>{finishName(active)}</span>
        <PartPrice part={active} />
      </div>
      <div className={styles.swatches}>
        {options.map(part => <label key={part.sku} title={finishName(part) + ' · ' + money(part.price)}>
          <input type="radio" name={'novitec-' + active.group + '-finish'}
            checked={active.sku === part.sku} onChange={() => change(part)} />
          <span className={styles.sample} data-finish={part.detail} aria-hidden />
          <span className="sr-only">{finishName(part)} <PartPrice part={part} /></span>
        </label>)}
      </div>
    </div>
  </fieldset>;
}

function useConfiguration<T extends object>(model: string, initial: T) {
  const key = 'lxp:novitec:' + model;
  const [choice, setChoice] = useState<T>(initial);
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (location.hash === '#build-your-system') {
        // The mobile grid can grow after the browser's first anchor jump.
        const section = document.getElementById('build-your-system');
        if (section && (!window.scrollY || section.getBoundingClientRect().top > window.innerHeight)) {
          section.scrollIntoView({ behavior: 'instant' });
        }
      }
      try {
        const saved = sessionStorage.getItem(key);
        if (saved) {
          sessionStorage.removeItem(key);
          const restored = JSON.parse(saved);
          if (restored && typeof restored === 'object') setChoice(restored);
        }
      } catch { /* Private browsing can disable storage. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return [choice, setChoice, key] as const;
}

export function NovitecSystem({ parts, version }: { parts: ExhaustPart[]; version: string }) {
  const model = 'Ferrari 12Cilindri ' + version;
  const [choice, setChoice, key] = useConfiguration<Choice>(model, { rear: parts.find(p => p.code === '70')?.sku });
  const tips = parts.filter(p => p.group === 'tips');
  const rears = parts.filter(p => p.group === 'rear' && (p.code === '70' || tips.length));
  const rear = rears.find(p => p.sku === choice.rear);
  const tip = rear && rear.code !== '70' ? tips.find(p => p.sku === choice.tips) ?? tips[0] : undefined;
  const centres = parts.filter(p => p.group === 'centre');
  const centre = centres.find(p => p.sku === choice.centre);
  const modules = parts.filter(p => p.group === 'module' && centre?.code === '15' && (rear || p.code === '80'));
  const electronics = modules.find(p => p.sku === choice.module);
  const control = rear && parts.find(p => p.group === 'control');
  const manual = control && choice.control === control.sku ? control : undefined;
  const selected = [rear, tip, centre, manual, electronics].filter((part): part is ExhaustPart => !!part);
  const stock = [!rear ? 'Rear exhaust' : '', !tip ? 'Tailpipes' : '', centre?.code !== '16' ? 'Centre section' : '', centre?.code !== '15' ? 'Catalysts' : ''].filter(Boolean);
  // The standard valved system has two different SKUs per material, depending on
  // the tailpipes. Keep the material when switching between compatible systems.
  function matchingPart(options: ExhaustPart[], code: ExhaustPart['code'], current?: ExhaustPart) {
    const finishes = options.filter(p => p.code === code);
    return finishes.find(p => p.detail?.toLowerCase() === current?.detail?.toLowerCase()) ?? finishes[0];
  }
  const factoryTips = matchingPart(rears, '70', rear);
  const novitecTips = matchingPart(rears, '11', rear);
  const race = matchingPart(rears, '10', rear);
  const isRace = rear?.code === '10';
  const preferred = choice.preferredTips === '11' ? novitecTips : factoryTips;
  const valved = rear && !isRace ? rear : preferred ?? factoryTips ?? novitecTips;
  const rearName = !rear ? 'Stock' : isRace ? 'RACE valved' : 'Valved';

  function select(group: Group, part?: ExhaustPart) {
    const next = { ...choice, [group]: part?.sku };
    if (part?.code === '11' || part?.code === '70') next.preferredTips = part.code;
    if (group === 'rear' && !part) {
      delete next.control;
      if (electronics?.code === '88') delete next.module;
    }
    if (group === 'centre' && part?.code !== '15') delete next.module;
    setChoice(next);
  }
  function radio(group: Group, active: ExhaustPart | undefined, label: string, part?: ExhaustPart, mode: 'price' | 'type' | 'tips' = 'price') {
    return <label key={mode === 'type' || mode === 'tips' ? label : part?.sku ?? 'stock'}>
      <input type="radio" name={'novitec-' + group + '-' + mode} checked={active?.sku === part?.sku}
        onChange={() => select(group, part)} />{label}
      {mode === 'price' && <PartPrice part={part} />}
    </label>;
  }
  function finishes(active: ExhaustPart, options: ExhaustPart[], title: string) {
    return finishPicker(active, options, title, part => select(active.group, part));
  }
  const canChooseTips = !isRace && factoryTips && novitecTips;
  const pictures = selected.length ? selected : rears.slice(0, 1);
  return <section id="build-your-system" className={s.builder} aria-labelledby="system-title">
    <div className={s.heading}>
      <h2 id="system-title">Build your system</h2>
      <p>{model}</p>
    </div>
    <div className={s.buildRange}>
      <Visualizer pictures={pictures} stock={!selected.length} />
      <BuildControls className={styles.panel}>
        <BuildSection className={styles.part} title="Rear exhaust" initiallyOpen selection={rearName}>
          <div className={s.choices + ' ' + styles.options}>
            {radio('rear', rear, 'Stock', undefined, 'type')}
            {valved && radio('rear', rear, 'Valved', valved, 'type')}
            {race && radio('rear', rear, 'RACE valved', race, 'type')}
          </div>
          {rear && finishes(rear, rears.filter(p => p.code === rear.code), 'Exhaust material')}
          {isRace && <p>RACE requires NOVITEC tailpipes. The pair is included in your total.</p>}
        </BuildSection>
        {rear && (canChooseTips || tip) && <BuildSection className={styles.part} title="Tailpipes" initiallyOpen
          selection={tip ? 'NOVITEC tips' : 'Ferrari tips'}>
          {canChooseTips && <div className={s.choices + ' ' + styles.options}>
            {radio('rear', rear, 'Keep Ferrari tips', factoryTips, 'tips')}
            {radio('rear', rear, 'NOVITEC tips', novitecTips, 'tips')}
          </div>}
          {tip && finishes(tip, tips, 'NOVITEC tailpipe finish · pair')}
          {canChooseTips && <p>Tip choice affects the exhaust price.</p>}
        </BuildSection>}
        {centres.length > 0 && <BuildSection className={styles.part} title="Exhaust upgrades" selection={centre?.title ?? 'Stock'}>
          <div className={s.choices + ' ' + styles.options}>
            {radio('centre', centre, 'Stock', undefined, 'type')}
            {(['16', '15'] as const).map(code => {
              const part = matchingPart(centres, code, centre);
              return part && radio('centre', centre, part.title, part, 'type');
            })}
          </div>
          {centre && finishes(centre, centres.filter(p => p.code === centre.code),
            centre.code === '15' ? 'Sport catalyst finish' : 'X-pipe finish')}
        </BuildSection>}
        {control && <BuildSection className={styles.part} title="Valve control" selection={manual?.title ?? 'Factory'}>
          <div className={s.choices + ' ' + s.priced + ' ' + styles.options}>
            {radio('control', manual, 'Factory')}
            {radio('control', manual, control.title, control)}
          </div>
        </BuildSection>}
        {modules.length > 0 && <BuildSection className={styles.part} title="Catalyst electronics" selection={electronics?.title ?? 'None'}>
          <div className={s.choices + ' ' + s.priced + ' ' + styles.options}>
            {radio('module', electronics, 'None')}
            {modules.map(part => radio('module', electronics, part.title, part))}
          </div>
          <p>{rear && 'GTRONIC requires a NOVITEC exhaust and sport catalysts. '}Confirm the right module with our team.</p>
        </BuildSection>}
      </BuildControls>
    </div>
    <Summary brand="NOVITEC" model={model} selected={selected} stock={stock} total={partsTotal(selected)}
      rememberSelection={() => {
        try { sessionStorage.setItem(key, JSON.stringify(choice)); } catch { /* The part link still works. */ }
      }} />
  </section>;
}
