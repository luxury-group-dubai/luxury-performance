'use client';

import Link from 'next/link';
import { ArrowRight, Check, ChevronDown } from '@/components/icons';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { categoryHref } from '@/lib/shop/category-pages';
import { vehicleFinderHref, vehicleManufacturers, type VehicleChoices } from '../shop/vehicle-navigation';
import s from './finder.module.css';

type Vehicle = { make: string; model: string; body?: string };
type Props = {
  models: VehicleChoices;
  current?: Vehicle;
  category?: string;
  supplier?: string;
  compactMobile?: boolean;
  hideFloatingContacts?: boolean;
  onShowCurrent?: () => void;
};

export function useFinderVisibility(enabled = true) {
  const finder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = finder.current;
    if (!enabled || !node) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute('data-in-view', entry.isIntersecting);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      node.removeAttribute('data-in-view');
    };
  }, [enabled]);

  return finder;
}

export function VehicleFinder({ models, current, category, supplier, compactMobile, hideFloatingContacts = false, onShowCurrent }: Props) {
  const finder = useFinderVisibility(hideFloatingContacts);
  return <div ref={finder} className={s.finder} data-catalogue={compactMobile ? "compact" : ""}>
    <div className={s.catalogueIntro}>
      <h2 className={s.catalogueTitle}>{supplier ? 'Find your car' : 'Shop by vehicle'}</h2>
      <p>{supplier ? 'See compatible parts.' : 'Find parts that fit your car.'}</p>
    </div>
    <VehicleForm models={models} current={current} category={category} supplier={supplier} onShowCurrent={onShowCurrent} />
  </div>;
}

function VehicleForm({ models, current, category, supplier, onShowCurrent }: Props) {
  const [{ make, model, body }, setDraft] = useState<Vehicle>(current ?? { make: '', model: '' });
  const makes = vehicleManufacturers(models);
  const cars = models[make] || [];
  const car = cars.find(item => item.slug === model);
  const variants = car?.variants || [];
  const byVehicle = !supplier && !category;
  const allowsAllVersions = (slug: string) => byVehicle || (supplier !== 'novitec' && make === 'lamborghini' && slug === 'huracan');
  const href = car && (!variants.length || body || allowsAllVersions(model))
    ? vehicleFinderHref(make, car, body, supplier) : undefined;
  const isCurrent = href && current && current.make === make && current.model === model && current.body === body;
  const fields = [
    { name: 'Make', key: make, options: makes },
    { name: 'Model', key: model, options: cars.map(item => ({ key: item.slug, name: item.name })) },
    { name: 'Version', key: body, options: variants.map(item => ({
      key: item.body!,
      name: supplier === 'novitec' && make === 'lamborghini' && item.body === 'original'
        ? 'Original ' + car?.name : make !== 'rolls_royce' && car && item.name.startsWith(car.name + ' ') ? item.name.slice(car.name.length + 1) : item.name,
    })) },
  ];

  function choose(index: number, key: string) {
    if (index === 0) setDraft({ make: key, model: '' });
    if (index === 1) setDraft({ make, model: key });
    if (index === 2) setDraft({ make, model, body: key || undefined });
    const next = !key ? -1 : index === 0 ? 1 : index === 1 && !allowsAllVersions(key) && cars.find(item => item.slug === key)?.variants?.length ? 2 : -1;
    return next;
  }

  if (!makes.length) return <Link className={s.primary} href="/vehicles">Browse vehicles <ArrowRight size={19}/></Link>;
  return <FinderFields fields={fields.map((item, i) => ({
    ...item, all: ['All makes', 'All models', 'All versions'][i],
    allowAll: !!category || (i === 2 && !!car && allowsAllVersions(model)),
    showAll: !!car && i === 2 && !variants.length,
  }))} select={choose} href={category ? categoryHref(category, make, model, body) + '#parts' : isCurrent ? undefined : href}
    prefetch={category ? false : undefined} onCurrent={isCurrent ? onShowCurrent : undefined}
    requiredField={!make ? 0 : !model ? 1 : 2} />;
}

