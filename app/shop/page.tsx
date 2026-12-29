import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import Link from 'next/link';
import { permanentRedirect } from 'next/navigation';
import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import { featuredMakes } from '@/lib/shop/multi-make-catalogue';
import { shopFeaturedOrder } from '@/lib/shop/vehicle-parts';
import { legacyShopHref } from '@/lib/shop/routes';
import { getBrowseCatalog } from '@/lib/shop/capristo-catalogue';
import { VehicleFinder } from '../preview/finder/vehicle-form';
import { buildVehicleChoices } from '../preview/shop/vehicle-data';
import { prepareBrandCatalogue } from '../preview/shop/brand-catalogue';
import { ShopSearchField } from '../preview/shop/search-field';
import { catalogueCards } from './catalogue-cards';
import { ProductListing } from './product-listing';
import shop from '../preview/novitec-shop/preview.module.css';
import search from '../preview/shop/search/search-results.module.css';
import { CatalogueHeader } from './catalogue-header';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { filtered, suffix, titleSuffix } = catalogueMetadata(await searchParams);
  return withSharing({
    title: 'Shop Performance Parts' + titleSuffix,
    description: 'Find performance parts by brand or vehicle, or explore available stock at Luxury Performance, Dubai.',
    alternates: { canonical: '/shop' + suffix },
    ...(filtered && { robots: { index: false, follow: true } }),
  });
}

export default async function Page({ searchParams }: Props) {
  const query = Object.fromEntries(Object.entries(await searchParams).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
  const target = legacyShopHref(query);
  if (target !== '/shop') permanentRedirect(target);

  const catalog = prepareBrandCatalogue(await getBrowseCatalog());
  const models = buildVehicleChoices(catalog);
  const { cards, statuses } = await catalogueCards(shopFeaturedOrder(catalog));
  return <article className={shop.page}>
    <CatalogueHeader searchField={<ShopSearchField models={models} />}>
      <VehicleFinder hideFloatingContacts compactMobile models={models} current={{ make: '', model: '' }} />
    </CatalogueHeader>
    {cards.length ? <ProductListing catalogue products={cards} availability={statuses} programme="Shop"
      featuredMakes={featuredMakes} />
      : <section className={search.empty}>
          <h2>No parts available</h2>
          <Link href="/contact">Ask our team about a part</Link>
        </section>}
  </article>;
}
