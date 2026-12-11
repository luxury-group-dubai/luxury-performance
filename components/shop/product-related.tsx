import { Suspense } from 'react';
import { partnerForSupplier, partners } from '@/lib/partners';
import { getRelatedProducts } from '@/lib/shop/related-products-server';
import { supplierOf } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import { MoreFromBrands } from './more-from-brands';
import { ShopProductCard } from './shop-product-card';
import styles from './product-related.module.css';

type Props = { product: CatalogProduct; makes: { key: string; name: string }[] };

async function RelatedCards({ product, makes }: Props) {
  const result = await getRelatedProducts(product, makes.map(make => make.key)).catch(error => {
    console.error('Could not load related products for', product.handle, error);
    return null;
  });
  if (!result?.products.length) return null;

  const otherMake = !result.sameModel && makes.find(make => make.key === result.makeKey);
  return <section aria-labelledby="related-products-heading" className={styles.section}>
    <h2 id="related-products-heading">Related products</h2>
    {otherMake && <p className={styles.context}>For other {otherMake.name} models</p>}
    <div className={styles.grid}>
      {result.products.map(item => <ShopProductCard
        key={item.handle} product={item} title={item.title.replace(/^TECHART\s*[-–]\s*/i, '')}
        sizes="(max-width: 700px) 44vw, 23vw"
      />)}
    </div>
  </section>;
}

export function ProductRelated({ product, makes }: Props) {
  const partner = partnerForSupplier(supplierOf(product)) ?? partners.find(
    item => item.name.toLowerCase() === product.vendor.trim().toLowerCase()
  );
  if (!partner && !makes.length) return null;
  return <div className={styles.related}>
    {makes.length > 0 && <Suspense fallback={null}><RelatedCards product={product} makes={makes} /></Suspense>}
    <MoreFromBrands supplier={partner?.slug} makes={makes} id="product-brand-links" />
  </div>;
}
