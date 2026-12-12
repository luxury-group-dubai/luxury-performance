import { ArrowUpRight } from 'lucide-react';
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
  return <ShopProductLink className={`shop-product-card ${styles.card} ${glass ? styles.glass : ''}`} handle={product.handle} href={href} productBasePath={productBasePath} from={from} prefetch={false}>
    <div className={`shop-product-image ${styles.media}`}>
      {image
        ? <CatalogThumbnail src={image.url} alt={image.altText && image.altText !== product.title ? image.altText : ''} sizes={sizes} preview={preview} />
        : <ProductImagePlaceholder vendor={product.vendor} />}
      <ShopProductCardBrands product={product} glass={glass} />
      <span className="shop-product-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
      {isUsedPart(product) && <span className="shop-used">Used</span>}
    </div>
    <Heading className={styles.title}>{title}</Heading>
    <p className={`shop-price ${styles.price}`}>
      {priceLabel ?? <>
        {!setSize && 'From '}
        <MoneyAmount price={product.priceRange.minVariantPrice} />
        {setSize && <small> / {wheelGroupUnit(setSize)}</small>}
      </>}
    </p>
  </ShopProductLink>;
}
