import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { ChevronRight } from '@/components/icons';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import { vehicleBrowseHref } from '@/lib/shop/routes';
import s from './vehicle-results.module.css';

export type VehicleIdentity = { make: string; makeName: string; model: string; body?: string; family: string; name: string; intro: string };

export function VehicleHero({ vehicle, profile }: {
  vehicle: VehicleIdentity;
  profile?: string;
}) {
  const { make, makeName } = vehicle;
  const version = vehicle.name.startsWith(vehicle.family + ' ') ? vehicle.name.slice(vehicle.family.length + 1) : vehicle.name;
  return <>
    <nav className={s.trail} aria-label="Breadcrumb">
      <IntentLink href="/">Home</IntentLink>
      <ChevronRight size={12} aria-hidden />
      <IntentLink href="/vehicles">Vehicles</IntentLink>
      <ChevronRight size={12} aria-hidden />
      <IntentLink href={vehicleBrowseHref(make)}>{makeName}</IntentLink>
      <ChevronRight size={12} aria-hidden />
      {vehicle.body && <>
        <Link href={vehicleBrowseHref(make, vehicle.model)} prefetch={false}>{vehicle.body === 'base' ? 'All ' + vehicle.family + ' versions' : vehicle.family}</Link>
        <ChevronRight size={12} aria-hidden />
      </>}
      <span aria-current="page">{version}</span>
    </nav>
    <div className={s.vehicle}>
      <div className={s.details}>
        <div className={s.identity}>
          <div className={s.crest} data-make={make}>
            <ManufacturerLogo make={make} name={makeName} preferEmblem emblemSizes="(max-width: 700px) 24px, 62px" />
          </div>
          <h1><span>{makeName}</span> {vehicle.name}</h1>
        </div>
        <p>{vehicle.intro}</p>
      </div>
      {profile && <div className={s.photo} data-tall={make === 'porsche' && (vehicle.model === 'cayenne' || vehicle.model === 'macan') || undefined}>
        <SelectorCarCutout loading="eager" src={profile} sizes="(max-width: 700px) min(85vw, 356px), min(41vw, 575px)" />
      </div>}
    </div>
  </>;
}
