import type { CatalogProduct } from './types';

// Card artwork is separate from the Shopify gallery and variant photos.
const collectiblePhotos = new Map([
  ['mula-arts-koenigsegg-one-1-engine-1-4', 'one-1-engine'],
  ['mula-arts-koenigsegg-jesko-7287-1-8', 'jesko-white'],
  ['mula-arts-koenigsegg-regera-1-8', 'regera-green'],
  ['mula-arts-koenigsegg-jesko-7336-1-8', 'jesko-yellow'],
  ['mula-arts-koenigsegg-jesko-engine-1-6', 'jesko-engine'],
  ['mula-arts-aston-martin-valkyrie-1-8', 'valkyrie-green'],
  ['mula-arts-koenigsegg-jesko-7258-1-8', 'jesko-orange'],
]);

const twelveCilindri = '/images/partners/capristo-12cilindri';
export const twelveCilindriPhotos = {
  rear: `${twelveCilindri}/rear-exhaust.webp`,
  cross: `${twelveCilindri}/x-pipe.webp`,
  straight: `${twelveCilindri}/straight-render.webp`,
  sportCats: `${twelveCilindri}/sport-cats.webp`,
};

const ferrari296 = '/images/partners/capristo-296';
const complete296 = ferrari296 + '/complete-exhaust.webp';
const catalysts296 = ferrari296 + '/sport-catalysts.webp';
export const ferrari296Photos = {
  complete: complete296,
  catalysts: catalysts296,
  gpf: ferrari296 + '/gpf-pipes.webp',
};

const ferrari308 = '/images/partners/capristo-308';
const purosangue = '/images/partners/capristo-purosangue';
export const purosanguePhotos = {
  cross: purosangue + '/valved-exhaust.webp',
  straight: purosangue + '/straight-system.webp',
  catalysts: purosangue + '/sport-cat-downpipes.webp',
};

export const ferrariCard = (name: string) => '/images/partners/capristo-ferrari/' + name + '.webp';

