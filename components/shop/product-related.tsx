import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { BrandArtwork } from '@/components/brand-artwork';
import { LogoOnPaperFilter } from '@/components/logo-on-paper-filter';
import { carBrandPath } from '@/app/brands/catalogue';
import { partnerForSupplier, partners } from '@/lib/partners';
import { CatalogThumbnail } from './catalog-thumbnail';
import { getRelatedProducts } from '@/lib/shop/related-products-server';
import { categoryOf, supplierOf } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import { isUsedPart, wheelGroupSize, wheelGroupUnit } from '@/lib/shop/used-parts';
import { ManufacturerLogo } from './manufacturer-logo';
import { MoneyAmount } from './money-amount';
import { ProductImagePlaceholder } from './product-image-placeholder';
import styles from './product-related.module.css';

type Props = { product: CatalogProduct; makes: { key: string; name: string }[] };

function RelatedCard({ product }: { product: CatalogProduct }) {
  const { featuredImage, title } = product;
  const setSize = wheelGroupSize(product);
  return <Link href={`/products/${product.handle}`} prefetch={false} className="shop-product-card">
    <div className="shop-product-image">
      {featuredImage ? <CatalogThumbnail src={featuredImage.url} alt="" sizes="(max-width: 700px) 44vw, 23vw" /> : <ProductImagePlaceholder vendor={product.vendor} />}
      {isUsedPart(product) && <span className="shop-used">Used</span>}
      <span className="shop-product-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
    </div>
    <div className="shop-card-meta"><span>{product.vendor}</span><span>{categoryOf(product)}</span></div>
    <h3>{title.replace(/^TECHART\s*[-–]\s*/i, '')}</h3>
    <p className="shop-price">{!setSize && 'From '}<MoneyAmount price={product.priceRange.minVariantPrice} />{setSize && ` / ${wheelGroupUnit(setSize)}`}</p>
  </Link>;
}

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
      {result.products.map(item => <RelatedCard key={item.handle} product={item} />)}
    </div>
  </section>;
}

function BrandTile({ href, name, children }: { href: string; name: string; children: ReactNode }) {
  return <Link className={styles.brandTile} href={href} prefetch={false}>
    <span className={styles.mark} aria-hidden="true">{children}</span>
    <span className={styles.caption}>
      <span>More from</span>{' '}<span>{name} <ArrowUpRight size={15} aria-hidden="true" /></span>
    </span>
  </Link>;
}

export function ProductRelated({ product, makes }: Props) {
  const partner = partnerForSupplier(supplierOf(product)) ?? partners.find(
    item => item.name.toLowerCase() === product.vendor.trim().toLowerCase()
  );
  if (!partner && !makes.length) return null;
  return <div className={styles.related}>
    {makes.length > 0 && <Suspense fallback={null}><RelatedCards product={product} makes={makes} /></Suspense>}
    {partner && <LogoOnPaperFilter id="product-logo-on-paper" />}
    <nav id="product-brand-links" className={styles.brands} aria-label="More from these brands">
      {partner && <BrandTile href={`/upgrades/${partner.slug}`} name={partner.name}>
        <BrandArtwork brand={partner.slug} labelled={false} sizes="(max-width: 700px) 150px, 220px" loading="lazy" />
      </BrandTile>}
      {makes.length > 0 && <div className={styles.carBrands}>
        {makes.map(({ key, name }) => <BrandTile key={key} href={carBrandPath(key)} name={name}>
          <ManufacturerLogo make={key} name={name} preferEmblem paper />
        </BrandTile>)}
      </div>}
    </nav>
  </div>;
}
