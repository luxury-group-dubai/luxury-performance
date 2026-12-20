'use client';

import Link from 'next/link';
import { featuredPosition } from '@/components/shop/product-navigation';
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { RailControls, useRailEdges } from '@/components/home/rail-controls';
import rail from '@/components/home/home-rail.module.css';
import { ArrowUpRight, ChevronLeft, ChevronRight } from '@/components/icons';
import s from './category-shortcuts.module.css';

// Keep a category opened from a filtered URL visible without scrolling the page.
export function revealSelection(button: HTMLButtonElement | null) {
  const row = button?.parentElement;
  if (!button || !row || row.scrollWidth <= row.clientWidth) return;
  const left = button.getBoundingClientRect().left - row.getBoundingClientRect().left;
  row.scrollLeft += left + (button.offsetWidth - row.clientWidth) / 2;
}

function FeaturedCategoryArrows({ row }: { row: RefObject<HTMLDivElement | null> }) {
  const { first, last } = useRailEdges(row);

  function scroll(direction: number) {
    const track = row.current;
    if (!track) return;
    // Keep the last visible label in view as the next group slides in.
    track.scrollBy({
      left: direction * track.clientWidth * 0.6,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  return <>
    <button type="button" className={s.categoryBack} aria-label="Previous categories"
      aria-controls="featured-categories" disabled={first} onClick={() => scroll(-1)}>
      <ChevronLeft size={20} aria-hidden />
    </button>
    <button type="button" className={s.categoryNext} aria-label="Next categories"
      aria-controls="featured-categories" disabled={last} onClick={() => scroll(1)}>
      <ChevronRight size={20} aria-hidden />
    </button>
  </>;
}

const cardsClass = [s.cards, rail.cards].join(' ');

export function FeaturedRow({ children }: { children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  return <div className={s.lightRail}>
    <div ref={row} className={cardsClass} id="featured-row">{children}</div>
    <RailControls row={row} id="featured-row" label="featured products" />
  </div>;
}

type Category = { slug: string; name: string; href: string; count: number; cards: ReactNode };

export function CategoryPreview({ categories, initial, id, heading = 'Shop by category' }: { heading?: string; categories: Category[]; initial?: string; id?: string }) {
  const row = useRef<HTMLDivElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const featured = id === 'featured-products';
  const [selection, setSelection] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<{ slug: string; animated: boolean } | null>(null);
  const [restored, setRestored] = useState<ReturnType<typeof featuredPosition>>();
  useLayoutEffect(() => {
    if (!featured) return;
    const frame = requestAnimationFrame(() => setRestored(featuredPosition()));
    return () => cancelAnimationFrame(frame);
  }, [featured]);
  useLayoutEffect(() => {
    if (restored && !selection && row.current?.dataset.featuredCategory === restored.slug) {
      row.current.scrollLeft = restored.left;
    }
  }, [restored, selection]);
  const current = categories.find(({ slug }) => slug === (selection ?? restored?.slug ?? initial)) ?? categories[0];
  if (!current) return null;
  const previous = leaving && leaving.slug !== current.slug ? categories.find(item => item.slug === leaving.slug) : undefined;
  function choose(slug: string) {
    if (slug === current.slug) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setLeaving(reduced ? null : { slug: current.slug, animated: selection !== null });
    setSelection(slug);
  }
  const controls = <RailControls key={current.slug} row={row} id="category-preview" label="products" />;
  const link = (
    <Link href={current.href} className={s.all} prefetch={false}
      aria-label={'View all ' + (current.slug === 'all' ? 'parts' : current.name) + ' (' + current.count + ')'}>
      <span>View all<span className={s.total}> ({current.count})</span></span> <ArrowUpRight size={15} aria-hidden />
    </Link>
  );
  return <section id={id} className={s.section} aria-labelledby="categories-heading">
    <div className={s.header}>
      <h2 id="categories-heading">{heading}</h2>
      {featured ? controls : link}
    </div>
    <div className={featured ? s.categoryRail : undefined}>
      <div ref={options} id={featured ? "featured-categories" : undefined} className={s.options} role="group" aria-label="Preview category">
        {categories.map(({ slug, name }) => <button key={slug} type="button"
          aria-pressed={current.slug === slug} aria-controls="category-preview"
          ref={current.slug === slug ? revealSelection : undefined}
          onClick={() => choose(slug)}>{name}</button>)}
      </div>
      {featured && <FeaturedCategoryArrows row={options} />}
    </div>
    <div className={s.preview} id="category-preview" role="group" aria-label={current.name}>
      {/* Retain the outgoing row at its swipe position until the fade finishes. */}
      {leaving && previous && <div key={leaving.slug} className={cardsClass} inert aria-hidden="true"
        data-enter={leaving.animated || undefined}
        onAnimationEnd={event => {
          if (event.target === event.currentTarget) setLeaving(null);
        }}>
        {previous.cards}
      </div>}
      <div key={current.slug} ref={row} className={cardsClass} data-featured-category={featured ? current.slug : undefined} data-enter={selection ? true : undefined}>
        {current.cards}
      </div>
    </div>
    {featured ? <div className={rail.footer}>{link}</div> : controls}
  </section>;
}
