import Image from 'next/image';
import type { McLarenSpofecPart } from '@/lib/shop/novitec-mclaren-spofec-system';
import { mcLarenSpofecPhoto } from './novitec-photos';

export function CataloguePreview({ part }: { part: McLarenSpofecPart }) {
  const { src, tone } = mcLarenSpofecPhoto(part);
  return <Image src={src} alt="" fill unoptimized style={{ objectFit: 'contain' }} data-tone={tone} />;
}
