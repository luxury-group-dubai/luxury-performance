'use client';

import type { McLarenSpofecPart } from '@/lib/shop/novitec-mclaren-spofec-system';
import { CataloguePreview } from './novitec-catalogue-preview';
import type { LamborghiniPart } from '@/lib/shop/novitec-lamborghini-system';
import { LamborghiniPreview } from './novitec-lamborghini-preview';
import { ferrariPreviewParts, imageKey, sharedCutouts, tailpipeFinishes296, tipPreviews } from './novitec-photos';
import { PurosangueSteelTips, TipPreview } from './novitec-tip-preview';
import type { FerrariPart } from '@/lib/shop/novitec-ferrari-system';
import Image, { type StaticImageData } from 'next/image';
import race296 from '@/public/images/partners/novitec-ferrari-system/29610.webp';
import valved296 from '@/public/images/partners/novitec-ferrari-system/29611.webp';
import brandedTwin296 from '@/public/images/partners/novitec-ferrari-system/29628.webp';
import twin296 from '@/public/images/partners/novitec-ferrari-system/29633.webp';
import triple296 from '@/public/images/partners/novitec-ferrari-system/29638.webp';
import catalysts296 from '@/public/images/partners/novitec-ferrari-system/29645.webp';
import carbon296 from '@/public/images/partners/novitec-ferrari-system/29650.webp';
import steel296 from '@/public/images/partners/novitec-ferrari-system/29652.webp';
import grille296 from '@/public/images/partners/novitec-ferrari-system/29660.webp';
import { useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { tailpipeOffer, type ExhaustPart } from '@/lib/shop/novitec-system';
import { money } from '@/lib/shop/types';
import { partsTotal } from '@/lib/shop/capristo-system';
import { BuildControls, BuildSection, PartPrice, Summary } from './system-controls';
import s from './capristo-system.module.css';
import styles from './novitec-system.module.css';

type Group = ExhaustPart['group'];
type Choice = Partial<Record<Group, string>> & { preferredTips?: '70' | '11' };

type Part = ExhaustPart | FerrariPart | LamborghiniPart | McLarenSpofecPart;

function finishName(part: Part) {
  if ('code' in part || part.detail?.startsWith('999 Gold Plated')) return part.detail ?? part.sku;
  return part.detail?.replace(/^Stainless Steel$/i, 'Stainless steel').replace('Gold Plated', 'Gold plated') ?? part.sku;
}

// The builder uses transparent renderings independently of the product gallery.
const cutouts: Partial<Record<string, StaticImageData>> = {
  '29610': race296, '29611': valved296, '29628': brandedTwin296, '29633': twin296,
  '29638': triple296, '29645': catalysts296, '29650': carbon296, '29652': steel296,
};

function PreviewPart({ part, stock, goldGrid }: { part: Part; stock: boolean; goldGrid?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  if ('make' in part) return <figure data-group={part.group} data-stock={stock}>
    <div className={styles.frame}>{part.make === 'lamborghini' ? <LamborghiniPreview part={part} /> : <CataloguePreview part={part} />}</div>
    <figcaption>{stock ? 'Select a NOVITEC part' : part.title}</figcaption>
  </figure>;
  const photo = imageKey(part);
  const cutout = cutouts[photo];
  const article = part.group === 'tips' && 'article' in part ? part.article : undefined;
  const finish = article && tailpipeFinishes296[article];
  const preview = article && tipPreviews[article];
  const source = cutout ?? `/images/partners/novitec-ferrari-system/${sharedCutouts[photo] ?? photo}.webp`;
  const style: CSSProperties = cutout ? {
    width: `min(100cqw, ${100 * cutout.width / cutout.height}cqh)`,
    aspectRatio: String(cutout.width / cutout.height), translate: '-50% -50%',
  } : {
    width: '100%', height: '100%', objectFit: 'contain', translate: '-50% -50%',
  };
  const plated = /gold/i.test(part.detail ?? '');
  const goldPhoto = ['99910','99915','66630','66631','66614','66618','81270','81271','81272','81273','81274','81275','81276',
    '09075','09076','09079','44460','44465','44475','44476'].includes(photo);
  const tone = part.detail === 'Inconel' ? 'inconel'
    : 'code' in part || part.group === 'tips' ? undefined
    : goldPhoto && !plated ? 'steel' : !goldPhoto && plated ? 'gold' : undefined;
  return <figure data-group={part.group} data-stock={stock} data-code={photo}>
    <div className={styles.frame} data-outlet={finish ? photo : undefined}>
      {article === '66617' ? <PurosangueSteelTips src={source} />
        : preview ? <TipPreview preview={preview} /> : <Image src={source} width={cutout?.width ?? 960} height={cutout?.height ?? 640}
        unoptimized style={style}
        onLoad={() => setLoaded(true)} data-ready={loaded} data-tone={tone}
        alt="" />}
      {cutout === valved296 && <Image src={cutout} className={styles.hardware}
        unoptimized style={style} data-ready={loaded} alt="" />}
      {(cutout === carbon296 || cutout === steel296) && <Image src={grille296} alt="" unoptimized
        className={styles.grille} data-ready={loaded} data-grid={goldGrid ? 'gold' : 'standard'} style={{ width: style.width }} />}
      {finish && <div className={styles.outlets} style={style}>
        <div className={styles.tip}>
          <Image src={`/images/partners/novitec-ferrari-system/tip-${article}.webp`}
            alt="" fill unoptimized loading="eager" data-ready={loaded}
            data-metal={finish.metal} data-cover={finish.cover} />
        </div>
      </div>}
    </div>
    <figcaption>{stock ? 'Select a NOVITEC part' : part.group === 'tips' ? 'NOVITEC tips' : part.title}</figcaption>
  </figure>;
}

export function Visualizer({ pictures, stock, goldGrid }: { pictures: Part[]; stock: boolean; goldGrid?: boolean }) {
  const previews = pictures.flatMap<Part>(part => 'make' in part || 'code' in part ? [part] : ferrariPreviewParts(part));
  return (
    <div className={s.stage + ' ' + s.studio + ' ' + styles.stage}>
      <div className={s.catalogueAssembly + ' ' + styles.photos} data-count={previews.length}>
        {previews.map(part => <PreviewPart key={part.group + ('make' in part ? part.article : imageKey(part))} part={part} stock={stock} goldGrid={goldGrid} />)}
      </div>
    </div>
  );
}

export function finishPicker<T extends Part>(active: T, options: T[], title: string, change: (part: T) => void) {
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

export function SystemAddOn({ part, title, enabled, required, onChange, children }: {
  part: Part; title: string; enabled: boolean; required?: string;
  onChange: (enabled: boolean) => void; children?: ReactNode;
}) {
  return <div className={s.buildSection + ' ' + styles.part + ' ' + styles.addOn}>
    <label className={styles.toggleRow}>
      <strong>
        <span className="sr-only">Add </span>{title}
        {required && <span className={styles.required}>{required}</span>}
      </strong>
      <PartPrice part={part} />
      <input type="checkbox" role="switch" name={'novitec-' + part.group} checked={enabled} disabled={!!required}
        onChange={event => onChange(event.target.checked)} />
    </label>
    {enabled && children}
  </div>;
}

export function useConfiguration<T extends object>(model: string, initial: T) {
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

export function NovitecSystem({ parts, version }: { parts: ExhaustPart[]; version?: string }) {
  const model = version ? 'Ferrari 12Cilindri ' + version : 'Ferrari 12Cilindri';
  const [choice, setChoice, key] = useConfiguration<Choice>(model, { rear: parts.find(p => p.code === '70')?.sku });
  const tips = parts.filter(p => p.group === 'tips');
  const rears = parts.filter(p => p.group === 'rear' && (p.code === '70' || tips.length));
  const rear = rears.find(p => p.sku === choice.rear);
  const pair = tips.find(p => p.sku === choice.tips) ?? tips[0];
  const tip = rear && rear.code !== '70' ? pair : undefined;
  const offer = rear && pair && tailpipeOffer(rears, rear, pair);
  const centres = parts.filter(p => p.group === 'centre');
  const centre = centres.find(p => p.sku === choice.centre);
  const catalysts = parts.filter(p => p.group === 'cats');
  const cats = catalysts.find(p => p.sku === choice.cats);
  // The listed GTRONIC is the exhaust + sport catalysts SKU. TECTRONIC
  // can also be ordered with the catalysts and the factory rear exhaust.
  const tectronic = cats && parts.find(p => p.group === 'module');
  const gtronic = cats && rear && parts.find(p => p.group === 'gpf');
  const control = rear && parts.find(p => p.group === 'control');
  const selected = [rear, tip, centre, cats, tectronic, gtronic, control].filter((part): part is ExhaustPart =>
    !!part && (part.group === 'tips' || part.sku === choice[part.group]));
  const stock = [!rear ? 'Rear exhaust' : '', !tip ? 'Tailpipes' : '', !centre ? 'Centre section' : '', !cats ? 'Catalysts' : ''].filter(Boolean);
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
      delete next.gpf;
    }
    if (group === 'cats' && !part) {
      delete next.module;
      delete next.gpf;
    }
    setChoice(next);
  }
  function rearOption(label: string, part?: ExhaustPart) {
    return <label key={label}>
      <input type="radio" name="novitec-rear-type" checked={rear?.sku === part?.sku}
        onChange={() => select('rear', part)} />{label}
    </label>;
  }
  function finishes(active: ExhaustPart, options: ExhaustPart[], title: string) {
    // Project only the swatch prices. The review, total and cart use the original parts.
    function display(part: ExhaustPart) {
      if (part.group === 'rear' && part.code === '11' && pair)
        return { ...part, price: tailpipeOffer(rears, part, pair).base };
      if (part.group === 'tips' && rear)
        return { ...part, price: tailpipeOffer(rears, rear, part).extra };
      return part;
    }
    return finishPicker(display(active), options.map(display), title, part => select(active.group, part));
  }
  function addOn(part?: ExhaustPart, options?: ExhaustPart[]) {
    if (!part) return null;
    const isPair = part.group === 'tips';
    const enabled = isPair ? !!tip : choice[part.group] === part.sku;
    const locked = isPair && !offer?.alternate;
    return <SystemAddOn key={part.group} part={isPair && offer ? { ...part, price: offer.extra } : part}
      title={isPair ? 'NOVITEC tailpipes' : part.title} enabled={enabled}
      required={locked ? (isRace ? 'Required for RACE' : 'Required for this exhaust') : undefined}
      onChange={checked => {
        if (isPair) {
          if (offer?.alternate) select('rear', offer.alternate);
        } else select(part.group, checked ? part : undefined);
      }}>
      {options && options.length > 1 && finishes(part, options, part.title + ' finish')}
    </SystemAddOn>;
  }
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
            {rearOption('Stock')}
            {valved && rearOption('Valved', valved)}
            {race && rearOption('RACE valved', race)}
          </div>
          {rear && finishes(rear, rears.filter(p => p.code === rear.code), 'Exhaust finish')}
        </BuildSection>
        {(offer?.alternate || tip) && addOn(pair, tips)}
        {addOn(centre ?? centres[0], centres)}
        {addOn(cats ?? catalysts[0], catalysts)}
        {addOn(tectronic)}
        {addOn(gtronic)}
        {addOn(control)}
      </BuildControls>
    </div>
    <Summary brand="NOVITEC" model={model} selected={selected} stock={stock} total={partsTotal(selected)}
      rememberSelection={() => {
        try { sessionStorage.setItem(key, JSON.stringify(choice)); } catch { /* The part link still works. */ }
      }} />
  </section>;
}
