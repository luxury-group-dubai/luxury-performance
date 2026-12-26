import type { ReactNode } from 'react';
import { IntentLink } from '@/components/intent-link';
import { ChevronRight } from '@/components/icons';
import search from '../preview/shop/search/search-results.module.css';
import s from './vehicle-results.module.css';

export function CatalogueHeader({ searchField, children, inStock = false }: { searchField: ReactNode; children: ReactNode; inStock?: boolean }) {
  return <header className={s.hero}>
    <nav className={s.trail} aria-label="Breadcrumb">
      <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
      {inStock && <><IntentLink href="/shop">Shop</IntentLink><ChevronRight size={12} aria-hidden /></>}
      <span aria-current="page">{inStock ? 'In Stock' : 'Shop'}</span>
    </nav>
    <div className={search.headline} data-finder>
      <h1>{inStock ? 'In Stock' : 'Shop all parts'}</h1>
      {searchField}
    </div>
    {children}
  </header>;
}
