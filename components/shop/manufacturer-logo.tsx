'use client';

import Image from 'next/image';
import { MenuLogo } from '@/components/shop-menu-cards';
import { SelectorLogo } from '@/components/selector-logo';
import { vehicleMenu } from '@/lib/shop-navigation';
import { valvetronicVehicles, type ValvetronicVehicleBrand } from '@/lib/valvetronic-vehicles';
import styles from './manufacturer-logo.module.css';

type Logo = Pick<ValvetronicVehicleBrand, 'logo' | 'monochrome' | 'lightLogo' | 'lightMonochrome'>;
const bmwRoundel = '/brand/crests/bmw-classic-roundel.webp';

const manufacturerLogos: Record<string, Logo> = {
  land_rover: { logo: '/brand/tuning-vehicles/land-rover-logo.svg' },
  mini: { logo: '/brand/navigation/mini.svg' },
  audi: { logo: '/brand/navigation/audi.svg', monochrome: true },
  bmw: { logo: bmwRoundel },
  alfa_romeo: { logo: '/brand/capristo-vehicles/alfa-romeo-logo.svg' },
  alpina: { logo: '/brand/capristo-vehicles/alpina-logo.svg' },
  bentley: { logo: '/brand/capristo-vehicles/bentley-logo.svg' },
  chevrolet: { logo: '/brand/capristo-vehicles/chevrolet-bowtie.svg', monochrome: true },
  jaguar: { logo: '/brand/capristo-vehicles/jaguar-logo.svg', monochrome: true },
  corvette: { logo: '/brand/valvetronic-vehicles/chevrolet-corvette-clean.png' },
};

const emblems: Record<string, { src: string; lightSrc?: string; width: number; height: number }> = {
  bmw: { src: bmwRoundel, width: 640, height: 640 },
  ferrari: { src: '/brand/crests/ferrari-rectangular.png', width: 1125, height: 1727 },
  lamborghini: { src: '/brand/crests/lamborghini-gold.png', width: 1116, height: 1280 },
  mclaren: { src: '/brand/navigation/wordmarks/mclaren.svg', lightSrc: '/brand/navigation/wordmarks/mclaren-dark.svg', width: 610, height: 60 },
  mercedes: { src: '/brand/navigation/mercedes.png', width: 2000, height: 1152 },
  porsche: { src: '/brand/crests/porsche-gold.jpg', width: 1883, height: 1883 },
  rolls_royce: { src: '/brand/crests/rolls-royce-badge.webp', width: 369, height: 646 },
};

/** Shared artwork for both shop entry paths and every brand's manufacturer selector. */
export function ManufacturerLogo({ make, name, preferEmblem = false, paper = false, emblemSizes = '(max-width: 700px) 160px, 320px' }: { make: string; name: string; preferEmblem?: boolean; paper?: boolean; emblemSizes?: string }) {
  const emblem = preferEmblem ? emblems[make] : undefined;
  if (emblem) return <span className={styles.emblem}>
    <Image src={paper ? emblem.lightSrc ?? emblem.src : emblem.src} width={emblem.width} height={emblem.height} alt="" data-emblem={make} sizes={emblemSizes} />
  </span>;
  const menu = manufacturerLogos[make] ? undefined : vehicleMenu.find(item => item.make === make);
  const artwork = manufacturerLogos[make] ?? valvetronicVehicles.find(item => item.make === make || item.mark.replaceAll('-', '_') === make);
  const onLight = paper && preferEmblem;
  const monoClass = onLight && (artwork?.lightMonochrome || artwork?.monochrome)
    ? styles.ink : artwork?.monochrome ? styles.monochrome : '';
  const mark = menu ? <MenuLogo reveal item={menu} /> : artwork
    ? <SelectorLogo label={name}><Image className={`${styles.logo} ${monoClass}`} data-make={make} src={onLight ? artwork.lightLogo ?? artwork.logo : artwork.logo} alt="" width={190} height={65} loading="eager" fetchPriority="high" /></SelectorLogo>
    : <span className={styles.name}>{name}</span>;
  return preferEmblem ? <span className={styles.largeMark}>{mark}</span> : mark;
}