type FinderField = {
  name: string; key?: string; options: { key: string; name: string }[];
  all: string; allowAll: boolean; showAll?: boolean;
};

export function FinderFields({ fields, select, href, prefetch, onCurrent, onNavigate, requiredField = 0 }: {
  fields: FinderField[];
  select: (index: number, key: string) => number;
  href?: string;
  prefetch?: boolean;
  onNavigate?: (event: { preventDefault(): void }, href: string) => void;
  onCurrent?: () => void;
  requiredField?: number;
}) {
  const [{ field, closing }, setMenu] = useState({ field: -1, closing: -1 });
  const setField = useCallback((next: number) => {
    setMenu(menu => menu.field === next ? menu : { field: next, closing: menu.field });
  }, []);
  const root = useRef<HTMLDivElement>(null);
  // The standalone homepage finder can be near either edge after scrolling.
  useLayoutEffect(() => {
    if (field < 0 || !root.current?.closest('#shop-by-vehicle')) return;
    const trigger = root.current.querySelector<HTMLButtonElement>('button[aria-expanded="true"]');
    const options = trigger?.nextElementSibling;
    if (!trigger || !(options instanceof HTMLElement)) return;
    const { top, bottom } = trigger.getBoundingClientRect();
    const header = document.querySelector('.site-header')?.clientHeight ?? 0;
    const above = top - header;
    const below = window.innerHeight - bottom;
    options.toggleAttribute('data-below', below > above);
    options.style.setProperty('--menu-space', `${Math.max(above, below) - 16}px`);
  }, [field]);

  function focusField(index: number) {
    root.current?.querySelectorAll<HTMLButtonElement>('button[aria-expanded]')[index]?.focus({ preventScroll: true });
  }
  function choose(index: number, key: string) {
    const next = select(index, key);
    setField(next);
    requestAnimationFrame(() => focusField(next < 0 ? index : next));
  }

  useEffect(() => {
    if (field < 0) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) {
        setField(-1);
      }
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [field, setField]);

  return <div className={s.fields} ref={root}
    onKeyDown={event => {
      if (event.key === 'Escape' && field >= 0) {
        event.preventDefault();
        focusField(field);
        setField(-1);
      }
    }}
    onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setField(-1); }}>
    {fields.map(({ name, key, options, all, allowAll, showAll }, i) => {
      const value = options.find(item => item.key === key)?.name;
      const display = value || (allowAll || showAll ? all : 'Select');
      return <div key={name} className={s.field}>
        <button type="button" className={s.select} aria-label={name + ': ' + display}
          aria-expanded={field === i} disabled={!options.length} onClick={() => setField(field === i ? -1 : i)}>
          <span>
            <span className={s.fieldLabel}>{name}</span>
            {display}
          </span>
          <ChevronDown size={17} aria-hidden />
        </button>
        {(field === i || closing === i) && <div className={s.options} data-lenis-prevent
          inert={closing === i}
          onAnimationEnd={event => {
            if (closing === i && event.target === event.currentTarget) {
              setMenu(menu => menu.closing === i ? { ...menu, closing: -1 } : menu);
            }
          }}>
          {allowAll && <button type="button" onClick={() => choose(i, '')}>
            {all}{!key && <Check size={15} aria-hidden />}
          </button>}
          {options.map(item => <button key={item.key} type="button" onClick={() => choose(i, item.key)}>
            {item.name}{item.key === key && <Check size={15} aria-hidden />}
          </button>)}
        </div>}
      </div>;
    })}
    {href
      ? <Link className={s.primary} prefetch={prefetch} href={href}
          onNavigate={onNavigate ? event => onNavigate(event, href) : undefined}>Find parts <ArrowRight size={19}/></Link>
      : <button type="button" className={s.primary} onClick={onCurrent ?? (() => setField(requiredField))}>
          Find parts <ArrowRight size={19}/>
        </button>}
  </div>;
}
