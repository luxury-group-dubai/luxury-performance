import Link from 'next/link';
import type { CatalogProduct } from '@/lib/shop/types';
import { shopPathFilters } from '@/lib/shop/routes';
import { filterProducts, supplierOf } from '@/lib/shop/taxonomy';
import { getRelatedCatalog } from '@/lib/shop/related-products-server';
import { supersededProductHandles } from '@/lib/shop/related-products';
import styles from './product-details.module.css';

export async function ProductModelLinks({ product, models }: {
  product: CatalogProduct;
  models: { name: string; href: string }[];
}) {
  let shelves = models;
  if (supplierOf(product) === 'capristo') {
    // The CAPRISTO picker opens the product itself if it's the only listing.
    const catalog = await getRelatedCatalog();
    const replaced = supersededProductHandles(catalog);
    shelves = models.filter(model => filterProducts(catalog, shopPathFilters(model.href))
      .some(candidate => candidate.handle !== product.handle && !replaced.has(candidate.handle)));
  }
  if (!shelves.length) return null;
  return <nav className={styles.modelLinks} aria-label="Browse parts by model">
    {shelves.map(model => <Link key={model.href} href={model.href} prefetch={false}>Browse {model.name} parts</Link>)}
  </nav>;
}
