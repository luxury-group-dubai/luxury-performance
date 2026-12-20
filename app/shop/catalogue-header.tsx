import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronRight } from '@/components/icons';
import search from '../preview/shop/search/search-results.module.css';
import s from './vehicle-results.module.css';

export function CatalogueHeader({ searchField, children, inStock = false }: { searchField: ReactNode; children: ReactNode; inStock?: boolean }) {
  return <header className={s.hero}>
    <nav className={s.trail} aria-label="Breadcrumb">
      <Link href="/">Home</Link><ChevronRight size={12} aria-hidden />
      {inStock && <><Link href="/shop">Shop</Link><ChevronRight size={12} aria-hidden /></>}
      <span aria-current="page">{inStock ? 'In Stock' : 'Shop'}</span>
    </nav>
    <div className={search.headline} data-finder>
      <h1>{inStock ? 'In Stock' : 'Shop all parts'}</h1>
      {searchField}
    </div>
    {children}
  </header>;
}
