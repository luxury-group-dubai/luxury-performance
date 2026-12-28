// Model coverage and component names are taken from the seven supplied ZACOE
// EDMs and the separate BMW G87 carbon/FRP price list. Do not expose supplier
// prices here. Full-kit contents and fitment are confirmed before quoting.
export type ZacoeKit = {
  id: string;
  handle: string;
  make: string;
  makeName: string;
  model: string;
  modelName: string;
  type: 'widebody' | 'softkit';
  title: string;
  description: string;
  components: readonly string[];
  options?: readonly string[];
};

export const zacoeKits: readonly ZacoeKit[] = [
  {
    handle: 'zacoe-lamborghini-revuelto-carbon-fibre-widebody-kit',
    id: 'revuelto-widebody', make: 'lamborghini', makeName: 'Lamborghini',
    model: 'revuelto', modelName: 'Revuelto', type: 'widebody', title: 'Lamborghini Revuelto Widebody Kit',
    description: 'A visible carbon fibre widebody programme with widened fenders and a distinctive dual-level rear wing.',
    components: ['Front lip set', 'Hood', 'Front fender set', 'Door blades', 'Side skirts', 'Rear fender set', 'Engine air intakes', 'Spoiler lip', 'Rear wing', 'Rear bumper'],
  },
  {
    handle: 'zacoe-lamborghini-temerario-carbon-fibre-soft-kit',
    id: 'temerario-softkit', make: 'lamborghini', makeName: 'Lamborghini',
    model: 'temerario', modelName: 'Temerario', type: 'softkit', title: 'Lamborghini Temerario Soft Kit',
    description: 'Carbon fibre aerodynamic styling that retains the factory body width.',
    components: ['Front lip set', 'Hood', 'Side skirts', 'Engine air intakes', 'Spoiler', 'Rear wing', 'Rear diffuser'],
  },
  {
    handle: 'zacoe-lamborghini-temerario-carbon-fibre-widebody-kit',
    id: 'temerario-widebody', make: 'lamborghini', makeName: 'Lamborghini',
    model: 'temerario', modelName: 'Temerario', type: 'widebody', title: 'Lamborghini Temerario Widebody Kit',
    description: 'An expanded carbon fibre aero programme with widened front and rear arches.',
    components: ['Front lip set', 'Hood', 'Front fender set', 'Side skirts', 'Rear fender set', 'Engine air intakes', 'Spoiler', 'Rear wing', 'Rear diffuser'],
  },
  {
    handle: 'zacoe-ferrari-sf90-stradale-carbon-fibre-soft-kit',
    id: 'sf90-softkit', make: 'ferrari', makeName: 'Ferrari',
    model: 'sf90', modelName: 'SF90 Stradale', type: 'softkit', title: 'Ferrari SF90 Stradale Soft Kit',
    description: 'Visible carbon fibre front lip, side skirts, diffuser and spoiler for the SF90 Stradale.',
    components: ['Front lip set', 'Side skirt set', 'Rear diffuser', 'Spoiler lip set'],
  },
  {
    handle: 'zacoe-ferrari-296-gtb-carbon-fibre-soft-kit',
    id: '296-gtb-softkit', make: 'ferrari', makeName: 'Ferrari',
    model: '296-gtb', modelName: '296 GTB', type: 'softkit', title: 'Ferrari 296 GTB Soft Kit',
    description: 'Carbon fibre aero components designed around the standard 296 GTB body.',
    components: ['Front lip', 'Front lip 2', 'Side skirts', 'Rear side flaps', 'Rear wing', 'Spoiler lip', 'Front trunk air splitter'],
  },
  {
    handle: 'zacoe-bmw-m2-g87-widebody-kit',
    id: 'bmw-g87-widebody', make: 'bmw', makeName: 'BMW',
    model: 'm2-g87', modelName: 'M2 G87', type: 'widebody', title: 'BMW M2 G87 Widebody Kit',
    description: 'A wider stance with a choice of carbon fibre or FRP fenders and carbon fibre aero details.',
    components: ['Front lip', 'Front scoop', 'Front fender set', 'Side skirts', 'Rear fender set', 'Spoiler lip', 'Rear wing'],
    options: ['Carbon fibre fenders – with front scoop', 'Carbon fibre fenders – without front scoop', 'FRP front/rear fenders – with carbon fibre front scoop', 'FRP front/rear fenders – without front scoop'],
  },
  {
    handle: 'zacoe-mclaren-720s-carbon-fibre-widebody-aero-kit',
    id: '720s-widebody', make: 'mclaren', makeName: 'McLaren',
    model: '720s', modelName: '720S', type: 'widebody', title: 'McLaren 720S Widebody Kit',
    description: 'The Galaxy widebody programme, with hood and exhaust-kit options specified separately.',
    components: ['Front lip', 'Front fender set', 'Side skirts', 'Rear fender set', 'Rear diffuser', 'Rear wing', 'Hood (separate option)', 'Exhaust kit (separate option)'],
    options: ['Widebody aero kit', 'Hood', 'Exhaust kit – confirm configuration'],
  },
];

