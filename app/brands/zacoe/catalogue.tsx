'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ActionArrow } from '@/components/action-arrow';
import { ChevronDown } from '@/components/icons';
import { zacoeBrandPath, filterZacoeKits, zacoeEnquiryHref, zacoeKitImage, zacoeKits, zacoeSelection, zacoeModel, type ZacoeKit, type ZacoeSelection } from '@/lib/shop/zacoe-range';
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
  const router = useRouter();
  const vehicle = makeScope && modelScope ? zacoeModel(makeScope, modelScope) : undefined;
  const programmes = vehicle && vehicle.kits.length > 1 ? vehicle.kits : [];
  const selection = zacoeSelection(makeScope ?? '', vehicle?.model ?? '',
    programmes.length ? params.get('version') ?? params.get('kit') ?? '' : '');
  const { make, model, type } = selection;
  const modelOptions = [...new Map(zacoeKits.filter(kit => kit.make === make).map(kit => [kit.model, kit.modelName])).entries()];
  const results = filterZacoeKits(selection);
  function update(field: keyof ZacoeSelection | 'clear', value = '') {
    const href = field === 'clear' ? zacoeBrandPath()
      : field === 'make' ? zacoeBrandPath(value)
      : zacoeBrandPath(make, field === 'model' ? value : model);
    router.push(href + (field === 'type' && value ? '?version=' + value : ''), { scroll: false });
  }

  return <div className={s.catalogue} data-catalogue-brand="zacoe">
    <div className={s.sticky}>
      <div className={s.filters} role="group" aria-label="Find your vehicle">
        <label><span>Make</span><select value={make} onChange={event => update('make', event.target.value)}>
          <option value="">All makes</option>{makeOptions.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select><ChevronDown size={15} aria-hidden /></label>
        <label><span>Model</span><select disabled={!make} value={model} onChange={event => update('model', event.target.value)}>
          <option value="">All models</option>{modelOptions.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select><ChevronDown size={15} aria-hidden /></label>
        {programmes.length > 1 && <label><span>Programme</span><select value={type} onChange={event => update('type', event.target.value)}>
          <option value="">All programmes</option>{programmes.map(({type: key}) => <option key={key} value={key}>{typeName[key]}</option>)}
        </select><ChevronDown size={15} aria-hidden /></label>}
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
