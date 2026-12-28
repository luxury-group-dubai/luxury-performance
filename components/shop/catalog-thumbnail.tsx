import Image from 'next/image';
import { galleryImageSources } from '@/lib/shop/gallery-images';

const widths = [256, 384, 480, 640, 828, 1080];

export function CatalogThumbnail({ src, alt, sizes, preview = false }: {
  src: string; alt: string; sizes: string; preview?: boolean;
}) {
  const sources = galleryImageSources(src, widths, 640);
  if (!sources.srcSet) {
    return <Image src={src} alt={alt} width={700} height={700} sizes={sizes} unoptimized={preview} quality={src.startsWith('/images/partners/zacoe/') ? 95 : 75} loading="lazy" />;
  }
  // Shopify already serves the responsive sizes in srcSet.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...sources} sizes={sizes} alt={alt} width={700} height={700} loading="lazy" decoding="async" />;
}
