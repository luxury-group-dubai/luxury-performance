import type { ReviewPart, SystemRequest } from './capristo-system';
import type { Product } from './types';

// The key is the route, the value is also the vehicle name stored on cart lines.
export const ferrariSystems: Record<string, string> = {
  '296/gtb': '296 GTB', '296/gts': '296 GTS', '296/speciale': '296 Speciale', '296/speciale_a': '296 Speciale A',
  '458/italia': '458 Italia', '458/spider': '458 Spider', '458/speciale': '458 Speciale', '458/speciale_aperta': '458 Speciale Aperta',
  '488/gtb': '488 GTB', '488/spider': '488 Spider', '488/pista': '488 Pista', '488/pista_spider': '488 Pista Spider',
  '812/superfast': '812 Superfast', '812/gts': '812 GTS',
  'f8/tributo': 'F8 Tributo', 'f8/spider': 'F8 Spider',
  'f12/berlinetta': 'F12 Berlinetta', 'f12/tdf': 'F12tdf',
  'sf90/stradale': 'SF90 Stradale', 'sf90/spider': 'SF90 Spider',
  'roma/coupe': 'Roma Coupé', 'roma/spider': 'Roma Spider',
  // A model-level build is valid only when all versions share the full exhaust range.
  '812': '812', f8: 'F8', f12: 'F12', sf90: 'SF90', roma: 'Roma',
  purosangue: 'Purosangue (2023–2025)', amalfi: 'Amalfi', daytona_sp3: 'Daytona SP3',
  gtc4_lusso: 'GTC4Lusso V12', '849_testarossa': '849 Testarossa',
};

const choices = {
  valved: ['rear', 'Valved'], raceValved: ['rear', 'RACE valved'], race: ['rear', 'RACE non-valved'], fixed: ['rear', 'Non-valved'],
  tips: ['tips', 'NOVITEC tips'], steel: ['tips', 'Steel'], carbon: ['tips', 'Carbon'],
  twin: ['tips', 'Twin'], twinLogo: ['tips', 'Twin + logo'], triple: ['tips', 'Triple'],
  grid: ['insert', 'Grid insert'], cross: ['centre', 'X-pipe'],
  sport: ['cats', 'Sport catalysts'], pipes: ['cats', 'Replacement pipes'],
  sportBare: ['cats', 'Sport · no OPF'], sportOpf: ['cats', 'Sport · with OPF'],
  pipesBare: ['cats', 'Pipes · no OPF'], pipesOpf: ['cats', 'Pipes · with OPF'],
  gt: ['gpf', 'GTRONIC'], tec: ['module', 'TECTRONIC'], combo: ['module', 'TECTRONIC + SWITCHTRONIC'],
  switch: ['control', 'SWITCHTRONIC'], novi: ['control', 'NOVITRONIC'],
} as const;

