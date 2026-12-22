'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductSelect } from '@/components/shop/product-select';
import { ProductImagePlaceholder } from '@/components/shop/product-image-placeholder';
import { activeSections, ferrari296Controls, purosangueAssembly, selectedParts, versionLayout, type SystemBuild, type Layout, type Section } from '@/lib/shop/capristo-ferrari-builder';
import Image from 'next/image';
import { ActionLabel } from '@/components/action-label';
import { ActionArrow } from '@/components/action-arrow';
import { X } from '@/components/icons';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { systemSelection, partsTotal, type Part, type Downpipe, type Midpipe, type SystemParts } from '@/lib/shop/capristo-system';
import { capristoPartPhoto, ferrariCard, ferrari296Photos, purosanguePhotos, twelveCilindriPhotos as photos } from '@/lib/shop/product-card-photo';
import cta from './upgrade-quote-card.module.css';
import s from './capristo-system.module.css';

const storageKey = 'lxp:capristo-12cilindri';
const midpipes = [
  { key: 'stock', name: 'Stock' },
  { key: 'cross', name: 'X-pipe' },
  { key: 'straight', name: 'Straight pipes' },
] as const;

const downpipes = [
  { key: 'stock', name: 'Stock' },
  { key: 'cat100', name: '100-cell' },
  { key: 'cat250', name: '250-cell' },
] as const;

function Assembly({ parts, rear, centre, catalyst }: {
  parts: SystemParts; rear: boolean; centre: Midpipe; catalyst: Downpipe;
}) {
  return <div className={`${s.stage} ${s.studio}`} aria-hidden="true">
    <div className={s.assembly} data-mid={centre} data-rear={rear}>
      <Image className={s.rear} src={photos.rear} width={960} height={960} sizes="(max-width: 840px) 95vw, 52vw" alt="" />
      <Image className={s.cross} src={photos.cross} width={540} height={540} sizes="(max-width: 840px) 25vw, 13vw" alt="" />
      <Image className={s.pipes} src={photos.straight} width={540} height={540} sizes="(max-width: 840px) 25vw, 13vw" alt="" />
      {parts.downpipes && <>
        <Image className={s.downpipes} data-stock={catalyst === 'stock'} src={photos.sportCats}
          width={960} height={960} sizes="(max-width: 840px) 42vw, 22vw" alt="" />
        <span className={s.catLabel}>{downpipes.find(pipe => pipe.key === catalyst)?.name} downpipes</span>
      </>}
      <span className={s.annotation}>{midpipes.find(pipe => pipe.key === centre)?.name}
        {centre === 'stock' && ' centre'}{centre === 'straight' && <small>Render</small>}</span>
      <span className={s.rearLabel}>{rear ? 'Valved exhaust' : 'Stock rear'}</span>
    </div>
  </div>;
}

