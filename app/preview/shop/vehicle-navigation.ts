import { supplierVehicleHref, vehicleBrowseHref, isCombinedVehicle, withShopUpgrade } from '@/lib/shop/routes';
import type { ShopMenuItem } from '@/lib/shop-navigation';
import { label } from '@/lib/shop/taxonomy';

export type VehicleBrand = ShopMenuItem & { slug: string };
export type VehicleChoice = { slug: string; name: string; body?: string; profile?: string; brands: VehicleBrand[]; variants?: VehicleChoice[] };
export type VehicleChoices = Record<string, VehicleChoice[]>;

export { vehicleModelKey } from '@/lib/shop/vehicle-model-key';

export function vehicleManufacturers(models: VehicleChoices) {
  return Object.entries(models)
    .filter(([, choices]) => choices.length)
    .map(([key]) => ({ key, name: label(key) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Only the model catalogue needs the detailed version and supplier data.
export function vehicleDirectory(choices: VehicleChoices) {
  const makes = vehicleManufacturers(choices).map(({ key, name }) => ({ slug: key, name }));
  const models = Object.fromEntries(makes.map(({ slug: make }) =>
    [make, choices[make].map(({ slug, name }) => ({ slug, name }))]));
  return { makes, models };
}

export function vehicleStepHref(make: string, model?: string, body?: string, upgrade?: string) {
  return vehicleBrowseHref(make, model, body, upgrade);
}

// Resolve on the link itself, so Back returns to the selector without a redirect loop.
export function vehicleChoiceHref(make: string, choice: VehicleChoice, upgrade?: string, supplier?: string) {
  if (!isCombinedVehicle(make, choice.slug, choice.body) && !choice.variants?.length && choice.brands.length === 1) {
    return withShopUpgrade(choice.brands[0].href, upgrade);
  }
  return supplier ? supplierVehicleHref(supplier, make, choice.slug, choice.body, upgrade)
    : vehicleStepHref(make, choice.slug, choice.body, upgrade);
}

// The vehicle finder opens the combined catalogue, optionally narrowed to a
// version. Supplier programmes keep their dedicated version pages.
export function vehicleFinderHref(make: string, car: VehicleChoice, body?: string, supplier?: string) {
  if (!body) return vehicleChoiceHref(make, car, undefined, supplier);
  const version = car.variants?.find(item => item.body === body);
  if (!version) return;
  return vehicleChoiceHref(make, version, undefined, supplier);
}
