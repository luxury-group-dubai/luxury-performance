import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { ArrowUpRight, ChevronRight } from '@/components/icons';
import { ProductListing, type ListingProduct } from '@/app/shop/product-listing';
import type { Availability } from '@/lib/shop/vehicle-parts';
import type { VehicleChoices } from '../vehicle-navigation';
import { searchDirectory } from '../search';
import { ShopSearchField } from '../search-field';
import shop from '../../novitec-shop/preview.module.css';
import catalogue from '@/app/shop/vehicle-results.module.css';
import s from './search-results.module.css';

type Props = {
  query: string;
  products: ListingProduct[];
  availability: Record<string, Availability>;
  models: VehicleChoices;
};

export function SearchResults({ query, products, availability, models }: Props) {
  const { brands, vehicles, categories } = searchDirectory(models, query);
  const destinations = [...brands, ...vehicles, ...categories];
  return <article className={shop.page}>
    <header className={catalogue.hero}>
      <nav className={catalogue.trail} aria-label="Breadcrumb">
        <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/shop">Shop</IntentLink><ChevronRight size={12} aria-hidden />
        <span aria-current="page">Search</span>
      </nav>
      <div className={s.headline}>
        <h1>Search results</h1>
        <ShopSearchField models={models} initialQuery={query} />
      </div>
      {destinations.length > 0 && <nav className={s.links} aria-label="Related vehicles, brands and categories">
        {destinations.map(item => <Link key={item.href} href={item.href} prefetch={false}>
          {item.name} <ArrowUpRight size={14} aria-hidden/>
        </Link>)}
      </nav>}
    </header>
    {products.length ? <ProductListing search products={products} availability={availability} programme={query} />
      : <section className={s.empty}>
          <h2>{query ? 'No parts found for “' + query + '”' : 'What are you looking for?'}</h2>
          <p>{query ? 'Try a different model, brand or part number.' : 'Search for a vehicle, brand or part number.'}</p>
          <Link href="/shop">Browse the shop <ArrowUpRight size={16} aria-hidden /></Link>
        </section>}
  </article>;
}
