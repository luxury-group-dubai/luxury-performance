'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ActionArrow } from '@/components/action-arrow';
import { ChevronDown } from '@/components/icons';
import { filterZacoeKits, zacoeEnquiryHref, zacoeKitImage, zacoeKits, zacoeSelection, zacoeModel, type ZacoeKit, type ZacoeSelection } from '@/lib/shop/zacoe-range';
import s from './catalogue.module.css';

const makeOptions = [...new Map(zacoeKits.map(kit => [kit.make, kit.makeName])).entries()];
const typeName = { widebody: 'Widebody kit', softkit: 'Soft kit' };

function KitCard({ kit }: { kit: ZacoeKit }) {
  const [angle, setAngle] = useState<'front' | 'rear'>('front');
  const [option, setOption] = useState('');
  return <article className={s.card}>
    <div className={s.media}>
      <Image src={zacoeKitImage(kit.id, angle)} alt={kit.title + ' – ' + angle + ' three-quarter view'} fill
        sizes="(max-width: 700px) 45vw, (max-width: 1050px) 46vw, 32vw" />
      <span className={s.kind}>{typeName[kit.type]}</span>
      <div className={s.angles} role="group" aria-label={kit.title + ' view'}>
        <button type="button" aria-pressed={angle === 'front'} onClick={() => setAngle('front')}>Front</button>
        <button type="button" aria-pressed={angle === 'rear'} onClick={() => setAngle('rear')}>Rear</button>
      </div>
    </div>
    <div className={s.copy}>
      <h3>{kit.title}</h3>
      <p>{kit.description}</p>
      <details className={s.details}>
        <summary>Kit components <ChevronDown size={15} aria-hidden /></summary>
        <ul>{kit.components.map(part => <li key={part}>{part}</li>)}</ul>
      </details>
      {kit.options && <label className={s.option}>
        <span>Configuration</span>
        <select value={option} onChange={event => setOption(event.target.value)}>
          <option value="">Discuss options</option>
          {kit.options.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>}
      <Link className={s.quote} href={zacoeEnquiryHref(kit, option)} prefetch={false}>
        Enquire for price <ActionArrow size={17} />
      </Link>
    </div>
  </article>;
}

export function ZacoeRange({ makeScope, modelScope, beforeProducts }: { makeScope?: string; modelScope?: string; beforeProducts?: ReactNode } = {}) {
  const params = useSearchParams();
  const fixedModel = makeScope && modelScope ? zacoeModel(makeScope, modelScope)?.model : undefined;
  const selection = zacoeSelection(makeScope ?? params.get('make') ?? '', fixedModel ?? params.get('model') ?? '', params.get('version') ?? params.get('kit') ?? '');
  const { make, model, type } = selection;
  const modelOptions = [...new Map(zacoeKits.filter(kit => kit.make === make).map(kit => [kit.model, kit.modelName])).entries()];
  const typeOptions = [...new Set(filterZacoeKits({ make, model, type: '' }).map(kit => kit.type))];
  const results = filterZacoeKits(selection);
  function update(field: keyof ZacoeSelection | 'clear', value = '') {
    // Use the current URL, not the previous render's closure: fast successive
    // selections must retain the model selected just before the kit type.
    const query = new URLSearchParams(window.location.search);
    const current = zacoeSelection(makeScope ?? query.get('make') ?? '', fixedModel ?? query.get('model') ?? '', query.get('version') ?? query.get('kit') ?? '');
    const next = field === 'clear' ? { make: makeScope ?? '', model: fixedModel ?? '', type: '' }
      : field === 'make' ? { make: value, model: '', type: '' }
      : field === 'model' ? { ...current, model: value, type: '' }
      : { ...current, type: value };
    const valid = zacoeSelection(makeScope ?? next.make, fixedModel ?? next.model, next.type);
    query.delete("version");
    for (const [key, selected] of [['make', valid.make], ['model', valid.model], ['kit', valid.type]]) {
      if (selected) query.set(key, selected);
      else query.delete(key);
    }
    const href = window.location.pathname + (query.size ? '?' + query : '') + window.location.hash;
    if (href !== window.location.pathname + window.location.search + window.location.hash) window.history.pushState(null, '', href);
  }

  return <div className={s.catalogue} data-catalogue-brand="zacoe">
    <div className={s.sticky}>
      <div className={s.filters} role="group" aria-label="Find your vehicle">
        <label><span>Make</span><select disabled={!!makeScope} value={make} onChange={event => update('make', event.target.value)}>
          <option value="">All makes</option>{makeOptions.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select><ChevronDown size={15} aria-hidden /></label>
        <label><span>Model</span><select disabled={!make || !!fixedModel} value={model} onChange={event => update('model', event.target.value)}>
          <option value="">All models</option>{modelOptions.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select><ChevronDown size={15} aria-hidden /></label>
        <label><span>Programme</span><select value={type} onChange={event => update('type', event.target.value)}>
          <option value="">All kits</option>{typeOptions.map(key => <option key={key} value={key}>{typeName[key]}</option>)}
        </select><ChevronDown size={15} aria-hidden /></label>
      </div>
    </div>
    {beforeProducts}
    <section id="parts" className={s.results} aria-labelledby="zacoe-parts">
      <div className={s.heading}>
        <div><h2 id="zacoe-parts">Explore the range</h2><p role="status">{results.length} {results.length === 1 ? 'programme' : 'programmes'}</p></div>
        {(make || model || type) && <button type="button" onClick={() => update('clear')}>Clear filters</button>}
      </div>
      <div className={s.grid}>{results.map(kit => <KitCard key={kit.id} kit={kit} />)}</div>
      <p className={s.note}>Our team will confirm the exact kit specification, fitment, pricing and lead time before ordering. Some widebody installations may require bodywork modifications.</p>
    </section>
  </div>;
}