function TwelveCilindri({ parts }: { parts: SystemParts }) {
  const [rear, setRear] = useState(true);
  const [centre, setCentre] = useState<Midpipe>('cross');
  const [catalyst, setCatalyst] = useState<Downpipe>('stock');
  const { selected, total } = systemSelection(parts, rear, centre, catalyst);

  // Keep a shopper's choices when they return from inspecting a product.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (!saved) return;
      const [back, mid, cat] = saved.split('/');
      if (mid === 'stock' || mid === 'cross' || mid === 'straight') {
        const frame = requestAnimationFrame(() => {
          setRear(back === 'valved');
          setCentre(mid);
          if (cat === 'cat100' || cat === 'cat250') setCatalyst(cat);
          try { sessionStorage.removeItem(storageKey); } catch { /* Storage may be disabled. */ }
        });
        return () => cancelAnimationFrame(frame);
      }
    } catch { /* Storage may be disabled. */ }
  }, []);

  function rememberSelection() {
    try { sessionStorage.setItem(storageKey, (rear ? 'valved' : 'stock') + '/' + centre + '/' + catalyst); }
    catch { /* Navigation still works without storage. */ }
  }

  return <>
    <Assembly parts={parts} rear={rear} centre={centre} catalyst={catalyst} />
    <div className={s.controls}>
      <fieldset>
        <legend>Rear exhaust</legend>
        <div className={s.choices}>
          <label><input type="radio" name="rear" checked={!rear} onChange={() => setRear(false)} />Stock</label>
          <label><input type="radio" name="rear" checked={rear} onChange={() => setRear(true)} />Valved exhaust</label>
        </div>
        <p>{rear ? 'Uses the original Ferrari valve actuators and adds a carbon fibre frame.' : 'Keep the original Ferrari rear exhaust and valve controls.'}</p>
      </fieldset>
      <fieldset>
        <legend>Centre section</legend>
        <div className={s.choices}>
          {midpipes.map(({ key, name }) => <label key={key}>
            <input type="radio" name="centre" checked={centre === key} onChange={() => setCentre(key)} />{name}
          </label>)}
        </div>
        <p>{centre === 'cross' ? 'A heat-shielded crossover connects the two banks of the V12.'
          : centre === 'straight' ? 'Two heat-shielded pipes keep the exhaust banks separate.'
          : 'Keep the original Ferrari centre section.'}</p>
      </fieldset>
      {parts.downpipes && <fieldset>
        <legend>Downpipes</legend>
        <div className={s.choices}>
          {downpipes.map(({ key, name }) => <label key={key}>
            <input type="radio" name="downpipes" checked={catalyst === key} onChange={() => setCatalyst(key)} />{name}
          </label>)}
        </div>
        <p>{catalyst === 'cat100' ? '100-cell sport catalysts. Motorsport use only.'
          : catalyst === 'cat250' ? '250-cell sport catalysts include an integrated OPF replacement. Motorsport use only.'
          : 'Keep the original Ferrari downpipes and catalysts.'}</p>
      </fieldset>}
      <Summary model="Ferrari 12Cilindri" total={total} rememberSelection={rememberSelection}
        selected={selected.map(part => {
          if (part.sku === parts.straight.sku) return { ...part, image: photos.straight, detail: 'Illustrative render' };
          const image = part.sku === parts.rear.sku ? photos.rear : part.sku === parts.cross.sku ? photos.cross : photos.sportCats;
          return { ...part, image };
        })} />
    </div>
  </>;
}

