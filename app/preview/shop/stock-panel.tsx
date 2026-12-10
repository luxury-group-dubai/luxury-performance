'use client';
import { useShopParams as useSearchParams } from '@/components/shop/use-shop-params';

import { PriceRangeControls } from '@/components/shop/price-range';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, X } from 'lucide-react';
import { FilterAccordion, PillFilter } from '@/components/filter-accordion';
import { MenuLogo } from '@/components/shop-menu-cards';
import { limitedStock, vehicleMenu } from '@/lib/shop-navigation';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ProductImagePlaceholder } from '@/components/shop/product-image-placeholder';
import { categoryOf, label, supplierOf, suppliers, tagsFor } from '@/lib/shop/taxonomy';
import { isUsedPart, wheelGroupSize, wheelGroupUnit } from '@/lib/shop/used-parts';
import type { CatalogProduct } from '@/lib/shop/types';
import { stockBrowseHref } from '@/lib/shop/routes';
import type { StockProduct } from './stock-data';
import styles from './stock-panel.module.css';

const groups = [{ key: 'all', name: 'ALL' }, { key: 'used', name: 'USED OEM PARTS' }, { key: 'urban', name: 'URBAN KITS' }];
const unique = (values: string[]) => [...new Set(values)].sort((a, b) => label(a).localeCompare(label(b)));
// Older used-part listings lack vehicle tags. Only infer the manufacturer
// explicitly named in their title; model/variant compatibility stays unguessed.
const stockMakes = (product: CatalogProduct) => {
  const tagged = tagsFor(product, 'make');
  if (tagged.length || !isUsedPart(product)) return tagged;
  const title = product.title.toLowerCase().replace(/[-–—]/g, ' ');
  return vehicleMenu.flatMap(item => {
    const make = new URLSearchParams(item.href.split('?')[1]).get('make')!;
    const name = (make === 'mercedes' ? 'Mercedes' : item.name).toLowerCase().replace(/[-–—]/g, ' ');
    return title.includes(name) ? [make] : [];
  });
};
const brandName = (value: string) => suppliers.find(supplier => supplier.slug === value)?.name ?? label(value);

