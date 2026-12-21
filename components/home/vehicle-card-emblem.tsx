import Image from 'next/image';
import { valvetronicVehicles } from '@/lib/valvetronic-vehicles';
import styles from './vehicle-card-emblem.module.css';

// Card artwork has different proportions from the selector wordmarks.
const cardMarks: Record<string, string> = {
  '911': '/brand/porsche-models/911.svg',
  cayenne: '/brand/porsche-models/cayenne.svg',
  mercedes: '/brand/navigation/mercedes.png',
  land_rover: '/brand/tuning-vehicles/land-rover-logo.svg',
  mini: '/brand/navigation/mini.svg',
  audi: '/brand/navigation/audi.svg',
  bmw: '/brand/crests/bmw-classic-roundel.webp',
  alfa_romeo: '/brand/capristo-vehicles/alfa-romeo-logo.svg',
  alpina: '/brand/capristo-vehicles/alpina-logo.svg',
  bentley: '/brand/capristo-vehicles/bentley-logo.svg',
};

const vehicleMarks = new Set([
  'aston_martin', 'chevrolet', 'dodge', 'ford', 'honda', 'lexus', 'lotus',
  'maserati', 'nissan', 'range_rover', 'toyota', 'volkswagen',
]);

export function cardEmblem(make: string) {
  if (!cardMarks[make] && !vehicleMarks.has(make)) return;
  const logo = cardMarks[make] ?? valvetronicVehicles.find(vehicle => vehicle.make === make)?.logo;
  if (!logo) return;
  return <span className={styles.mark} data-make={make}>
    <Image src={logo} alt="" width={160} height={100} sizes="160px" quality={90} />
  </span>;
}
