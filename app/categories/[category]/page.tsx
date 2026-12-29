import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ChevronRight, X } from '@/components/icons';
import { CategoryGrid } from './category-grid';
import { VehicleFinder } from '@/app/preview/finder/vehicle-form';
import { categoryPages, categoryHref } from '@/lib/shop/category-pages';
import { label } from '@/lib/shop/taxonomy';
import { categoryResults } from './results';
import { CategoryControls } from './controls';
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
  const { make, model, body, choice, finder, brands, selected, sort, floor, ceiling, low, high,
    total, page, visible, availability } = await categoryResults(category, query);
  const base = categoryHref(category, make, model, body);
  const vehicle = make ? [label(make), choice?.name].filter(Boolean).join(' ') : '';
  return <article className={shop.page}>
    <header className={s.hero}>
      <nav aria-label="Breadcrumb" className={s.trail}>
        <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/categories">Categories</IntentLink><ChevronRight size={12} aria-hidden />
        <span aria-current="page">{entry.name}</span>
      </nav>
      <div className={s.vehicle}>
        <div className={s.details}>
          <h1>{vehicle && <span>{vehicle}</span>} {entry.name}</h1>
          <p>{entry.intro}</p>
        </div>
        <div className={c.art}>
          <Image src={['interior', 'performance-and-exhausts'].includes(category)
            ? '/images/brand-upgrade-categories/porsche/' + category + '.webp'
            : '/images/ferrari-upgrade-categories/' + category + '.webp'} alt="" fill sizes="(max-width: 700px) 65vw, 34vw" loading="eager" />
        </div>
      </div>
      <VehicleFinder key={base} hideFloatingContacts category={category} models={finder} current={{ make, model, body }} />
    </header>
    <section id="parts" tabIndex={-1} className={shop.listing + ' ' + s.listing} aria-label={entry.name}>
      <CategoryControls key={JSON.stringify(query)} brands={brands} selected={selected} sort={sort}
        floor={floor} ceiling={ceiling} low={low} high={high} count={total} />
      <div className={s.results}>
        {make && <div className={c.selection}>
          <Link href={categoryHref(category)} prefetch={false} aria-label={'Clear ' + label(make) + ' filter'}>
            {label(make)} <X size={13} aria-hidden />
          </Link>
          {choice && <Link href={categoryHref(category, make)} prefetch={false} aria-label={'Clear ' + choice.name + ' filter'}>
            {choice.name} <X size={13} aria-hidden />
          </Link>}
        </div>}
        {total ? <CategoryGrid key={JSON.stringify(query)} initial={visible} availability={availability} page={page} total={total} />
          : <p className={s.empty}>No matching parts. <Link href={base}>Clear filters</Link></p>}
      </div>
    </section>
  </article>;
}
