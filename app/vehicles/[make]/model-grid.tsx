'use client';

import { Children, useId, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ChevronDown } from '@/components/icons';
import s from './model-finder.module.css';

export function ModelGrid({ count, versions, children, expandedOrder, noun = 'models' }: {
  count: number;
  noun?: string;
  versions: boolean;
  children: ReactNode;
  expandedOrder?: readonly number[];
}) {
  const id = useId();
  const clip = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const [expanded, setExpanded] = useState(false);
  const cards = expandedOrder ? Children.toArray(children) : null;
  const collapsible = !versions && count > 4;

  const motion = useRef<Animation | null>(null);
  const [closing, setClosing] = useState(false);

  function toggle() {
    const list = grid.current;
    const viewport = clip.current;
    if (!list || !viewport) return;
    const opening = !expanded;
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = viewport.getBoundingClientRect().height;
    const top = list.closest('section')?.getBoundingClientRect().top ?? 0;
    const scrollStart = window.scrollY;
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const distance = !opening && top < 0 ? top - scrollPadding : 0;
    motion.current?.cancel();
    motion.current = null;
    const next = Array.from(list.children).find(card => !card.getClientRects().length);

    // Keep the extra cards rendered until the closing animation finishes.
    flushSync(() => {
      setClosing(!opening && animate);
      setExpanded(opening);
    });
    if (opening) {
      const target = expandedOrder ? list.firstElementChild : next;
      target?.querySelector('a')?.focus({ preventScroll: true });
    }
    if (!animate) {
      if (distance) window.scrollTo({ top: scrollStart + distance, behavior: 'instant' });
      return;
    }

    const columns = getComputedStyle(list).gridTemplateColumns.split(' ').length;
    const last = list.children[columns * 2 - 1];
    const end = opening || !last ? list.getBoundingClientRect().height
      : last.getBoundingClientRect().bottom - list.getBoundingClientRect().top;
    // Only resize the clipping box. The grid and its image containers keep their natural dimensions.
    const animation = viewport.animate(
      [{ height: start + 'px' }, { height: end + 'px' }],
      {
        duration: distance ? Math.min(650, 390 + Math.abs(distance) * .15) : 390,
        easing: distance ? 'cubic-bezier(.4,0,.25,1)' : 'cubic-bezier(.22,.72,.28,1)',
        fill: 'forwards',
      },
    );
    motion.current = animation;
    // Move the viewport and the bottom of the list together, even from the final row.
    if (distance) {
      const followGrid = () => {
        if (motion.current !== animation || !list.isConnected) return;
        const progress = animation.effect?.getComputedTiming().progress ?? 1;
        window.scrollTo({ top: scrollStart + distance * progress, behavior: 'instant' });
        if (progress < 1) requestAnimationFrame(followGrid);
      };
      requestAnimationFrame(followGrid);
    }
    animation.onfinish = () => {
      if (motion.current !== animation || !list.isConnected) return;
      if (distance) window.scrollTo({ top: scrollStart + distance, behavior: 'instant' });
      // Commit the two-row state before releasing the clip, even on a busy frame.
      if (!opening) flushSync(() => setClosing(false));
      animation.cancel();
      motion.current = null;
    };
  }

  return <div className={s.modelList}>
    <div ref={clip} className={s.clip} data-closing={closing || undefined}>
      <ul ref={grid} id={id} className={s.grid} data-versions={versions || undefined}
        data-collapsed={(collapsible && !expanded && !closing) || undefined}>
        {cards && expandedOrder ? (expanded ? expandedOrder.map(index => cards[index]) : cards) : children}
      </ul>
    </div>
    {collapsible && <button type="button" className={s.toggle} aria-controls={id} aria-expanded={expanded}
      data-closing={closing || undefined} onClick={toggle}>
      <span key={String(expanded)}>{expanded ? 'Show fewer ' + noun : 'View all ' + count + ' ' + noun}</span>
      <ChevronDown size={15} aria-hidden />
    </button>}
  </div>;
}
