import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { vehicleChoiceHref, vehicleModelKey, type VehicleChoice } from '@/app/preview/shop/vehicle-navigation';
import { ManufacturerLogo } from './manufacturer-logo';
import { SelectorCarCutout } from './selector-car-cutout';
import styles from './vehicle-model-cards.module.css';

type Props = {
  make: string;
  makeName: string;
  models: readonly VehicleChoice[];
  upgrade?: string;
  scroll?: boolean;
};

type PictureProps = {
  make: string;
  makeName: string;
  model: string;
  profile?: string;
};

export function VehicleModelPicture({ make, makeName, model, profile }: PictureProps) {
  const key = vehicleModelKey(make, model);
  const flip = make === 'porsche' && (key === '911' || key === 'cayenne');
  return <span className={styles.picture} data-flipped={flip || undefined} aria-hidden="true">
    {profile
      ? <SelectorCarCutout src={profile} sizes="(max-width: 700px) 45vw, (max-width: 1100px) 30vw, 24vw" />
      : <ManufacturerLogo make={make} name={makeName} preferEmblem />}
  </span>;
}

export function VehicleModelCardContent({ name, detail, illustrated, ...picture }: PictureProps & { name: string; detail?: string; illustrated: boolean }) {
  return <>
    {illustrated && <VehicleModelPicture {...picture} />}
    <span className={styles.modelName}>{name}{detail && <small className={styles.modelDetail}>{detail}</small>}</span>
    <ArrowUpRight size={16} aria-hidden="true" />
  </>;
}

export function VehicleModelCards({ make, makeName, models, upgrade, scroll }: Props) {
  const illustrated = models.some(model => model.profile);
  return <ul className={styles.grid} data-illustrated={illustrated || undefined}>
    {models.map(model => {
      const brands = [...new Set(
        (model.variants ?? [model]).flatMap(version => version.brands.map(brand =>
          brand.slug === 'valvetronic' ? 'Valvetronic' : brand.name,
        )),
      )];
      return <li key={model.body ?? model.slug}>
        <Link href={vehicleChoiceHref(make, model, upgrade)} scroll={scroll} prefetch={false}>
          <VehicleModelCardContent make={make} makeName={makeName} model={model.slug} name={model.name} detail={brands.join(' · ')} profile={model.profile} illustrated={illustrated} />
        </Link>
      </li>;
    })}
  </ul>;
}
