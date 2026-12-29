import type { PolicySlug } from '@/lib/shop/policies';
import { newsArticles } from '@/lib/news';
import { nlargoSelectorProfile } from '@/lib/nlargo-allocation';
import { hasFiModel } from '@/lib/shop/fi-vehicle-fitment';
import { huracanVersion } from '@/lib/shop/novitec-huracan-fitment';
import { novitecMake, novitecModelName, novitecShopProfile } from '@/lib/shop/novitec-models';
import { hasNovitecProgramme, novitecListedVariants } from '@/lib/shop/novitec-variants';
import { shopPathFilters } from '@/lib/shop/routes';
import { label } from '@/lib/shop/taxonomy';
import { zacoeKitGallery, zacoeModels } from '@/lib/shop/zacoe-range';
import { valvetronicVehicles } from '@/lib/valvetronic-vehicles';
import { brandVehicleName } from '../preview/shop/brand-catalogue';
import { vehicleModelProfile } from '../preview/shop/model-profile';
import tuningMakes from '../tuning/packages.json';
import profiles from '../vehicles/model-profiles.json';
import modelPhotos from './novitec-photos.json';

type ModelPhoto = { image: string; width: number; left: number; top: number; roof: string; wings?: number };
const novitecPhotos: Partial<Record<string, ModelPhoto>> = modelPhotos;

export type ShareCard = {
  layout?: 'home' | 'brands' | 'brand-photo' | 'novitec-model' | 'techart-model' | 'zacoe-make' | 'zacoe-model' | 'vehicles' | 'categories' | 'shop' | 'office' | 'policy' | 'contact' | 'news' | 'news-cover' | 'parts' | 'exhausts' | 'portrait';
  photo?: ModelPhoto;
  selection?: 'stock';
  policy?: PolicySlug;
  image?: string;
  logo?: string;
  crest?: boolean;
  title?: string;
  detail?: string;
  eyebrow?: string;
  stories?: Pick<typeof newsArticles[number], 'image' | 'title' | 'summary'>[];
};

export const logos: Record<string, string> = {
  novitec: 'novitec.svg', techart: 'techart.svg', capristo: 'capristo.svg',
  'fi-exhaust': 'fi-exhaust.svg', valvetronic: 'valvetronic.png', zacoe: 'zacoe.png',
  gintani: 'gintani.png', voltrix: 'selectors/voltrix.webp', urban: 'urban.svg',
};
export const crests: Record<string, string> = {
  ...Object.fromEntries(valvetronicVehicles.map(item => [item.make, item.logo.slice('/brand/'.length)])),
  ferrari: 'crests/ferrari-rectangular.png', lamborghini: 'crests/lamborghini-gold.png',
  porsche: 'crests/porsche-metal.webp', bmw: 'crests/bmw-classic-roundel.webp',
  rolls_royce: 'crests/rolls-royce-badge.webp', audi: 'navigation/audi.svg', mercedes: 'navigation/mercedes.png',
  mini: 'navigation/mini.svg', land_rover: 'tuning-vehicles/land-rover-logo.svg',
  alfa_romeo: 'capristo-vehicles/alfa-romeo-logo.svg', alpina: 'capristo-vehicles/alpina-logo.svg',
  bentley: 'capristo-vehicles/bentley-logo.svg', jaguar: 'capristo-vehicles/jaguar-logo.svg',
  chevrolet: 'capristo-vehicles/chevrolet-bowtie.svg',
};

const featured: Record<string, string> = {
  ferrari: '12cilindri', lamborghini: 'revuelto', porsche: '911', audi: 'r8', bmw: 'm4',
  mclaren: '750s', rolls_royce: 'cullinan', mercedes: 'g63', aston_martin: 'vanquish',
  bentley: 'continental_gt', dodge: 'viper', maserati: 'mc20', nissan: 'gt_r', toyota: 'supra',
};
function makeImage(make: string) {
  const slug = make.replaceAll('_', '-');
  const model = featured[make] ?? Object.keys(profiles).find(key => key.startsWith(slug + '/'))?.split('/')[1];
  return model && vehicleModelProfile(make, model);
}
const exhaust = '/images/partners/valvetronic-huracan-titanium.webp';
const wheel = '/images/home/featured/novitec-nf10-angle.webp';
const revuelto = novitecShopProfile('revuelto')!.src;
const daytona = vehicleModelProfile('ferrari', 'daytona_sp3');
const makeCovers: Record<string, string> = {
  ferrari: novitecShopProfile('296_speciale')!.src, lamborghini: revuelto,
  mclaren: novitecShopProfile('765lt_coupe')!.src, rolls_royce: novitecShopProfile('cullinan')!.src,
};

