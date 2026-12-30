'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search } from '@/components/icons';
import { novitecVariantFamilies } from '@/lib/shop/novitec-variants';
import { previewShopTabs } from '../preview/shop/navigation';
import entry from '../preview/shop/shop-entry.module.css';
import { CatalogueHeader } from './catalogue-header';
import { FinderSkeleton, PartsSkeleton } from '../brands/catalogue-skeletons';
import picker from './vehicle-filter-select.module.css';
import shop from '../preview/novitec-shop/preview.module.css';
import styles from './loading.module.css';

export default function Loading() {
  const pathname = usePathname();
  const vehicles = pathname.startsWith('/vehicles');
  const stock = pathname.startsWith('/in-stock');
  if (pathname === '/shop') return <article className={shop.page} data-vehicle-finder data-all-products aria-busy="true">
    <span className="sr-only" role="status">Loading products</span>
    <CatalogueHeader searchField={<div aria-hidden="true" className={styles.placeholder + ' ' + styles.catalogueSearch} />} />
    <div className={picker.placeholder}><FinderSkeleton showButton={false} showCategory showBrand /></div>
    <PartsSkeleton fullWidth />
  </article>;
  const overview = vehicles || stock;
  const search = pathname === '/shop/search';
  const [, , brand, make, model, body] = pathname.split('/');
  const hasVariants = !!novitecVariantFamilies[make?.replaceAll('-', '_')]?.[model];
  const parts = !overview && !search && !!model && (brand === 'techart' || (brand === 'novitec' && hasVariants) ? !!body : true);
  const productGrid = stock || search || parts;
  const active = vehicles ? '/vehicles' : stock ? '/in-stock' : '/brands';
  return <div className={entry.page} aria-busy="true">
    <span className="sr-only" role="status">Loading shop content</span>
    <header className={entry.intro}>
      <div className={entry.headline}>
        {overview || search ? <h1 className={overview ? entry.overviewTitle : undefined}>{search ? 'Search.' : stock ? 'In Stock' : 'Shop'}</h1> : <div className={`${styles.placeholder} ${styles.wordmark}`} aria-hidden="true" />}
        {overview && <p>Browse by brand, vehicle or what’s in stock.</p>}
        <div className={entry.searchWrap} aria-hidden="true"><div className={entry.search}><Search size={18} /><span className={styles.searchText}>{stock ? 'Search in-stock parts…' : 'Search a car, collection or part…'}</span></div></div>
      </div>
      {overview ? <nav className={styles.tabs} aria-label="Browse shop">{previewShopTabs.map(tab => <Link key={tab.href} href={tab.href} scroll={false} aria-current={active === tab.href ? 'page' : undefined}>{tab.label}</Link>)}</nav> : <div className={parts ? styles.vehicleHeader : styles.selectorHeader} aria-hidden="true"><div className={`${styles.placeholder} ${styles.title}`} />{parts && <div className={`${styles.placeholder} ${styles.car}`} />}</div>}
    </header>
    <div aria-hidden="true" className={`${styles.content} ${productGrid ? styles.products : ''}`}>
      {stock && <div className={styles.filters}><span className={styles.placeholder} /><span className={styles.placeholder} /><span className={styles.placeholder} /></div>}
      <div className={productGrid ? styles.productGrid : vehicles ? entry.vehicleGrid : entry.brandGrid}>
        {Array.from({ length: productGrid ? 4 : vehicles ? 8 : 9 }, (_, index) => <div key={index} className={productGrid ? styles.product : entry.brandCard}>
          <span className={`${styles.placeholder} ${productGrid ? styles.productImage : styles.logo}`} />
          {(productGrid) && <><span className={`${styles.placeholder} ${styles.productTitle}`} /><span className={`${styles.placeholder} ${styles.price}`} /></>}
        </div>)}
      </div>
    </div>
  </div>;
}
