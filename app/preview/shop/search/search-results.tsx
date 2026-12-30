import Link from 'next/link';
import { ArrowUpRight } from '@/components/icons';
import { CatalogueHeader } from '@/app/shop/catalogue-header';
import { cataloguePhoto } from '@/app/shop/catalogue-cards';
import { allProductsFitments } from '@/lib/shop/all-products-fitments';
import { ProductListing, type ListingProduct } from '@/app/shop/product-listing';
import type { Availability } from '@/lib/shop/vehicle-parts';
import type { VehicleChoices } from '../vehicle-navigation';
import { searchDirectory } from '../search';
import { ShopSearchField } from '../search-field';
import shop from '../../novitec-shop/preview.module.css';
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
  const results = allProductsFitments(products, models);
  return <article className={shop.page} data-vehicle-finder data-all-products>
    <CatalogueHeader results searchField={<ShopSearchField models={models} initialQuery={query} />}>
      {destinations.length > 0 && <nav className={s.links} aria-label="Related vehicles, brands and categories">
        {destinations.map(item => <Link key={item.href} href={item.href} prefetch={false}>
          {item.name} <ArrowUpRight size={14} aria-hidden/>
        </Link>)}
      </nav>}
    </CatalogueHeader>
    {products.length ? <ProductListing search catalogue stickyFinder products={results.products.map(cataloguePhoto)}
        fitments={results.fitments} availability={availability} programme={query} />
      : <section className={s.empty}>
          <h2>{query ? 'No parts found for “' + query + '”' : 'What are you looking for?'}</h2>
          <p>{query ? 'Try a different model, brand or part number.' : 'Search for a vehicle, brand or part number.'}</p>
          <Link href="/shop">All products <ArrowUpRight size={16} aria-hidden /></Link>
        </section>}
  </article>;
}
