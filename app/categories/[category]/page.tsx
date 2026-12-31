import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { IntentLink } from '@/components/intent-link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ChevronRight } from '@/components/icons';
import { FinderSkeleton, PartsSkeleton } from '@/app/brands/catalogue-skeletons';
import { ProductListing } from '@/app/shop/product-listing';
import { catalogueCards, cataloguePhoto } from '@/app/shop/catalogue-cards';
import { getVehicleCatalog } from '@/lib/shop/fi-drafts';
import { allProductsFitments } from '@/lib/shop/all-products-fitments';
import { pageSize } from '@/lib/shop/catalogue-pages';
import { categoryVehicle } from '@/lib/shop/category-filters';
import { categoryPages, categoryHref } from '@/lib/shop/category-pages';
import { categoryCatalogue } from './catalogue';
import { CategoryHeading } from './category-heading';
import picker from '@/app/shop/vehicle-filter-select.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import s from '@/app/shop/vehicle-results.module.css';
import c from './category.module.css';

type Params = { params: Promise<{ category: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? '';

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const { category } = await params;
  const entry = categoryPages.find(item => item.slug === category);
  if (!entry) return {};
  const query = await searchParams;
  const page = Number(first(query.page));
  const filtered = Object.keys(query).some(key => key !== 'page');
  return withSharing({
    title: entry.name + ' in Dubai' + (!filtered && page > 1 ? ' | Page ' + page : ''),
    description: entry.intro,
    alternates: { canonical: categoryHref(category) + (!filtered && page > 1 ? '?page=' + page : '') },
    robots: { index: !filtered && process.env.SHOP_SEO_LIVE === 'true', follow: true },
  });
}

export default async function CategoryPage({ params, searchParams }: Params) {
  const { category } = await params;
  const entry = categoryPages.find(item => item.slug === category);
  if (!entry) notFound();
  const query = await searchParams;
  const page = Number(first(query.page) || 1);
  if (!Number.isSafeInteger(page) || page < 1) notFound();
  const { models, applications, parts } = categoryCatalogue(await getVehicleCatalog(), category);
  const items = parts('');
  if (page > Math.max(1, Math.ceil(items.length / pageSize))) notFound();
  const { products, fitments } = allProductsFitments(items, models, applications);
  const make = first(query.make);
  const model = first(query.model);
  const bodies = [query.body ?? []].flat();
  const selection = categoryVehicle(make, model, bodies);
  if ((make && !Object.hasOwn(models, make))
    || (model && !fitments.options.generation.some(option => option.slug === selection.generation[0]))
    || (bodies.length && !model)
    || selection.version.some(value => !fitments.options.version.some(option => option.slug === value))) notFound();

  return <article className={shop.page} data-vehicle-finder data-all-products data-model-page>
    <header className={s.hero}>
      <nav aria-label="Breadcrumb" className={s.trail}>
        <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/categories">Categories</IntentLink><ChevronRight size={12} aria-hidden />
        <span aria-current="page">{entry.name}</span>
      </nav>
      <div className={s.vehicle}>
        <div className={s.details}>
          <CategoryHeading name={entry.name} models={fitments.options.generation} />
          <p>{entry.intro}</p>
        </div>
        <div className={c.art}>
          <Image src={['interior', 'performance-and-exhausts'].includes(category)
            ? '/images/brand-upgrade-categories/porsche/' + category + '.webp'
            : '/images/ferrari-upgrade-categories/' + category + '.webp'} alt="" fill sizes="(max-width: 700px) 65vw, 34vw" loading="eager" />
        </div>
      </div>
    </header>
    <Suspense fallback={<>
      <div className={picker.placeholder}><FinderSkeleton showButton={false} showBrand /></div>
      <PartsSkeleton fullWidth />
    </>}>
      <CategoryProducts key={category} name={entry.name} products={products} fitments={fitments} />
    </Suspense>
  </article>;
}

async function CategoryProducts({ name, products, fitments }: ReturnType<typeof allProductsFitments> & { name: string }) {
  const { cards, statuses } = await catalogueCards(products);
  return <ProductListing catalogue stickyFinder products={cards.map(cataloguePhoto)}
    fitments={fitments} availability={statuses} programme={name} />;
}
