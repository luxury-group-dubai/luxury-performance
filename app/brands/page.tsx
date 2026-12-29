import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { partners } from '@/lib/partners';
import { partnerCardImages } from '@/lib/brand-hero-images';
import { BrandArtwork } from '@/components/brand-artwork';
import { ActionArrow } from '@/components/action-arrow';
import styles from './directory.module.css';

export const metadata: Metadata = withSharing({ title: 'Performance Upgrade Brands in Dubai', description: 'Discover NOVITEC, TECHART, Valvetronic Designs, CAPRISTO, FI Exhaust, Gintani and ZACOE with Luxury Performance, Dubai.', alternates: { canonical: '/brands' }, robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true } });

export default function Brands() {
  return <div className={styles.directory}>
    <header className={styles.intro}>
      <h1>Brands</h1>
      <p>Explore the brands behind our performance, sound and styling upgrades.</p>
    </header>
    <section className={styles.grid} aria-label="Upgrade brands">
      {partners.filter(partner => !partner.stockOnly).map((partner, index) => {
        const artwork = partnerCardImages[partner.slug];
        return <Link key={partner.slug} href={`/brands/${partner.slug}`} className={styles.card} data-brand={partner.slug} aria-label={`Explore ${partner.name}`}>
          <Image className={styles.photo} src={artwork?.image || partner.image} alt={artwork?.alt || partner.imageAlt} fill sizes={partner.slug === 'novitec' ? '(max-width: 700px) 135vw, 68vw' : '(max-width: 700px) calc(100vw - 32px), calc(50vw - 32px)'} quality={90} loading={index < 2 ? 'eager' : 'lazy'} />
          <div className={styles.caption}>
            <h2 className={styles.brand}><span className="sr-only">{partner.name}</span><BrandArtwork brand={partner.slug} labelled={false} className={styles.logo} sizes="(max-width: 700px) 180px, 250px" /></h2>
            <span className={styles.explore}><span>Explore</span><ActionArrow size={23} strokeWidth={1.3} /></span>
          </div>
        </Link>;
      })}
    </section>
  </div>;
}
