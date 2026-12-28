import Image from 'next/image';
import { useId } from 'react';
import type { LamborghiniPart } from '@/lib/shop/novitec-lamborghini-system';
import bounds from './novitec-lamborghini-bounds.json';
import { lamborghiniPhoto } from './novitec-photos';

const photos: Record<string, number[]> = bounds;

export function LamborghiniPreview({ part }: { part: LamborghiniPart }) {
  const id = useId();
  const { article, kind, detail = '' } = part;
  if (kind === 'switch' || kind === 'tec') {
    return <Image src={'/images/partners/novitec-ferrari-system/' + (kind === 'switch' ? '90' : '80') + '.webp'}
      alt="" fill unoptimized style={{ objectFit: 'contain' }} />;
  }
  const { photo, src, mask } = lamborghiniPhoto(article);
  const [left, top, right, bottom, w, h] = photos[photo];
  const gold = /gold/i.test(detail) && photo !== article;
  const carbonGold = gold && photo === '22280';
  const darkTips = photo === '55541' && article !== photo;
  const tone = detail === 'Inconel' ? 'inconel' : gold && !carbonGold ? 'gold' : undefined;
  const gloss = /gloss/i.test(detail);
  const tint = 'url(#' + id + ')';
  const filter = darkTips ? tint : gloss ? 'contrast(1.2) brightness(1.32)' : undefined;
  const style = {
    maskImage: 'url(' + mask + ')',
    width: `min(${98 * w / (right - left)}cqw, ${98 * w / (bottom - top)}cqh)`,
    aspectRatio: String(w / h), translate: `${-50 * (left + right) / w}% ${-50 * (top + bottom) / h}%`,
  };
  return <>
    {(darkTips || carbonGold) && <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
      <defs>
        {/* Isolate the two metal liners inside the STO's carbon sleeves. */}
        {carbonGold && <clipPath id={id + '-liners'} clipPathUnits="objectBoundingBox">
          <ellipse cx="428" cy="231" rx="130" ry="32" transform={`scale(${1 / w} ${1 / h}) rotate(-5 428 231)`} />
          <ellipse cx="878" cy="540" rx="134" ry="41" transform={`scale(${1 / w} ${1 / h}) rotate(28 878 540)`} />
        </clipPath>}
        <filter id={id} colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0 .40 .83 .95 1 1 1 1 1" />
            <feFuncG type="table" tableValues={gold ? '0 .21 .56 .76 .90 .96 1 1 1' : '0 .41 .83 .95 1 1 1 1 1'} />
            <feFuncB type="table" tableValues={gold ? '0 .04 .13 .26 .51 .69 .85 .97 1' : '0 .42 .84 .96 1 1 1 1 1'} />
          </feComponentTransfer>
        </filter>
      </defs>
    </svg>}
    <Image src={src} width={w} height={h} unoptimized alt="" data-tone={tone} style={{ ...style, filter }} />
    {carbonGold && <Image src={src} width={w} height={h} unoptimized alt=""
      style={{ ...style, filter: tint, clipPath: 'url(#' + id + '-liners)' }} />}
  </>;
}