export function StockPanel({ products, usedProducts, failed, search, onClearSearch }: { products: StockProduct[]; usedProducts: StockProduct[]; failed: boolean; search: string; onClearSearch: () => void }) {
  const router = useRouter();
  const params = useSearchParams();
  const group = groups.some(item => item.key === params.get('stock_group')) ? params.get('stock_group')! : 'all';
  const make = params.get('make') || '';
  const model = params.get('model') || '';
  const brand = params.get('brand') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || '';
  const scoped = group === 'used' ? usedProducts : group === 'urban' ? products.filter(product => supplierOf(product) === 'urban') : products;
  const makes = unique(scoped.flatMap(stockMakes));
  const byMake = scoped.filter(product => !make || stockMakes(product).includes(make));
  const models = unique(byMake.flatMap(product => tagsFor(product, 'model')));
  const byVehicle = byMake.filter(product => !model || tagsFor(product, 'model').includes(model));
  const brands = unique(byVehicle.map(supplierOf));
  const byBrand = byVehicle.filter(product => !brand || supplierOf(product) === brand);
  const categories = unique(byBrand.map(categoryOf));
  const prices = scoped.map(product => Number(product.priceRange.minVariantPrice.amount));
  const floor = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const ceiling = prices.length ? Math.ceil(Math.max(...prices)) : floor;
  const priceBound = (key: string, fallback: number) => {
    const raw = params.get(key);
    const value = raw ? Number(raw) : fallback;
    return Number.isFinite(value) ? Math.min(ceiling, Math.max(floor, Math.round(value))) : fallback;
  };
  const minPrice = priceBound('min_price', floor);
  const maxPrice = Math.max(minPrice, priceBound('max_price', ceiling));
  const searchTerms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const hasFilters = !!(searchTerms.length || make || model || brand || category || minPrice > floor || maxPrice < ceiling);
  const shown = byBrand.filter(product => {
    const price = Number(product.priceRange.minVariantPrice.amount);
    const searchable = [product.title, product.vendor, product.productType, ...product.tags].join(' ').toLowerCase();
    return (!category || categoryOf(product) === category) && price >= minPrice && price <= maxPrice
      && searchTerms.every(term => searchable.includes(term));
  });
  if (sort === 'price-up') shown.sort((a, b) => Number(a.priceRange.minVariantPrice.amount) - Number(b.priceRange.minVariantPrice.amount));
  if (sort === 'price-down') shown.sort((a, b) => Number(b.priceRange.minVariantPrice.amount) - Number(a.priceRange.minVariantPrice.amount));
  if (sort === 'newest') shown.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  if (sort === 'oldest') shown.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  if (sort === 'name') shown.sort((a, b) => a.title.localeCompare(b.title));
  const visible = Math.max(24, Math.min(Number(params.get('show')) || 24, shown.length));

  function update(changes: Record<string, string | undefined>) {
    const next = new URLSearchParams(params);
    next.set('view', 'stock');
    if (!changes.show) next.delete('show');
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(stockBrowseHref(Object.fromEntries(next)), { scroll: false });
  }
  function clear() { onClearSearch(); update({ make: undefined, model: undefined, brand: undefined, category: undefined, min_price: undefined, max_price: undefined }); }
  const choice = (key: string, title: string, value: string, values: string[], onChange: (value: string) => void, display = label) => (
    <PillFilter key={key} title={title} value={value} options={[["", "All"], ...values.map(item => [item, display(item)] as const)]} onChange={onChange} />
  );

  return <div className={styles.panel}>
    <div className={styles.collections} role="group" aria-label="Stock collections">
      {groups.map(item => <button key={item.key} aria-pressed={group === item.key} onClick={() => update({ stock_group: item.key === 'all' ? undefined : item.key, make: undefined, model: undefined, brand: undefined, category: undefined, min_price: undefined, max_price: undefined })}>{item.name}</button>)}
    </div>
    {failed ? <div className={styles.empty} role="status"><p>Stock availability couldn’t be loaded.</p><button onClick={() => router.refresh()}>Try again</button></div> : <div className={scoped.length ? styles.layout : undefined}>
      {!!scoped.length && <aside className={styles.filters} aria-label="Stock filters">
          {makes.length > 0 && choice('make', 'VEHICLE', make, makes, value => update({ make: value, model: undefined, brand: undefined, category: undefined }))}
          {make && models.length > 0 && choice('model', 'MODEL', model, models, value => update({ model: value, brand: undefined, category: undefined }))}
          {group === 'all' && choice('brand', 'BRAND', brand, brands, value => update({ brand: value, category: undefined }), brandName)}
          {choice('category', 'CATEGORY', category, categories, value => update({ category: value }), value => value)}
          <PillFilter title="SORT BY" value={sort} options={[["", "Default"], ["name", "A–Z"], ["price-up", "Low Price"], ["price-down", "High Price"], ["newest", "Newest"], ["oldest", "Oldest"]]} onChange={value => update({ sort: value })} />
          {ceiling > floor && <FilterAccordion title="PRICE RANGE">
            <PriceRangeControls key={`${floor}:${ceiling}:${minPrice}:${maxPrice}`} floor={floor} ceiling={ceiling} min={minPrice} max={maxPrice}
              onApply={(min, max) => update({ min_price: min > floor ? String(min) : undefined, max_price: max < ceiling ? String(max) : undefined })} />
          </FilterAccordion>}
          {hasFilters && <button className={styles.clear} onClick={clear}><X size={13} />Clear</button>}
      </aside>}
      <div className={styles.results}>
      {group === 'urban' && !scoped.length ? <div className={styles.urbanEnquiry}>
        <div className={styles.urbanLogo}><MenuLogo item={limitedStock} /></div>
        <h2>Two kits from our stock.</h2>
        <p>Contact our team for vehicle compatibility, included components and photographs.</p>
        <Link href="/contact?programme=URBAN%20Automotive">Enquire about the kits <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div> : shown.length ? <>
        <div className={styles.grid}>{shown.slice(0, visible).map(product => <Link className={`shop-product-card ${styles.card}`} key={product.id} href={`/products/${product.handle}?variant=${product.stockedVariantId}`}>
          <div className="shop-product-image">
            {product.featuredImage ? (
              <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} width={600} height={600} sizes="(max-width:700px) 44vw, (max-width:1100px) 29vw, 22vw" />
            ) : <ProductImagePlaceholder vendor={product.vendor} />}
            <span className="shop-product-arrow"><ArrowUpRight size={18} aria-hidden="true" /></span>
          </div>
          <h3>{product.title}</h3>
          <p className="shop-price">
            {!wheelGroupSize(product) && 'From '}
            <MoneyAmount price={product.priceRange.minVariantPrice} />
            {wheelGroupSize(product) && ` / ${wheelGroupUnit(wheelGroupSize(product)!)}`}
          </p>
        </Link>)}</div>
        {shown.length > visible && <button className={styles.more} onClick={() => update({ show: String(visible + 24) })}>Show more parts</button>}
      </> : <div className={styles.empty} role="status"><p>{hasFilters ? 'No in-stock parts match this selection.' : group === 'urban' ? 'No URBAN kits are currently in stock.' : group === 'used' ? 'No used OEM parts are currently in stock.' : 'No parts are currently in stock.'}</p>{hasFilters && <button onClick={clear}>Clear filters</button>}</div>}
      </div>
    </div>}
  </div>;
}
