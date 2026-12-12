'use client';
import { useShopParams as useSearchParams } from '@/components/shop/use-shop-params';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, X } from 'lucide-react';
import { previewShopBrands as brandMenu, previewShopTabs as shopTabs } from './navigation';
import { lxpCategoryBySlug } from '@/lib/shop/lxp-categories';
import { vehicleBrowseHref, withShopUpgrade } from '@/lib/shop/routes';
import { MenuLogo } from '@/components/shop-menu-cards';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { MoreFromBrands } from '@/components/shop/more-from-brands';
import { VehicleModelCards } from '@/components/shop/vehicle-model-cards';
import type { StockProduct } from './stock-data';
import { StockPanel } from './stock-panel';
import { vehicleManufacturers, vehicleStepHref, type VehicleChoices } from './vehicle-navigation';
import { ShopSearchField } from './search-field';
import logoSelection from '@/components/shop/logo-selection.module.css';
import styles from './shop-entry.module.css';

const makeKey = (item: { key: string }) => item.key;

export function ShopEntryPreview({ models, stockProducts, usedStockProducts, stockFailed }: { models: VehicleChoices; stockProducts: StockProduct[]; usedStockProducts: StockProduct[]; stockFailed: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const view = shopTabs.some(tab => tab.key === params.get('view')) ? params.get('view')! : 'brands';
  const manufacturers = useMemo(() => vehicleManufacturers(models), [models]);
  const selected = view === 'vehicles' ? manufacturers.find(item => makeKey(item) === params.get('make')) : undefined;
  const model = selected ? models[makeKey(selected)]?.find(item => item.slug === params.get('model')) : undefined;
  const car = model?.variants?.length ? model.variants.find(item => item.body === params.get('body')) : model;
  const upgrade = lxpCategoryBySlug(params.get('upgrade'));
  const [stockSearch, setStockSearch] = useState('');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  function switchTab(href: string) { router.push(href, { scroll: false }); }

  return <div className={styles.page}>
    <header className={styles.intro}>
      <div className={styles.headline}><h1 className={styles.overviewTitle}>Shop</h1><p>Browse upgrades, car brands, or what’s in stock.</p>
        {view === 'stock' ? <div className={styles.searchWrap}>
          <div className={styles.search}>
            <Search size={18} aria-hidden="true" />
            <input type="search" aria-label="Search in-stock parts" placeholder="Search in-stock parts…" value={stockSearch}
              onChange={event => setStockSearch(event.target.value)} />
            {stockSearch && <button type="button" aria-label="Clear stock search" onClick={() => setStockSearch('')}><X size={16} /></button>}
          </div>
        </div> : <ShopSearchField models={models} />}
      </div>
      <div className={styles.browseBar}>
        <div role="tablist" aria-label="Browse shop" className={styles.tabs}>{shopTabs.map((tab, index) => <button key={tab.key} ref={element => { tabs.current[index] = element; }} role="tab" id={`entry-tab-${tab.key}`} aria-controls={`entry-panel-${tab.key}`} aria-selected={view === tab.key} tabIndex={view === tab.key ? 0 : -1} onClick={() => switchTab(tab.href)} onKeyDown={event => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? shopTabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + shopTabs.length) % shopTabs.length;
          switchTab(shopTabs[next].href); tabs.current[next]?.focus();
        }}>{tab.label}</button>)}</div>
      </div>
    </header>
    <section className={styles.browse} id="entry-panel-brands" role="tabpanel" aria-labelledby="entry-tab-brands" hidden={view !== 'brands'}>
      <div className={`${styles.brandGrid} ${logoSelection.grid}`}>{brandMenu.map(item => <Link key={item.name} href={item.href} className={`${styles.brandCard} ${logoSelection.item}`} aria-label={`${item.note ? 'Enquire about' : 'Shop'} ${item.name}`} prefetch={false}><MenuLogo reveal item={item} />{item.note && <small className={styles.enquiryNote}>{item.note}</small>}</Link>)}</div>
    </section>
    <section className={styles.browse} id="entry-panel-vehicles" role="tabpanel" aria-labelledby="entry-tab-vehicles" hidden={view !== 'vehicles'}>
      {!selected ? <div className={`${styles.vehicleGrid} ${logoSelection.grid}`}>{manufacturers.map(item => <Link href={vehicleStepHref(makeKey(item), undefined, undefined, upgrade?.slug)} scroll={false} key={item.name} className={`${styles.brandCard} ${logoSelection.item}`} aria-label={`Choose ${item.name} model`}><ManufacturerLogo make={item.key} name={item.name} /></Link>)}</div> : <>
        <div className={styles.modelHeading}><div><Link className={styles.back} href={model ? vehicleStepHref(makeKey(selected), car?.body ? model.slug : undefined, undefined, upgrade?.slug) : vehicleBrowseHref(undefined, undefined, undefined, upgrade?.slug)} scroll={false}><ArrowLeft size={14} />{car?.body ? 'Change version' : model ? 'Change car' : 'All vehicles'}</Link><h2>{car ? `${selected.name} ${car.name}.` : model ? `Choose your ${model.name}.` : `Choose your ${selected.name}.`}</h2>{car && <p className={styles.selectionPrompt}>Choose an upgrade brand for your car.</p>}{upgrade && <p className={styles.selectionPrompt}>{upgrade.name} · <Link href={vehicleStepHref(makeKey(selected), model?.slug, car?.body)}>Show all categories</Link></p>}
        </div></div>
        {car ? <div className={`${styles.brandGrid} ${logoSelection.grid}`}>{car.brands.map(brand => <Link key={brand.slug} href={withShopUpgrade(brand.href, upgrade?.slug)} className={`${styles.brandCard} ${logoSelection.item}`} aria-label={`Shop ${brand.name} for ${selected.name} ${car.name}`} prefetch={false}>{brand.artwork ? <MenuLogo reveal item={brand} /> : <span className={styles.brandName}>{brand.name}</span>}</Link>)}</div> : <VehicleModelCards make={selected.key} makeName={selected.name} models={model?.variants ?? models[selected.key] ?? []} upgrade={upgrade?.slug} scroll={false} />}
        {!models[makeKey(selected)]?.length && <p className={styles.note}><Link href="/contact">Ask our team about your model</Link>.</p>}
        <MoreFromBrands dark className={styles.moreFrom} makes={[selected]} />
      </>}
    </section>
    <section id="entry-panel-stock" role="tabpanel" aria-labelledby="entry-tab-stock" hidden={view !== 'stock'}>
      <StockPanel products={stockProducts} usedProducts={usedStockProducts} failed={stockFailed} search={stockSearch} onClearSearch={() => setStockSearch('')} />
    </section>
  </div>;
}
