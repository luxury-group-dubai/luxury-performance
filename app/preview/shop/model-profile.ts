import { novitecMake, novitecModelPickerCover, novitecShopProfile } from '@/lib/shop/novitec-models';
import modelProfiles from '../../brands/model-profiles.json';
import { vehicleModelKey } from './vehicle-navigation';

const profiles: Readonly<Record<string, string>> = modelProfiles;

export function vehicleModelProfile(make: string, model: string, body?: string) {
  const marque = make.replaceAll('_', '-');
  const key = vehicleModelKey(make, model);
  if (body) return novitecMake(marque) ? novitecShopProfile(key, body)?.src : undefined;
  const asset = profiles[`${marque}/${key.replaceAll('_', '-')}`];
  if (asset) return `/images/brand-models/${asset}.webp`;
  return novitecMake(marque) ? novitecModelPickerCover(make, key) : undefined;
}
