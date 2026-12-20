import { BrandArtwork } from '@/components/brand-artwork';
import styles from './product-image-placeholder.module.css';

export function ProductImagePlaceholder({ vendor, showVendor = true }: { vendor: string; showVendor?: boolean }) {
  const brand = vendor.trim().toLowerCase().replace(/^fi exhaust$/, 'fi-exhaust');
  if (!['capristo', 'gintani', 'fi-exhaust', 'novitec', 'techart'].includes(brand)) return showVendor ? <span>{vendor}</span> : null;

  return <div className={styles.placeholder} role="img" aria-label={`${brand.toUpperCase()} — product photo unavailable`}>
    <BrandArtwork brand={brand} labelled={false} className={styles.logo} />
  </div>;
}