const pages: Record<string, ShareCard> = {
  home: { layout: 'home' },
  about: { layout: 'office', title: 'ABOUT', detail: 'LUXURY PERFORMANCE' },
  contact: { layout: 'contact', title: 'CONTACT', detail: 'LUXURY PERFORMANCE' },
  shop: { layout: 'shop', title: 'SHOP', detail: 'LUXURY PERFORMANCE' },
  search: { layout: 'shop', title: 'SEARCH', detail: 'LUXURY PERFORMANCE' },
  'in-stock': { layout: 'shop', selection: 'stock', title: 'IN STOCK', detail: 'LUXURY PERFORMANCE' },
  'shop/oem': { layout: 'parts', title: 'Used OEM Parts' },
  'shop/urban': { image: makeImage('range_rover'), logo: logos.urban },
  vehicles: { layout: 'vehicles', title: 'VEHICLES', detail: 'LUXURY PERFORMANCE' },
  brands: { layout: 'brands', title: 'BRANDS', detail: 'LUXURY PERFORMANCE' },
  categories: { layout: 'categories', title: 'CATEGORIES', detail: 'LUXURY PERFORMANCE' },
  'categories/exhausts': { layout: 'exhausts', image: exhaust, title: 'Exhaust Systems' },
  'categories/performance-and-exhausts': { layout: 'exhausts', image: exhaust, title: 'Performance & Exhausts' },
  'categories/wheels': { image: wheel, title: 'Wheels' },
  'categories/body-kits-and-aero': { image: '/images/ferrari-upgrade-categories/body-kits-and-aero.webp', title: 'Body Kits & Aero' },
  'categories/suspension': { image: '/images/ferrari-upgrade-categories/suspension.webp', title: 'Suspension' },
  'categories/accessories': { image: '/images/ferrari-upgrade-categories/accessories.webp', title: 'Accessories' },
  'categories/interior': { image: '/images/brand-upgrade-categories/porsche/interior.webp', title: 'Interior' },
  collectibles: { image: '/images/partners/lxp-collectibles-jesko.webp', title: 'LXP Collectibles' },
  tuning: { image: makeCovers.ferrari, title: 'LXP Tuning' },
  'tuning/obd-killer': { image: daytona, title: 'OBD Killer Pro', detail: 'LXP Tuning' },
  'novitec-12cilindri-n-largo': { layout: 'novitec-model', image: nlargoSelectorProfile, logo: logos.novitec, title: '12Cilindri', detail: 'N-LARGO' },
  'brands/novitec': { image: revuelto, logo: logos.novitec },
  'brands/valvetronic': { image: makeImage('bmw'), logo: logos.valvetronic },
  'brands/gintani': { image: vehicleModelProfile('lamborghini', 'aventador'), logo: logos.gintani },
  'brands/fi-exhaust': { image: makeImage('lamborghini'), logo: logos['fi-exhaust'] },
  'brands/capristo': { layout: 'brand-photo', image: '/images/partners/capristo-720s-carbon-tips.webp', logo: logos.capristo },
  'brands/voltrix': { layout: 'brand-photo', image: '/images/voltrix/glossy-films.svg', logo: logos.voltrix },
  'brands/techart': { image: makeImage('porsche'), logo: logos.techart },
  'brands/zacoe': { logo: logos.zacoe, image: '/images/partners/zacoe/gallery/revuelto-side.webp' },
  'brands/techart/911': {
    layout: 'techart-model', logo: logos.techart, title: '911',
    photo: {
      image: '/images/home/techart/911-gtstreet-studio.jpg', width: 780, left: 225, top: -324,
      roof: 'M77 78 L90 72 L124 69 Q140 56 158 56 Q180 56 194 62 L214 63 L218 79',
    },
  },
  'brands/techart/cayenne': {
    layout: 'techart-model', logo: logos.techart, title: 'Cayenne',
    photo: {
      image: '/images/home/techart/cayenne-alpine.jpg', width: 980, left: 116, top: -426, wings: 684,
      roof: 'M80 80 L95 66 L118 61 L131 50 Q135 47 143 47 L181 48 Q198 49 203 62 L214 69 L220 78',
    },
  },
};

