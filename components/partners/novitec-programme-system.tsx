'use client';

import { fitsMcLarenSpofec, type McLarenSpofecPart } from '@/lib/shop/novitec-mclaren-spofec-system';
import { fitsLamborghini, type LamborghiniPart } from '@/lib/shop/novitec-lamborghini-system';
import { fitsBuild, type FerrariPart } from '@/lib/shop/novitec-ferrari-system';
import { partsTotal } from '@/lib/shop/capristo-system';
import { BuildControls, BuildSection, PartPrice, Summary } from './system-controls';
import { SystemAddOn, Visualizer, finishPicker, useConfiguration } from './novitec-system';
import s from './capristo-system.module.css';
import styles from './novitec-system.module.css';

type Part = FerrariPart | LamborghiniPart | McLarenSpofecPart;
type Section = Part['group'];
type Choice = Partial<Record<Section, string>>;
const headings: Record<Section, string> = {
  inlet: 'Turbo inlets', link: 'Connecting pipes', rear: 'Rear exhaust', tips: 'Tailpipes', insert: 'Grid insert', centre: 'Centre section',
  cats: 'Catalysts', module: 'Catalyst electronics', gpf: 'GPF electronics', control: 'Valve control',
};

function isMcLarenSpofec(parts: Part[]): parts is McLarenSpofecPart[] {
  return 'make' in parts[0] && parts[0].make !== 'lamborghini';
}

function isLamborghini(parts: Part[]): parts is LamborghiniPart[] {
  return 'make' in parts[0] && parts[0].make === 'lamborghini';
}

export function ProgrammeSystem({ parts, model }: { parts: FerrariPart[] | LamborghiniPart[] | McLarenSpofecPart[]; model: string }) {
  if (!parts.length) return null;
  if (isMcLarenSpofec(parts)) return <Builder parts={parts} model={model} fits={fitsMcLarenSpofec} />;
  return isLamborghini(parts)
    ? <Builder parts={parts} model={model} fits={fitsLamborghini} />
    : <Builder parts={parts} model={model} fits={fitsBuild} />;
}