type Kind = keyof typeof choices;
export type Section = typeof choices[Kind][0];
type Entry = [kind: Kind, handle: string, articles: string, versions?: string];
// Compact article numbers omit the shared F1 prefix. Keep the handle as well:
// the 296 grid inserts are sold under both tailpipe products.
// 2027 price-list articles only. Keep vehicle fitment separate from orderability.
const systems: Record<string, Entry[]> = {
  '296': [
    ['valved', 'novitec-ferrari-296-f1-296-11', '29611 29676'],
    ['race', 'novitec-ferrari-296-f1-296-10', '29610 29675'],
    ['steel', 'novitec-ferrari-296-f1-296-52', '29652 29653 29657', 'gtb gts'],
    ['grid', 'novitec-ferrari-296-f1-296-52', '29660 29665', 'gtb gts'],
    ['carbon', 'novitec-ferrari-296-f1-296-50', '29650 29651 29655 29656', 'gtb gts'],
    ['grid', 'novitec-ferrari-296-f1-296-50', '29660 29665', 'gtb gts'],
    ['twinLogo', 'novitec-ferrari-296-f1-296-28', '29628 29629 29630 29631 29632', 'speciale speciale_a'],
    ['twin', 'novitec-ferrari-296-f1-296-33', '29633 29634 29635 29636 29637', 'speciale speciale_a'],
    ['triple', 'novitec-ferrari-296-f1-296-38', '29638 29639 29640 29641 29642', 'speciale speciale_a'],
    ['sport', 'novitec-ferrari-296-f1-296-45', '29645 29679'],
    ['tec', 'novitec-ferrari-296-f1-296-80', '29680 29699'],
    ['gt', 'novitec-ferrari-296-f1-296-88', '29688'],
    ['switch', 'novitec-ferrari-296-f1-296-90', '29690 29695'],
    ['novi', 'novitec-ferrari-296-f1-296-85', '29685'],
  ],
  '458': [
    ['valved', 'novitec-ferrari-458-f1-458-21', '45821', 'italia spider'],
    ['fixed', 'novitec-ferrari-458-f1-458-20', '45820', 'italia spider'],
    ['valved', 'novitec-ferrari-458-f1-458-66', '45866', 'speciale speciale_aperta'],
    ['fixed', 'novitec-ferrari-458-f1-458-65', '45865', 'speciale speciale_aperta'],
    ['sport', 'novitec-ferrari-458-f1-458-25', '45825'],
    ['pipes', 'novitec-ferrari-458-f1-458-24', '45824'],
    ['tec', 'novitec-ferrari-458-f1-458-80', '45880', 'italia speciale speciale_aperta'],
    ['switch', 'novitec-ferrari-458-f1-458-90', '45890'],
  ],
  '488': [
    ['valved', 'novitec-ferrari-488-f1-488-41', '48841 48858', 'gtb spider'],
    ['fixed', 'novitec-ferrari-488-f1-488-40', '48840', 'gtb spider'],
    ['valved', 'novitec-ferrari-488-f1-488-65', '48865 48859', 'pista pista_spider'],
    ['fixed', 'novitec-ferrari-488-f1-488-60', '48860', 'pista pista_spider'],
    ['sport', 'novitec-ferrari-488-f1-488-45', '48845'],
    ['pipes', 'novitec-ferrari-488-f1-488-44', '48844'],
    ['tec', 'novitec-ferrari-488-f1-488-80', '48880 48899'],
    ['switch', 'novitec-ferrari-488-f1-488-90', '48890'],
  ],
  '812': [
    ['valved', 'novitec-exhaust-with-flap-stainless-812', '81221 81271'],
    ['fixed', 'novitec-exhaust-no-flap-stainless-812', '81220'],
    ['tips', 'novitec-tailpipes-polished-mesh-812', '81222 812BL'],
    ['cross', 'novitec-xpipe-heat-protected-812', '81223 81272'],
    ['sportBare', 'novitec-sport-cats-no-opf-heat-812', '81225 81275'],
    ['sportOpf', 'novitec-sport-cats-opf-heat-812', '81233 81276'],
    ['pipesBare', 'novitec-cat-pipes-no-opf-heat-812', '81224 81273'],
    ['pipesOpf', 'novitec-cat-pipes-opf-heat-812', '81232 81274'],
    ['tec', 'novitec-tectronic-812', '81280'],
    ['switch', 'novitec-switchtronic-812', '81290'],
  ],
  'purosangue': [
    ['valved', 'novitec-sport-exhaust-with-flap-ss-purosangue', '66612 66614'],
    ['raceValved', 'novitec-race-exhaust-with-flap-ss-purosangue', '66611 66631'],
    ['race', 'novitec-race-exhaust-no-flap-ss-purosangue', '66610 66630'],
    ['tips', 'novitec-tailpipes-black-2pcs-purosangue', '66617 66618'],
    ['cross', 'novitec-x-pipe-system-purosangue', '66616'],
    ['sport', 'novitec-sport-metal-catalysts-set-purosangue', '66615'],
    ['tec', 'novitec-tectronic-with-cats-purosangue', '66680'],
    ['gt', 'novitec-gtronic-with-cats-purosangue', '66688'],
    ['switch', 'novitec-switchtronic-purosangue', '66690'],
  ],
  'sf90': [
    ['valved', 'novitec-exhaust-system-with-flap-regulation-stainless-steel-heat-protected-sf90', '09011 09076'],
    ['race', 'novitec-exhaust-system-race-no-flap-regulation-stainless-steel-heat-protected-sf90', '09010 09075'],
    ['tips', 'novitec-carbon-stainless-steel-tailpipes-2-pcs-black-carbon-cover-gloss-sf90', '09050 09055 09051 09056 09052 09057'],
    ['sport', 'novitec-sport-metal-catalysts-set-heat-protected-sf90', '09045 09079'],
    ['tec', 'novitec-tectronic-with-novitec-exhaust-purchase-sf90', '09080'],
    ['gt', 'novitec-gtronic-gpf-error-avoidance-with-novitec-exhaust-systems-sf90', '09088'],
    ['switch', 'novitec-switchtronic-with-novitec-exhaust-tectronic-sf90', '09090'],
    ['novi', 'novitronic-module-for-exhaust-flap-regulation-sf90', '09085'],
  ],
  'f8': [
    ['valved', 'novitec-power-optimized-exhaust-system-with-flap-regulation-complete-heat-protected-f8', '44441 44476'],
    ['fixed', 'novitec-power-optimized-exhaust-system-without-flap-regulation-complete-heat-protected-f8', '44440 44475'],
    ['tips', 'novitec-carbon-stainless-steel-tailpipes-f8', '44450 44455 44457'],
    ['sport', 'novitec-sport-metal-catalysts-f8', '44445 44465'],
    ['pipes', 'novitec-catalyst-replacement-pipe-f8', '44444 44460'],
    ['tec', 'novitec-novitec-tectronic-f8', '44480 44499'],
    ['switch', 'novitec-novitec-switchtronic-f8', '44490 44495'],
  ],
  '849_testarossa': [
    ['valved', 'novitec-ferrari-849-testarossa-f1-849-11', '84911 84976'],
    ['race', 'novitec-ferrari-849-testarossa-f1-849-10', '84910 84975'],
    ['steel', 'novitec-ferrari-849-testarossa-f1-849-50', '84950 84951 84952'],
    ['carbon', 'novitec-ferrari-849-testarossa-f1-849-55', '84955 84956'],
    ['sport', 'novitec-ferrari-849-testarossa-f1-849-45', '84945 84979'],
    ['tec', 'novitec-ferrari-849-testarossa-f1-849-80', '84980 84999'],
    ['gt', 'novitec-ferrari-849-testarossa-f1-849-88', '84988 84989'],
    ['switch', 'novitec-ferrari-849-testarossa-f1-849-90', '84990 84995'],
    ['novi', 'novitec-ferrari-849-testarossa-f1-849-85', '84985'],
  ],
  'amalfi': [
    ['valved', 'novitec-ferrari-amalfi-f1-333-51', '33351'],
    ['raceValved', 'novitec-ferrari-amalfi-f1-333-50', '33350'],
    ['tips', 'novitec-ferrari-amalfi-f1-333-70', '33370 33371 33372'],
    ['cross', 'novitec-ferrari-amalfi-f1-333-55', '33355'],
    ['sport', 'novitec-ferrari-amalfi-f1-333-60', '33360'],
    ['tec', 'novitec-ferrari-amalfi-f1-333-81', '33381 33388'],
    ['gt', 'novitec-ferrari-amalfi-f1-333-93', '33393 33394'],
    ['combo', 'novitec-ferrari-amalfi-f1-333-96', '33396 33397'],
    ['switch', 'novitec-ferrari-amalfi-f1-333-92', '33392'],
  ],
  'daytona_sp3': [
    ['valved', 'novitec-ferrari-daytona-sp3-f1-999-10', '99910 99960'],
    ['sport', 'novitec-ferrari-daytona-sp3-f1-999-15', '99915 99965'],
    ['tec', 'novitec-ferrari-daytona-sp3-f1-999-81', '99981'],
    ['switch', 'novitec-ferrari-daytona-sp3-f1-999-91', '99991'],
  ],
  'roma': [
    ['cross', 'novitec-ferrari-roma-f1-333-32', '33332'],
    ['tips', 'novitec-ferrari-roma-f1-333-33', '33333 33333+BL'],
    ['switch', 'novitec-ferrari-roma-f1-333-95', '33395'],
  ],
  'gtc4_lusso': [
    ['valved', 'novitec-ferrari-gtc4-lusso-f1-555-21', '55521'],
    ['cross', 'novitec-ferrari-gtc4-lusso-f1-555-23', '55523'],
    ['sport', 'novitec-ferrari-gtc4-lusso-f1-555-25', '55525'],
    ['pipes', 'novitec-ferrari-gtc4-lusso-f1-555-24', '55524'],
    ['tec', 'novitec-ferrari-gtc4-lusso-f1-555-80', '55580 55599'],
    ['switch', 'novitec-ferrari-gtc4-lusso-f1-555-90', '55590'],
  ],
  'f12': [
    ['valved', 'novitec-ferrari-f12-f1-222-21', '22221'],
    ['fixed', 'novitec-ferrari-f12-f1-222-20', '22220'],
    ['cross', 'novitec-ferrari-f12-f1-222-23', '22223'],
    ['sport', 'novitec-ferrari-f12-f1-222-25', '22225'],
    ['pipes', 'novitec-ferrari-f12-f1-222-24', '22224'],
    ['tec', 'novitec-ferrari-f12-f1-222-80', '22280'],
    ['switch', 'novitec-ferrari-f12-f1-222-90', '22290'],
  ],
};

