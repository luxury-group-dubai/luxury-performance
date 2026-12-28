import type { ReviewPart, SystemRequest } from './capristo-system';
import type { Product } from './types';

// Only exhaust programmes with a matching storefront SKU. The base Huracán
// and early Aventadors must never inherit the later cars' exhausts.
export const lamborghiniSystems: Record<string, string> = {
  temerario: 'Temerario', revuelto: 'Revuelto',
  'urus/original': 'Urus', 'urus/performante': 'Urus Performante', 'urus/s': 'Urus S', 'urus/se': 'Urus SE',
  'aventador/svj': 'Aventador SVJ Coupé', 'aventador/svj_roadster': 'Aventador SVJ Roadster',
  'aventador/ultimae': 'Aventador Ultimae',
  'huracan/tecnica': 'Huracán Tecnica', 'huracan/sterrato': 'Huracán Sterrato', 'huracan/sto': 'Huracán STO',
  'huracan/evo': 'Huracán EVO', 'huracan/performante': 'Huracán Performante',
  'huracan/evo/coupe': 'Huracán EVO AWD Coupé', 'huracan/evo/spyder': 'Huracán EVO AWD Spyder',
  'huracan/evo/rwd': 'Huracán EVO RWD Coupé', 'huracan/evo/rwd_spyder': 'Huracán EVO RWD Spyder',
  'huracan/performante/coupe': 'Huracán Performante Coupé', 'huracan/performante/spyder': 'Huracán Performante Spyder',
};

const choices = {
  valved: ['rear', 'Valved'], withCats: ['rear', 'Valved + sport cats'],
  race: ['rear', 'RACE non-valved'], raceValved: ['rear', 'RACE valved'], fixed: ['rear', 'Non-valved'],
  tips: ['tips', 'NOVITEC tips'], carbon: ['tips', 'Carbon tips'],
  cross: ['centre', 'X-pipe'], yPipe: ['link', '70 mm Y-pipe'],
  pipes: ['cats', 'Replacement pipes'], sport: ['cats', 'Sport catalysts'],
  tec: ['module', 'TECTRONIC'], switch: ['control', 'SWITCHTRONIC'],
} as const;
type Kind = keyof typeof choices;
type Group = typeof choices[Kind][0];
type Entry = [kind: Kind, numbers: string, handle?: string];
type Option = { kind: Kind; group: Group; article: string; sku: string; handle: string; make: 'lamborghini' };
export type LamborghiniPart = Option & ReviewPart & { label: string };
type Selection = Partial<Record<Group, Option>>;

// 2027 price-list articles only. Keep vehicle fitment separate from orderability.
const revuelto: Entry[] = [
  ['valved', '44410 44430', 'novitec-power-optimized-exhaust-system-with-flap-regulation-stainless-steel-heat-protected-revuelto'],
  ['race', '44411 44431', 'novitec-power-optimized-exhaust-system-race-no-flap-regulation-stainless-steel-heat-protected-revuelto'],
  ['tips', '44440 44441', 'novitec-stainless-steel-tailpipes-set-black-revuelto'],
  ['sport', '44413 44433', 'novitec-sport-metal-catalysts-set-heat-protected-revuelto'],
  ['pipes', '44412 44432', 'novitec-cat-replacement-pipes-set-of-2-heat-protected-revuelto'],
  ['tec', '44480', 'novitec-tectronic-with-novitec-exhaust-purchase-revuelto'],
  ['switch', '44491', 'novitec-switchtronic-flap-control-revuelto'],
];
const temerario: Entry[] = [
  ['withCats', '55510 55530'], ['raceValved', '55512 55532'], ['race', '55511 55531'],
  ['tips', '55540 55541 55542'], ['pipes', '55515 55535'], ['tec', '55580 55599'], ['switch', '55591'],
];
const urusSE: Entry[] = [
  ['valved', '33371 33391'], ['cross', '33373 33393'], ['tips', '33375 33385 33395'],
  ['sport', '33372 33392'], ['tec', '33380', 'novitec-urus-l1-333-99'], ['tec', '33399'], ['switch', '33398'],
];
// Identical numbers on the original Urus and S/Performante use separate Shopify products.
const urus: Entry[] = [
  ['valved', '33350', 'exhaust-flap'], ['raceValved', '33351', 'exhaust-race'],
  ['fixed', '33340', 'exhaust-no-flap'], ['cross', '33355', 'x-pipe'], ['tips', '33330', 'tailpipes-black-1'],
  ['yPipe', '33360', 'y-pipe'], ['sport', '33366', 'sport-cats'], ['pipes', '33365', 'cat-delete'],
  ['tec', '33380', 'tectronic-standalone'], ['switch', '33390', 'switchtronic'],
];
function entries(model: string, body: string): Entry[] {
  switch (model) {
    case 'revuelto': return revuelto;
    case 'temerario': return temerario;
    case 'urus': return body === 'se' ? urusSE : urus.map(([kind, article, name]) => [kind, article,
      body === 'original' ? 'novitec-urus-' + name : 'novitec-urus-l1-333-' + (kind === 'tec' ? '99' : article.slice(-2))]);
    case 'aventador': return [
      ['valved', '11156'], ['race', '11157'], ['sport', '11159'], ['pipes', '11158'],
      ['tec', '11180 11199'], ['switch', '11191'],
    ];
    case 'huracan': {
      const options: Entry[] = [['valved', '22252 22272'], ['race', '22255 22275']];
      if (body === 'sto') options.push(['carbon', '22231 22232 22233 22234']);
      if (body === 'evo' || body === 'sterrato') options.push(['carbon', '22280 22285']);
      options.push(['switch', '22290']);
      return options;
    }
    default: return [];
  }
}

