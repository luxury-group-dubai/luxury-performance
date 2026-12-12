import { ArrowUpRight } from 'lucide-react';
import { supplierOf } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import { isUsedPart, wheelGroupSize, wheelGroupUnit } from '@/lib/shop/used-parts';
import { CatalogThumbnail } from './catalog-thumbnail';
import { MoneyAmount } from './money-amount';
import { ProductImagePlaceholder } from './product-image-placeholder';
import { ShopProductCardBrands } from './shop-product-card-brands';
import { ShopProductLink } from './shop-product-link';
import styles from './shop-product-card.module.css';

type Props = {
  product: CatalogProduct;
  sizes: string;
  title?: string;
  heading?: 'h2' | 'h3' | 'h4';
  href?: string;
  productBasePath?: string;
  from?: string;
  preview?: boolean;
  priceLabel?: string;
  glass?: boolean;
};

export function ShopProductCard({ product, sizes, title = product.title, heading: Heading = 'h3', href, productBasePath, from, preview, priceLabel, glass }: Props) {
  const setSize = wheelGroupSize(product);
  const image = product.featuredImage;
  const fillFrame = supplierOf(product) === 'valvetronic';
  return <ShopProductLink className={`shop-product-card ${styles.card} ${glass ? styles.glass : ''}`} handle={product.handle} href={href} productBasePath={productBasePath} from={from} prefetch={false}>
    <div className={`shop-product-image ${styles.media}`} data-fill={fillFrame || undefined}>
      {image && !fillFrame && <div className={styles.backdrop} aria-hidden="true">
        <CatalogThumbnail src={image.url} alt="" sizes={sizes} preview={preview} />
      </div>}
      {image
        ? <CatalogThumbnail src={image.url} alt={image.altText && image.altText !== product.title ? image.altText : ''} sizes={sizes} preview={preview} />
        : <ProductImagePlaceholder vendor={product.vendor} />}
      {isUsedPart(product) && <span className="shop-used">Used</span>}
    </div>
    <ShopProductCardBrands product={product} glass={glass} />
    <Heading className={styles.title}>{title}</Heading>
    <div className={styles.footer}>
      <p className={`shop-price ${styles.price}`}>
        {priceLabel ?? <>
          {!setSize && 'From'}
          <span className={styles.offer}>
            <MoneyAmount price={product.priceRange.minVariantPrice} />
            {setSize && <small className={styles.unit}> / {wheelGroupUnit(setSize)}</small>}
          </span>
        </>}
      </p>
      <span className={`button-primary ${styles.action}`} aria-hidden="true">View product <ArrowUpRight size={16} /></span>
    </div>
  </ShopProductLink>;
}
