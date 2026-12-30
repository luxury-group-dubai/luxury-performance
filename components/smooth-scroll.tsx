'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';

export function usesNativeScroll(path: string) {
  return path === '/' || path === '/brands/zacoe' || path.startsWith('/brands/zacoe/');
}

/** Keep touch and reduced-motion scrolling native. */
export function SmoothScroll() {
  const nativeScroll = usesNativeScroll(usePathname());
  useEffect(() => {
    // Keep the homepage and ZACOE's stacked sticky controls on the native scroll path.
    if (nativeScroll) return;
    const preference = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let instance: Lenis | undefined;
    let generation = 0;
    let locked = false;
    let initializing = false;
    const syncLock = () => {
      const next = document.body.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden';
      if (!instance || next === locked) return;
      locked = next;
      if (locked) instance.stop(); else instance.start();
    };
    const observer = new MutationObserver(syncLock);
    async function start() {
      if (!preference.matches || instance || initializing) return;
      initializing = true;
      const current = ++generation;
      try {
        const { default: Lenis } = await import('lenis');
        if (current !== generation || !preference.matches) return;
        instance = new Lenis({ autoRaf: true, lerp: 0.14, syncTouch: false, allowNestedScroll: true, stopInertiaOnNavigate: true });
        observer.observe(document.body, { attributes: true, attributeFilter: ['style'] });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
        locked = false;
        syncLock();
      } catch {
        // Native scrolling remains available if the enhancement cannot load.
      } finally {
        initializing = false;
      }
    }
    const onIntent = () => { void start(); };
    const onScrollTo = (event: Event) => {
      if (!instance) return;
      event.preventDefault();
      const target = (event as CustomEvent<number>).detail;
      // A product return can precede Lenis measuring the taller catalogue.
      if (target > instance.limit) instance.resize();
      instance.scrollTo(target, { immediate: true });
    };
    window.addEventListener('lxp:scroll-to', onScrollTo);
    const reset = () => {
      generation++;
      instance?.destroy();
      instance = undefined;
      observer.disconnect();
    };
    // Optional desktop scrolling is activated by intent, outside initial hydration.
    const events = ['pointermove', 'pointerdown', 'wheel', 'keydown'] as const;
    events.forEach(event => window.addEventListener(event, onIntent, { passive: true }));
    preference.addEventListener('change', reset);
    return () => {
      reset();
      window.removeEventListener('lxp:scroll-to', onScrollTo);
      events.forEach(event => window.removeEventListener(event, onIntent));
      preference.removeEventListener('change', reset);
    };
  }, [nativeScroll]);
  return null;
}
