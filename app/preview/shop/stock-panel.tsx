'use client';

import { useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpRight, Search, X } from '@/components/icons';
import { MenuLogo } from '@/components/shop-menu-cards';
import { limitedStock } from '@/lib/shop-navigation';
import { CatalogueHeader } from '@/app/shop/catalogue-header';
import { revealSelection } from '@/app/shop/category-preview';
import listing from '@/app/shop/vehicle-results.module.css';
import { ProductListing } from '@/app/shop/product-listing';
import { FinderFields, useFinderVisibility } from '../finder/vehicle-form';
import { label } from '@/lib/shop/taxonomy';
import { lxpCategories, lxpCategoryOf } from '@/lib/shop/lxp-categories';
import { previewStockLinks, stockLinks } from './navigation';
import { stockSelection, type StockCard } from '@/lib/shop/stock-catalogue';
import finder from '../finder/finder.module.css';
import shop from '../novitec-shop/preview.module.css';
import search from './shop-entry.module.css';
import styles from './stock-panel.module.css';

type FinderHandle = { pending?: { make: string; model: string } };
type Props = { featuredMakes: readonly string[]; stockProducts: StockCard[]; usedStockProducts: StockCard[]; stockFailed: boolean };

export function StockPanel({ featuredMakes, stockProducts, usedStockProducts, stockFailed }: Props) {
  const router = useRouter();
  const finderRef = useRef<FinderHandle>(null);
  const params = useSearchParams();
  const path = usePathname();
  const group = previewStockLinks.find(item => item.key === params.get('stock_group'))?.key ?? 'all';
  const query = params.get('q') ?? '';
  const selection = useMemo(() => stockSelection(group, stockProducts, usedStockProducts, params),
    [group, stockProducts, usedStockProducts, params]);
  const { products, fitments, vehicleMakes } = selection;

  function change(values: Record<string, string>, replace = false) {
    const next = new URLSearchParams(params);
    next.delete('page');
    next.delete('show');
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const href = path + (next.size ? '?' + next : '');
    if (replace) window.history.replaceState(null, '', href);
    else window.history.pushState(null, '', href);
  }

  const single = (key: string) => params.getAll(key).length === 1 ? params.get(key) ?? '' : '';
  const make = single('make');
  const model = single('model');
  const initial = [make, model && !fitments.modelByGeneration?.[model] ? make + '-' + model : model, single('upgrade')];
  const filters = { supplier: '', brand: '', category: '', upgrade: '', min_price: '', max_price: '' };
  function switchGroup(key: string) {
    if (key === group) return;
    change({ ...filters, ...finderRef.current?.pending, stock_group: key === 'all' ? '' : key });
    const parts = document.getElementById('parts');
    if (parts && parts.getBoundingClientRect().top < 0) {
      parts.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  const pills = <div className={listing.categoryPills} role="group" aria-label="Stock collections">
    {stockLinks(stockFailed ? undefined : selection.counts).map(item => <button key={item.key} type="button"
      aria-pressed={group === item.key} ref={group === item.key ? revealSelection : undefined}
      onClick={() => switchGroup(item.key)}>{item.label}</button>)}
  </div>;

  const searchField = <div className={search.searchWrap}>
    <form className={search.search} role="search" onSubmit={event => {
      event.preventDefault();
      document.getElementById('parts')?.scrollIntoView();
    }}>
      <Search size={18} aria-hidden />
      <input type="search" aria-label="Search in-stock parts" placeholder="Search in-stock parts…" value={query}
        onChange={event => change({ q: event.target.value }, true)} />
      {query && <button type="button" aria-label="Clear stock search" onClick={() => change({ q: '' }, true)}><X size={16} /></button>}
    </form>
  </div>;

  return <article className={shop.page}>
    <CatalogueHeader inStock searchField={searchField}>
      {!stockFailed && products.length > 0 && <StockFinder key={JSON.stringify([group, params.getAll('make'), params.getAll('model'), initial[2]])}
        selection={selection} initial={initial} finderRef={finderRef}
        onApply={(make, model, upgrade) => {
          change({ ...filters, make, model, upgrade });
          document.getElementById('parts')?.scrollIntoView();
        }} />}
    </CatalogueHeader>
    {!products.length && <div className={styles.emptyTools}>{pills}</div>}
    {stockFailed ? <div className={styles.empty} role="status">
      <p>Stock availability couldn’t be loaded.</p><button onClick={() => router.refresh()}>Try again</button>
    </div> : products.length ? <ProductListing key={group} stock={{ pills, vehicleMakes }} catalogue products={products}
      fitments={fitments} availability={{}} programme="In Stock" featuredMakes={featuredMakes} />
      : group === 'urban' ? <div className={styles.urbanEnquiry}>
        <div className={styles.urbanLogo}><MenuLogo item={limitedStock} /></div>
        <h2>URBAN kit enquiries</h2>
        <p>Contact our team to check availability, vehicle compatibility and what’s included.</p>
        <Link href="/contact?programme=URBAN%20Automotive">Enquire about the kits <ArrowUpRight size={16} aria-hidden /></Link>
      </div> : <p className={styles.empty} role="status">
        {group === 'used' ? 'No used OEM parts are currently in stock.' : group === 'new' ? 'No new parts are currently in stock.' : 'No parts are currently in stock.'}
      </p>}
  </article>;
}

function StockFinder({ selection, initial, finderRef, onApply }: {
  selection: ReturnType<typeof stockSelection>;
  initial: string[];
  finderRef: Ref<FinderHandle>;
  onApply: (make: string, model: string, category: string) => void;
}) {
  const ref = useFinderVisibility();
  const [[make, model, category], setValues] = useState(initial);
  const { products, vehicleMakes } = selection;
  const makes = vehicleMakes.map(key => ({ key, name: label(key) })).sort((a, b) => a.name.localeCompare(b.name));
  const models = selection.models.filter(car => car.make === make).map(car => ({ key: car.slug, name: car.name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
  const categories = lxpCategories.filter(option => products.some(item =>
    (!make || item.fittedModels.includes(make)) && (!model || item.models.some(car => car.slug === model))
    && lxpCategoryOf(item).slug === option.slug)).map(({ slug, name }) => ({ key: slug, name }));

  function choose(index: number, key: string) {
    if (index === 0) {
      setValues([key, '', '']);
      return selection.models.some(car => car.make === key) ? 1 : -1;
    }
    setValues(index === 1 ? [make, key, ''] : [make, model, key]);
    return -1;
  }

  // A pending finder choice overrides the URL only if edited. Otherwise keep
  // every make and model selected in the multi-select sidebar.
  useImperativeHandle(finderRef, () => ({
    pending: make !== initial[0] || model !== initial[1] ? { make, model } : undefined,
  }), [make, model, initial]);
  return <div ref={ref} className={finder.finder} data-catalogue="compact">
    <div className={finder.catalogueIntro}>
      <h2 className={finder.catalogueTitle}>Shop by vehicle</h2>
      <p>Find parts in stock for your car.</p>
    </div>
    <FinderFields select={choose} onCurrent={() => onApply(make, model, category)} fields={[
      { name: 'Make', key: make, options: makes, all: 'All makes', allowAll: true },
      { name: 'Model', key: model, options: models, all: 'All models', allowAll: true },
      { name: 'Category', key: category, options: categories, all: 'All categories', allowAll: true },
    ]} />
  </div>;
}
