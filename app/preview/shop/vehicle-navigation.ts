import { vehicleBrowseHref, withShopUpgrade } from '@/lib/shop/routes';
import type { ShopMenuItem } from '@/lib/shop-navigation';
import { label } from '@/lib/shop/taxonomy';

export type VehicleBrand = ShopMenuItem & { slug: string };
export type VehicleChoice = { slug: string; name: string; body?: string; profile?: string; brands: VehicleBrand[]; variants?: VehicleChoice[] };
export type VehicleChoices = Record<string, VehicleChoice[]>;

const vehicleModelAliases: Record<string, Record<string, string>> = {
  audi: { rsq8: 'rs_q8', ttrs: 'tt_rs' },
  ferrari: { gtc4lusso: 'gtc4_lusso' },
};

export function vehicleModelKey(make: string, model: string) {
  return vehicleModelAliases[make]?.[model] ?? model;
}

export function vehicleManufacturers(models: VehicleChoices) {
  return Object.entries(models)
    .filter(([, choices]) => choices.length)
    .map(([key]) => ({ key, name: label(key) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function vehicleStepHref(make: string, model?: string, body?: string, upgrade?: string) {
  return vehicleBrowseHref(make, model, body, upgrade);
}

// Resolve on the link itself, so Back returns to the selector without a redirect loop.
export function vehicleChoiceHref(make: string, choice: VehicleChoice, upgrade?: string) {
  return !choice.variants?.length && choice.brands.length === 1
    ? withShopUpgrade(choice.brands[0].href, upgrade)
    : vehicleStepHref(make, choice.slug, choice.body, upgrade);
}