function Builder<T extends Part>({ parts, model, fits }: {
  parts: T[];
  model: string;
  fits: (option: T, selected: Partial<Record<Section, T>>) => boolean;
}) {
  const [choice, setChoice, key] = useConfiguration<Choice>(model, { [parts[0].group]: parts[0].sku });
  const active: Partial<Record<Section, T>> = {};
  const stock: string[] = [];
  // Mechanical choices precede modules. A change upstream can remove a module or
  // change the applicable SKU, so always rebuild the available options in order.
  const sections = [...new Set(parts.map(p => p.group))].map(group => {
    const options = parts.filter(p => p.group === group && fits(p, active));
    if (!options.length) return null;
    const requiredPipe = group === 'centre' && 'make' in options[0];
    const requiredTips = group === 'tips' && active.rear && 'requiresTips' in active.rear && active.rear.requiresTips;
    const part = options.find(p => p.sku === choice[group]) ?? (group === 'insert' || requiredPipe || requiredTips ? options[0] : undefined);
    if (part) active[group] = part;
    const title = headings[group];
    if (requiredPipe && part) return <BuildSection key={group} className={styles.part}
      title="X-pipe" initiallyOpen selection={part.detail ?? part.label}>
      {options.length > 1 ? finishPicker(part, options, 'X-pipe finish', select)
        : <PartPrice part={part} />}
      <p>Required with this exhaust and included in your total.</p>
    </BuildSection>;
    if (group === 'insert' && part) return <BuildSection key={group} className={styles.part + ' ' + styles.included}
      title={title} initiallyOpen selection={part.detail ?? part.title}>
      {finishPicker(part, options, 'Grid insert finish', select)}
      <p>Included in the tailpipe price above.</p>
    </BuildSection>;
    if (!part && group !== 'module' && group !== 'gpf' && group !== 'control') stock.push(title);
    const kinds = [...new Set(options.map(p => p.kind))];
    const hasFinishes = kinds.length !== options.length;
    const finishes = options.filter(p => p.kind === part?.kind);
    const buttons = kinds.map(kind => {
      const variants = options.filter(p => p.kind === kind);
      return variants.find(p => p.detail === part?.detail) ?? variants[0];
    });
    const choices = group === 'rear' ? [undefined, ...buttons] : buttons;
    const classes = [s.choices, styles.options, !hasFinishes && s.priced, choices.length >= 4 && styles.many];
    const types = choices.length > 1 && <div className={classes.filter(Boolean).join(' ')} role="group" aria-label={title}>
      {choices.map(option => <label key={option?.kind ?? 'stock'}>
        <input type="radio" name={'novitec-' + group + '-type'} checked={part?.kind === option?.kind}
          onChange={() => change(group, option)} />{option?.label ?? 'Stock'}
        {!hasFinishes && <PartPrice part={option} />}
      </label>)}
    </div>;
    if (group === 'rear') return <BuildSection key={group} className={styles.part} title={title} initiallyOpen
      selection={part?.label ?? 'Stock'}>
      {types}
      {hasFinishes && part && ('make' in part && part.make === 'rolls_royce'
        ? <>
          <div className={styles.fitment}>
            <span>Factory tailpipes</span>
            <PartPrice part={part} />
          </div>
          <div className={s.choices + ' ' + styles.options} role="group" aria-label="Factory tailpipes">
            {finishes.map(option => <label key={option.sku}>
              <input type="radio" name="novitec-rear-fitment" checked={option.sku === part.sku}
                onChange={() => select(option)} />{option.detail}
            </label>)}
          </div>
        </> : finishPicker(part, finishes, 'Exhaust finish', select))}
    </BuildSection>;
    const offer = part ?? options[0];
    // The 296 grid follows the selected tailpipe handle. Quote the combined
    // increase on the switch and keep the two actual SKUs separate for checkout.
    const grids = group === 'tips' ? parts.filter(p => p.group === 'insert' && p.handle === offer.handle) : [];
    const grid = grids.find(p => p.sku === choice.insert) ?? grids[0];
    const quoted = grid ? { ...offer, price: partsTotal([offer, grid]) } : offer;
    const label = group === 'tips' ? 'NOVITEC tailpipes' : kinds.length > 1 ? title : offer.label;
    return <SystemAddOn key={group} part={quoted} title={label} enabled={!!part}
      required={requiredTips ? 'Required with RACE' : undefined}
      onChange={checked => change(group, checked ? offer : undefined)}>
      {types}
      {part && finishes.length > 1 && finishPicker(part, finishes, title + ' finish', select)}
      {group === 'cats' && kinds.includes('sportOpf') && <p>Match the factory petrol particulate filter (OPF) on your 812.</p>}
      {group === 'cats' && model.includes('GTC4Lusso') && <p>For V12 cars without a factory particulate filter.</p>}
    </SystemAddOn>;
  });
  const selected = Object.values<T | undefined>(active).filter((part): part is T => !!part);

  function change(group: Section, part?: T) {
    const next: Choice = {};
    for (const current of selected) next[current.group] = current.sku;
    next[group] = part?.sku;
    setChoice(next);
  }
  function select(part: T) {
    change(part.group, part);
  }

  return <section id="build-your-system" className={s.builder} aria-labelledby="system-title">
    <div className={s.heading}>
      <h2 id="system-title">Build your system</h2>
      <p>{model}</p>
    </div>
    <div className={s.buildRange}>
      <Visualizer pictures={selected.length ? selected.filter(p => p.group !== 'insert') : parts.slice(0, 1)}
        stock={!selected.length} goldGrid={active.insert?.article === '29665'} />
      <BuildControls className={styles.panel}>{sections}</BuildControls>
    </div>
    <Summary brand="NOVITEC" model={model} selected={selected} stock={stock} total={partsTotal(selected)}
      rememberSelection={() => {
        try { sessionStorage.setItem(key, JSON.stringify(choice)); } catch { /* Storage is optional. */ }
      }} />
  </section>;
}
