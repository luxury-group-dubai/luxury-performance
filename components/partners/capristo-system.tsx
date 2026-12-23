'use client';

import { openDialog } from '@/lib/open-dialog';
import { useBuilderFinder } from './capristo-finder';
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductImagePlaceholder } from '@/components/shop/product-image-placeholder';
import { builderOptions, finishName, sectionDescription } from '@/lib/shop/capristo-builder-options';
import { activeSections, ferrari296Controls, purosangueAssembly, selectedParts, matchingSystem, type SystemBuild, type Layout, type Section } from '@/lib/shop/capristo-ferrari-builder';
import Image from 'next/image';
import { ActionLabel } from '@/components/action-label';
import { ActionArrow } from '@/components/action-arrow';
import { ChevronDown, X } from '@/components/icons';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { useShopCart } from '@/components/shop/cart-provider';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { contact } from '@/lib/content';
import { systemSelection, partsTotal, systemRequest, systemEnquiry, type ReviewPart, type Part, type Downpipe, type Midpipe, type SystemParts } from '@/lib/shop/capristo-system';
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

// Measure only on option changes. Accordion toggles have their own grid transition.
function BuildControls({ children }: { children: ReactNode }) {
  const controls = useRef<HTMLDivElement>(null);
  const previous = useRef<Map<Element, number> | null>(null);
  const motions = useRef<Animation[]>([]);

  function measure(root: HTMLElement) {
    return new Map([root, ...root.children].map(el => [el, el.getBoundingClientRect().height]));
  }

  function beforeChange() {
    if (!controls.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Capture the visible positions even when another choice is still animating.
    previous.current = measure(controls.current);
    for (const motion of motions.current) motion.cancel();
    motions.current = [];
  }

  useLayoutEffect(() => {
    const root = controls.current;
    const before = previous.current;
    previous.current = null;
    if (!root || !before) return;
    const after = measure(root);
    const timing = { duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' };
    for (const [el, height] of after) {
      const old = before.get(el);
      if (old === undefined) {
        motions.current.push(el.animate({ opacity: [0, 1] }, timing));
      } else if (old !== height) {
        motions.current.push(el.animate({ height: [old + 'px', height + 'px'] }, timing));
      }
    }
  });

  return <div ref={controls} className={s.controls} onChangeCapture={beforeChange}>{children}</div>;
}

function BuildSection({ title, selection, children, initiallyOpen = false }: {
  title: string; selection: string; children: ReactNode; initiallyOpen?: boolean;
}) {
  const [expanded, setExpanded] = useState(initiallyOpen);
  const id = useId();
  return <div className={s.buildSection}>
    <button className={s.sectionToggle} type="button" aria-controls={id} aria-expanded={expanded}
      onClick={() => setExpanded(open => !open)}>
      <strong>{title}</strong><span>{selection}</span><ChevronDown size={16} aria-hidden />
    </button>
    <div id={id} className={s.sectionBody}>
      <div>
        <fieldset>
          <legend>{title}</legend>
          {children}
        </fieldset>
      </div>
    </div>
  </div>;
}

function PartPrice({ part }: { part?: Part }) {
  return <small>{part ? <>+<MoneyAmount price={part.price} /></> : 'No charge'}</small>;
}

function TwelveCilindri({ parts, version }: { parts: SystemParts; version: string }) {
  const [rear, setRear] = useState(true);
  const [insertSku, setInsertSku] = useState(parts.rear.sku);
  const insert = parts.inserts.find(item => item.sku === insertSku) ?? parts.inserts[0];
  const rearPart = insert ?? parts.rear;
  const [centre, setCentre] = useState<Midpipe>('cross');
  const [catalyst, setCatalyst] = useState<Downpipe>('stock');
  const { selected, total } = systemSelection({ ...parts, rear: rearPart }, rear, centre, catalyst);
  const cats = parts.downpipes;

  // Keep a shopper's choices when they return from inspecting a product.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (!saved) return;
      const [back, mid, cat, finish] = saved.split('/');
      if (mid === 'stock' || mid === 'cross' || mid === 'straight') {
        const frame = requestAnimationFrame(() => {
          setRear(back === 'valved');
          if (finish) setInsertSku(finish);
          setCentre(mid);
          if (cat === 'cat100' || cat === 'cat250') setCatalyst(cat);
          try { sessionStorage.removeItem(storageKey); } catch { /* Storage may be disabled. */ }
        });
        return () => cancelAnimationFrame(frame);
      }
    } catch { /* Storage may be disabled. */ }
  }, []);

  function rememberSelection() {
    try { sessionStorage.setItem(storageKey, [rear ? 'valved' : 'stock', centre, catalyst, insertSku].join('/')); }
    catch { /* Navigation still works without storage. */ }
  }

  return <>
    <div className={s.buildRange}>
      <Assembly parts={parts} rear={rear} centre={centre} catalyst={catalyst} />
      <BuildControls>
        <BuildSection title="Rear exhaust" initiallyOpen
          selection={rear ? ['Valved', insert?.selectedOptions[0].value].filter(Boolean).join(' · ') : 'Stock'}>
          <div className={s.choices + ' ' + s.priced}>
            <label><input type="radio" name="rear" checked={!rear} onChange={() => setRear(false)} />Stock<PartPrice /></label>
            <label><input type="radio" name="rear" checked={rear} onChange={() => setRear(true)} />Valved exhaust<PartPrice part={rearPart} /></label>
          </div>
          <p>{rear ? 'Change the V12’s sound while keeping Ferrari’s valve controls. A carbon fibre frame surrounds the tailpipes.'
            : 'Keep the factory silencer and tailpipes. You can still change the centre section or downpipes.'}</p>
          {rear && parts.inserts.length > 1 && <fieldset className={s.insertOptions}>
            <legend>Tailpipe insert colour</legend>
            <div className={s.swatches}>
              {parts.inserts.map(option => {
                const colour = option.selectedOptions[0].value;
                return <label key={option.sku} title={colour}>
                  <input type="radio" name="insert" aria-label={colour} checked={option.sku === rearPart.sku}
                    onChange={() => setInsertSku(option.sku)} />
                  <span data-finish={colour} />
                </label>;
              })}
              <div className={s.finishName}>{rearPart.selectedOptions[0].value}</div>
            </div>
          </fieldset>}
        </BuildSection>
        <BuildSection title="Centre section" selection={midpipes.find(item => item.key === centre)!.name}>
          <div className={s.choices + ' ' + s.priced}>
            {midpipes.map(({ key, name }) => <label key={key}>
              <input type="radio" name="centre" checked={centre === key} onChange={() => setCentre(key)} />{name}
              <PartPrice part={key === 'stock' ? undefined : parts[key]} />
            </label>)}
          </div>
          <p>{centre === 'cross' ? 'The X-pipe blends the exhaust pulses from both sides of the V12 before they reach the rear silencer.'
            : centre === 'straight' ? 'Each side of the V12 has its own pipe to the rear silencer, with no crossover.'
            : 'Keep the factory pipes between the downpipes and rear silencer.'}</p>
        </BuildSection>
        {cats && <BuildSection title="Downpipes" selection={downpipes.find(item => item.key === catalyst)!.name}>
          <div className={s.choices + ' ' + s.priced}>
            {downpipes.map(({ key, name }) => <label key={key}>
              <input type="radio" name="downpipes" checked={catalyst === key} onChange={() => setCatalyst(key)} />{name}
              <PartPrice part={key === 'stock' ? undefined : cats[key]} />
            </label>)}
          </div>
          <p>{catalyst === 'cat100' ? 'The 100-cell sport catalysts have a more open core than the 250-cell option. For motorsport use only.'
            : catalyst === 'cat250' ? 'The 250-cell sport catalysts also replace the petrol particulate filter (OPF). For motorsport use only.'
            : 'Keep Ferrari’s original catalytic converters. Both sport options are for motorsport use only.'}</p>
        </BuildSection>}
      </BuildControls>
    </div>
    <Summary model={'Ferrari 12Cilindri' + version} total={total} rememberSelection={rememberSelection}
      stock={[rear ? '' : 'Rear exhaust', centre === 'stock' ? 'Centre section' : '',
        parts.downpipes && catalyst === 'stock' ? 'Downpipes' : ''].filter(Boolean)}
      selected={selected.map(part => {
        if (part.sku === insert?.sku) return { ...part, image: photos.rear, detail: insert.selectedOptions[0].value };
        if (part.sku === parts.straight.sku) return { ...part, image: photos.straight, detail: 'Illustrative render' };
        const image = part.sku === parts.rear.sku ? photos.rear : part.sku === parts.cross.sku ? photos.cross : photos.sportCats;
        return { ...part, image };
      })} />
  </>;
}

