import Link from 'next/link';
import styles from './product-details.module.css';

export function ProductModelLinks({ models }: { models: { name: string; href: string }[] }) {
  return <nav className={styles.modelLinks} aria-label="Browse parts by model">
    {models.map(model => <Link key={model.href} href={model.href} prefetch={false}>Browse {model.name} parts</Link>)}
  </nav>;
}
