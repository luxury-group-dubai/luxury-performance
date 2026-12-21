import type { ReactNode } from 'react';
import { ChevronRight } from '@/components/icons';
import { EyeIcon } from '@solar-icons/react/linear/eye';
import type { CatalogProduct } from '@/lib/shop/types';
import { productCardPhoto } from '@/lib/shop/product-card-photo';
import { usedPartCopy, wheelGroupSize, wheelGroupUnit } from '@/lib/shop/used-parts';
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
  detail?: ReactNode;
  badge?: ReactNode;
  featured?: boolean;
  heading?: 'h2' | 'h3' | 'h4';
  href?: string;
  productBasePath?: string;
  from?: string;
  preview?: boolean;
  priceLabel?: string;
  glass?: boolean;
};

export function ShopProductCard({ product, sizes, title = product.title, detail, badge, featured, heading: Heading = 'h3', href, productBasePath, from, preview, priceLabel, glass }: Props) {
  const used = usedPartCopy(product);
  const setSize = wheelGroupSize(product);
  const image = productCardPhoto(product);
  const badges = (badge || used) && <div className={styles.badges}>
    {badge}
    {used && <span data-state="Used">Used</span>}
  </div>;
  return <ShopProductLink className={`shop-product-card ${styles.card} ${glass ? styles.glass : ''}`} handle={product.handle} href={href} productBasePath={productBasePath} from={from} prefetch={false}>
    <div data-has-badge={badge || used ? true : undefined} className={`shop-product-image ${styles.media}`}>
      {image
        ? <CatalogThumbnail src={image.url} alt={image.altText && image.altText !== product.title ? image.altText : ''} sizes={sizes} preview={preview} />
        : <ProductImagePlaceholder vendor={product.vendor} />}
      {!featured && badges}
      <ShopProductCardBrands product={product} glass={glass} />
      {!featured && <span className="shop-product-view" aria-hidden="true"><EyeIcon size={18} /></span>}
    </div>
    {featured && badges}
    <Heading className={styles.title}>{used?.title ?? title}</Heading>
    {used && !featured ? used.reference && <span className={styles.reference}>Ref. {used.reference}</span> : detail}
    <p className={`shop-price ${styles.price}`}>
      {priceLabel ?? <>
        {!setSize && 'From '}
        <MoneyAmount price={product.priceRange.minVariantPrice} />
        {setSize && <small> / {wheelGroupUnit(setSize)}</small>}
      </>}
    </p>
    {featured && <span className="shop-product-view" aria-hidden="true"><ChevronRight size={20} strokeWidth={2.5} /></span>}
  </ShopProductLink>;
}
