'use client';

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { systemFinder, type SystemBuild } from '@/lib/shop/capristo-ferrari-builder';

export type BuilderFinder = ReturnType<typeof systemFinder>;
export const ActiveBuilder = createContext<BuilderFinder | null>(null);
const PublishBuilder = createContext<(value: BuilderFinder | null) => void>(() => {});

// Keep the product grid and builder independently streamable. Only the builder
// knows which systems could be assembled from the available catalogue.
export function CapristoFinderProvider({ children }: { children: ReactNode }) {
  const [finder, setFinder] = useState<BuilderFinder | null>(null);
  return <PublishBuilder.Provider value={setFinder}>
    <ActiveBuilder.Provider value={finder}>{children}</ActiveBuilder.Provider>
  </PublishBuilder.Provider>;
}

export function useBuilderFinder(systems: SystemBuild[], current: SystemBuild | undefined, visible: boolean) {
  const ref = useRef<HTMLElement>(null);
  // A direct link can arrive before the streamed builder exists. Respect any
  // scrolling the visitor has already done while the catalogue was loading.
  useLayoutEffect(() => {
    if (location.hash !== '#build-your-system') return;
    const frame = requestAnimationFrame(() => {
      if (!window.scrollY && location.hash === '#build-your-system') {
        ref.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const publish = useContext(PublishBuilder);
  const [active, setActive] = useState(false);
  useLayoutEffect(() => {
    const section = ref.current;
    if (!visible || !section) return;
    let observer: IntersectionObserver;
    // Switch at the midpoint of the area below the sticky controls, including
    // when scrolling back up from the builder without changing the URL.
    const observe = () => {
      observer?.disconnect();
      const pinned = parseFloat(getComputedStyle(section).scrollMarginTop);
      const inset = Math.max(0, (window.innerHeight - pinned) / 2);
      observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), {
        rootMargin: `-${pinned}px 0px -${inset}px 0px`,
      });
      observer.observe(section);
    };
    observe();
    window.addEventListener('resize', observe);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, [visible]);

  useLayoutEffect(() => {
    if (!active || !visible) return;
    publish(systemFinder(systems, current));
    return () => publish(null);
  }, [active, visible, systems, current, publish]);
  return ref;
}
