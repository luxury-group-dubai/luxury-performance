import type { ReviewPart, SystemRequest } from './capristo-system';
import type { Product } from './types';

const choices = {
  race: ['rear', 'RACE'], gtr: ['rear', 'RACE GTR'], valved: ['rear', 'Valved'], fixed: ['rear', 'Non-valved'],
  tips: ['tips', 'Metal'], carbon: ['tips', 'Carbon cover'],
  pipes: ['cats', 'Replacement pipes'], sport: ['cats', 'Sport catalysts'],
  inlet: ['inlet', 'Turbo inlets'], tec: ['module', 'TECTRONIC'], switch: ['control', 'SWITCHTRONIC'],
} as const;
type Kind = keyof typeof choices;
type Group = typeof choices[Kind][0];
type Option = {
  make: 'mclaren' | 'rolls_royce'; article: string; handle: string; sku: string;
  kind: Kind; group: Group; detail?: string; requiresTips?: boolean;
};
type Selection = Partial<Record<Group, Option>>;
export type McLarenSpofecPart = Option & ReviewPart & { label: string };

type Programme = { model: string; options: Option[] };
const programmes = new Map<string, Programme>();
function register(marque: string, slug: string, name: string, options: Option[], versions: Record<string, string>) {
  for (const [body, suffix] of Object.entries(versions)) {
    programmes.set([marque, slug, body].filter(Boolean).join('/'), { model: marque + ' ' + name + suffix, options });
  }
}

const steel = 'Stainless steel';
const gold = '999 Gold Plated';
const heat = 'Heat protected';
const bodies = { '': '', coupe: ' Coupé', spider: ' Spider' };
// Older storefront handles predate the C1 reference naming convention.
const legacy: Record<string, Record<string, string>> = {
  '750s': {
    '20': 'exhaust-system-race-stainless', '40': 'tailpipes-black', '45': 'tailpipes-black-carbon',
    '50': 'cat-replacement-pipes-heat-protected', '60': 'sport-metal-catalysts-heat-protected',
    '70': 'turbo-inlet-ceramic', '80': 'tectronic-with-exhaust-order',
  },
  senna: {
    '10': 'exhaust-system-race-gtr-inconel-heat-protected-incl-novitronic',
    '11': 'catalyst-replacement-pipes-set-of-2-heat-protected', '12': 'sport-metal-catalysts-set-heat-protected',
    '80': 'tectronic-with-exhaust-system-order',
  },
};

for (const [model, code] of Object.entries({
  '750S': '750', Artura: '200', '765LT': '765', GT: '900', Senna: '888', '720S': '720', '600LT': '600', '570S': '570',
})) {
  const slug = model.toLowerCase();
  const options: Option[] = [];
  const senna = slug === 'senna';
  const artura = slug === 'artura';
  const turbo = ['750s', '765lt', '720s'].includes(slug);
  function add(kind: Kind, variants: [string, string?][]) {
    const first = variants[0][0];
    const handle = legacy[slug]
      ? 'novitec-' + legacy[slug][first] + (senna ? '-senna' : '-mclaren-750s')
      : 'novitec-mclaren-' + slug + '-c1-' + code + '-' + first;
    for (const [number, detail] of variants) {
      options.push({ make: 'mclaren', kind, group: choices[kind][0], article: code + number,
        handle, sku: 'C1 ' + code + ' ' + number, detail, requiresTips: slug === '750s' && kind === 'race' });
    }
  }
  // NOVITRONIC is already included on the applicable RACE systems.
  if (senna) add('gtr', [['10', heat], ['75', gold]]);
  else if (artura) add('race', [['10', steel], ['30', gold]]);
  else add('race', turbo ? [['20', steel], ['75', gold]] : [['20', steel]]);
  if (artura) {
    add('tips', [['44', 'Black'], ['45', gold]]);
    add('carbon', [['40', 'Black · Gloss carbon'], ['41', 'Black · Matte carbon'],
      ['42', gold + ' · Gloss carbon'], ['43', gold + ' · Matte carbon']]);
  } else if (slug === '750s' || slug === '765lt') {
    // The 720S tailpipe set is still a draft.
    add('tips', [['40', 'Black'], ['41', gold]]);
    add('carbon', [['45', 'Black · Carbon'], ['46', gold + ' · Carbon']]);
  }
  if (senna) {
    add('pipes', [['11', heat], ['51', gold]]);
    add('sport', [['12', heat], ['52', gold]]);
  } else if (artura) {
    add('sport', [['15', heat], ['35', gold]]);
  } else {
    add('pipes', turbo ? [['50', heat], ['55', gold]] : [['50', heat]]);
    add('sport', turbo ? [['60', heat], ['65', gold]] : [['60', heat]]);
  }
  if (turbo) add('inlet', [['70']]);
  add('tec', senna || slug === '750s' ? [['80']] : [['80'], ['99']]);
  register('McLaren', slug, model, options, senna || slug === 'gt' ? { '': '' } : bodies);
}

