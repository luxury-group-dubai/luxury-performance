import Image from 'next/image';
import type { CSSProperties } from 'react';
import styles from './preview.module.css';

const artworkHeight = 598;
const profileWheelBaseline = 435;
const shadowStripBaseline = 441;
const relativeY = (y: number) => `${y / artworkHeight * 100}%`;

// Last row of the photographed shadow in each 1116×598 cover.
const shadowBottom: Record<string, number> = {
  '12cilindri': 442, '12cilindri-coupe-side': 442, '12cilindri-spider-side': 444,
  '750s': 455, '812-gts': 443, '812-superfast': 443, '849-testarossa-cutout': 444,
  'cullinan': 447, 'cullinan-series-ii': 472,
  'f8': 443, 'f8-spider': 443, 'f8-tributo': 443,
  'purosangue': 447, 'revuelto': 439, 'senna': 442,
  'sf90': 445, 'sf90-spider': 445, 'spectre': 447,
  'urus': 432, 'urus-performante': 439, 'urus-s': 443,
};

export function ModelGroundShadow({ cover, separate = false, softContact = false }: { cover: string; separate?: boolean; softContact?: boolean }) {
  const slug = cover.split('/').pop()?.replace(/\.[^.]+$/, '') ?? '';
  const separateStrip = separate || slug === '849-testarossa-cutout';
  const shadow = separateStrip
    ? '/images/novitec-models/shop-profiles/849-testarossa-shadow.webp'
    : cover;
  const bottom = separateStrip ? shadowBottom['849-testarossa-cutout'] : shadowBottom[slug] ?? 445;
  const style = {
    '--shadow-crop': relativeY(bottom - 20),
    '--shadow-shift': separateStrip ? '0%' : relativeY(437 - bottom),
    '--shadow-strip-baseline': relativeY(shadowStripBaseline),
    '--shadow-wheel-offset': relativeY(profileWheelBaseline - shadowStripBaseline),
  } as CSSProperties;

  return <Image
    className={`${styles.selectedImage} ${styles.selectedShadow}`}
    style={style}
    data-soft-contact={softContact ? true : undefined}
    src={shadow}
    alt=""
    aria-hidden="true"
    width={1116}
    height={artworkHeight}
    sizes="(max-width: 700px) 85vw, 40vw"
  />;
}