type Option = { kind: Kind; group: Section; handle: string; sku: string; article: string };
export type FerrariPart = Option & ReviewPart & { label: string };
type Selection = Partial<Record<Section, Option>>;

export function programmeOptions(route: string): Option[] {
  if (!Object.hasOwn(ferrariSystems, route)) return [];
  const [model, body] = route.split('/');
  return systems[model].flatMap(([kind, handle, articles, versions]) => {
    if (versions && !versions.split(' ').includes(body)) return [];
    return articles.split(' ').map(article => ({
      kind, handle, article, group: choices[kind][0],
      sku: 'F1 ' + article.slice(0, 3) + ' ' + article.slice(3).replace('+BL', ' + F1 333 BL'),
    }));
  });
}

// Match by article so older cached Shopify option names cannot change the finish.
const finishLabels: Record<string, string> = {
  '09050': 'Black with gloss carbon', '09051': 'Black with matte carbon',
  '29650': 'Gloss carbon', '29651': 'Matte carbon',
  '29655': '999 Gold Plated · Gloss carbon', '29656': '999 Gold Plated · Matte carbon',
  '29657': 'Gold plated', '29660': 'Standard', '29665': 'Gold plated',
  '48840': 'Stainless steel', '48841': 'Stainless steel', '48860': 'Stainless steel',
  '48858': '999 Gold Plated', '66617': 'Black',
};

