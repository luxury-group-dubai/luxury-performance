import { VehiclePhotoRail } from './vehicle-photo-rail';
import { galleryOrder, valvetronicGallery } from './valvetronic-galleries';
import { cardEmblem } from './vehicle-card-emblem';
import Image from 'next/image';
import { showHomeFeatureFilms, showHomeScrollFeatures } from '@/lib/content';
import { valvetronicVehicles, valvetronicVehicleHref } from '@/lib/valvetronic-vehicles';
import styles from './valvetronic-vehicles.module.css';
import { ValvetronicFeatureFilm } from './valvetronic-feature-film';
import { ValvetronicExhaustCinema } from './valvetronic-exhaust-cinema';

const cards = [...valvetronicVehicles]
  .sort((a, b) => galleryOrder.indexOf(a.make) - galleryOrder.indexOf(b.make))
  .map(vehicle => ({
    name: vehicle.name,
    make: vehicle.make,
    emblem: cardEmblem(vehicle.make),
    label: 'Shop Valvetronic Designs for ' + vehicle.name,
    href: valvetronicVehicleHref(vehicle),
    preview: valvetronicGallery(vehicle.make, vehicle.name),
  }));

export function ValvetronicVehicles() {
  return <section id="valvetronic" className={styles.section} aria-labelledby="valvetronic-vehicles-title">
    <div className={styles.inner}>
      {showHomeScrollFeatures && <ValvetronicExhaustCinema />}
      <div className={styles.filmCover}>
        <div className={styles.vehiclesPanel}>
          <VehiclePhotoRail
            id="valvetronic-vehicle-cards"
            label="Valvetronic makes"
            heading={<h2 id="valvetronic-vehicles-title"><Image src="/brand/valvetronic-compact.avif" alt="Valvetronic Designs" width={384} height={97} sizes="(max-width: 700px) 186px, 238px" quality={75} /></h2>}
            all={{
              title: 'All Valvetronic', href: '/brands/valvetronic', label: 'Shop all Valvetronic exhausts',
              // Person removed from https://www.instagram.com/p/DHe8hXbMZHs/?img_index=1
              image: '/images/home/valvetronic-charger.webp',
              alt: 'Black Dodge Charger outside the Valvetronic Designs workshop',
            }}
            cards={cards}
          />
        </div>
        {showHomeFeatureFilms && <ValvetronicFeatureFilm />}
      </div>
    </div>
  </section>;
}
