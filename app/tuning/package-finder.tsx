'use client';

import Image from 'next/image';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import Link from 'next/link';
import { useMemo, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react';
import { ActionArrow } from '@/components/action-arrow';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { ActionLabel } from '@/components/action-label';
import { ArrowUpRight, Check, ChevronRight, Info, Search, X } from '@/components/icons';
import { contact } from '@/lib/content';
import { modelAnchor, resolveTuningModel, tuningPath, type Make, type Selection } from './tuning-path';
import profiles from '../vehicles/model-profiles.json';
import { CurrencyMark, PriceText } from '@/components/shop/money-amount';
import { ProductSelect } from '@/components/shop/product-select';
import { displayEngine, engineOptions, enginePillLabel, groupSharedPackages, type Match, type Engine, type Model, type Package } from './engine-options';
import s from './packages.module.css';

const featured = [
  ['ferrari', 'novitec-models/shop-profiles/296-gtb-profile-v3'],
  ['lamborghini', 'novitec-models/shop-profiles/huracan-sto-profile-v3'],
  ['porsche', 'brand-models/' + profiles['porsche/911']],
  ['bmw', 'brand-models/' + profiles['bmw/m4']],
];
const format = new Intl.NumberFormat('en-US');
const count = (n: number, unit: string) => format.format(n) + ' ' + unit + (n === 1 ? '' : 's');
const normal = (text: string) => text.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
const whatsapp = (message: string) => contact.whatsapp + '?text=' + encodeURIComponent(message);

function Choice({ to, children, className }: { to: Selection; children: ReactNode; className?: string }) {
  return <Link href={tuningPath(to)} prefetch={false} className={className}>{children}</Link>;
}

const tuningMarks: Record<string, string> = {
  bugatti: 'bugatti-logo.svg',
  cupra: 'cupra-logo.svg',
  fiat: 'fiat-logo.svg',
  'land-rover': 'land-rover-logo.svg',
  maserati: 'maserati-logo.png',
};

export function Emblem({ make, large }: { make: Pick<Make, 'slug' | 'name'>; large?: boolean }) {
  const { slug, name } = make;
  const key = slug === 'mercedes-amg' ? 'mercedes' : slug === 'vw' ? 'volkswagen' : slug.replaceAll('-', '_');
  const mark = slug === 'dodge' ? '/brand/valvetronic-vehicles/dodge-clean.svg'
    : tuningMarks[slug] && '/brand/tuning-vehicles/' + tuningMarks[slug];
  return <span className={s.emblem} aria-hidden="true" data-mark={slug}>
    {mark
      ? <Image src={mark} alt="" width={40} height={40} unoptimized />
      : <ManufacturerLogo make={key} name={name} preferEmblem emblemSizes={large ? "200px" : "48px"} />}
  </span>;
}

function Row({ to, title, detail }: { to: Selection; title: string; detail: string }) {
  return <Choice to={to} className={s.row}>
    {to.make && <Emblem make={to.make} />}
    <span><strong>{title}</strong><small>{detail}</small></span><ChevronRight size={17} />
  </Choice>;
}

function Directory({ makes }: { makes: Make[] }) {
  const cars = featured.map(([slug, image]) => ({ make: makes.find(m => m.slug === slug)!, image }));
  return <>
    <div className={s.featured}>
      {cars.map(({ make, image }) => <Choice key={make.slug} className={s.car} to={{ make }}>
        <span className={s.profile}><SelectorCarCutout src={'/images/' + image + '.webp'} sizes="(max-width: 760px) 46vw, 24vw" /></span>
        <span className={s.carName}><Emblem make={make} />{make.name}<ArrowUpRight size={19} /></span>
      </Choice>)}
    </div>
    <h3 className={s.subhead}>All makes <span>{makes.length}</span></h3>
    <div className={s.grid}>
      {makes.map(make => <Row key={make.slug} to={{ make }} title={make.name} detail={count(make.models.length, 'model')} />)}
    </div>
  </>;
}

function enginePills(names: string[]) {
  const families = [...new Set(names.map(name => name.split(' · ')[0]))];
  const byFamily = families.length > 1;
  return {
    values: byFamily ? families : [...new Set(names)],
    valueFor: (name: string) => byFamily ? name.split(' · ')[0] : name,
  };
}

function ModelHeading({ make, model, total, engines, selected, onSelect }: {
  make: Make;
  model: Model;
  total: number;
  engines: string[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return <>
    <div className={s.groupTitle}>
      <h2 id={'group-' + modelAnchor(model)}>{make.name} {model.name}</h2>
      <span aria-live="polite">{count(total, 'package')}</span>
    </div>
    {engines.length > 1 && <div className={s.pills} role="group" aria-label={model.name + ' engines'}>
      {['', ...engines].map(engine => <button key={engine} type="button"
        aria-pressed={engine === selected} onClick={() => onSelect(engine)}>
        {engine ? enginePillLabel(engine, model.name) : 'All engines'}
      </button>)}
    </div>}
  </>;
}

function Results({ make, model, selected, generation }: { make: Make; model?: Model; selected: string; generation: string }) {
  const [query, setQuery] = useState('');
  const [modelQuery, setModelQuery] = useState('');
  const options = useMemo(() => (model ? [model] : make.models).flatMap(car =>
    engineOptions(car, make.slug).map(option => ({ ...option, model: car }))), [make, model]);
  const large = !!model && options.length > 6;
  const generations = large ? [...new Set(options.map(option => option.generation).filter(Boolean))].sort() : [];
  const active = model && options.find(option => selected && (option.name === selected || option.original.some(e => e.name === selected)));
  const code = large && generations.length > 1 && generations.includes(generation) &&
    (!active || active.generation === generation) ? generation : '';
  const available = options.filter(option => !code || option.generation === code);
  const pills = enginePills(model ? available.map(option => option.name) : []);
  const family = active ? pills.valueFor(active.name) : pills.values.includes(selected) ? selected : '';
  const variants = family ? available.filter(option => pills.valueFor(option.name) === family) : available;
  const choices = [{ label: 'All specifications', value: '' }, ...(large ? variants : []).map(option => ({
    label: displayEngine(option.name), value: option.name,
  }))];
  function filter(engine: string, series = code) {
    const url = new URL(window.location.href);
    if (engine) url.searchParams.set('engine', engine);
    else url.searchParams.delete('engine');
    if (series) url.searchParams.set('generation', series);
    else url.searchParams.delete('generation');
    url.searchParams.delete('q');
    url.hash = model ? modelAnchor(model) : 'packages';
    window.history.replaceState(null, '', url);
    window.dispatchEvent(new Event('tuningchange'));
    setQuery('');
    setModelQuery('');
  }

  const words = (model ? query : modelQuery).split(/\s+/).map(normal).filter(Boolean);
  const matches = (active ? [active] : variants).flatMap(option => {
    const engine = option.original.find(item => item.name === selected) ?? option;
    return engine.packages.filter(pkg => {
      if (!words.length) return true;
      // The legacy import inferred "Track only" even from motorsport spark plugs.
      const scope = pkg.scope.filter(item => item !== 'Track only');
      const details = normal([make.name, option.model.name, engine.name, engine.legacyModel, pkg.sku, pkg.ps, pkg.nm, pkg.vMax, ...scope,
        ...(pkg.included ?? []), ...(pkg.optional ?? []), ...(pkg.conditions ?? [])].join(' '));
      return words.every(word => details.includes(word));
    }).map(pkg => ({ engine, pkg, model: option.model }));
  });

  const grouped = groupSharedPackages(matches);
  return <>
    <ModelLinks make={make} model={model} query={modelQuery} onQuery={setModelQuery}
      matched={new Set(matches.map(match => match.model))} />
    <div className={s.summary}>
      {!model && <strong role="status">{count(grouped.length, 'package')}</strong>}
      <span>Estimated outputs. Our Dubai team can confirm fitment, hardware and availability.</span>
    </div>
    {model && <section className={s.group} aria-labelledby={'group-' + modelAnchor(model)}>
      <ModelHeading make={make} model={model} total={grouped.length} engines={pills.values}
        selected={family} onSelect={value => filter(value)} />
      {large && <div className={s.filters}>
        {generations.length > 1 && <ProductSelect label="Generation" value={code}
          choices={[{ label: 'All generations', value: '' }, ...generations.map(value => ({ value, label: value }))]}
          onChange={series => filter('', series)} />}
        {variants.length > 1 && <ProductSelect label="Specification" value={active?.name ?? ''} choices={choices}
          onChange={value => filter(value || family)} />}
        <label className={s.search}><Search size={19} />
          <input type="text" aria-label="Search packages" placeholder="Search engine or LXP code" value={query} onChange={e => setQuery(e.target.value)} />
          {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={19} /></button>}
        </label>
      </div>}
      {make.slug === 'mclaren' && <p className={s.context}>Availability varies by model.</p>}
      <EngineGroups make={make} matches={grouped} />
    </section>}
    {!matches.length && <p className={s.context}>No matching packages. <button type="button" onClick={() => filter('', '')}>Clear filters</button></p>}
    {!model && <PackageGroups key={modelQuery} make={make} matches={grouped} />}
  </>;
}

function PackageGroups({ make, matches }: { make: Make; matches: Match[] }) {
  const groups = new Map<Model, Match[]>();
  for (const match of matches) {
    const group = groups.get(match.model);
    if (group) group.push(match);
    else groups.set(match.model, [match]);
  }

  return <div className={s.groups}>
    {Array.from(groups).map(([model, items]) =>
      <ModelGroup key={model.name} make={make} model={model} items={items} />
    )}
  </div>;
}

function ModelGroup({ make, model, items }: { make: Make; model: Model; items: Match[] }) {
  const [selected, setSelected] = useState('');
  const pills = enginePills(items.map(item => item.engine.name));
  const visible = selected ? items.filter(({ engine }) => pills.valueFor(engine.name) === selected) : items;
  return <section className={s.group} aria-labelledby={'group-' + modelAnchor(model)}>
    <ModelHeading make={make} model={model} total={visible.length} engines={pills.values}
      selected={selected} onSelect={setSelected} />
    <EngineGroups make={make} matches={visible} />
  </section>;
}

function EngineIcon() {
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 4h7m-3.5 0v3M1.5 10v7m0-3.5H5" />
    <path d="M5 10h2l2-3h7a1 1 0 0 1 1 1v3h2l1.5-2h2v9h-2L19 16h-2v2a1 1 0 0 1-1 1h-6l-3-3H5z" />
  </svg>;
}

function packageAmount(pkg: Package) {
  if (!pkg.priceAed) return '';
  const amount = format.format(pkg.priceAed);
  return pkg.priceMaxAed ? amount + ' – ' + format.format(pkg.priceMaxAed) : amount;
}

function PackagePrice({ amount, from }: { amount: string; from?: boolean }) {
  return <div className={s.price}>
    {amount ? <>
      {from && <small>From </small>}
      <CurrencyMark code="AED" /> {amount}
    </> : <small>Price on request</small>}
  </div>;
}

function EngineGroups({ make, matches }: { make: Make; matches: Match[] }) {
  if (!matches.length) return null;

  const groups = new Map<Engine, Match[]>();
  for (const match of matches) {
    const group = groups.get(match.engine);
    if (group) group.push(match);
    else groups.set(match.engine, [match]);
  }

  return <div className={s.engineRows}>
    {Array.from(groups, ([engine, items]) => {
      const [title, ...details] = displayEngine(engine.name).split(' · ');
      const stockSuffix = ' ' + engine.stock + ' PS';
      const hasStockSuffix = engine.stock && title.endsWith(stockSuffix);
      if (hasStockSuffix) details.unshift(engine.stock + ' PS stock');
      return <div key={engine.name} className={s.engineRow}>
        <div className={s.fitment}>
          <EngineIcon />
          <h3>{hasStockSuffix ? title.slice(0, -stockSuffix.length).replace(/ – stock$/, '') : title}</h3>
          {details.length > 0 && <>
            <Info size={16} aria-hidden="true" />
            <span>{details.join(' · ')}</span>
          </>}
        </div>
        <PackageCards make={make} matches={items} />
      </div>;
    })}
  </div>;
}

function PackageCards({ make, matches }: { make: Make; matches: Match[] }) {
  return <div className={s.results} data-stages={matches.length}>
    {matches.map(({ model, engine, pkg }) => {
      const car = [make.name + ' ' + model.name, displayEngine(engine.name)].filter(Boolean).join(' · ');
      const gain = engine.stock ? pkg.ps - engine.stock : 0;
      const mostPowerful = engine.packages.length > 1 && pkg.ps === Math.max(...engine.packages.map(stage => stage.ps));
      const spec = [pkg.ps + ' PS', pkg.nm && pkg.nm + (pkg.nmPlus ? '+ Nm' : ' Nm'), pkg.note, ...pkg.scope, pkg.vMax].filter(Boolean).join(' · ');
      const amount = packageAmount(pkg);
      const packageInfo = pkg.sku + ' (' + spec + ') for the ' + car;
      const message = amount
        ? 'Hi LXP, I’m interested in ' + packageInfo + ', listed ' + (pkg.priceFrom ? 'from' : 'at') + ' AED ' + amount + '. Can you confirm fitment and availability?'
        : 'Hi LXP, could you confirm fitment and send me a quote for ' + packageInfo + '?';
      const calibration = pkg.scope.includes('ECU tune');
      return <article className={s.package} key={model.name + engine.name + pkg.sku + spec}>
        <div className={s.figures}>
          <header><h4>{pkg.sku}</h4>{gain > 0 && <span>+{gain} PS</span>}</header>
          {pkg.note && <p>{pkg.note}</p>}
          {mostPowerful && <span className={s.stageLabel}>Most powerful stage</span>}
          <dl>
            <div><dt>Power</dt><dd>{format.format(pkg.ps)} <small>PS</small></dd></div>
            <div><dt>Torque</dt><dd>{pkg.nm ? <>{format.format(pkg.nm)}{pkg.nmPlus && '+'} <small>Nm</small></> : <small>On request</small>}</dd></div>
          </dl>
          {engine.stock && <div className={s.powerBar} aria-hidden="true"><i style={{ width: (engine.stock / pkg.ps * 100) + '%' }} /></div>}
        </div>
        <div className={s.hardware}>
          {(calibration || pkg.vMax || pkg.included) && <ul className={s.inclusions} aria-label="Package inclusions">
            {calibration && <li><Check size={15} aria-hidden="true" />Custom calibration of the engine software</li>}
            {pkg.vMax && <li><Check size={15} aria-hidden="true" />{pkg.vMax}</li>}
            {pkg.included?.map(line => <li key={line}><Check size={15} aria-hidden="true" />{line}</li>)}
          </ul>}
          {pkg.optional && <div className={s.options}>
            <strong>On request</strong>
            <ul>{pkg.optional.map(line => <li key={line}>{line}</li>)}</ul>
          </div>}
          {pkg.conditions?.map(line => <p key={line} className={s.condition}><PriceText text={line} /></p>)}
        </div>
        <div className={s.priceRow} data-range={pkg.priceMaxAed ? true : undefined}>
          <PackagePrice amount={amount} from={pkg.priceFrom} />
          <a href={whatsapp(message)} target="_blank" rel="noopener noreferrer" className={s.primary + ' button-primary'}>
            <ActionLabel>{amount ? 'Enquire' : 'Request a quote'}</ActionLabel>
            <span className="sr-only"> on WhatsApp</span>
            <WhatsAppIcon size={17} />
          </a>
        </div>
      </article>;
    })}
  </div>;
}

function Matches({ query, makes }: { query: string; makes: Make[] }) {
  const [limit, setLimit] = useState(24);
  const words = query.split(/\s+/).map(normal).filter(Boolean);
  const matches = [];
  for (const brand of makes) {
    for (const car of brand.models) {
      for (const engine of car.engines) {
        const name = brand.name + ' ' + car.name;
        const vehicle = normal([name, engine.name, engine.legacyModel].join(' '));
        const packages = engine.packages.filter(pkg => words.every(w => vehicle.includes(w) || normal(pkg.sku).includes(w)));
        if (packages.length) matches.push({ to: { make: brand, model: car, engine }, name, packages });
      }
    }
  }
  if (!matches.length) return <p className={s.context}>No matches. Try a model name or package code.</p>;
  return <>
    <h3 className={s.subhead}>{count(matches.length, 'result')}</h3>
    <div className={s.grid + ' ' + s.matches}>
      {matches.slice(0, limit).map(({ to, name, packages }) => <Row key={tuningPath(to)} to={to} title={name}
        detail={[to.engine.name, packages.map(pkg => pkg.sku).join(' / ')].filter(Boolean).join(' · ')} />)}
    </div>
    {matches.length > limit && <button type="button" className={s.more} onClick={() => setLimit(limit + 24)}>Show more results</button>}
  </>;
}

export function PackageFinder({ makes }: { makes: Make[] }) {
  const [query, setQuery] = useState('');
  return <section className={s.finder} tabIndex={-1} id="packages" aria-labelledby="finder-title">
    <div className={s.bar}>
      <h2 id="finder-title">Find your vehicle</h2>
      <label className={s.search}><Search size={20} />
        <input aria-label="Search tuning packages" placeholder="Search by model, engine or LXP code" type="text" value={query} onChange={event => setQuery(event.target.value)} />
        {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={20} /></button>}
      </label>
    </div>
    {normal(query) ? <Matches key={query} query={query} makes={makes} /> : <Directory makes={makes} />}
    <Help car="my car" />
  </section>;
}

function Help({ car }: { car: string }) {
  return <div className={s.help}>
    {car === 'my car' ? 'Can’t find your car?' : 'Need help choosing a package?'}
    <a className={s.secondary} target="_blank" rel="noopener noreferrer" href={whatsapp('Hi LXP, can you help me find a tuning package for ' + car + '?')}>
      <ActionLabel>WhatsApp us</ActionLabel><ActionArrow size={16} />
    </a>
  </div>;
}

// A fragment identifies a model within its make. Read it after hydration and
// on history navigation, without making every filter change a server request.
function subscribeToLocation(update: () => void) {
  window.addEventListener('hashchange', update);
  window.addEventListener('popstate', update);
  window.addEventListener('tuningchange', update);
  return () => {
    window.removeEventListener('hashchange', update);
    window.removeEventListener('popstate', update);
    window.removeEventListener('tuningchange', update);
  };
}

function currentLocation() {
  return window.location.search + window.location.hash;
}

function navigateModel(event: MouseEvent<HTMLAnchorElement>) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  if (event.currentTarget.href !== window.location.href) {
    window.history.pushState(null, '', event.currentTarget.href);
    window.dispatchEvent(new Event('tuningchange'));
  }
}

function ModelLinks({ make, model, query, onQuery, matched }: {
  make: Make;
  model?: Model;
  query: string;
  onQuery: (text: string) => void;
  matched: Set<Model>;
}) {
  const term = normal(query);
  const models = !term ? make.models : make.models.filter(item =>
    model ? normal(make.name + item.name).includes(term) : matched.has(item));

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    navigateModel(event);
    if (event.defaultPrevented) onQuery('');
  }

  return <nav className={s.modelPicker} aria-labelledby="model-picker-title">
    <div className={s.bar}>
      <h2 id="model-picker-title">Choose your model</h2>
      <label className={s.search}>
        <Search size={19} />
        <input type="text" aria-label={model ? 'Search models' : 'Search models and packages'}
          placeholder={model ? 'Search models' : 'Search by model, engine or LXP code'}
          value={query} onChange={event => onQuery(event.target.value)} />
        {query && <button type="button" aria-label="Clear model search" onClick={() => onQuery('')}><X size={19} /></button>}
      </label>
    </div>
    <div className={s.modelLinks}>
      <a href={tuningPath({ make }) + '#packages'} aria-current={!model ? 'true' : undefined} onClick={navigate}>All models</a>
      {models.map(item => <a key={item.name} href={tuningPath({ make, model: item })}
        aria-current={model === item ? 'true' : undefined} onClick={navigate}>
        {item.name}
      </a>)}
      {!models.length && <span role="status">No matching models</span>}
    </div>
  </nav>;
}


export function BrandPackages({ make }: { make: Make }) {
  const location = useSyncExternalStore(subscribeToLocation, currentLocation, () => '');
  const [search, hash] = location.split('#');
  const params = new URLSearchParams(search);
  const { model, engine: previous } = resolveTuningModel(make, hash);
  const selected = params.get('engine') ?? previous?.name ?? '';
  const generation = params.get('generation') ?? '';
  const help = [make.name, model?.name, selected || (model?.engines.length === 1 ? model.engines[0].name : '')].filter(Boolean).join(' ');

  return <section id={model ? hash : 'packages'} className={s.catalogue} tabIndex={-1} aria-label={make.name + ' packages'}>
    <Results key={model?.name ?? 'all'} make={make} model={model} selected={selected} generation={generation} />
    <Help car={help} />
  </section>;
}

