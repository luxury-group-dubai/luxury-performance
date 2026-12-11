import Image from 'next/image';
import Link from 'next/link';
import { valvetronicVehicleHref, valvetronicVehicles } from '@/lib/valvetronic-vehicles';
import logoSelection from '../shop/logo-selection.module.css';
import styles from './valvetronic-vehicle-logos.module.css';

export function ValvetronicVehicleLogos() {
  return <ul className={`${styles.grid} ${logoSelection.grid}`} aria-label="Shop Valvetronic Designs by vehicle brand">
    {valvetronicVehicles.map(vehicle => <li key={vehicle.mark}>
      <Link
        href={valvetronicVehicleHref(vehicle)}
        prefetch={false}
        className={`${styles.brand} ${logoSelection.item}`}
        data-mark={vehicle.mark}
        aria-label={`Shop Valvetronic Designs for ${vehicle.name}`}
      >
        <Image
          src={vehicle.logo}
          alt=""
          width={200}
          height={80}
          sizes="(max-width: 700px) 32vw, 200px"
          className={`${styles.mark}${vehicle.monochrome ? ` ${styles.monochrome}` : ''}`}
        />
      </Link>
    </li>)}
  </ul>;
}
