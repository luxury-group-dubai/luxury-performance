import { carBrandPath } from './shop/routes';

export type ShopMenuItem = { name: string; href: string; logo?: string; wordmark?: string; logoClass?: string; artwork?: string; note?: string };
export const usedParts: ShopMenuItem = { name: 'LXP Used', href: '/in-stock?stock_group=used', artwork: 'lxp-used' };
export const brandMenu: ShopMenuItem[] = [
  { name: 'NOVITEC', href: '/brands/novitec#top', artwork: 'novitec' },
  { name: 'Valvetronic Designs', href: '/brands/valvetronic#top', artwork: 'valvetronic' },
  { name: 'TECHART', href: '/brands/techart#top', artwork: 'techart' },
  { name: 'FI Exhaust', href: '/brands/fi-exhaust#top', artwork: 'fi-exhaust' },
  { name: 'Capristo', href: '/brands/capristo', artwork: 'capristo' },
  { name: 'Gintani', href: '/brands/gintani', artwork: 'gintani' },
  { name: 'ZACOE', href: '/brands/zacoe', artwork: 'zacoe' },
  { name: 'Liberty Walk', href: '/contact?programme=Liberty%20Walk', artwork: 'liberty-walk' },
  { name: 'Voltrix', href: '/brands/voltrix', artwork: 'voltrix' },
  { name: 'LXP Tuning', href: '/tuning', artwork: 'lxp-tuning' },
  { name: 'Collectibles', href: '/collectibles', artwork: 'collectibles' },
  usedParts,
];
export const vehicleMenu: (ShopMenuItem & { make: string })[] = [
  { name: 'Ferrari', make: 'ferrari', href: carBrandPath('ferrari'), wordmark: 'ferrari.svg', logoClass: 'ferrariWordmark' },
  { name: 'Lamborghini', make: 'lamborghini', href: carBrandPath('lamborghini'), wordmark: 'lamborghini.svg', logoClass: 'lamborghiniWordmark' },
  { name: 'Porsche', make: 'porsche', href: carBrandPath('porsche'), wordmark: 'porsche.svg', logoClass: 'porscheWordmark' },
  { name: 'McLaren', make: 'mclaren', href: carBrandPath('mclaren'), wordmark: 'mclaren.svg', logoClass: 'mclarenWordmark' },
  { name: 'Rolls-Royce', make: 'rolls_royce', href: carBrandPath('rolls_royce'), wordmark: 'rolls-royce.svg', logoClass: 'rollsWordmark' },
  { name: 'Mercedes-Benz', make: 'mercedes', href: carBrandPath('mercedes'), wordmark: 'mercedes.svg', logoClass: 'mercedesWordmark' },
  { name: 'BMW', make: 'bmw', href: carBrandPath('bmw'), wordmark: 'bmw.svg', logoClass: 'bmwMark' },
  { name: 'Audi', make: 'audi', href: carBrandPath('audi'), wordmark: 'audi.svg', logoClass: 'audiWordmark' },
];

export const limitedStock: ShopMenuItem = { name: 'URBAN Automotive', href: '/in-stock?stock_group=urban', artwork: 'urban', note: 'Enquire about availability' };
export type VehicleModels = Record<string, { slug: string; name: string }[]>;
