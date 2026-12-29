import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CategoryTiles } from './category-tiles';
import styles from '../preview/shop/shop-entry.module.css';

export const metadata: Metadata = withSharing({
  title: 'Shop Performance Parts by Category in Dubai',
  description: 'Browse exhausts, body kits, wheels, suspension, interior and accessories. Choose your vehicle to find compatible parts.',
  alternates: { canonical: '/categories' },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
});

export default function Categories() {
  return <div className={styles.page}>
    <header className={styles.intro}>
      <div className={styles.headline}>
        <h1 className={styles.overviewTitle}>Categories</h1>
        <p>Browse parts by category or <Link href="/vehicles">choose your vehicle</Link> to check fitment.</p>
      </div>
    </header>
    <nav className={styles.browse} aria-label="Shop by category"><CategoryTiles /></nav>
  </div>;
}