export function lamborghiniOptions(route: string): Option[] {
  if (!Object.hasOwn(lamborghiniSystems, route)) return [];
  const [model, body] = route.split('/');
  return entries(model, body).flatMap(([kind, numbers, handle]) => {
    const product = handle ?? 'novitec-lamborghini-' + model + '-l1-' + numbers.slice(0, 3) + '-' + numbers.slice(3, 5);
    return numbers.split(' ').map(article => {
      const code = 'L1 ' + article.slice(0, 3) + ' ' + article.slice(3);
      const dashed = article === '44480' || (body === 'original' && ['33330', '33360'].includes(article));
      return { kind, group: choices[kind][0], handle: product, article,
        sku: dashed ? code.replaceAll(' ', '-') : code, make: 'lamborghini' as const };
    });
  });
}

const finishes: Record<string, string> = {
  '22231': 'Matt carbon', '22232': 'Gloss carbon', '22280': 'Matt carbon', '22285': 'Gloss carbon',
  '22233': '999 Gold Plated · Gloss carbon', '22234': '999 Gold Plated · Matte carbon',
  '33372': 'Stainless steel', '55515': 'Heat protected',
};
export function resolveLamborghiniParts(route: string, products: (Product | null)[]): LamborghiniPart[] {
  const parts = lamborghiniOptions(route).flatMap(option => {
    const product = products.find(p => p?.handle === option.handle);
    if (!product || product.variants.pageInfo.hasNextPage) return [];
    const variant = product.variants.nodes.find(v => v.sku === option.sku);
    if (!variant?.availableForSale || variant.price.currencyCode !== 'AED' || !(Number(variant.price.amount) > 0)) return [];
    const { price, id, selectedOptions } = variant;
    const detail = option.group === 'module' || variant.title === 'Default Title' ? undefined :
      finishes[option.article] ?? variant.title.replace('Regular', 'Stainless steel')
        .replace(/^(Gold-Plated Inconel|Inconel Gold 999)$/i, '999 Gold Plated');
    const label = choices[option.kind][1];
    return [{ ...option, label, title: option.group === 'rear' ? label + ' exhaust' : label, detail,
      price, selectedOptions: detail && detail !== variant.title ? [{ name: 'Finish', value: detail }] : selectedOptions,
      href: '/products/' + option.handle + '?variant=' + id.split('/').pop(),
      image: variant.image?.url ?? product.featuredImage?.url }];
  });
  if (route.startsWith('urus/') && !parts.some(p => p.kind === 'cross')) return parts.filter(p => p.group !== 'rear');
  return parts;
}

// Both the UI and the cart use these rules. A matching-part price cannot
// be selected by itself, even if the browser submits an old configuration.
export function fitsLamborghini(option: Option, { rear, cats }: Selection) {
  const { kind, article } = option;
  if (kind === 'cross') return !!rear;
  if (kind === 'tips' && !article.startsWith('333')) return !!rear;
  if (kind === 'pipes') return rear?.kind !== 'withCats';
  if (kind === 'switch') return rear ? rear.kind !== 'race' && rear.kind !== 'fixed' : article === '11191';
  if (kind === 'tec') {
    if (!cats && rear?.kind !== 'withCats') return false;
    return article.endsWith('99') === !rear;
  }
  return true;
}

export function validLamborghiniBuild(request: unknown): request is SystemRequest {
  const system = request as SystemRequest | undefined;
  if (typeof system?.configuration !== 'string' || system.configuration.length > 255 ||
      /[\r\n]/.test(system.configuration) || !Array.isArray(system.parts) ||
      !system.parts.length || system.parts.length > 7) return false;
  const name = system.configuration.split(' · Keeping stock: ')[0];
  const route = Object.keys(lamborghiniSystems).find(key => 'NOVITEC Lamborghini ' + lamborghiniSystems[key] === name);
  if (!route) return false;
  const options = lamborghiniOptions(route);
  const selection: Selection = {};
  for (const line of system.parts) {
    const option = options.find(p => p.handle === line?.handle && p.sku === line.sku);
    if (!option || selection[option.group] || !Number.isSafeInteger(line.fils) || line.fils <= 0 ||
        typeof line.variantId !== 'string' || !/^\d+$/.test(line.variantId)) return false;
    selection[option.group] = option;
  }
  if (route.startsWith('urus/') && selection.rear && !selection.centre) return false;
  return Object.values(selection).every(part => fitsLamborghini(part, selection));
}