function Summary({ model, selected, total, rememberSelection, stock }: {
  model: string;
  selected: ReviewPart[];
  stock: string[];
  total: Part['price'];
  rememberSelection: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cart = useShopCart();
  const [special, setSpecial] = useState<string[]>([]);
  const [error, setError] = useState('');
  const system = systemRequest(model, selected, stock);
  const previewOnly = selected.some(part => part.previewOnly);
  const enquiry = systemEnquiry(system.configuration, selected);

  async function addSystem() {
    setError('');
    try {
      const confirmation = await cart.addSystem(system, special);
      if (confirmation) {
        if (dialog.current?.open) setSpecial(confirmation);
        return;
      }
      dialog.current?.close();
      cart.open();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Please try again.');
    }
  }
  return <>
      <div className={s.summary}>
        <div aria-live="polite" aria-atomic="true">
          <span>System total</span>
          <strong>{selected.length ? <MoneyAmount price={total} /> : 'No parts selected'}</strong>
        </div>
        <button type="button" className={'button-primary ' + cta.enquiryCta} disabled={!selected.length}
          aria-haspopup="dialog" onClick={() => openDialog(dialog.current)}>
          <ActionLabel>Review system</ActionLabel><ActionArrow direction="right" />
        </button>
      </div>
    <dialog ref={dialog} aria-labelledby="selection-title" className={s.review} data-lenis-prevent
      onClose={() => { setError(''); setSpecial([]); }}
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
        <div className={s.total}>System total <MoneyAmount price={total} /></div>
        <p>{stock.length > 0 && <>Keeping stock: {stock.join(', ')}. </>}Installation is separate.</p>
        {special.length > 0 && <p role="status" className={s.notice}>
          <strong>Quantity exceeds stock</strong>
          Your cart already includes all available stock for {selected.filter(part => special.includes(part.sku)).map(part => part.title).join(', ')}.
          {' '}Additional units will be special ordered and take longer to arrive.
        </p>}
        {error && <p role="alert" className={s.notice}>{error}</p>}
        <div className={s.reviewActions}>
          <button type="button" className={'button-primary ' + cta.enquiryCta} disabled={previewOnly || cart.busy || !selected.length}
            onClick={addSystem}>
            <ActionLabel>{previewOnly ? 'Preview only' : cart.busy ? 'Updating…' : special.length ? 'Confirm & Add System' : 'Add System to Cart'}</ActionLabel>
          </button>
          <a className={cta.shopCta} href={contact.whatsapp + '?text=' + encodeURIComponent(enquiry)}
            target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={17} />Enquire on WhatsApp
          </a>
        </div>
      </div>
    </dialog>
  </>;
}

const modelKey = 'lxp:capristo-ferrari-system';
type SavedBuild = { model: string; layout: string; choices: Record<string, string>; filter?: string };

type BuilderOptions = ReturnType<typeof builderOptions>;

function Finishes({ fields, onSelect }: { fields: BuilderOptions['details']; onSelect: (sku: string) => void }) {
  const id = useId();
  const finishes = fields.filter(field => field.finish);
  if (!finishes.length) return null;
  return <div className={s.tailpipeFinishes}>
    {finishes.map(field => <fieldset key={field.name}>
      <legend>{field.finish}</legend>
      {field.choices.length > 1 && <div className={s.swatches}>
        {field.choices.map(({ label, part }) => <label key={label} title={finishName(label)}>
          <input type="radio" name={id + field.name} aria-label={finishName(label)}
            checked={field.value === label} onChange={() => onSelect(part.sku)} />
          <span data-finish={finishName(label)} />
        </label>)}
      </div>}
      <span className={s.finishName}>{finishName(field.value)}</span>
    </fieldset>)}
  </div>;
}

function SectionOptions({ section, sku, onSelect, initiallyOpen, included }: {
  section: Section; sku?: string; onSelect: (sku: string) => void; initiallyOpen?: boolean; included?: boolean;
}) {
  const id = useId();
  const { active, primary, details } = builderOptions(section, sku);
  const title = primary.some(choice => choice.label === 'Replacement pipes') && !['Complete exhaust', 'Catalysts', 'Centre muffler replacement'].includes(section.name)
    ? 'Downpipes' : section.name;
  const selection = !active ? 'Stock' : active.selectedOptions.map(o => finishName(o.value)).join(' · ') || 'CAPRISTO';
  return <BuildSection title={title} selection={selection} initiallyOpen={initiallyOpen}>
    <div className={s.choices + ' ' + s.priced}>
      {section.optional && <label>
        <input type="radio" name={id} checked={!active} onChange={() => onSelect('stock')} />
        Stock<PartPrice />
      </label>}
      {primary.map(({ label, part }) => <label key={label}>
        <input type="radio" name={id} checked={active?.sku === part.sku} onChange={() => onSelect(part.sku)} />
        {label}{included ? <small>Included</small> : <PartPrice part={part} />}
      </label>)}
    </div>
    <p>{included ? 'Included in the complete system. Selecting Stock switches back to individual parts.'
      : sectionDescription(section, active)}</p>
    {details.filter(field => !field.finish).map(({ name, value, choices }) => {
      if (name === 'Tip finish' && choices.length === 1 && value === 'Stainless steel') return null;
      const showPrice = new Set(choices.map(choice => choice.part.price.amount)).size > 1;
      return <fieldset key={name} className={s.detail}>
        <legend>{name === 'Configuration' ? 'Package' : name}{showPrice && ' · Part price'}</legend>
        <div className={s.choices + (showPrice ? ' ' + s.priced : '')}>
          {choices.map(choice => <label key={choice.label}>
            <input type="radio" name={id + name} checked={value === choice.label}
              onChange={() => onSelect(choice.part.sku)} />
            {choice.label.replace(/ package$/, '')}
            {showPrice && <small><MoneyAmount price={choice.part.price} /></small>}
          </label>)}
        </div>
      </fieldset>;
    })}
    <Finishes fields={details} onSelect={onSelect} />
  </BuildSection>;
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
  const finishes = activeKit && builderOptions(exhaust, activeKit.sku).details;
  return <>
    <SectionOptions section={cats} sku={cat?.sku} onSelect={sku => onChange(change('cats', sku))}
      initiallyOpen included={!!activeKit} />
    <SectionOptions section={pipes} sku={gpf ? pipes.options[0].sku : undefined}
      included={!!activeKit} onSelect={sku => onChange(change('pipes', sku))} />
    <BuildSection title="Complete system" selection={activeKit ? 'Twin tailpipes' : 'Stock tailpipes'}>
      <div className={s.choices + ' ' + s.priced}>
        <label><input type="radio" name="tips" checked={!activeKit}
          onChange={() => onChange(change('tips', 'stock'))} />Stock tailpipes<small>Parts only</small></label>
        <label><input type="radio" name="tips" checked={!!activeKit} disabled={!kitChoice}
          onChange={() => onChange(change('tips', 'capristo'))} />Twin tailpipes
          <small>{kitChoice ? <MoneyAmount price={(activeKit ?? kitChoice).price} /> : 'Unavailable'}</small>
        </label>
      </div>
      <p>{kitChoice ? 'The complete system includes sport catalysts, valved GPF pipes and CAPRISTO twin tailpipes for one price.'
        : 'Twin tailpipes are unavailable with these catalysts.'}</p>
      {finishes && <Finishes fields={finishes} onSelect={sku => onChange(change('finish', sku))} />}
    </BuildSection>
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

function CatalogueAssembly({ system, sections, selected }: { system: SystemBuild; sections: Section[]; selected: SelectedPart[] }) {
  return <div className={s.stage + ' ' + s.studio}>
    <div className={s.catalogueAssembly} data-model={system.model}
      data-three={system.layouts.some(layout => layout.sections.length === 3)}>
      {sections.map(section => {
        const part = selected.find(item => item.title === section.name);
        const handle = part?.handle ?? section.options[0].handle;
        const image = capristoPartPhoto(handle, part?.sku ?? '');
        return <figure key={handle} data-stock={!part} data-part={handle}>
          <div className={s.partFrame}>
            {image && <Image key={image} src={image} alt="" width={900} height={900}
              style={{ maskImage: 'url(' + image.replace(/\.webp$/, '-mask.svg') + ')' }}
              sizes={sections.length === 1 ? '(max-width: 840px) 88vw, 42vw' : '(max-width: 840px) 55vw, 30vw'} />}
          </div>
          <figcaption>{section.name === 'Catalysts' && part?.selectedOptions?.[0]?.value === 'Replacement pipes' ? 'Replacement pipes' : section.name}
            {!part && <span>Stock</span>}
          </figcaption>
        </figure>;
      })}
    </div>
  </div>;
}

function SystemOptions({ system, initial, filter, preset, version }: { system: SystemBuild; initial?: SavedBuild; filter?: string; preset?: Layout; version: string }) {
  const is296 = system.model === '296';
  const has296Kit = is296 && !preset;
  const useCatalogue = system.catalogue || (is296 && !!preset);
  const [layout, setLayout] = useState<Layout>(() =>
    preset ?? system.layouts.find(item => item.name === initial?.layout && !(is296 && item.versions))
      ?? system.layouts[is296 ? 1 : 0]);
  const [choices, setChoices] = useState<Record<string, string>>(initial?.choices ?? {});
  function update296(next: ReturnType<Controls296['change']>) {
    setLayout(next.layout);
    setChoices(next.choices);
  }
  const controls296 = has296Kit ? ferrari296Controls(system, layout, choices) : undefined;
  const parts = selectedParts(layout, choices);
  const sections = activeSections(layout, choices);
  const stock = sections.filter(section => !parts.some(part => part.title === section.name)).map(section => section.name);
  if (controls296 && !controls296.activeKit) stock.push('Tailpipes');
  const puro = system.model === 'purosangue' ? purosangueAssembly(parts) : undefined;
  const selected = parts.map(part => {
    const image = capristoPartPhoto(part.handle, part.sku) ?? part.image
      ?? (part === puro?.cats ? purosanguePhotos.catalysts : undefined);
    const title = !useCatalogue && part.detail === 'Replacement pipes' && part.title !== 'Complete exhaust' ? 'Downpipes' : part.title;
    return { ...part, title, image };
  });
  function rememberSelection() {
    try {
      sessionStorage.setItem(modelKey, JSON.stringify({ model: system.model, layout: layout.name, choices, filter }));
    } catch { /* Storage is optional. */ }
  }
  return <>
    <div className={s.buildRange}>
      {useCatalogue ? <CatalogueAssembly system={system} sections={sections} selected={selected} />
        : controls296 ? <Ferrari296Assembly controls={controls296} /> : puro ? <PurosangueAssembly build={puro} />
        : layout.versions && system.model !== '812' ? <V8Assembly model={system.model} layout={layout} selected={selected} />
        : <FerrariAssembly model={system.model} selected={selected} />}
      <BuildControls>
        {controls296 ? <Ferrari296Options controls={controls296} onChange={update296} /> : <>
        {!preset && system.layouts.length > 1 && <BuildSection initiallyOpen
          title={layout.versions ? 'Vehicle version' : 'System type'} selection={layout.name}>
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
          <p>{layout.versions ? 'Choose the version of your car to see the parts that fit.'
            : layout === system.layouts[0] ? 'Choose a full exhaust with your preferred downpipes.'
            : 'Keep the factory rear exhaust and change only the downpipes.'}</p>
        </BuildSection>}
        {sections.map((section, index) => <SectionOptions key={layout.name + section.name} section={section}
          initiallyOpen={index === 0}
          sku={parts.find(part => part.title === section.name)?.sku}
          onSelect={sku => {
            setChoices(current => ({ ...current, [section.name]: sku }));
          }} />)}
        </>}
      </BuildControls>
    </div>
    <Summary stock={stock} model={(system.catalogue ? '' : 'Ferrari ') + (layout.versions && !version ? (system.model === 'f430' ? layout.name : system.name + ' · ' + layout.name) : system.name) + version}
      selected={selected}
      total={partsTotal(selected)} rememberSelection={rememberSelection} />
  </>;
}

export function CapristoSystem({ parts, systems, versions }: { parts: SystemParts; systems: SystemBuild[]; versions: { slug: string; name: string }[] }) {
  const params = useSearchParams();
  const make = params.get('make');
  const match = make ? matchingSystem(systems, make, params.get('model') ?? '', params.getAll('version')) : null;
  const modelFilter = match?.model;
  const labels = versions.filter(option => modelFilter && params.getAll('version').includes(option.slug)).map(option => option.name);
  const preset = match?.preset;
  const [saved, setSaved] = useState<SavedBuild>();
  const restored = saved?.filter === modelFilter && (!preset || preset.name === saved?.layout) ? saved : undefined;
  const current = systems.find(item => item.model === (modelFilter ?? restored?.model));
  const version = current?.model === '296'
    ? ' ' + (preset?.name ?? (labels.join(' / ') || 'GTB / GTS'))
    : labels.length ? ' · ' + labels.join(' / ') : '';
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

  const finderRef = useBuilderFinder(systems, current, !make || !!match);
  if (make && !match) return null;
  return <section ref={finderRef} id="build-your-system" className={s.builder} aria-labelledby="system-title">
    <div className={s.heading}>
      <h2 id="system-title">Build your system</h2>
      <p>{current ? (current.catalogue ? '' : 'Ferrari ') + current.name : 'Ferrari 12Cilindri'}{version || (preset && ' · ' + preset.name)}</p>
    </div>
    {current ? <SystemOptions key={current.model + (preset?.name ?? '') + (restored ? '-restored' : '')}
      preset={preset} system={current} filter={modelFilter} initial={restored} version={version} />
      : <TwelveCilindri parts={parts} version={version} />}
  </section>;
}
