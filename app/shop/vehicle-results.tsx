import type { ReactNode } from 'react';
import type { PorscheFitments } from '@/lib/shop/porsche-fitments';
import type { huracanApplications } from './huracan-applications';
import { ProductListing, type ListingProduct } from './product-listing';
import { VehicleHero, type VehicleIdentity } from './ferrari-hero';
import type { Availability } from '@/lib/shop/vehicle-parts';
import { vehicleDirectory, type VehicleChoices } from '../preview/shop/vehicle-navigation';
import { cataloguePhoto } from './catalogue-cards';
import shop from '../preview/novitec-shop/preview.module.css';
import s from './vehicle-results.module.css';

type Props = {
  porsche?: PorscheFitments;
  huracan?: Awaited<ReturnType<typeof huracanApplications>>;
  versions?: { slug: string; name: string }[];
  models: VehicleChoices;
  products: ListingProduct[];
  availability: Record<string, Availability>;
  profile?: string;
  vehicle: VehicleIdentity;
  children: ReactNode;
};

export function VehicleResults({ porsche, huracan, versions, products, availability, profile, models, children, vehicle }: Props) {
  // Make and model change pages. The remaining choices refine the current inventory.
  const directory = { make: vehicle.make, model: vehicle.model, ...vehicleDirectory(models) };
  return <article className={shop.page}>
    <div data-vehicle-finder data-all-products data-model-page>
      <header className={s.hero}>
        <VehicleHero vehicle={vehicle} profile={profile} />
      </header>
      <ProductListing key={vehicle.make + '/' + vehicle.model} catalogue stickyFinder modelPage={directory}
        fitments={porsche} versions={versions} huracan={huracan} products={products.map(cataloguePhoto)}
        availability={availability} programme={vehicle.makeName + ' ' + vehicle.name} />
    </div>
    {children}
  </article>;
}