for (const { slug, name } of tuningMakes) {
  const make = slug === 'vw' ? 'volkswagen' : slug === 'mercedes-amg' ? 'mercedes' : slug.replaceAll('-', '_');
  const image = makeImage(make);
  pages['tuning/' + slug] = { image, title: name, detail: 'LXP Tuning',
    ...(!image && { layout: 'portrait' as const, logo: 'tuning-vehicles/' + slug + '-logo.svg' }) };
}
for (const model of zacoeModels) {
  const kit = model.kits.find(item => item.type === 'widebody') ?? model.kits[0];
  const [threeQuarter, , , front] = zacoeKitGallery(kit);
  const make = 'brands/zacoe/' + model.make;
  pages[make] ??= { layout: 'zacoe-make', logo: logos.zacoe, image: front, title: model.makeName };
  pages[make + '/' + model.model] = { layout: 'zacoe-model', logo: logos.zacoe, image: threeQuarter, title: model.modelName };
}
const policies: Record<PolicySlug, string> = {
  privacy: 'PRIVACY POLICY', terms: 'TERMS OF SALE', shipping: 'SHIPPING POLICY', returns: 'RETURNS & REFUNDS',
};
for (const policy of Object.keys(policies) as PolicySlug[]) {
  pages['policies/' + policy] = { layout: 'policy', policy, title: policies[policy], detail: 'LUXURY PERFORMANCE' };
}
for (const story of newsArticles) {
  const image = story.image.startsWith('/') ? story.image : '/images/valvetronic-stories/exhaust.jpg';
  pages['news/' + story.slug] = { layout: 'news', image, eyebrow: 'NEWS', title: story.title };
}
pages.news = {
  layout: 'news-cover', title: 'NEWS', detail: 'LUXURY PERFORMANCE',
  stories: newsArticles.slice(0, 3).map(({slug, title, summary}) => ({
    title, summary, image: pages['news/' + slug].image!,
  })),
};
pages['news/archive'] = { ...pages.news, title: 'NEWS ARCHIVE' };

function vehicleName(make: string, model: string) {
  if (hasNovitecProgramme(make, model)) return novitecModelName(model);
  const name = brandVehicleName(model).replace(/\b(?:Dbs|Gt|Gtc|Sls|Sv|Xm)\b/g, word => word.toUpperCase());
  return make === 'bmw' ? name.replace(/(\d)I$/, '$1i').replace(/^I8$/, 'i8') : name;
}

// Resolve only known catalogue keys. Never use a request path as an asset path,
// a remote image URL or free-form text in the renderer.
export function shareCard(key: string): ShareCard | undefined {
  if (Object.hasOwn(pages, key)) return pages[key];
  if (!/^[a-z0-9-]+(?:\/[a-z0-9-]+){1,5}$/.test(key)) return;
  const [section, slug, ...rest] = key.split('/');
  const vehicle = section === 'vehicles';
  if (vehicle ? rest.length > 1 : section !== 'shop' && !(section === 'brands' && slug === 'novitec')) return;
  if (!vehicle && (!Object.hasOwn(logos, slug) || !rest.length || (slug !== 'novitec' && rest.length > 3))) return;
  const { make, model, body, submodel } = shopPathFilters('/' + key.replace(/^brands\//, 'shop/'));
  if (!make || !Object.hasOwn(crests, make)) return;
  const novitec = !vehicle && slug === 'novitec';
  if (novitec && !novitecMake(rest[0])) return;
  const logo = vehicle ? crests[make] : logos[slug];
  const marque = label(make);
  if (!model) return { image: novitec ? makeCovers[make] : makeImage(make), logo, crest: vehicle, title: vehicle ? marque.toUpperCase() : marque };

  const profile = vehicleModelProfile(make, model);
  const programme = hasNovitecProgramme(make, model);
  if (!profile && !programme && !hasFiModel(make, model)) return;
  const versions = novitecListedVariants(make, model);
  const version = versions.find(item => item.key === body);
  const spec = submodel && novitec ? huracanVersion({ brand: 'novitec', make, model, body, submodel }) : undefined;
  if ((body && !version) || (submodel && !spec)) return;
  const name = vehicleName(make, model);
  if (vehicle) {
    const title = model === 'g63_4x42' ? 'G 63 4×4²' : model === 'g_class' ? 'G-CLASS' : name.toUpperCase();
    return { logo, image: profile, crest: true, title };
  }
  const versionName = spec?.name ?? version?.name;
  let detail = versionName?.startsWith(name) ? versionName.slice(name.length).trim() : versionName;
  if (body === 'base' && !spec) detail = 'LP 580-2 & LP 610-4';
  if (body === 'coupe' && !detail) detail = 'Coupé';
  const title = model === 'urus' && body === 'original' ? 'Original Urus' : name;
  if (novitec) {
    const photo = !body ? novitecPhotos[make + '/' + model] : undefined;
    // The regular 750S selector uses the same closed-roof image for both versions.
    const image = photo?.image ?? spec?.profile ?? (model === '750s' && body === 'spider'
      ? '/images/novitec-models/shop-profiles/mclaren-750s-spider.webp'
      : novitecShopProfile(model, body)?.src ?? profile);
    return { layout: 'novitec-model', logo, image, photo, title, detail };
  }
  return { logo, image: profile, crest: false, title: marque + ' ' + title, detail };
}
