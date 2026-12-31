import type { CardPhotoSource, Photo, Product } from './types';

// Official manufacturer kit and installed-part photos, plus exact component illustrations from supplied artwork; never price pages.
const artwork: Record<string, string[]> = {
  "zacoe-lamborghini-revuelto-carbon-fibre-widebody-kit": [
    "revuelto-widebody-front.webp",
    "revuelto-widebody-rear.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-front-lip-set": [
    "products/lamborghini-revuelto-carbon-fibre-front-lip-set-installed.webp",
    "products/lamborghini-revuelto-carbon-fibre-front-lip-set.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-hood": [
    "products/lamborghini-revuelto-carbon-fibre-hood-installed.webp",
    "products/lamborghini-revuelto-carbon-fibre-hood.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-widebody-front-fender-set": [
    "products/lamborghini-revuelto-carbon-fibre-widebody-front-fender-set-installed.webp",
    "products/lamborghini-revuelto-carbon-fibre-widebody-front-fender-set.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-door-blade-set": [
    "products/lamborghini-revuelto-carbon-fibre-door-blade-set-installed.webp",
    "products/lamborghini-revuelto-carbon-fibre-door-blade-set.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-side-skirt-set": [
    "products/lamborghini-revuelto-carbon-fibre-side-skirt-set-installed.webp",
    "products/lamborghini-revuelto-carbon-fibre-side-skirt-set.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-widebody-rear-fender-set": [
    "products/lamborghini-revuelto-carbon-fibre-widebody-rear-fender-set-installed.webp",
    "products/lamborghini-revuelto-carbon-fibre-widebody-rear-fender-set.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-engine-air-intake-set": [
    "products/lamborghini-revuelto-carbon-fibre-engine-air-intake-set.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-spoiler-lip": [
    "products/lamborghini-revuelto-carbon-fibre-spoiler-lip.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-rear-wing-set": [
    "products/lamborghini-revuelto-carbon-fibre-rear-wing-set-installed.webp",
    "products/lamborghini-revuelto-carbon-fibre-rear-wing-set.webp"
  ],
  "zacoe-lamborghini-revuelto-carbon-fibre-rear-bumper": [
    "products/lamborghini-revuelto-carbon-fibre-rear-bumper-installed.webp",
    "products/lamborghini-revuelto-carbon-fibre-rear-bumper.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-soft-kit": [
    "temerario-softkit-front.webp",
    "temerario-softkit-rear.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-widebody-kit": [
    "temerario-widebody-front.webp",
    "temerario-widebody-rear.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-front-lip-set": [
    "products/lamborghini-temerario-carbon-fibre-front-lip-set-installed.webp",
    "products/lamborghini-temerario-carbon-fibre-front-lip-set.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-hood": [
    "products/lamborghini-temerario-carbon-fibre-hood-installed.webp",
    "products/lamborghini-temerario-carbon-fibre-hood.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-side-skirt-set": [
    "products/lamborghini-temerario-carbon-fibre-side-skirt-set-installed.webp",
    "products/lamborghini-temerario-carbon-fibre-side-skirt-set.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-spoiler-lip": [
    "products/lamborghini-temerario-carbon-fibre-spoiler-lip.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-rear-diffuser": [
    "products/lamborghini-temerario-carbon-fibre-rear-diffuser-installed.webp",
    "products/lamborghini-temerario-carbon-fibre-rear-diffuser.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-widebody-front-fender-set": [
    "products/lamborghini-temerario-carbon-fibre-widebody-front-fender-set-installed.webp",
    "products/lamborghini-temerario-carbon-fibre-widebody-front-fender-set.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-widebody-rear-fender-set": [
    "products/lamborghini-temerario-carbon-fibre-widebody-rear-fender-set-installed.webp",
    "products/lamborghini-temerario-carbon-fibre-widebody-rear-fender-set.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-engine-air-intake-set": [
    "products/lamborghini-temerario-carbon-fibre-engine-air-intake-set.webp",
    "products/lamborghini-temerario-carbon-fibre-engine-air-intake-set-2.webp"
  ],
  "zacoe-lamborghini-temerario-carbon-fibre-rear-wing-set": [
    "products/lamborghini-temerario-carbon-fibre-rear-wing-set.webp",
    "products/lamborghini-temerario-carbon-fibre-rear-wing-set-2.webp"
  ],
  "zacoe-bmw-m2-g87-widebody-kit": [
    "bmw-g87-widebody-front.webp",
    "bmw-g87-widebody-rear.webp"
  ],
  "zacoe-bmw-m2-g87-carbon-fibre-front-lip": [
    "products/bmw-m2-g87-carbon-fibre-front-lip-installed.webp",
    "products/bmw-m2-g87-carbon-fibre-front-lip.webp"
  ],
  "zacoe-bmw-m2-g87-carbon-fibre-front-scoop": [
    "products/bmw-m2-g87-carbon-fibre-front-scoop-installed.webp",
    "products/bmw-m2-g87-carbon-fibre-front-scoop.webp"
  ],
  "zacoe-bmw-m2-g87-carbon-fibre-side-skirt-set": [
    "products/bmw-m2-g87-carbon-fibre-side-skirt-set-installed.webp",
    "products/bmw-m2-g87-carbon-fibre-side-skirt-set.webp"
  ],
  "zacoe-bmw-m2-g87-carbon-fibre-spoiler-lip": [
    "products/bmw-m2-g87-carbon-fibre-spoiler-lip.webp"
  ],
  "zacoe-bmw-m2-g87-carbon-fibre-rear-wing": [
    "products/bmw-m2-g87-carbon-fibre-rear-wing-installed.webp",
    "products/bmw-m2-g87-carbon-fibre-rear-wing.webp"
  ],
  "zacoe-bmw-m2-g87-widebody-front-fenders": [
    "products/bmw-m2-g87-widebody-front-fenders-installed.webp",
    "products/bmw-m2-g87-widebody-front-fenders.webp"
  ],
  "zacoe-bmw-m2-g87-widebody-rear-fenders": [
    "products/bmw-m2-g87-widebody-rear-fenders-installed.webp",
    "products/bmw-m2-g87-widebody-rear-fenders.webp"
  ],
  "zacoe-ferrari-sf90-stradale-carbon-fibre-soft-kit": [
    "sf90-softkit-front.webp",
    "sf90-softkit-rear.webp"
  ],
  "zacoe-ferrari-sf90-stradale-carbon-fibre-front-lip-set": [
    "products/ferrari-sf90-stradale-carbon-fibre-front-lip-installed.webp",
    "products/ferrari-sf90-stradale-carbon-fibre-front-lip-set.webp"
  ],
  "zacoe-ferrari-sf90-stradale-carbon-fibre-side-skirt-set": [
    "products/ferrari-sf90-stradale-carbon-fibre-side-skirt-set-installed.webp",
    "products/ferrari-sf90-stradale-carbon-fibre-side-skirt-set.webp"
  ],
  "zacoe-ferrari-sf90-stradale-carbon-fibre-rear-diffuser-set": [
    "products/ferrari-sf90-stradale-carbon-fibre-rear-diffuser-installed.webp",
    "products/ferrari-sf90-stradale-carbon-fibre-rear-diffuser-set.webp"
  ],
  "zacoe-ferrari-sf90-stradale-carbon-fibre-spoiler-lip-set": [
    "products/ferrari-sf90-stradale-carbon-fibre-spoiler-lip-set.webp"
  ],
  "zacoe-ferrari-296-gtb-carbon-fibre-soft-kit": [
    "296-gtb-softkit-front.webp",
    "296-gtb-softkit-rear.webp"
  ],
  "zacoe-ferrari-296-gtb-carbon-fibre-front-lip-set": [
    "products/ferrari-296-gtb-carbon-fibre-front-lip-set-installed.webp",
    "products/ferrari-296-gtb-carbon-fibre-front-lip-set.webp"
  ],
  "zacoe-ferrari-296-gtb-carbon-fibre-side-skirt-set": [
    "products/ferrari-296-gtb-carbon-fibre-side-skirt-set-installed.webp",
    "products/ferrari-296-gtb-carbon-fibre-side-skirt-set.webp"
  ],
  "zacoe-ferrari-296-gtb-carbon-fibre-rear-side-flap-set": [
    "products/ferrari-296-gtb-carbon-fibre-rear-side-flap-set-installed.webp",
    "products/ferrari-296-gtb-carbon-fibre-rear-side-flap-set.webp"
  ],
  "zacoe-ferrari-296-gtb-carbon-fibre-rear-wing-set": [
    "products/ferrari-296-gtb-carbon-fibre-rear-wing-set.webp"
  ],
  "zacoe-ferrari-296-gtb-carbon-fibre-spoiler-lip": [
    "products/ferrari-296-gtb-carbon-fibre-spoiler-lip.webp"
  ],
  "zacoe-ferrari-296-gtb-carbon-fibre-front-trunk-air-splitter": [
    "products/ferrari-296-gtb-carbon-fibre-front-trunk-air-splitter.webp"
  ],
  "zacoe-mclaren-720s-carbon-fibre-widebody-aero-kit": [
    "720s-widebody-front.webp",
    "720s-widebody-rear.webp"
  ],
  "zacoe-mclaren-720s-carbon-fibre-hood": [
    "products/mclaren-720s-carbon-fibre-hood-installed.webp",
    "products/mclaren-720s-carbon-fibre-hood.webp"
  ],
  "zacoe-mclaren-720s-widebody-exhaust-kit": [
    "products/mclaren-720s-quad-exhaust-official-3.webp",
    "products/mclaren-720s-quad-exhaust-official-2.webp",
    "products/mclaren-720s-quad-exhaust-official-1.webp",
    "products/mclaren-720s-quad-exhaust-official-4.webp",
    "products/mclaren-720s-widebody-exhaust-kit.webp"
  ]
};
export const zacoeHandles = Object.keys(artwork);
export const zacoeProgrammeHandles = [
  'zacoe-lamborghini-temerario-carbon-fibre-engine-air-intake-set',
  'zacoe-lamborghini-temerario-carbon-fibre-rear-wing-set',
];
export function zacoePhotos(handle: string): Photo[] {
  return (artwork[handle] ?? []).map(path => ({url: '/images/partners/zacoe/' + path, altText: path.includes('quad-exhaust-official') ? 'Official ZACOE and FI Exhaust quad-conversion product image' : path.endsWith('-installed.webp') ? 'ZACOE component shown installed on the vehicle' : path.startsWith('products/') ? 'ZACOE supplier illustration of the selected component' : 'Official ZACOE kit photograph'}));
}
export function zacoeCardPhoto<T extends CardPhotoSource>(product: T): T {
  return !product.featuredImage && artwork[product.handle] ? {...product, featuredImage: zacoePhotos(product.handle)[0]} : product;
}
export function zacoeProductPhotos(product: Product): Product {
  if (product.images.nodes.length || !artwork[product.handle]) return product;
  const images = zacoePhotos(product.handle);
  const twoKitPhotos = zacoeProgrammeHandles.includes(product.handle);
  return {...product, images: { nodes: images }, featuredImage: images[0] ?? null,
    variants: {...product.variants, nodes: product.variants.nodes.map(variant => ({...variant, image: variant.image ?? (twoKitPhotos ? images[variant.selectedOptions.some(option => option.value === 'Widebody Kit') ? 1 : 0] ?? null : null)}))}};
}
