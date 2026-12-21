import Image from 'next/image';
import styles from './novitec-models.module.css';
import { VehiclePhotoRail } from './vehicle-photo-rail';
import type { ModelPreviewImage } from './novitec-model-preview';
import { additionalModelGalleries } from './novitec-model-galleries';
import { supplierVehicleHref } from '@/lib/shop/routes';

const purosangueImages: readonly ModelPreviewImage[] = [
  { image: "purosangue-gallery/06-front-corner.jpg", label: "Front corner", alt: "Red NOVITEC Ferrari Purosangue front corner with carbon fibre splitter and yellow accent" },
  { image: "purosangue-gallery/15-elevated-front.jpg", label: "Elevated front three-quarter", alt: "Red NOVITEC Ferrari Purosangue ESTESO with gold wheels, elevated front three-quarter view" },
  { image: "purosangue-gallery/14-rear-wheel-cover.jpg", label: "Rear wheel and body", alt: "Red NOVITEC Ferrari Purosangue ESTESO with a gold rear wheel and carbon wheel arch" },
  { image: "purosangue-gallery/19-rear-three-quarter.jpg", label: "Rear three-quarter", alt: "Red NOVITEC Ferrari Purosangue ESTESO with gold wheels, rear three-quarter view" },
];

const revueltoImages: readonly ModelPreviewImage[] = [
  { image: "revuelto-gallery/14-front-bonnet.jpg", label: "Bonnet and front corner", alt: "Green Lamborghini Revuelto bonnet, badge and angular front corner with carbon detailing" },
  { image: "revuelto-gallery/11-rear-wheel.jpg", label: "Rear wheel and body", alt: "Gold NOVITEC NL6 rear wheel and green rear quarter of a Lamborghini Revuelto" },
  { image: "revuelto-gallery/05-exhaust-cover.jpg", label: "Exhaust and carbon rear detail", alt: "Gold NOVITEC exhaust tips and carbon rear bodywork on a green Lamborghini Revuelto" },
  { image: "revuelto-gallery/15-rear-three-quarter.jpg", label: "Rear three-quarter", alt: "Green NOVITEC Lamborghini Revuelto with gold NL6 wheels, rear three-quarter view" },
];

const models = [
  { name: 'Purosangue', make: 'Ferrari', slug: 'purosangue', preview: purosangueImages },
  { name: 'Revuelto', make: 'Lamborghini', slug: 'revuelto', preview: revueltoImages },
  { name: 'SF90', make: 'Ferrari', slug: 'sf90', preview: additionalModelGalleries.sf90 },
  { name: '12Cilindri', make: 'Ferrari', slug: '12cilindri', preview: additionalModelGalleries['12cilindri'] },
  { name: 'Urus', make: 'Lamborghini', slug: 'urus', preview: additionalModelGalleries.urus },
  { name: '812', make: 'Ferrari', slug: '812', preview: additionalModelGalleries['812'] },
  { name: 'F8', make: 'Ferrari', slug: 'f8', preview: additionalModelGalleries.f8 },
  { name: '750S', make: 'McLaren', slug: '750s', preview: additionalModelGalleries['750s'] },
  { name: 'Cullinan', make: 'Rolls-Royce', slug: 'cullinan', preview: additionalModelGalleries.cullinan },
  { name: 'Spectre', make: 'Rolls-Royce', slug: 'spectre', preview: additionalModelGalleries.spectre },
];

export function NovitecModels() {
  return <section id="novitec" className={styles.section} aria-labelledby="novitec-models-title">
    <VehiclePhotoRail
      id="novitec-model-cards"
      label="NOVITEC models"
      heading={<h2 id="novitec-models-title"><Image src="/brand/novitec.svg" alt="NOVITEC" width={228} height={45} /></h2>}
      all={{
        title: 'All Novitec', href: '/brands/novitec', label: 'Shop all Novitec parts',
        image: '/images/novitec-models/all-novitec-purosangue-esteso-original.jpg',
        alt: 'Grey NOVITEC Ferrari Purosangue ESTESO outside NOVITEC headquarters',
      }}
      cards={models.map(({ name, make, slug, preview }) => {
        const key = make.toLowerCase().replaceAll('-', '_');
        return {
          name, make: key, href: supplierVehicleHref('novitec', key, slug),
          label: 'Shop NOVITEC for ' + make + ' ' + name,
          preview: preview.map(photo => ({ ...photo, image: '/images/novitec-models/' + photo.image })),
        };
      })}
    />
  </section>;
}
