'use client';

import { useRef } from 'react';
import { RailControls } from '@/components/home/rail-controls';
import rail from '@/components/home/home-rail.module.css';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ChevronRight } from '@/components/icons';
import { categoryHref } from '@/lib/shop/category-pages';
import { lxpCategories } from '@/lib/shop/lxp-categories';
import s from '../preview/finder/finder.module.css';

function categoryImage(slug: string) {
  const folder = ['accessories', 'exhausts'].includes(slug) ? 'ferrari-upgrade-categories' : 'brand-upgrade-categories/porsche';
  return '/images/' + folder + '/' + slug + '.webp';
}

const cover: Record<string, string> = {
  'performance-and-exhausts': '/images/home/featured/valvetronic-revuelto-clean.webp',
  'body-kits-and-aero': '/images/home/featured/capristo-296-diffuser-clean.webp',
  wheels: '/images/home/featured/novitec-nf10-angle.webp',
  suspension: '/images/home/featured/novitec-12cilindri-springs-studio.webp',
  interior: '/images/home/featured/techart-podium.webp',
  accessories: '/images/home/featured/novitec-458-brake-light-studio.webp',
};

export function CategoryTiles({ carouselCounts }: { carouselCounts?: Record<string, number> }) {
  const row = useRef<HTMLDivElement>(null);
  if (carouselCounts) return <>
    <div className={s.head}>
      <h2>Shop by category</h2>
      <RailControls row={row} id="home-category-row" label="category cards" />
    </div>
    <div className={rail.cards} ref={row} id="home-category-row">
      {lxpCategories.map(({ name, slug }) => (
        <div className={rail.slot} key={slug}>
          <Link className={s.categoryCard} data-category={slug} prefetch={false} href={categoryHref(slug)}>
            <span className={s.categoryLabel}>
              {slug === 'body-kits-and-aero' ? 'Body Kits & Aerodynamics' : name}
              {carouselCounts[slug] != null && <span className={s.categoryCount}>
                {carouselCounts[slug].toLocaleString('en-US') + (carouselCounts[slug] === 1 ? ' part' : ' parts')}
              </span>}
            </span>
            <span className={s.categoryPhoto}>
              <Image src={cover[slug] ?? categoryImage(slug)} alt="" fill
                sizes="(max-width: 760px) 125vw, (max-width: 1050px) 66vw, (min-width: 1800px) 800px, 46vw" />
            </span>
            <span className={[rail.action, s.categoryAction].join(" ")} aria-hidden="true"><ChevronRight size={20} strokeWidth={2.5} /></span>
          </Link>
        </div>
      ))}
    </div>
    <div className={rail.footer}>
      <Link href="/categories">All categories <ArrowUpRight size={18} aria-hidden /></Link>
    </div>
  </>;
  return <div className={s.tiles}>
    {lxpCategories.map(category => (
      <Link key={category.slug} prefetch={false} href={categoryHref(category.slug)}>
        <Image src={categoryImage(category.slug)} width={510} height={270} alt="" unoptimized />
        <span>{category.name}<ArrowUpRight size={20} aria-hidden /></span>
      </Link>
    ))}
  </div>;
}
