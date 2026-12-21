'use client';

import type { ReactNode } from 'react';
import styles from './shop-product-card-brands.module.css';

let visibility: IntersectionObserver | undefined;

function observeRibbon(node: HTMLDivElement | null) {
  if (!node || typeof IntersectionObserver === 'undefined') return;
  visibility ??= new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= 0.8) entry.target.setAttribute('data-visible', '');
      else if (!entry.isIntersecting) entry.target.removeAttribute('data-visible');
    }
  }, { threshold: [0, 0.8] });
  visibility.observe(node);
  return () => visibility?.unobserve(node);
}

export function ProductBadgeRibbon({ glass, children }: { glass: boolean; children: ReactNode }) {
  return <div ref={observeRibbon} className={styles.brands} data-glass={glass || undefined}>
    <div className={styles.ribbon}>{children}</div>
  </div>;
}
