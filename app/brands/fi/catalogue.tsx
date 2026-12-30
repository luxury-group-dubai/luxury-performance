import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from '@/components/icons';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { FinderSkeleton, PartsSkeleton } from '../catalogue-skeletons';
import { ProductListing } from '@/app/shop/product-listing';
import { cataloguePhoto } from '@/app/shop/catalogue-cards';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import { searchCardCopy, type Availability } from '@/lib/shop/vehicle-parts';
import { getFiDraft } from '@/lib/shop/capristo-exhausts-preview';
import { getCatalog, getProduct } from '@/lib/shop/storefront';
import { getFiDraftCards } from '@/lib/shop/fi-drafts';
import { fiVehicles } from '@/lib/shop/fi-vehicle-fitment';
import { PartnerFaq } from '@/components/partners/partner-faq';
import type { Partner } from '@/lib/partners';
import { fiCatalogue } from '@/lib/shop/fi-catalogue';
import { CatalogueHero } from '../multi-make/catalogue';
import { FinishSelector } from './options';
import picker from '@/app/shop/vehicle-filter-select.module.css';
import landing from '@/app/vehicles/[make]/brand.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import shared from '../novitec/catalogue.module.css';
import partner from '../partners.module.css';
import multi from '../multi-make/catalogue.module.css';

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
    return { ...cataloguePhoto(item), cardTitle: title, reference, fittedModels: makeKeys(item) };
  });
  return { fitments, products, statuses };
}

type Data = { data: ReturnType<typeof catalogue> };

async function Parts({ data }: Data) {
  const { fitments, products, statuses } = await data;
  if (!products.length) return <p className={shared.empty} id="parts">Contact our Dubai team for current FI Exhaust availability.</p>;
  return <ProductListing catalogue stickyFinder brand="makes" products={products} fitments={fitments}
    availability={statuses} programme="FI Exhaust" />;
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

function FiGuide() {
  return <section id="discover" className={shared.guide} aria-labelledby="fi-guide">
    <div>
      <h2 id="fi-guide">FI Exhaust in the UAE &amp; GCC</h2>
      <p>Frequency Intelligent Exhaust designs and builds its systems in Taiwan. On FI’s valved systems, closing the valves routes exhaust gases through a quieter path in the muffler. Opening them brings out more of the engine’s sound.</p>
      <p>What comes in the box depends on your car. The <ShopProductLink handle="fi-exhaust-ferrari-12cilindri-fr-12c-cboe" prefetch={false}>Ferrari 12Cilindri</ShopProductLink> system includes a valved muffler, with the X-pipe and downpipes sold separately. The <ShopProductLink handle="fi-exhaust-lamborghini-huracan-performante-lp640-4-lm-evo-cbv-tip-640p-s" prefetch={false}>Lamborghini Huracán Performante</ShopProductLink> system also includes two silver tips.</p>
      <p>Send us your model year, engine and a photo of the rear diffuser. We’ll check the tip layout and valve controls, then quote for fitting in Dubai or delivery across the UAE and GCC.</p>
      <Link href="/brands/fi-exhaust?make=lamborghini&amp;model=lamborghini-revuelto#parts" className="action-secondary">
        Compare Revuelto exhausts <ArrowUpRight size={17} aria-hidden />
      </Link>
    </div>
    <Image className={shared.marquePhoto} src="/images/partners/fi-revuelto-plaque.webp"
      alt="FI Exhaust identification plate on the Lamborghini Revuelto Ultra muffler"
      width={1640} height={1096} sizes="(max-width:700px) 100vw, 46vw" />
  </section>;
}

export function FiCatalogue({ brand }: { brand: Partner }) {
  const data = catalogue();
  return <>
    <article id="top" className={landing.page}>
      <CatalogueHero slug="fi-exhaust" name={brand.name} image={brand.image} alt={brand.imageAlt}
        heading={brand.seo?.heading ?? brand.name} intro={brand.intro} />
      <div id="vehicles" className={shop.page + ' ' + shared.catalogue + ' ' + multi.catalogue}
        data-vehicle-finder data-all-products data-catalogue-brand="fi-exhaust">
        <Suspense fallback={<>
          <div className={picker.placeholder}><FinderSkeleton showButton={false} /></div>
          <PartsSkeleton fullWidth />
        </>}>
          <Parts data={data} />
        </Suspense>
      </div>
    </article>
    <div className={partner.page + ' ' + landing.page + ' ' + multi.editorial} data-partner="fi-exhaust">
      <Suspense fallback={null}><Finishes /></Suspense>
      <FiGuide />
      <PartnerFaq brand="fi-exhaust" brandName={brand.name} quoteHref="#parts" />
    </div>
  </>;
}
