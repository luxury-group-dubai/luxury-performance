import Image, { type ImageProps } from 'next/image';
import { useId, type CSSProperties } from 'react';
import { bounds, type tipPreviews } from './novitec-photos';

// Fixed to the original product photo coordinates. Leave the air gap,
// carbon, buttons and grilles outside the finish layer.
const metalRegions: Record<string, { width: number; height: number; path: string }> = {
  '84955': {
    width: 1460, height: 798,
    path: `M387 131 a128 60 0 1 0 256 0 a128 60 0 1 0 -256 0
      M797 271 a137 69 0 1 0 274 0 a137 69 0 1 0 -274 0
      M200 330 H391 L394 383 C414 450 619 450 644 383 L700 387 L791 407
      L797 503 C815 581 1025 601 1063 505 H1140 V770 H200Z
      M648 123 H699 V205 H648Z M1075 285 H1180 V375 H1073Z`,
  },
  '33370': {
    width: 1460, height: 798,
    path: `M345 319 C370 220 544 259 523 352 L495 434 C469 510 310 471 328 397Z
      M530 210 C551 132 715 158 692 248 L666 320 C637 386 495 345 520 258Z
      M794 447 C823 327 1001 368 997 474 L1016 501 C1011 586 831 573 794 468Z
      M931 305 C944 214 1093 227 1119 310 L1140 363 C1118 455 940 414 931 305Z`,
  },
  '33333': {
    width: 1460, height: 798,
    path: `M278 565 Q301 438 437 385 Q450 283 567 239 C653 213 694 392 536 439
      Q548 540 482 573 Q333 638 289 618Z
      M765 261 Q811 121 976 297 L982 312 Q1169 329 1171 484 Q1141 523 987 486
      L864 380 Q741 375 765 261Z`,
  },
};

type Preview = typeof tipPreviews[string];

// The two light wordmarks are openings in the black Purosangue plates.
// Limit the knockout to those areas so the bright rims and welds stay intact.
export function PurosangueSteelTips({ src }: Pick<ImageProps, 'src'>) {
  const id = useId();
  const lettering = '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -0.42';
  return <>
    <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
          <feColorMatrix in="SourceGraphic" x="23%" y="65.5%" width="11%" height="11%" values={lettering} result="left" />
          <feColorMatrix in="SourceGraphic" x="70%" y="53%" width="12%" height="7%" values={lettering} result="right" />
          <feComposite in="SourceGraphic" in2="left" operator="out" />
          <feComposite in2="right" operator="out" />
        </filter>
      </defs>
    </svg>
    <Image src={src} width={1536} height={1024} alt="" unoptimized
      style={{ width: 'min(100cqw, 150cqh)', aspectRatio: '3 / 2', translate: '-50% -50%', filter: `url(#${id})` }} />
  </>;
}

export function TipPreview({ preview }: { preview: Preview }) {
  const { photo, metal, cover, illustration } = preview;
  const id = useId();
  if (illustration) {
    // Leave room for the missing sleeve so the metal keeps the same apparent diameter.
    const bareSF90 = photo === '09052' || photo === '09057';
    return <Image src={`/images/partners/novitec-ferrari-system/tip-${photo}.webp`} alt=""
      fill unoptimized loading="eager" data-metal={metal} data-cover={cover}
      style={{ objectFit: 'contain', scale: bareSF90 ? '0.945' : undefined }} />;
  }
  const region = metalRegions[photo];
  const [left, top, right, bottom, ratio = 1] = bounds[photo] ?? [0, 0, 960, 960];
  const layout: CSSProperties = {
    maskImage: `url(/images/partners/novitec-ferrari-system/${photo}.svg)`,
    aspectRatio: String(ratio),
    width: `min(${96000 / (right - left)}cqw, ${96000 * ratio / (bottom - top)}cqh)`,
    translate: `${-(left + right) / 19.2}% ${-(top + bottom) / 19.2}%`,
  };
  const src = `/images/partners/novitec-ferrari-system/tip-${photo}.jpg`;
  const gold = metal === 'gold';
  const filter = gold ? (photo === '84951' ? 'brightness(1.7) ' : '') + `url(#${id}-gold)`
    : photo === '33333' && metal === 'black' ? 'brightness(.32) contrast(1.1)'
    : photo === '33370' && metal === 'polished' ? 'brightness(5) contrast(1.12)' : undefined;
  const props = { src, width: 960, height: Math.round(960 / ratio), unoptimized: true };
  return <>
    {filter && <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
      <defs>
        {region && <clipPath id={id + '-metal'} clipPathUnits="objectBoundingBox">
          <path transform={`scale(${1 / region.width} ${1 / region.height})`} d={region.path} />
        </clipPath>}
        {gold && <filter id={id + '-gold'} colorInterpolationFilters="sRGB">
          {/* Preserve deep shadows in the bores and neutral specular highlights. */}
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0 .33 .59 .76 .85 .91 .95 .97 .98 .99 1 1 1 1 1 1 1" />
            <feFuncG type="table" tableValues="0 .21 .40 .55 .66 .75 .81 .85 .89 .92 .94 .96 .97 .98 .99 1 1" />
            <feFuncB type="table" tableValues="0 .09 .16 .23 .32 .43 .53 .61 .70 .76 .82 .86 .90 .93 .96 .98 1" />
          </feComponentTransfer>
        </filter>}
      </defs>
    </svg>}
    <div data-metal={metal} data-cover={cover}
      style={{ ...layout, position: 'absolute', left: '50%', top: '50%', maskSize: '100% 100%' }}>
      <Image {...props} loading="eager" alt="" style={{ width: '100%', height: '100%', objectFit: 'contain',
        filter: !region ? filter : cover === 'matt' ? 'contrast(.84) brightness(.86)' : undefined }} />
      {region && filter && <Image {...props} loading="eager" alt=""
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter, clipPath: `url(#${id}-metal)` }} />}
    </div>
  </>;
}