// The X-pipe represents the grouped card only, never standalone straight pipes.
const capristoPhotos = new Map([
  ['capristo-02fe14903010', twelveCilindriPhotos.rear],
  ['capristo-ferrari-12cilindri-midpipes', twelveCilindriPhotos.cross],
  ['capristo-02fe14903004', twelveCilindriPhotos.cross],
  ['capristo-ferrari-12cilindri-sport-cat-downpipes', twelveCilindriPhotos.sportCats],
  ['capristo-02fe14903007', twelveCilindriPhotos.sportCats],
  ['capristo-02fe14903001', twelveCilindriPhotos.sportCats],
  ['capristo-02fe03203001', '/images/partners/capristo-288/exhaust.webp'],
  ['capristo-02fe05803004', ferrari308 + '/carburettor.webp'],
  ['capristo-ferrari-308-328-mondial-exhaust', ferrari308 + '/qv.webp'],
  ['capristo-02fe05803002', ferrari308 + '/qv.webp'],
  ['capristo-ferrari-308-328-us-valved-exhaust', ferrari308 + '/qv-us.webp'],
  ['capristo-02fe05803005', ferrari308 + '/qv-us.webp'],
  ['capristo-ferrari-purosangue-valved-exhaust', purosanguePhotos.cross],
  ['capristo-02fe14403006', purosanguePhotos.cross],
  ['capristo-02fe14403009', purosanguePhotos.cross],
  ['capristo-02fe14403007', purosanguePhotos.straight],
  ['capristo-02fe14403010', purosanguePhotos.straight],
  ['capristo-03fe144010006', purosangue + '/fuel-cap.webp'],
  ['capristo-03fe144010001', purosangue + '/front-spoiler.webp'],
  ['capristo-03fe144010002', purosangue + '/rear-diffuser.webp'],
  ['capristo-03fe144010005', purosangue + '/side-skirts.webp'],
  // CAPRISTO supplies the same V12 pipe photo for both OPF layouts.
  ['capristo-02fe12303010', ferrariCard('f8-replacement')],
  ['capristo-02fe12703006', ferrariCard('sf90-rear')],
  ['capristo-02fe03703001', ferrariCard('v12-rear-pair')],
  ['capristo-02fe03703004', ferrariCard('v12-x-pipe')],
  ['capristo-ferrari-roma-sport-cat-downpipes', ferrariCard('roma-downpipes')],
  ['capristo-02fe13003008', ferrariCard('roma-downpipes')],
  ['capristo-02fe13003003', ferrariCard('roma-downpipes')],
  ['capristo-ferrari-sf90-sport-cat-downpipes', ferrariCard('sf90-downpipes')],
  ['capristo-02fe12703017', ferrariCard('sf90-downpipes')],
  ['capristo-02fe12703009', ferrariCard('sf90-downpipes')],
  ['capristo-02fe03703005', ferrariCard('v12-downpipes')],
  ['capristo-02fe03703016', ferrariCard('v12-downpipes')],
  ['capristo-ferrari-812-opf-sport-cat-downpipes', ferrariCard('v12-downpipes')],
  ['capristo-ferrari-812-f12-sport-cat-downpipes', ferrariCard('v12-downpipes')],
  ['capristo-02fe03703013', ferrariCard('v12-downpipes')],
  ['capristo-02fe03703012', ferrariCard('v12-downpipes')],
  ['capristo-02fe03703011', ferrariCard('v12-downpipes')],
  ['capristo-02fe03703015', ferrariCard('v12-downpipes')],
  ['capristo-ferrari-f8-sport-catalysts', ferrariCard('f8-catalysts')],
  ['capristo-02fe12303017', ferrariCard('f8-catalysts')],
  ['capristo-02fe12303016', ferrariCard('f8-catalysts')],
  ['capristo-ferrari-f8-complete-exhaust', ferrariCard('f8-complete')],
  ['capristo-02fe12303023', ferrariCard('f8-complete')],
  ['capristo-02fe12303022', ferrariCard('f8-complete')],
  ['capristo-03fe12310002', ferrariCard('f8-engine-panels')],
  ['capristo-03fe08710009', ferrariCard('mirror-covers')],
  ['capristo-03fe12303014', ferrariCard('tailpipes')],
  ['capristo-02fe12703002', ferrariCard('tailpipes')],
  ['capristo-03fe12310011', ferrariCard('f8-air-ducts')],
  ['capristo-03fe12310012', ferrariCard('f8-air-vents')],
  ['capristo-03fe13010001', ferrariCard('roma-bumper')],
  ['capristo-03fe12310001', ferrariCard('f8-rear-lid')],
  ['capristo-02az00703017', ferrariCard('power-box')],
  ['capristo-03fe12310008', ferrariCard('f8-diffuser')],
  ['capristo-03fe13010002', ferrariCard('roma-diffuser')],
  ['capristo-03fe12710001', ferrariCard('sf90-spoiler')],
  ['capristo-03fe12310003', ferrariCard('f8-airbox')],
  ['capristo-03fe1231000402', ferrariCard('f8-air-guide')],
  ['capristo-03fe08710043', ferrariCard('f8-cap')],
  ['capristo-ferrari-f8-carbon-rear-spoiler', ferrariCard('f8-rear-spoiler')],
  ['capristo-ferrari-f8-spider-bonnet-cover', ferrariCard('f8-bonnet-cover')],
  ['capristo-ferrari-f8-carbon-front-spoiler', ferrariCard('f8-front-spoiler')],
  ['capristo-ferrari-488-f8-carbon-side-skirts', ferrariCard('f8-side-skirts')],
  ['capristo-ferrari-roma-carbon-side-skirts', ferrariCard('roma-side-skirts')],
  ['capristo-ferrari-296-complete-exhaust', complete296],
  ['capristo-02fe13803027', complete296],
  ['capristo-02fe13803026', complete296],
  ['capristo-ferrari-296-sport-catalysts', catalysts296],
  ['capristo-02fe13803023', catalysts296],
  ['capristo-02fe13803002', catalysts296],
  ['capristo-02fe13803012', ferrari296Photos.gpf],
  ['capristo-03fe13810003', ferrari296 + '/twin-tailpipes.webp'],
  ['capristo-03fe13810007', ferrari296 + '/engine-bay.webp'],
  ['capristo-03fe13810006', '/images/home/featured/capristo-296-diffuser-clean.webp'],
  ['capristo-03fe13810001', ferrari296 + '/rear-spoiler.webp'],
  ['capristo-03fe13810008', ferrari296 + '/front-spoiler.webp'],
  ['capristo-03fe13810010', ferrari296 + '/side-skirts.webp'],
]);

export function capristoPartPhoto(handle: string, sku: string) {
  return capristoPhotos.get('capristo-' + sku.toLowerCase()) ?? capristoPhotos.get(handle);
}

export function productCardPhoto(product: CatalogProduct) {
  // CAPRISTO shows the fitted car. Retire the illustration when a gallery photo is available.
  if (!product.featuredImage && ['capristo-ferrari-purosangue-sport-cat-downpipes',
    'capristo-02fe14403016', 'capristo-02fe14403011'].includes(product.handle)) {
    return { url: purosanguePhotos.catalysts, altText: 'Illustration of Purosangue sport cat downpipes' };
  }
  // CAPRISTO US illustrates 02FE13803017 with the upright sport-cat photo.
  // Prefer a dedicated photo if one becomes available in Shopify.
  if (product.handle === 'capristo-02fe13803017' && !product.featuredImage) {
    return { url: ferrari296 + '/replacement-pipes.webp', altText: 'Representative image of the heat-shielded 296 downpipes' };
  }
  const capristo = capristoPhotos.get(product.handle);
  if (capristo) return { url: capristo, altText: null };
  const name = collectiblePhotos.get(product.handle);
  return name ? { url: `/images/collectibles/${name}.webp`, altText: null } : product.featuredImage;
}
