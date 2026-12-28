'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from '@/components/icons';
import { featuredPosition, rememberProductReturn } from '@/components/shop/product-navigation';
import styles from './novitec-models.module.css';
import homeRail from './home-rail.module.css';
import { DeferredModelImage, ModelCaption, ModelPreviewCard, type ModelPreviewImage } from './novitec-model-preview';

type PhotoRailProps = {
  id: string;
  heading: ReactNode;
  label: string;
  productCards?: boolean;
  productReturnHref?: string;
  all: { href: string; title: string; label: string; image: string; alt: string };
  cards: { name: string; make: string; emblem?: ReactNode; href: string; productHandle?: string; label: string; preview: readonly ModelPreviewImage[] }[];
};

export function VehiclePhotoRail({ id, heading, label, all, cards, productCards = false, productReturnHref }: PhotoRailProps) {
  const hintId = useId();
  const rail = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });
  const warmedMedia = useRef(new Set<number>());
  const [media, setMedia] = useState<readonly number[]>([]);

  function allowMedia(index: number) {
    if (warmedMedia.current.has(index)) return;
    warmedMedia.current.add(index);
    setMedia([...warmedMedia.current]);
  }

  // The homepage may stream this section after the browser follows the fragment.
  useLayoutEffect(() => {
    if (!productReturnHref) return;
    const frame = requestAnimationFrame(() => {
      const track = rail.current;
      if (!track) return;
      const saved = featuredPosition(productReturnHref);
      if (saved) track.scrollLeft = saved.left;
      if (!window.scrollY && (saved || window.location.pathname + window.location.hash === productReturnHref)) {
        track.closest('section')?.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [productReturnHref]);

  useEffect(() => {
    const track = rail.current;
    if (!track) return;
    let frame = 0;
    let nearby = typeof IntersectionObserver === 'undefined';
    const update = () => {
      frame = 0;
      if (!nearby) return;
      const start = track.scrollLeft < 2;
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      setEnds(previous => previous.start === start && previous.end === end ? previous : { start, end });
      if (warmedMedia.current.size === track.children.length) return;
      const bounds = track.getBoundingClientRect();
      if (!visibility && (bounds.top > window.innerHeight + 500 || bounds.bottom < -500)) return;
      // Warm one adjacent card instead of several offscreen phone images.
      const buffer = Math.min(420, bounds.width * .65);
      let changed = false;
      Array.from(track.children).forEach((card, index) => {
        if (warmedMedia.current.has(index)) return;
        const cardBounds = card.getBoundingClientRect();
        if (cardBounds.right < bounds.left - buffer || cardBounds.left > bounds.right + buffer) return;
        warmedMedia.current.add(index);
        changed = true;
      });
      if (changed) setMedia([...warmedMedia.current]);
    };
    const schedule = () => { if (nearby && !frame) frame = requestAnimationFrame(update); };
    if (nearby) schedule();
    track.addEventListener('scroll', schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    const visibility = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      // A hash jump can queue both the offscreen and onscreen states before the first callback.
      nearby = entries[entries.length - 1].isIntersecting;
      if (nearby) schedule();
    }, { rootMargin: '500px 0px' });
    visibility?.observe(track);
    // Vertical scrolling changes visibility, never the horizontal range of a rail.
    if (!visibility) window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', schedule);
      if (!visibility) window.removeEventListener('scroll', schedule);
      observer.disconnect();
      visibility?.disconnect();
    };
  }, []);

  function move(direction: number) {
    const track = rail.current;
    const card = track?.firstElementChild;
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  return <>
    <div className={styles.heading}>
      {heading}
      {!(ends.start && ends.end) && <div className={[styles.controls, homeRail.controls].join(" ")}>
        <button type="button" aria-label={'Previous ' + label} aria-controls={id} disabled={ends.start} onClick={() => move(-1)}><ChevronLeft size={20} strokeWidth={2.5} aria-hidden="true"/></button>
        <button type="button" aria-label={'Next ' + label} aria-controls={id} disabled={ends.end} onClick={() => move(1)}><ChevronRight size={20} strokeWidth={2.5} aria-hidden="true"/></button>
      </div>}
    </div>
    <p id={hintId} className="sr-only">Move left or right across the card to preview photos. With the photo link focused, use the left and right arrow keys; Escape returns to the first photo.</p>
    <ul ref={rail} id={id} className={[styles.rail, homeRail.cards].join(" ")} aria-label={label}>
      <li className={[styles.item, homeRail.slot].join(" ")}><Link href={all.href} prefetch={false} className={`${styles.card} ${styles.all}`} aria-label={all.label} onPointerEnter={() => allowMedia(0)} onFocus={() => allowMedia(0)}>
        <div className={styles.image}><DeferredModelImage enabled={media.includes(0)} src={all.image} alt={all.alt} fallback/></div>
        <div className={styles.caption}><ModelCaption title={all.title} /></div>
      </Link></li>
      {cards.map((model, index) => <li key={model.name} className={[styles.item, homeRail.slot, productCards ? styles.products : ''].join(" ")}>
        <ModelPreviewCard
          hintId={hintId}
          href={model.href}
          onNavigate={model.productHandle && productReturnHref ? () => rememberProductReturn(model.productHandle!, productReturnHref) : undefined}
          linkLabel={model.label}
          name={model.name}
          make={model.make}
          emblem={model.emblem}
          images={model.preview}
          productCard={productCards}
          effect="fade"
          mediaReady={media.includes(index + 1)}
          onMediaIntent={() => allowMedia(index + 1)}
        />
      </li>)}
    </ul>
  </>;
}