export function resolveFerrariParts(route: string, products: (Product | null)[]): FerrariPart[] {
  const options = programmeOptions(route);
  const parts = options.flatMap(option => {
    const product = products.find(p => p?.handle === option.handle);
    if (!product || product.variants.pageInfo.hasNextPage) return [];
    const variant = product.variants.nodes.find(v => v.sku === option.sku);
    if (!variant?.availableForSale || variant.price.currencyCode !== 'AED' || !(Number(variant.price.amount) > 0)) return [];
    const { price, id, selectedOptions } = variant;
    const label = choices[option.kind][1];
    const title = option.group === 'rear' ? label + ' exhaust'
      : option.group === 'tips' && option.kind !== 'tips' ? label + ' tailpipes' : label;
    const detail = finishLabels[option.article] ?? (variant.title === 'Default Title' ? undefined :
      variant.title.replace('Covered with High-Temperature Heat Protection', 'Heat protected')
        .replace(/^(Gold-Plated Inconel|Inconel Gold 999)$/i, '999 Gold Plated'));
    return [{ ...option, title, label, detail, price,
      selectedOptions: detail && detail !== variant.title ? [{ name: 'Finish', value: detail }] : selectedOptions,
      href: '/products/' + option.handle + '?variant=' + id.split('/').pop(),
      image: variant.image?.url ?? product.featuredImage?.url }];
  });
  if (!options.some(p => p.group === 'insert')) return parts;
  // An orphaned grid must never appear before the next kit's tailpipes in the picker.
  return parts.filter(part => {
    if (part.group !== 'tips' && part.group !== 'insert') return true;
    const required = part.group === 'tips' ? 'insert' : 'tips';
    return parts.some(other => other.group === required && other.handle === part.handle);
  });
}

