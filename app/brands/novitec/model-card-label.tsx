import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import styles from './[make]/models.module.css';

export function NovitecModelCardLabel({ make, brand, name }: { make: string; brand: string; name: string }) {
  return <span className={styles.cardLabel}>
    <span className={styles.modelEmblem} data-make={make} aria-hidden="true">
      <ManufacturerLogo make={make} name={brand} preferEmblem emblemSizes="48px" />
    </span>
    <strong>{name}</strong>
  </span>;
}
