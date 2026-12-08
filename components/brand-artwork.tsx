import Image from 'next/image';
import { useId } from 'react';
import styles from './brand-artwork.module.css';

const artwork: Record<string, { name: string; src: string; width: number; height: number }> = {
  novitec: { name: 'NOVITEC', src: '/brand/novitec.svg', width: 228, height: 45 },
  valvetronic: { name: 'Valvetronic Designs', src: '/brand/valvetronic-compact.avif', width: 384, height: 97 },
  techart: { name: 'TECHART', src: '/brand/techart.svg', width: 487, height: 35 },
  'fi-exhaust': { name: 'FI Exhaust', src: '/brand/fi-exhaust.svg', width: 163, height: 64 },
  capristo: { name: 'Capristo', src: '/brand/capristo.svg', width: 537, height: 116 },
  gintani: { name: 'Gintani', src: '/brand/gintani.png', width: 2193, height: 665 },
  'liberty-walk': { name: 'Liberty Walk', src: '/brand/liberty-walk-symbol.png', width: 163, height: 177 },
  voltrix: { name: 'Voltrix', src: '/brand/voltrix.jpg', width: 1600, height: 260 },
  urban: { name: 'URBAN Automotive', src: '/brand/urban.svg', width: 644, height: 102 },
  lxp: { name: 'Luxury Performance', src: '/brand/lxp-white.svg', width: 1088, height: 280 },
  'lxp-tuning': { name: 'LXP Tuning', src: '/brand/lxp-white.svg', width: 1088, height: 280 },
  collectibles: { name: 'Collectibles', src: '/brand/collectibles-wordmark-script-white.png', width: 1000, height: 180 },
};

function CompactValvetronic({ sizes, loading, selector, alt }: { alt: string; sizes: string; loading: 'eager' | 'lazy'; selector: boolean }) {
  // Precompressed AVIF variants avoid converting the same logo a second time.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/valvetronic-compact.avif" srcSet="/brand/valvetronic-compact-200.avif 200w, /brand/valvetronic-compact.avif 384w" sizes={sizes} alt={alt} width={384} height={97} loading={loading} fetchPriority={selector ? 'high' : undefined} decoding="async" />;
}

/** Shared original artwork for the partner strip and both navigation menus. */
export function BrandArtwork({ brand, labelled = true, className = '', sizes = '200px', loading = 'eager', variant = 'compact' }: { brand: string; labelled?: boolean; className?: string; sizes?: string; loading?: 'eager' | 'lazy'; variant?: 'compact' | 'hero' | 'selector' }) {
  const filterId = `brand-alpha-${useId().replace(/:/g, '')}`;
  const original = artwork[brand];
  if (!original) return null;
  const selector = variant === 'selector';
  const compactSource = (src: string) => selector && /(?:gintani|liberty-walk-symbol|liberty-walk-lettering|fi-exhaust-lettering|collectibles-wordmark-script-white)\.png$/.test(src) ? src.replace('/brand/', '/brand/selectors/').replace('.png', '.webp') : src;
  const item = { ...original, src: compactSource(original.src) };
  const alt = labelled ? item.name : '';
  return <span className={`${styles.artwork} ${className}`} data-brand-artwork={brand} role={labelled ? 'img' : undefined} aria-label={labelled ? item.name : undefined}>
    {brand === 'lxp-tuning' || brand === 'collectibles' ? <span className={styles.lxpLockup} aria-hidden="true">
      <Image src={artwork.lxp.src} alt="" width={artwork.lxp.width} height={artwork.lxp.height} unoptimized loading={loading} fetchPriority={selector ? 'high' : undefined} />
      {brand === 'collectibles' ? <Image src={item.src} alt="" width={item.width} height={item.height} sizes="160px" unoptimized={selector} loading={loading} fetchPriority={selector ? 'high' : undefined} /> : <svg viewBox="-12 0 456 60" fill="currentColor">
        <g transform="matrix(1 0 -.18 1 11 0)">
          <path d="M0 0H67L60 12H38V60H26V12H0Z" />
          <path d="M76 0H88V36Q88 48 100 48H117Q129 48 129 36V0H141V36Q141 60 117 60H100Q76 60 76 36Z" />
          <path d="M154 60V0H167L208 42V0H220V60H207L166 18V60Z" />
          <path d="M234 0H247V60H234Z" />
          <path d="M261 60V0H274L315 42V0H327V60H314L273 18V60Z" />
          <path d="M413 0L406 12H364Q352 12 352 24V36Q352 48 364 48H400V36H377L384 25H412V60H364Q340 60 340 36V24Q340 0 364 0Z" />
        </g>
      </svg>}
    </span> : brand === 'fi-exhaust' || brand === 'liberty-walk' ? <span className={brand === 'fi-exhaust' ? styles.fi : styles.liberty}>
      <Image src={item.src} alt="" width={item.width} height={item.height} sizes={brand === 'fi-exhaust' ? '60px' : '40px'} unoptimized={selector || item.src.endsWith('.svg') || item.src.endsWith('.avif')} loading={loading} fetchPriority={selector ? 'high' : undefined} />
      <Image src={compactSource(brand === 'fi-exhaust' ? '/brand/fi-exhaust-lettering.png' : '/brand/liberty-walk-lettering.png')} unoptimized={selector} alt={alt} width={brand === 'fi-exhaust' ? 535 : 1200} height={brand === 'fi-exhaust' ? 73 : 137} sizes={brand === 'fi-exhaust' ? (variant === 'hero' ? '(max-width: 700px) 156px, 303px' : '(max-width: 700px) 110px, 128px') : '(max-width: 700px) 140px, 164px'} quality={variant === 'hero' ? 90 : 75} loading={loading} fetchPriority={selector ? 'high' : undefined} />
    </span> : brand === 'voltrix' && selector ? <Image src="/brand/selectors/voltrix.webp" alt={alt} width={400} height={65} unoptimized loading={loading} fetchPriority={selector ? 'high' : undefined} /> : brand === 'voltrix' ? <svg viewBox="0 0 1600 260" aria-hidden="true">
      <defs><filter id={filterId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -0.2126 -0.7152 -0.0722 1 0" /></filter></defs>
      <image href={item.src} width="1600" height="260" filter={`url(#${filterId})`} />
    </svg> : brand === 'valvetronic' ? (
      variant === 'hero'
        ? <Image src="/brand/valvetronic.png" alt={alt} width={1200} height={304} sizes={sizes} quality={90} loading={loading} fetchPriority={selector ? 'high' : undefined} />
        : <CompactValvetronic alt={alt} sizes={sizes} loading={loading} selector={selector} />
    ) : <Image src={item.src} alt={alt} width={item.width} height={item.height} sizes={sizes} quality={75} unoptimized={selector || item.src.endsWith('.svg') || item.src.endsWith('.avif')} loading={loading} fetchPriority={selector ? 'high' : undefined} />}
  </span>;
}