// Used for both the live picker and the server-side cart check. Never substitute
// the discounted module SKU when its matching parts are absent.
export function fitsBuild(option: Option, selected: Selection) {
  const { rear, tips, cats, module } = selected;
  const fixed = rear?.kind === 'race' || rear?.kind === 'fixed';
  const { article, kind } = option;
  if (kind === 'grid') return tips?.handle === option.handle;
  if (kind === 'novi') return fixed;
  if (kind === 'switch') {
    if (fixed || module?.kind === 'combo') return false;
    if (article === '33395') return true; // Roma uses the factory rear exhaust.
    if (article === '09090') return !!rear && module?.kind === 'tec';
    if (article.startsWith('849') || article.startsWith('296')) {
      return article.endsWith('90') === (!!rear && module?.kind === 'tec');
    }
    if (article.startsWith('444')) return article.endsWith('90') === !!rear;
    return !!rear;
  }
  if (kind === 'combo') return !!cats && !fixed && (article === '33396') === !!rear;
  if (kind === 'gt') {
    if (!rear) return false;
    if (article === '66688') return !!cats;
    if (article.startsWith('333')) return (article === '33393') === !!cats;
    return article !== '84989';
  }
  if (kind === 'tec') {
    if (!cats) return false;
    if (['09080', '99981', '66680', '81280'].includes(article)) return !!rear;
    if (['45880', '22280'].includes(article)) return true;
    return (article.endsWith('99') || article === '33388') === !rear;
  }
  return true;
}

export function validFerrariBuild(request: unknown): request is SystemRequest {
  const system = request as SystemRequest | undefined;
  if (typeof system?.configuration !== 'string' || system.configuration.length > 255 ||
      /[\r\n]/.test(system.configuration) || !Array.isArray(system.parts) ||
      !system.parts.length || system.parts.length > 7) return false;
  const name = system.configuration.split(' · Keeping stock: ')[0];
  const route = Object.keys(ferrariSystems).find(key => 'NOVITEC Ferrari ' + ferrariSystems[key] === name);
  if (!route) return false;
  const options = programmeOptions(route);
  const selection: Selection = {};
  for (const line of system.parts) {
    const option = options.find(item => item.handle === line?.handle && item.sku === line.sku);
    if (!option || selection[option.group] || !Number.isSafeInteger(line.fils) || line.fils <= 0 ||
        typeof line.variantId !== 'string' || !/^\d+$/.test(line.variantId)) return false;
    selection[option.group] = option;
  }
  if (selection.tips && options.some(o => o.kind === 'grid') && !selection.insert) return false;
  return Object.values(selection).every(o => fitsBuild(o, selection));
}