export type ZacoeSelection = { make: string; model: string; type: string };

export function zacoeSelection(make: string, model: string, type: string): ZacoeSelection {
  const validMake = zacoeKits.some(kit => kit.make === make) ? make : '';
  const validModel = validMake && zacoeKits.some(kit => kit.make === validMake && kit.model === model) ? model : '';
  const scope = zacoeKits.filter(kit => (!validMake || kit.make === validMake) && (!validModel || kit.model === validModel));
  return { make: validMake, model: validModel, type: scope.some(kit => kit.type === type) ? type : '' };
}

export function filterZacoeKits({ make, model, type }: ZacoeSelection) {
  return zacoeKits.filter(kit =>
    (!make || kit.make === make) && (!model || kit.model === model) && (!type || kit.type === type));
}

export function zacoeKitImage(id: string, angle: 'front' | 'rear' = 'front') {
  return '/images/partners/zacoe/' + id + '-' + angle + '.webp';
}

export function zacoeEnquiryHref(kit: ZacoeKit, configuration = '') {
  return '/contact?' + new URLSearchParams({
    programme: 'ZACOE ' + kit.title + (configuration ? ' – ' + configuration : ''),
    vehicle: kit.makeName + ' ' + kit.modelName,
    interest: 'Body Kits & Aero',
  });
}


// Stable vehicle directories reflect the supplied, currently offered range.
export type ZacoeModel = { make: string; makeName: string; model: string; modelName: string; tag: string; kits: readonly ZacoeKit[] };
export const zacoeModels: readonly ZacoeModel[] = [...new Map(zacoeKits.map(kit => [kit.make + '/' + kit.model, kit])).values()].map(kit => ({
  make: kit.make, makeName: kit.makeName, model: kit.model, modelName: kit.modelName,
  tag: kit.model === '296-gtb' ? '296' : kit.model === 'm2-g87' ? 'm2' : kit.model,
  kits: zacoeKits.filter(item => item.make === kit.make && item.model === kit.model),
}));
export const zacoeMakes = [...new Map(zacoeModels.map(model => [model.make, { slug: model.make, name: model.makeName }])).values()];
export function zacoeModel(make: string, model: string) {
  const normalized = model.toLowerCase().replaceAll('_', '-');
  const key = normalized.startsWith(make + '-') ? normalized.slice(make.length + 1) : normalized;
  return zacoeModels.find(item => item.make === make && (item.model === key || item.tag === key));
}
export function zacoeBrandPath(make?: string, model?: string) {
  if (!make || !zacoeMakes.some(item => item.slug === make)) return '/brands/zacoe';
  const match = model && zacoeModel(make, model);
  return '/brands/zacoe/' + make + (match ? '/' + match.model : '');
}
// Old finder links used Shopify model tags, sometimes prefixed with the make.
export function zacoePickerRedirect(query: Record<string, string | string[] | undefined>, makeScope = '') {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) for (const item of [value].flat()) params.append(key, item);
  }
  const model = params.get('model') ?? '';
  const make = makeScope || params.get('make') || model.split('-')[0];
  const vehicle = zacoeModel(make, model);
  const href = zacoeBrandPath(make, model);
  if (href === zacoeBrandPath(makeScope)) return;
  const programme = (params.get('version') || params.get('kit'))?.split(':').at(-1);
  for (const key of ['make', 'model', 'version', 'kit', 'upgrade', 'category']) params.delete(key);
  if (programme && vehicle && vehicle.kits.length > 1 && vehicle.kits.some(kit => kit.type === programme)) {
    params.set('version', programme);
  }
  return href + (params.size ? '?' + params : '');
}
const galleryKey: Record<string, string> = {
  'revuelto-widebody': 'revuelto', 'temerario-softkit': 'temerario-soft',
  'temerario-widebody': 'temerario-wide', 'sf90-softkit': 'sf90',
  '296-gtb-softkit': '296', 'bmw-g87-widebody': 'bmw', '720s-widebody': 'mclaren',
};
export function zacoeKitGallery(kit: ZacoeKit) {
  const base = '/images/partners/zacoe/gallery/' + galleryKey[kit.id];
  return [zacoeKitImage(kit.id), zacoeKitImage(kit.id, 'rear'), ...['side', 'front-detail', 'rear-detail'].map(angle => base + '-' + angle + '.webp')];
}
