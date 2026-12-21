'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import s from './vehicle-results.module.css';

function stickToViewport(sidebar: HTMLElement) {
  const top = parseFloat(getComputedStyle(sidebar).top);
  let offset = top;
  let lowerLimit = top;
  let previousY = 0;

  // Move tall filters with the page between the two sticky positions.
  // The grid still bounds the sidebar at both ends of the catalogue.
  function scroll() {
    const y = Math.max(0, window.scrollY);
    const next = Math.max(lowerLimit, Math.min(top, offset + (previousY - y)));
    previousY = y;
    if (next === offset) return;
    offset = next;
    sidebar.style.top = offset + 'px';
  }

  function measure() {
    lowerLimit = Math.min(top, window.innerHeight - sidebar.getBoundingClientRect().height - 20);
    scroll();
  }

  const observer = new ResizeObserver(measure);
  observer.observe(sidebar);
  measure();
  window.addEventListener('scroll', scroll, { passive: true });
  window.addEventListener('resize', measure);
  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('resize', measure);
    sidebar.style.removeProperty('top');
  };
}

export function FilterSidebar({ children, busy }: { children: ReactNode; busy?: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const sidebar = ref.current;
    if (!sidebar) return;
    const desktop = window.matchMedia('(min-width: 1051px)');
    let detach: (() => void) | undefined;
    function update() {
      detach?.();
      detach = desktop.matches && sidebar ? stickToViewport(sidebar) : undefined;
    }
    update();
    desktop.addEventListener('change', update);
    return () => {
      desktop.removeEventListener('change', update);
      detach?.();
    };
  }, []);

  return <aside ref={ref} className={s.sidebar} aria-label="Product filters" aria-busy={busy}>
    {children}
  </aside>;
}
