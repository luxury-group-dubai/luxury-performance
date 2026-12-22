import { Suspense } from 'react';
import { FinderSkeleton, PartsSkeleton, VehicleGridSkeleton } from '../catalogue-skeletons';
import { ProductListing } from '@/app/shop/product-listing';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import { searchCardCopy, type Availability } from '@/lib/shop/vehicle-parts';
import { getFiDraft } from '@/lib/shop/capristo-exhausts-preview';
import { getCatalog, getProduct } from '@/lib/shop/storefront';
import { getFiDraftCards } from '@/lib/shop/fi-drafts';
import { fiVehicles } from '@/lib/shop/fi-vehicle-fitment';
import { PartnerFaq } from '@/components/partners/partner-faq';
import type { Partner } from '@/lib/partners';
import { fiCatalogue } from '@/lib/shop/fi-catalogue';
import { BrandFinder } from '../multi-make/finder';
import { CatalogueHero, VehicleGrid } from '../multi-make/catalogue';
import { FinishSelector } from './options';
import landing from '@/app/vehicles/[make]/brand.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import shared from '../novitec/catalogue.module.css';
import partner from '../partners.module.css';
import multi from '../multi-make/catalogue.module.css';

const profiles: Record<string, string> = {
  aston_martin: 'vantage-v8', audi: 'r8', bentley: 'continental-gt', bmw: 'm3', chevrolet: 'c8',
  ford: 'mustang', honda: 'civic', land_rover: 'defender', lotus: 'emira', maserati: 'mc20',
  mercedes: 'gt', mini: 'cooper', nissan: 'gt-r', range_rover: 'sport', subaru: 'brz',
  toyota: 'gr-supra', volkswagen: 'gti',
};
const gridMakes = (fiMakes: ReturnType<typeof fiCatalogue>['makes']) => fiMakes.map(({ name, key }) => ({ name, key, cover: {
  slug: profiles[key] ?? key,
  profile: profiles[key] ? '/images/brand-models/' + key.replaceAll('_', '-') + '/' + profiles[key] + '.webp' : undefined,
} }));
async function catalogue() {
  const [catalog, drafts] = await Promise.all([getCatalog(), getFiDraftCards()]);
  const live = catalog.filter(item => item.vendor === 'FI Exhaust');
  const published = new Set(live.map(p => p.handle));
  const items = [...live, ...drafts.filter(d => !published.has(d.handle))];
  const { makes, fitments } = fiCatalogue(items);
  const { statuses, references } = await vehicleCardDetails(live, true);
  for (const draft of drafts) {
    statuses[draft.id] = 'Special Order' satisfies Availability;
    if (draft.draftReference) references[draft.id] = draft.draftReference;
  }
  const priority = (item: typeof items[number]) =>
    (item.featuredImage ? 0 : 4) + (item.tags.includes('fi_review_photo_spec') ? 1 : 0)
    + (item.tags.includes('subcategory_exhaust_systems') ? 0 : 2);
  items.sort((a,b) => priority(a) - priority(b));
  const makeKeys = (item: typeof items[number]) => [...new Set(fiVehicles(item).map(fit => fit.make))];
  const featured = makes.flatMap(make => items.find(item =>
    item.featuredImage && makeKeys(item).includes(make.key) && /exhaust system/i.test(item.title)) ?? []);
  const products = [...new Set([...featured, ...items])].map(item => {
    const { title, reference } = searchCardCopy(item, references[item.id]?.split(' + ')[0]);
    return { ...item, cardTitle: title, reference, fittedModels: makeKeys(item) };
  });
  return { makes, fitments, products, statuses };
}

type Data = { data: ReturnType<typeof catalogue> };

async function Finder({ data }: Data) {
  const { makes } = await data;
  if (!makes.length) return null;
  return <BrandFinder makes={[...makes].sort((a,b) => a.name.localeCompare(b.name, 'en'))} slug="fi-exhaust" />;
}

async function Parts({ data }: Data) {
  const { makes, fitments, products, statuses } = await data;
  if (!products.length) return <p className={shared.empty} id="parts">Contact our Dubai team for current FI Exhaust availability.</p>;
  return <>
    <VehicleGrid makes={gridMakes(makes)} slug="fi-exhaust" />
    <ProductListing brand="makes" products={products} fitments={fitments} availability={statuses}
      featuredMakes={makes.slice(0,8).map(m => m.key)} programme="FI Exhaust" />
  </>;
}

async function Finishes() {
  const handle = 'fi-exhaust-bmw-g80-m3-g82-m4-bn-g82mpf-cbe-tip70101s-4-cab-btb-2';
  const product = await getProduct(handle) ?? await getFiDraft(handle);
  if (!product) return null;
  const options = product.variants.nodes.flatMap(variant => {
    if (!variant.sku?.startsWith('BN-G82MPF-CBE + ')) return [];
    const finish = variant.sku.match(/TIP70101([A-Z]+)\*4/)?.[1];
    if (!finish) return [];
    return [{ finish, amount: Number(variant.price.amount), href: '/products/' + handle + '?variant=' + variant.id.split('/').pop() }];
  });
  return <FinishSelector options={options} />;
}

export function FiCatalogue({ brand }: { brand: Partner }) {
  const data = catalogue();
  return <>
    <article id="top" className={landing.page}>
      <CatalogueHero slug="fi-exhaust" name={brand.name} image={brand.image} alt={brand.imageAlt}
        heading="FI Exhaust systems in Dubai"
        intro="Find valved exhaust systems, downpipes and tip finishes for your car. Compare prices and confirm fitment with our Dubai team.">
        <Suspense fallback={<FinderSkeleton exhausts />}><Finder data={data} /></Suspense>
      </CatalogueHero>
      <div className={shop.page + ' ' + shared.catalogue}>
        <Suspense fallback={<><VehicleGridSkeleton /><PartsSkeleton programme="FI Exhaust" /></>}>
          <Parts data={data} />
        </Suspense>
      </div>
    </article>
    <div className={partner.page + ' ' + landing.page + ' ' + multi.editorial} data-partner="fi-exhaust">
      <Suspense fallback={null}><Finishes /></Suspense>
      <PartnerFaq brand="fi-exhaust" brandName={brand.name} quoteHref="#parts" />
    </div>
  </>;
}
