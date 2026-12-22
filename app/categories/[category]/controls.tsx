'use client';

import { openDialog } from '@/lib/open-dialog';
import { useRef, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, SlidersHorizontal, X } from '@/components/icons';
import { VehicleSort } from '@/app/shop/vehicle-sort';
import { PriceRangeControls, PriceRangeInputs } from '@/components/shop/price-range';
import { FilterSidebar } from '@/app/shop/filter-sidebar';
import s from '@/app/shop/vehicle-results.module.css';

type Filters = { selected: string[]; low: number; high: number };
type Props = Filters & {
  brands: { name: string; slug: string; count: number }[];
  sort: string; count: number; floor: number; ceiling: number;
};

export function CategoryControls({ brands, sort, count, floor, ceiling, selected, low, high }: Props) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const sheet = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const current = { selected, low, high };
  const reset: Filters = { selected: [], low: floor, high: ceiling };
  const [draft, setDraft] = useState(current);
  const active = selected.length + Number(low > floor || high < ceiling);

  function toggle(filters: Filters, slug: string) {
    const values = filters.selected;
    return { ...filters, selected: values.includes(slug) ? values.filter(value => value !== slug) : [...values, slug] };
  }
  function apply(filters: Filters, order = sort) {
    const next = new URLSearchParams(params);
    for (const key of ['supplier', 'sort', 'min_price', 'max_price', 'page']) next.delete(key);
    for (const slug of filters.selected) next.append('supplier', slug);
    if (filters.low > floor) next.set('min_price', String(filters.low));
    if (filters.high < ceiling) next.set('max_price', String(filters.high));
    if (order) next.set('sort', order);
    sheet.current?.close();
    start(() => router.push(path + (next.size ? '?' + next : '') + '#parts'));
  }
  return <>
    <FilterSidebar busy={pending}>
      <div className={s.sideHead}>
        <h2><SlidersHorizontal size={15} aria-hidden /> Filters</h2>
        <button disabled={!active || pending} onClick={() => apply(reset)}>Clear filters</button>
      </div>
      <details open>
        <summary>Upgrade brand <ChevronDown size={15} aria-hidden /></summary>
        {brands.map(brand => <label key={brand.slug}>
          <input type="checkbox" checked={selected.includes(brand.slug)} disabled={pending}
            onChange={() => apply(toggle(current, brand.slug))} />
          {brand.name} <span aria-hidden>{brand.count}</span>
        </label>)}
      </details>
      {ceiling > floor && <details open>
        <summary>Price range <ChevronDown size={15} aria-hidden /></summary>
        <PriceRangeControls floor={floor} ceiling={ceiling} min={low} max={high}
          onApply={(low, high) => apply({ selected, low, high })} />
      </details>}
    </FilterSidebar>
    <div className={s.toolbar}>
      <h2 className={s.count} aria-live="polite">{pending ? 'Updating…' : count + (count === 1 ? ' part' : ' parts')}</h2>
      <button className={s.filters} aria-haspopup="dialog" onClick={() => {
        setDraft(current);
        openDialog(sheet.current);
      }}><SlidersHorizontal size={15} aria-hidden /> Filters {active > 0 && <span>{active}</span>}</button>
      <VehicleSort sort={sort} onSort={order => apply(current, order)} />
    </div>
    <dialog ref={sheet} className={s.panel} aria-label="Filters" data-lenis-prevent
      onClick={event => { if (event.currentTarget === event.target) sheet.current?.close(); }}>
      <div className={s.panelHead}>
        <h2>Filters</h2>
        <button type="button" aria-label="Close filters" onClick={() => sheet.current?.close()}><X size={20}/></button>
      </div>
      <div className={s.options}>
        <div role="group" aria-label="Upgrade brand">
          <h3>Upgrade brand</h3>
          {brands.map(brand => <button key={brand.slug} aria-pressed={draft.selected.includes(brand.slug)}
            onClick={() => setDraft(toggle(draft, brand.slug))}>{brand.name} <span>{brand.count}</span></button>)}
        </div>
        {ceiling > floor && <div>
          <h3>Price range</h3>
          <PriceRangeInputs floor={floor} ceiling={ceiling} low={draft.low} high={draft.high}
            setLow={low => setDraft({ ...draft, low })} setHigh={high => setDraft({ ...draft, high })}
            apply={() => apply(draft)} />
        </div>}
      </div>
      <div className={s.actions}>
        <button onClick={() => setDraft(reset)}>Clear all</button>
        <button onClick={() => apply(draft)}>Show parts</button>
      </div>
    </dialog>
  </>;
}