function spofec(kind: Kind, sku: string, handle: string, detail?: string): Option {
  return { make: 'rolls_royce', kind, group: choices[kind][0], article: sku.replace(/\D/g, ''), sku, handle, detail };
}
register('Rolls-Royce', 'cullinan', 'Cullinan', [
  spofec('valved', 'R1 333 10', 'spofec-cullinan-series-ii-r1-333-10'),
  spofec('race', 'R1 333 11', 'spofec-cullinan-series-ii-r1-333-11'),
  spofec('switch', 'R1-333-20', 'spofec-cullinan-series-ii-r1-333-20'),
], { '': '', series_i: ' Series I', series_ii: ' Series II' });

// The earlier Ghost Series II is a different car from the Ghost II.
const valved = 'novitec-spofec-valved-sport-exhaust-r1-111-41';
const fixed = 'novitec-spofec-non-valved-sport-exhaust-r1-111-45';
register('Rolls-Royce', 'ghost', 'Ghost', [
  spofec('valved', 'R1 111 41', valved, 'Visible tailpipes'),
  spofec('valved', 'R1 111 43', valved, 'Concealed tailpipes'),
  spofec('fixed', 'R1 111 45', fixed, 'Visible tailpipes'),
  spofec('fixed', 'R1 111 48', fixed, 'Concealed tailpipes'),
  spofec('switch', 'R1 111 42', 'novitec-spofec-switchtronic-exhaust-valve-controller-r1-111-42'),
], { ii: ' II', ii_series_ii: ' II Series II' });

export function mcLarenSpofecSystem(marque: string, route: string) {
  return programmes.get(marque + '/' + route);
}

export function resolveMcLarenSpofecParts(programme: Programme, products: (Product | null)[]): McLarenSpofecPart[] {
  const parts = programme.options.flatMap(option => {
    const product = products.find(p => p?.handle === option.handle);
    if (!product || product.variants.pageInfo.hasNextPage) return [];
    const variant = product.variants.nodes.find(v => v.sku === option.sku);
    if (!variant?.availableForSale || variant.price.currencyCode !== 'AED' || !(Number(variant.price.amount) > 0)) return [];
    const label = choices[option.kind][1];
    const title = option.group === 'rear' ? label + ' exhaust' : option.group === 'tips' ? label + ' tailpipes' : label;
    const image = variant.image?.url ?? product.featuredImage?.url;
    return [{ ...option, label, title, price: variant.price, selectedOptions: variant.selectedOptions, image,
      href: '/products/' + option.handle + '?variant=' + variant.id.split('/').pop() }];
  });
  return parts.some(p => p.group === 'tips') ? parts : parts.filter(p => !p.requiresTips);
}

export function fitsMcLarenSpofec(option: Option, { rear, cats }: Selection) {
  if (option.kind === 'switch') return rear?.kind === 'valved';
  if (option.kind === 'tec') return !!cats && option.article.endsWith('99') === !rear;
  return true;
}

export function validMcLarenSpofecBuild(request: unknown): request is SystemRequest {
  const system = request as SystemRequest | undefined;
  if (typeof system?.configuration !== 'string' || system.configuration.length > 255 ||
      /[\r\n]/.test(system.configuration) || !Array.isArray(system.parts) ||
      !system.parts.length || system.parts.length > 5) return false;
  const name = system.configuration.split(' · Keeping stock: ')[0];
  const programme = [...programmes.values()].find(p => 'NOVITEC ' + p.model === name);
  if (!programme) return false;
  const selection: Selection = {};
  for (const line of system.parts) {
    const option = programme.options.find(p => p.handle === line?.handle && p.sku === line.sku);
    if (!option || selection[option.group] || !Number.isSafeInteger(line.fils) || line.fils <= 0 ||
        typeof line.variantId !== 'string' || !/^\d+$/.test(line.variantId)) return false;
    selection[option.group] = option;
  }
  if (selection.rear?.requiresTips && !selection.tips) return false;
  return Object.values(selection).every(part => fitsMcLarenSpofec(part, selection));
}
