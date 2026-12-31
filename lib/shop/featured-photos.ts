import type { CardPhotoSource } from './types';

export const fiRevuelto = 'fi-exhaust-lamborghini-revuelto-lm-rvtu-cboe';
const nf10 = 'novitec-nf10-wheel-set-purosangue';
const formulaIX = 'techart-formula-ix-race-wheel-set-for-porsche-911-992-2-turbo-s';
const diffuser296 = 'capristo-03fe13810006';

export const highlights = new Map([
  [nf10, 'novitec-nf10-angle'],
  ['lamborghini-revuelto-f1-exhaust-package', 'valvetronic-revuelto-clean'],
  [formulaIX, 'techart-formula-ix-angle'],
  [diffuser296, 'capristo-296-diffuser-clean'],
  [fiRevuelto, 'fi-revuelto-clean'],
  ['gintani-mclaren-765lt', 'gintani-765lt-clean'],
]);

// The catalogue determines category membership and availability. This list only
// sets the order of photographed picks within each homepage tab.
const categoryPhotos = new Map([
  // Performance & exhausts
  ['novitec-race-exhaust-no-flap-ss-purosangue', 'novitec-purosangue-race'],
  ['mercedes-amg-gt-valved-sport-exhaust-system', 'valvetronic-amg-gt'],
  ['capristo-02ma07103011', 'capristo-maserati-cats'],
  ['gintani-aventador-svj-ultimae', 'gintani-svj'],
  ['lamborghini-revuelto-oem-muffler-exhaust-47b251051b-used', 'revuelto-oem-muffler'],
  // Body kits & aerodynamics
  ['novitec-rearspoiler-visible-carbon-ferrari-sf90', 'novitec-sf90-spoiler'],
  ['lamborghini-urus-performante-front-bumper-black-matte-used', 'urus-bumper'],
  [diffuser296, highlights.get(diffuser296)!],
  ['novitec-esteso-widebody-kit-pu-rim-primed-for-painting-purosangue', 'novitec-esteso'],
  ['capristo-03fe00410004', 'capristo-458-airbox'],
  // Wheels
  [formulaIX, highlights.get(formulaIX)!],
  ['novitec-nf9-wheel-set-purosangue', 'novitec-nf9-angle'],
  ['novitec-urus-l4-333-75', 'novitec-nl4-angle'],
  [nf10, highlights.get(nf10)!],
  ['amg-22-inch-wheels-black-silver-lip-set-of-4', 'amg-22'],
  // Suspension
  ['novitec-sport-spring-set-purosangue', 'novitec-purosangue-springs-studio'],
  ['techart-sport-spring-set-for-porsche-911-992-2-carrera-gts-carrera-4-gts-092-200-110-009', 'techart-992-springs-studio'],
  ['novitec-urus-l5-333-03', 'novitec-urus-springs-studio'],
  ['novitec-ferrari-12cilindri-f5-012-31', 'novitec-12cilindri-springs-studio'],
  ['spofec-cullinan-series-ii-r5-333-02', 'spofec-cullinan-links'],
  // Interior
  ['techart-recaro-podium-seat-right-for-porsche-911-992-1-092-440-800-009', 'techart-podium'],
  ['techart-roll-bar-club-sport-package-for-porsche-911-992-1-092-460-510-009', 'techart-roll-bar'],
  ['techart-techart-floor-mat-sets-for-lhd-for-porsche-911-992-1-092-410-401-ccc', 'techart-911-mat'],
  ['techart-carbon-interior-kit-ii-for-porsche-911-992-1-turbo-turbo-s', 'techart-911-interior'],
  ['techart-illuminated-door-entry-guards-for-porsche-cayenne-e3-1-e3-2', 'techart-cayenne-sill'],
  // Accessories
  ['novitec-ferrari-296-f9-296-06', 'novitec-296-reflectors-studio'],
  ['novitec-ferrari-488-f9-488-03', 'novitec-488-indicators-studio'],
  ['novitec-ferrari-458-f9-458-05', 'novitec-458-brake-light-studio'],
  ['novitec-ferrari-458-f9-458-06', 'novitec-458-fog-lights-studio'],
  ['novitec-lamborghini-aventador-l9-111-90', 'novitec-aventador-cantronic-studio'],
]);
export const categoryPhotoOrder = Array.from(categoryPhotos.keys());

export function withFeaturedPhoto<T extends CardPhotoSource>(product: T): T {
  const photo = highlights.get(product.handle) ?? categoryPhotos.get(product.handle);
  if (!photo || !product.featuredImage) return product;
  return { ...product, featuredImage: { url: `/images/home/featured/${photo}.webp`, altText: null } };
}
