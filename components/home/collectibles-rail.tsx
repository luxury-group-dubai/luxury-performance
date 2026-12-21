'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { BrandArtwork } from '@/components/brand-artwork';
import { collectiblesReturnHref, featuredPosition } from '@/components/shop/product-navigation';
import products from '@/app/shop/category-shortcuts.module.css';
import { ModelCaption } from './novitec-model-preview';
import { RailControls } from './rail-controls';
import styles from './brand-vehicles.module.css';
import rail from './home-rail.module.css';
import photos from './novitec-models.module.css';

export function CollectiblesRail({ children }: { children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => {
      const saved = featuredPosition(collectiblesReturnHref);
      if (row.current && saved) row.current.scrollLeft = saved.left;
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return <section id="collectibles" className={styles.section} aria-labelledby="collectibles-heading">
    <div className={photos.heading}>
      <h2 id="collectibles-heading"><BrandArtwork brand="collectibles" className={styles.logo} loading="lazy" /></h2>
      <RailControls row={row} id="collectibles-row" label="collectibles" />
    </div>
    <div ref={row} id="collectibles-row" className={products.cards + ' ' + rail.cards}>
      <div className={rail.slot}>
        <Link className={photos.card + ' ' + photos.all} href="/collectibles" prefetch={false}>
          <div className={photos.image + ' ' + styles.collectiblesCover}>
            <Image src="/images/partners/lxp-collectibles-jesko.webp" alt="" fill sizes="(max-width: 760px) 74vw, (max-width: 1050px) 40vw, 27vw" />
          </div>
          <div className={photos.caption}><ModelCaption title="All Collectibles" /></div>
        </Link>
      </div>
      {children}
    </div>
  </section>;
}
