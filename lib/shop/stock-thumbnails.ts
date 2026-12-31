import type { CardPhotoSource } from './types';

const cutouts = new Map([
  ['lamborghini-revuelto-f1-exhaust-package', 'home/featured/valvetronic-revuelto-clean'],
  ['lamborghini-urus-performante-front-bumper-black-matte-used', 'home/featured/urus-bumper'],
  ['lamborghini-revuelto-oem-muffler-exhaust-47b251051b-used', 'home/featured/revuelto-oem-muffler'],
  ['lamborghini-urus-valved-exhuast-system-2018', 'in-stock/valvetronic-urus'],
  ['ferrari-f12-berlinetta-valved-exhaust', 'in-stock/valvetronic-f12'],
  ['mclaren-720s-valved-exhaust', 'in-stock/valvetronic-720s'],
  ['porsche-911-992-gt3-oem-rear-muffler-silencer-black-tips-used', 'in-stock/porsche-992-gt3'],
  ['ferrari-sf90-stradale-spider-oem-rear-exhaust-muffler-assembly-938141-958639-used', 'in-stock/ferrari-sf90'],
  ['ferrari-oem-gpf-opf-exhaust-filter-pair-867548-867549-used', 'in-stock/ferrari-867548-867549'],
  ['ferrari-oem-exhaust-component-290883-used', 'in-stock/ferrari-290883'],
  ['ferrari-oem-exhaust-muffler-silencer-834658-used', 'in-stock/ferrari-834658'],
  ['ferrari-oem-cat-gpf-opf-exhaust-pair-765760-765761-used', 'in-stock/ferrari-765760-765761'],
  ['mercedes-amg-g63-oem-rear-muffler-exhaust-pair-a4634901504-a4634901104-used', 'in-stock/g63-1504-1104'],
  ['mercedes-amg-g63-oem-rear-muffler-exhaust-pair-a4634903302-a4634903402-used', 'in-stock/g63-3302-3402'],
  ['mercedes-amg-g63-oem-rear-muffler-exhaust-pair-a4634901302-a4634901402-used', 'in-stock/g63-1302-1402'],
  ['mercedes-benz-amg-amg-gt63-e63-s-gle63-s-gls63-turbocharger', 'in-stock/amg-turbos'],
  ['lamborghini-huracan-oem-muffler-catalyst-manifolds-4t0251051g-4s0251211e-4s0251212e-used', 'in-stock/huracan-manifolds'],
  ['mercedes-benz-v-class-w447-oem-front-rear-bumpers-black-a4478805203-a4478801404-used', 'in-stock/v-class-bumpers'],
]);

// Square card framing (width, left, top in percent) for the actual 4:3 Shopify
// photos. Key by image, so a replacement photo won't inherit a stale crop.
export type WheelFrame = readonly [width: number, left: number, top: number];
const frames = new Map<string, WheelFrame>([
  ['lxp06-002-001-dsc03294.jpg', [142, -21, -8]],
  ['lxp06-002-002-amg-black-red-lip-front-dsc03319.jpg', [168, -35, -18]],
  ['lxp06-002-003-dsc03334.jpg', [119, -10, -2]],
  ['lxp06-002-004-dsc03314.jpg', [116, -8, 1]],
  ['lxp06-002-005-dsc03305.jpg', [111, -4, -1]],
  ['bmw-611m-full-set-dsc03273.jpg', [151, -27, -10]],
  ['DSC00209.jpg', [146, -23, -11]],
  ['DSC00228.jpg', [155, -30, -12]],
  ['DSC00254.jpg', [159, -29, -17]],
  ['DSC00241.jpg', [148, -24, -9]],
  ['DSC00317.jpg', [118, -12, -4]],
  ['DSC00302.jpg', [154, -26, -16]],
  ['DSC00291.jpg', [159, -31, -17]],
  ['DSC00282.jpg', [152, -27, -11]],
  ['DSC00264.jpg', [133, -16, -5]],
  ['DSC00352.jpg', [159, -31, -17]],
  ['DSC00341.jpg', [144, -23, -14]],
  ['DSC00363.jpg', [143, -21, -11]],
  ['DSC00324.jpg', [181, -42, -31]],
  ['DSC00373.jpg', [151, -25, -13]],
  ['DSC00386.jpg', [161, -27, -20]],
  ['DSC00332.jpg', [148, -25, -10]],
  ['sf90-four-wheel-set-upright-ai-composite.png', [139, -18, -8]],
  ['lxp-urus-23-single-dsc00404.jpg', [185, -41, -27]],
  ['lxp-rrsingle1-dsc00393.jpg', [208, -54, -39]],
  ['lxp-rrsingle2-dsc00398.jpg', [186, -42, -35]],
]);

// The stock grid must show the complete offer, including the number of wheels.
export function stockThumbnail(product: CardPhotoSource) {
  const image = product.featuredImage;
  if (!image) return {};
  const photo = cutouts.get(product.handle);
  if (photo) return { featuredImage: { ...image, url: `/images/${photo}.webp` } };
  const file = image.url.split('?')[0].split('/').pop();
  return { wheelFrame: file ? frames.get(file) : undefined };
}
