'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { RailControls } from '@/components/home/rail-controls';
import finder from './finder.module.css';
import s from '@/components/home/home-rail.module.css';

export function BrandRail({ directoryLink, children }: { directoryLink: ReactNode; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = row.current;
    if (!track) return;
    const mobile = matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)');
    let visible = false;
    let active: HTMLElement | undefined;
    let timer: number | undefined;
    let revision = 0;

    const reset = () => {
      revision++;
      window.clearTimeout(timer);
      active?.removeAttribute('data-closeup');
      active = undefined;
    };

    const schedule = () => {
      reset();
      if (!visible || !mobile.matches) return;
      const current = revision;
      timer = window.setTimeout(async () => {
        const bounds = track.getBoundingClientRect();
        const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
        let card: HTMLElement | undefined;
        let widest = 0;
        for (const item of track.querySelectorAll<HTMLElement>('[data-brand]')) {
          const rect = item.getBoundingClientRect();
          const width = Math.min(bounds.right, rect.right) - Math.max(bounds.left, rect.left);
          if (width > widest || (atEnd && width === widest)) {
            widest = width;
            card = item;
          }
        }
        const detail = card?.querySelector<HTMLImageElement>(':scope > img');
        if (!card || !detail) return;
        try {
          await detail.decode();
        } catch {
          return; // Keep the full product visible if the close-up failed to load.
        }
        if (current !== revision) return;
        active = card;
        card.setAttribute('data-closeup', '');
      }, 90);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.55;
      schedule();
    }, { threshold: 0.55 });
    observer.observe(track);
    track.addEventListener('scroll', schedule, { passive: true });
    mobile.addEventListener('change', schedule);
    return () => {
      observer.disconnect();
      track.removeEventListener('scroll', schedule);
      mobile.removeEventListener('change', schedule);
      reset();
    };
  }, []);

  return <>
    <div className={finder.head}>
      <h2 id="home-brands-title">Shop by brand</h2>
      <RailControls row={row} id="home-brand-row" label="brands" />
    </div>
    <div id="home-brand-row" className={s.cards} ref={row}>{children}</div>
    <div className={s.footer}>{directoryLink}</div>
  </>;
}
