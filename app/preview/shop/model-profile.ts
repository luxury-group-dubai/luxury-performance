import modelProfiles from '../../vehicles/model-profiles.json';
import { vehicleModelKey } from './vehicle-navigation';

const profiles: Readonly<Record<string, string>> = modelProfiles;

export function vehicleModelProfile(make: string, model: string) {
  const marque = make.replaceAll('_', '-');
  const key = vehicleModelKey(make, model);
  const asset = profiles[`${marque}/${key.replaceAll('_', '-')}`];
  return asset ? `/images/brand-models/${asset}.webp` : undefined;
}