function Summary({ model, selected, total, rememberSelection, complete = false }: {
  model: string;
  complete?: boolean;
  selected: (Part & { title: string; detail?: string })[];
  total: Part['price'];
  rememberSelection: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
      <div className={s.summary}>
        <div aria-live="polite" aria-atomic="true">
          <span>{complete ? 'Complete system' : selected.length ? 'Parts from' : 'Stock system'}</span>
          <strong>{selected.length ? <MoneyAmount price={total} /> : 'No parts selected'}</strong>
        </div>
        <button type="button" className={'button-primary ' + cta.enquiryCta} disabled={!selected.length}
          aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
          <ActionLabel>View selected parts</ActionLabel><ActionArrow direction="right" />
        </button>
      </div>
    <dialog ref={dialog} aria-labelledby="selection-title" className={s.review}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div>
        <button type="button" aria-label="Close selected parts" onClick={() => dialog.current?.close()}><X size={20} /></button>
        <h3 id="selection-title">Selected parts</h3>
        <p>CAPRISTO · {model}</p>
        {selected.map(part => <ShopProductLink key={part.sku} handle={part.handle} href={part.href}
          onClick={rememberSelection} prefetch={false}>
          <span className={s.thumb}>
            {part.image ? <Image src={part.image} width={84} height={84} alt="" /> : <ProductImagePlaceholder vendor="Capristo" />}
          </span>
          <span>{part.title}{part.detail && <small>{part.detail}</small>}<small>{part.sku}</small></span>
          <MoneyAmount price={part.price} /><ActionArrow />
        </ShopProductLink>)}
        <div className={s.total}>Parts from <MoneyAmount price={total} /></div>
        <p>Installation is separate. Confirm fitment and final options on each product page.</p>
      </div>
    </dialog>
  </>;
}

const modelKey = 'lxp:capristo-ferrari-system';
type SavedBuild = { model: string; layout: string; choices: Record<string, string>; filter?: string };

function SectionOptions({ section, sku, onSelect, finishesOnly = false, packageOptions = false }: {
  section: Section; sku?: string; onSelect: (sku: string) => void; finishesOnly?: boolean; packageOptions?: boolean;
}) {
  const { name, options, optional } = section;
  const active = options.find(option => option.sku === sku);
  const primary = options[0].selectedOptions[0];
  const fields = primary ? options[0].selectedOptions : [{ name, value: 'CAPRISTO' }];
  return <>{fields.map((field, index) => {
    if ((!index && finishesOnly) || (index && !active && !packageOptions)) return null;
    const source = active ?? options[0];
    const matching = options.filter(item => item.selectedOptions.slice(0, index).every((o, n) =>
      o.value === source.selectedOptions[n].value));
    const values = [...new Set(matching.map(option => option.selectedOptions[index]?.value ?? 'CAPRISTO'))];
    const hasPipes = values.includes('Replacement pipes');
    const title = packageOptions ? (index ? 'Package' : name)
      : hasPipes ? 'Downpipes' : index ? field.name : field.name === 'Catalyst' || name === 'Tailpipes' ? name
        : fields.length > 1 ? name + ' · ' + field.name : name;
    return <fieldset key={field.name} disabled={!!index && !active}>
      <legend>{finishesOnly ? title.replace(/^Tailpipe /i, '') : title}</legend>
      <div className={finishesOnly ? s.swatches : s.choices}>
        {!index && optional && <label><input type="radio" name={title} checked={!active}
          onChange={() => onSelect('stock')} />Stock</label>}
        {values.map(value => <label key={value} title={finishesOnly ? value : undefined}>
          <input type="radio" name={title} aria-label={finishesOnly ? value : undefined}
            checked={!!active && (active.selectedOptions[index]?.value ?? 'CAPRISTO') === value}
            onChange={() => {
              const candidates = matching.filter(item => (item.selectedOptions[index]?.value ?? 'CAPRISTO') === value);
              const retained = candidates.find(item => item.selectedOptions.every((o, n) =>
                n <= index || o.value === active?.selectedOptions[n].value));
              onSelect((retained ?? candidates[0]).sku);
            }} />{finishesOnly ? <span data-finish={value} /> : packageOptions ? value.replace(/ package$/, '') : value}
        </label>)}
      </div>
      {finishesOnly && <span className={s.finishName}>
        {active?.selectedOptions[index]?.value.replace('Black chrome-plated aluminium', 'Black chrome')}
      </span>}
      {packageOptions && index === 1 ? <p>{active?.note ?? 'Stock exhaust selected.'}</p>
        : !index && !packageOptions && active?.note && <p>{active.note}</p>}
    </fieldset>;
  })}</>;
}

type Controls296 = ReturnType<typeof ferrari296Controls>;

function Ferrari296Assembly({ controls }: { controls: Controls296 }) {
  const { activeKit, cat, gpf } = controls;
  const id = useId();
  const option = (name: string) => (activeKit ?? cat)?.selectedOptions.find(item => item.name === name)?.value;
  const insert = option('Tailpipe insert colour');
  const outer = option('Tailpipe outer material');
  return <div className={`${s.stage} ${s.studio}`} aria-hidden="true">
    <div className={`${s.assembly} ${s.ferrari296}`}>
      <svg className={s.complete296} viewBox="0 0 800 800">
        <defs>
          {/* Split the same photograph at the pipe joints, keeping stock sections faint. */}
          <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="800">
            <rect width="800" height="800" fill="white" />
            <path data-stock={!cat} d="M0 0H800V450L688 421Q696 375 636 365L516 351 329 315Q321 263 283 258L0 205Z" />
            <path data-stock={!gpf} d="M0 205L283 258Q321 263 329 315L516 351 636 365Q696 375 688 421L800 450V740L377 594 357 524 373 486 278 458 57 493 0 497Z" />
            <path data-stock={!activeKit} d="M0 497L57 493 278 458 373 486 357 524 377 594 800 740V800H0Z" />
          </mask>
          <clipPath id={id + '-inserts'}>
            <ellipse cx="36" cy="564" rx="38" ry="46" />
            <ellipse cx="272" cy="642" rx="40" ry="47" />
          </clipPath>
        </defs>
        <image href={ferrari296Photos.complete} width="800" height="800" mask={'url(#' + id + ')'} />
        <image className={s.inserts296} href={ferrari296Photos.complete} width="800" height="800"
          data-colour={insert} clipPath={'url(#' + id + '-inserts)'} />
      </svg>
      <span className={s.annotation}>{cat ? option('Catalyst') : 'Stock'} catalysts</span>
      <span className={`${s.catLabel} ${s.gpfLabel}`}>{gpf ? 'Valved GPF pipes' : 'Stock GPF'}</span>
      <span className={s.catLabel}>{activeKit
        ? <>{outer === 'Carbon' ? 'Carbon' : 'Black chrome'} tips<br />{insert} inserts</>
        : 'Stock tailpipes'}</span>
    </div>
  </div>;
}

function Ferrari296Options({ controls, onChange }: {
  controls: Controls296;
  onChange: (next: ReturnType<Controls296['change']>) => void;
}) {
  const { cats, pipes, exhaust, activeKit, cat, gpf, kitChoice, change } = controls;
  return <>
    <SectionOptions section={cats} sku={cat?.sku} onSelect={sku => onChange(change('cats', sku))} />
    <SectionOptions section={pipes} sku={gpf ? pipes.options[0].sku : undefined}
      onSelect={sku => onChange(change('pipes', sku))} />
    <fieldset>
      <legend>Complete system <span className={s.tailpipeNote}>(with CAPRISTO twin tailpipes)</span></legend>
      <div className={s.choices}>
        <label><input type="radio" name="tips" checked={!activeKit}
          onChange={() => onChange(change('tips', 'stock'))} />No</label>
        <label><input type="radio" name="tips" checked={!!activeKit} disabled={!kitChoice}
          onChange={() => onChange(change('tips', 'capristo'))} />Yes</label>
      </div>
      {!kitChoice && <p>Twin tailpipes are unavailable with these catalysts.</p>}
    </fieldset>
    {activeKit && <div className={s.tailpipeFinishes}>
      <SectionOptions section={exhaust} sku={activeKit.sku} finishesOnly
        onSelect={sku => onChange(change('finish', sku))} />
    </div>}
  </>;
}

function PurosangueAssembly({ build }: { build: ReturnType<typeof purosangueAssembly> }) {
  const { mid, cats, density } = build;
  const common = { width: 900, height: 900, sizes: '(max-width: 840px) 70vw, 32vw' };
  return <div className={`${s.stage} ${s.studio}`} aria-hidden="true">
    <div className={`${s.assembly} ${s.purosangue}`} data-mid={mid} data-rear={mid !== 'stock'}>
      <Image {...common} alt="" className={s.downpipes} src={purosanguePhotos.catalysts} data-stock={!cats} />
      <Image {...common} alt="" className={s.cross} src={purosanguePhotos.cross} />
      <Image {...common} alt="" className={s.pipes} src={purosanguePhotos.straight} />
      <Image {...common} alt="" className={s.rear} src={purosanguePhotos.cross} />
      <span className={s.catLabel}>{density} downpipes<small>Illustration</small></span>
      <span className={s.annotation}>{mid === 'stock' ? 'Stock centre' : mid === 'cross' ? 'X-pipe' : 'Straight pipes'}</span>
      <span className={s.rearLabel}>{mid === 'stock' ? 'Stock rear' : 'Valved exhaust'}</span>
    </div>
  </div>;
}


type SelectedPart = ReturnType<typeof selectedParts>[number];

function V8Assembly({ model, layout, selected }: { model: string; layout: Layout; selected: SelectedPart[] }) {
  const [rearSection, catSection, extra] = layout.sections;
  const choice = (section?: Section) => selected.find(part => part.title === section?.name);
  const rear = choice(rearSection);
  const cats = choice(catSection);
  const third = choice(extra);
  const scuderia = layout.versions?.includes('scuderia');
  const pista = layout.versions?.includes('pista');
  const insert = third?.selectedOptions.find(o => o.name === 'Tailpipe insert colour')?.value;
  const kit = scuderia && !!rear;
  const fixed = rear?.sku.startsWith('LP-02FE02303008-');
  const rearImage = scuderia ? '430-scuderia-kit' : pista ? '488-pista-rear'
    : layout.versions?.includes('speciale') ? '458-speciale-rear' : fixed ? 'f430-fixed' : model + '-rear';
  const density = cats?.selectedOptions.find(o => o.name === 'Catalyst')?.value ?? '250-cell';
  return <div className={s.stage + ' ' + s.studio} aria-hidden="true">
    <div className={s.assembly + ' ' + s.ferrariParts + ' ' + s.v8} data-car={scuderia ? 'scuderia' : model}>
      {scuderia ? <>
        <PartImage name="430-scuderia-kit" stock={!third} region="headers" />
        <PartImage name="430-scuderia-kit" stock={!cats && !kit} region="cats" />
        <PartImage name="430-scuderia-kit" stock={!kit} region="silencer" />
      </> : <>
        {model !== '488' && <PartImage name={model + '-manifolds'} stock={!third} />}
        {model === '488' && !pista ? <>
          <PartImage name="488-rear" stock={!cats} region="upper" />
          <PartImage name="488-rear" stock={!rear} region="lower" />
        </> : <>
          <PartImage name={model + '-cats'} stock={!cats} />
          <PartImage name={rearImage} stock={!rear} />
        </>}
        {pista && extra && ['Bronze', 'Silver / Grey', 'Black'].map(finish =>
          <PartImage key={finish} name="488-tips" region={finish} stock={insert !== finish} />)}
      </>}
      <span className={s.catLabel}>{cats || kit ? density + ' catalysts' : 'Stock catalysts'}</span>
      {model !== '488' && <span className={s.annotation}>{third ? 'Manifolds' : 'Stock manifolds'}</span>}
      <span className={s.rearLabel}>{!rear ? 'Stock exhaust' : fixed ? rear.detail : 'Valved exhaust'}</span>
      {pista && extra && <span className={s.annotation}>{insert ? insert + ' tips' : 'Stock tips'}</span>}
    </div>
  </div>;
}

function FerrariAssembly({ model, selected }: { model: string; selected: SelectedPart[] }) {
  const v12 = model === '812' || model === 'f12';
  const cats = selected.find(part => part.selectedOptions.length > 0);
  const density = cats?.selectedOptions[0].value ?? 'Stock';
  const replacement = density === 'Replacement pipes';
  const full = cats?.handle === 'capristo-ferrari-f8-complete-exhaust';
  const mid = selected.some(part => part.sku === '02FE03703004');
  const rear = selected.some(part => part.sku === '02FE03703001' || part.sku === '02FE12703006');
  const label = replacement ? density : density + ' downpipes';

  return <div className={s.stage + ' ' + s.studio} aria-hidden="true">
    <div className={s.assembly + ' ' + s.ferrariParts} data-car={v12 ? 'v12' : model}>
      {v12 && <>
        <PartImage name="v12-downpipes" stock={!cats} />
        <PartImage name="v12-x-pipe" stock={!mid} />
        <PartImage name="v12-rear-pair" stock={!rear} />
        <span className={s.catLabel}>{label}</span>
        <span className={s.annotation}>{mid ? 'X-pipe' : 'Stock centre'}</span>
        <span className={s.rearLabel}>{rear ? 'Valved rear muffler' : 'Stock rear'}</span>
      </>}
      {model === 'f8' && <>
        <PartImage name={replacement ? 'f8-replacement' : 'f8-catalysts'} />
        <PartImage name="f8-complete" mask="f8-back" stock={!full} />
        <span className={s.catLabel}>{label}</span>
        <span className={s.annotation}>{full ? 'Complete system' : 'Stock rear'}</span>
      </>}
      {model === 'sf90' && <>
        <PartImage name="sf90-downpipes" stock={!cats} />
        <PartImage name="sf90-rear" stock={!rear} />
        <span className={s.catLabel}>{label}</span>
        <span className={s.annotation}>{rear ? 'Muffler and OPF pipes' : 'Stock rear'}</span>
      </>}
      {model === 'roma' && <>
        <PartImage name="roma-downpipes" stock={!cats} />
        <span className={s.rearLabel}>{label}</span>
      </>}
    </div>
  </div>;
}

function PartImage({ name, mask = name, stock = false, region }: { name: string; mask?: string; stock?: boolean; region?: string }) {
  return <Image src={ferrariCard(name)} data-part={name} data-stock={stock} data-region={region} width={900} height={900}
    style={{ maskImage: 'url(/images/partners/capristo-ferrari/' + mask + '-mask.svg)' }}
    sizes="(max-width: 840px) 76vw, 34vw" alt="" />;
}

function CatalogueAssembly({ sections, selected }: { sections: Section[]; selected: SelectedPart[] }) {
  return <div className={s.stage + ' ' + s.studio}>
    <div className={s.catalogueAssembly}>
      {sections.map(section => {
        const part = selected.find(item => item.title === section.name);
        const handle = section.options[0].handle;
        const image = capristoPartPhoto(handle, part?.sku ?? '');
        return <figure key={handle} data-stock={!part}>
          {image && <Image src={image} alt="" width={900} height={900} sizes="(max-width: 840px) 78vw, 36vw" />}
          <figcaption>{section.name}{!part && ' · Stock'}</figcaption>
        </figure>;
      })}
    </div>
  </div>;
}

function SystemOptions({ system, initial, filter, preset }: { system: SystemBuild; initial?: SavedBuild; filter?: string; preset?: Layout }) {
  const is296 = system.model === '296';
  const [layout, setLayout] = useState<Layout>(() =>
    system.layouts.find(item => item.name === initial?.layout) ?? preset ?? system.layouts[is296 ? 1 : 0]);
  const [choices, setChoices] = useState<Record<string, string>>(initial?.choices ?? {});
  const scrollBeforeToggle = useRef<number | null>(null);
  // The browser can anchor to the price row as finish options appear above it.
  // Keep the clicked control in place before the first paint of the new layout.
  useLayoutEffect(() => {
    const top = scrollBeforeToggle.current;
    scrollBeforeToggle.current = null;
    if (top !== null && window.scrollY !== top) window.scrollTo({ top, behavior: 'instant' });
  }, [layout]);

  function update296(next: ReturnType<Controls296['change']>) {
    if (layout !== next.layout) scrollBeforeToggle.current = window.scrollY;
    setLayout(next.layout);
    setChoices(next.choices);
  }
  const controls296 = is296 ? ferrari296Controls(system, layout, choices) : undefined;
  const parts = selectedParts(layout, choices);
  const sections = activeSections(layout, choices);
  const puro = system.model === 'purosangue' ? purosangueAssembly(parts) : undefined;
  const selected = parts.map(part => {
    const image = capristoPartPhoto(part.handle, part.sku) ?? part.image
      ?? (part === puro?.cats ? purosanguePhotos.catalysts : undefined);
    const title = part.detail === 'Replacement pipes' && part.title !== 'Complete exhaust' ? 'Downpipes' : part.title;
    return { ...part, title, image };
  });
  function rememberSelection() {
    try {
      sessionStorage.setItem(modelKey, JSON.stringify({ model: system.model, layout: layout.name, choices, filter }));
    } catch { /* Storage is optional. */ }
  }
  return <>
    {system.catalogue ? <CatalogueAssembly sections={sections} selected={selected} />
      : controls296 ? <Ferrari296Assembly controls={controls296} /> : puro ? <PurosangueAssembly build={puro} />
      : layout.versions ? <V8Assembly model={system.model} layout={layout} selected={selected} />
      : <FerrariAssembly model={system.model} selected={selected} />}
    <div className={s.controls}>
      {controls296 ? <Ferrari296Options controls={controls296} onChange={update296} /> : <>
      {system.layouts.length > 1 && <fieldset>
        <legend>{layout.versions || system.model === '812' ? 'Vehicle version' : 'System type'}</legend>
        <div className={s.choices}>
          {system.layouts.map(item => <label key={item.name}>
            <input name="layout" type="radio" checked={item === layout}
              onChange={() => {
                setLayout(item);
                // Preserve the F8 pipe choice by name, never by a kit SKU.
                if (system.model === 'f8') {
                  const target = item.sections[0];
                  const value = parts[0]?.selectedOptions[0]?.value;
                  const equivalent = target.options.find(option => option.selectedOptions[0]?.value === value);
                  setChoices(equivalent ? { [target.name]: equivalent.sku } : {});
                } else setChoices({});
              }} />{item.name}
          </label>)}
        </div>
      </fieldset>}
      {sections.map(section => <SectionOptions key={section.name} section={section}
        packageOptions={!!puro && section.name === 'Valved exhaust'}
        sku={parts.find(part => part.title === section.name)?.sku}
        onSelect={sku => {
          setChoices(current => ({ ...current, [section.name]: sku }));
        }} />)}
      </>}
      <Summary model={(system.catalogue ? '' : 'Ferrari ') + (layout.versions ? (system.model === 'f430' ? layout.name : system.name + ' ' + layout.name) : system.name)}
        complete={!!controls296?.activeKit || (system.model === 'f8' && layout === system.layouts[0])} selected={selected}
        total={partsTotal(selected)} rememberSelection={rememberSelection} />
    </div>
  </>;
}

export function CapristoSystem({ parts, systems }: { parts: SystemParts; systems: SystemBuild[] }) {
  const params = useSearchParams();
  const make = params.get('make');
  const requested = params.get('model')?.replace(/^ferrari-/, '');
  const modelFilter = requested
    ? systems.find(item => item.model === make + '-' + requested)?.model ?? requested
    : make ? systems.find(item => item.model.startsWith(make + '-'))?.model : undefined;
  const [saved, setSaved] = useState<SavedBuild>();
  const [picked, setPicked] = useState<{ filter?: string; model: string }>();
  const override = picked?.filter === modelFilter ? picked?.model : undefined;
  const restored = saved?.filter === modelFilter ? saved : undefined;
  const current = systems.find(item => item.model === (override ?? restored?.model ?? modelFilter));
  const preset = current && current.model === modelFilter ? versionLayout(current, params.getAll('version')) : undefined;
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(modelKey);
      if (!raw) return;
      const build = JSON.parse(raw);
      if (build && typeof build.model === 'string' && typeof build.layout === 'string' && build.choices) {
        const frame = requestAnimationFrame(() => {
          setSaved(build);
          try { sessionStorage.removeItem(modelKey); } catch { /* Optional. */ }
        });
        return () => cancelAnimationFrame(frame);
      }
    } catch { /* Storage is optional. */ }
  }, []);

  return <section id="build-your-system" className={s.builder} aria-labelledby="system-title">
    <div className={s.heading}>
      <h2 id="system-title">Build your system</h2>
      {systems.length ? <div className={s.model}>
        <ProductSelect label="Vehicle" value={current?.model ?? '12cilindri'}
          choices={[{ value: '12cilindri', label: 'Ferrari 12Cilindri' },
            ...systems.map(item => ({ value: item.model, label: item.catalogue ? item.name : 'Ferrari ' + item.name }))]}
          onChange={value => { setSaved(undefined); setPicked({ filter: modelFilter, model: value }); }} />
      </div> : <p>Ferrari 12Cilindri</p>}
    </div>
    {current ? <SystemOptions key={current.model + (preset?.name ?? '') + (restored ? '-restored' : '')}
      preset={preset} system={current} filter={modelFilter} initial={restored} />
      : <TwelveCilindri parts={parts} />}
  </section>;
}
