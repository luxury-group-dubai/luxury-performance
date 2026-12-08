'use client';

import Image from 'next/image';
import { MenuLogo } from '@/components/shop-menu-cards';
import { SelectorLogo } from '@/components/selector-logo';
import { vehicleMenu } from '@/lib/shop-navigation';
import { valvetronicVehicles } from '@/lib/valvetronic-vehicles';
import styles from './manufacturer-logo.module.css';

const manufacturerLogos: Record<string, { logo: string; monochrome?: boolean }> = {
  audi: { logo: '/brand/navigation/audi.svg', monochrome: true },
  bmw: { logo: '/brand/navigation/wordmarks/bmw.svg' },
  alfa_romeo: { logo: '/brand/capristo-vehicles/alfa-romeo-logo.svg' },
  alpina: { logo: '/brand/capristo-vehicles/alpina-logo.svg' },
  bentley: { logo: '/brand/capristo-vehicles/bentley-logo.svg' },
  chevrolet: { logo: '/brand/capristo-vehicles/chevrolet-bowtie.svg', monochrome: true },
  jaguar: { logo: '/brand/capristo-vehicles/jaguar-logo.svg', monochrome: true },
  corvette: { logo: '/brand/valvetronic-vehicles/chevrolet-corvette-clean.png' },
};

const emblems: Record<string, { src: string; width: number; height: number }> = {
  bmw: { src: '/brand/navigation/wordmarks/bmw.svg', width: 53, height: 53 },
  ferrari: { src: '/brand/crests/ferrari-rectangular.png', width: 1125, height: 1727 },
  lamborghini: { src: '/brand/crests/lamborghini-gold.png', width: 1116, height: 1280 },
  mclaren: { src: '/brand/navigation/wordmarks/mclaren.svg', width: 610, height: 60 },
  mercedes: { src: '/brand/navigation/mercedes.png', width: 2000, height: 1152 },
  porsche: { src: '/brand/navigation/porsche.png', width: 1525, height: 2000 },
  rolls_royce: { src: '/brand/navigation/rolls-royce.png', width: 1310, height: 1312 },
};

/** Shared artwork for both shop entry paths and every brand's manufacturer selector. */
export function ManufacturerLogo({ make, name, preferEmblem = false, paper = false }: { make: string; name: string; preferEmblem?: boolean; paper?: boolean }) {
  const emblem = preferEmblem ? emblems[make] : undefined;
  if (emblem) return <span className={styles.emblem}>
    <Image {...emblem} alt="" data-emblem={make} sizes="(max-width: 700px) 160px, 320px" />
  </span>;
  const menu = manufacturerLogos[make] ? undefined : vehicleMenu.find(item => item.href.endsWith(`make=${make}`));
  const artwork = manufacturerLogos[make] ?? valvetronicVehicles.find(item => item.make === make || item.mark.replaceAll('-', '_') === make);
  const mark = menu ? <MenuLogo reveal item={menu} /> : artwork
    ? <SelectorLogo label={name}><Image className={`${styles.logo}${artwork.monochrome ? ` ${styles.monochrome}` : ''}`} data-make={make} src={paper && make === 'bmw' ? '/brand/navigation/wordmarks/bmw-dark.svg' : artwork.logo} alt="" width={190} height={65} loading="eager" fetchPriority="high" /></SelectorLogo>
    : <span className={styles.name}>{name}</span>;
  return preferEmblem ? <span className={styles.largeMark}>{mark}</span> : mark;
}
