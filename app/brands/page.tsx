import type { Metadata } from 'next';
import Link from 'next/link';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import logoSelection from '@/components/shop/logo-selection.module.css';
import { carBrandPath, getCarBrands } from './catalogue';
import styles from '../preview/shop/shop-entry.module.css';

export const metadata: Metadata = {
  title: 'Car Brands | Performance Parts in Dubai',
  description: 'Browse performance parts and upgrades by car brand. Choose your make and model to find compatible parts from Luxury Performance in Dubai.',
  alternates: { canonical: '/brands' },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
};

export default async function Brands() {
  const manufacturers = await getCarBrands();

  return <div className={styles.page}>
    <header className={styles.intro}>
      <div className={styles.headline}>
        <h1 className={styles.overviewTitle}>Brands</h1>
        <p>Choose your car brand to find upgrades for your model.</p>
      </div>
    </header>
    <nav className={styles.browse} aria-label="Car brands">
      <div className={`${styles.vehicleGrid} ${logoSelection.grid}`}>
        {manufacturers.map(({ key, name }) => <Link key={key} href={carBrandPath(key)} className={`${styles.brandCard} ${logoSelection.item}`} aria-label={`Explore ${name} parts`} prefetch={false}>
          <ManufacturerLogo make={key} name={name} />
          <span className="sr-only">{name}</span>
        </Link>)}
      </div>
    </nav>
  </div>;
}
