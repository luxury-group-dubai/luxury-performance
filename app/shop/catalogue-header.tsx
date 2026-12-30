import type { ReactNode } from 'react';
import { IntentLink } from '@/components/intent-link';
import { ChevronRight } from '@/components/icons';
import search from '../preview/shop/search/search-results.module.css';
import s from './vehicle-results.module.css';

export function CatalogueHeader({ searchField, children, inStock = false, results = false }: {
  searchField: ReactNode; children?: ReactNode; inStock?: boolean; results?: boolean;
}) {
  const title = inStock ? 'In Stock' : 'All Products';
  return <header className={s.hero}>
    <nav className={s.trail} aria-label="Breadcrumb">
      <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
      {inStock && <><IntentLink href="/shop">Shop</IntentLink><ChevronRight size={12} aria-hidden /></>}
      <span aria-current="page">{results ? 'Search' : title}</span>
    </nav>
    <div className={search.headline} data-finder>
      <h1>{results ? 'Search results' : title}</h1>
      {searchField}
    </div>
    {children}
  </header>;
}
