import type { Layout, Section, SystemBuild } from './capristo-ferrari-builder';
import type { Variant } from './types';

export type SystemProduct = {
  handle: string;
  previewOnly?: boolean;
  variants: { nodes: Pick<Variant, 'sku' | 'id' | 'selectedOptions' | 'price' | 'availableForSale'>[]; pageInfo: { hasNextPage: boolean } };
};

type Component = [title: string, handle: string | { catalysts: string; replacement: string }, includedWith?: string[]];
type Configuration = { name: string; parts: Component[]; versions?: string[] };
type Vehicle = { model: string; name: string; configurations: Configuration[] };

const alpinaCats: Component = ['250-cell sport downpipes', '02bm07403027'];
const qv: Component = ['Exhaust', 'ferrari-308-328-mondial-exhaust'];
const qvUS: Component = ['Valved exhaust', 'ferrari-308-328-us-valved-exhaust'];
const flatTwelve: Component[] = [
  ['Exhaust', 'ferrari-512-testarossa-exhaust'], ['Manifolds and pre-cat pipes', '02fe05905004'],
];
const maranello: Component = ['Exhaust', 'ferrari-550-575m-exhaust'];
const v12Pipe: Component = ['X-pipe', '02fe06403002'];
function vehicle(model: string, name: string, ...parts: Component[]): Vehicle {
  return { model, name, configurations: [{ name, parts }] };
}

// Model keys match the vehicle filter. A complete kit and its individual parts
// remain distinct products. Only offer add-ons when they are not included.
const vehicles: Vehicle[] = [
  vehicle('alfa_romeo-4c', 'Alfa Romeo 4C', ['Exhaust', 'alfa-romeo-4c-exhaust-system'],
    ['250-cell sport catalyst', '02ar04003007']),
  vehicle('alpina-b3', 'ALPINA B3', alpinaCats),
  vehicle('alpina-b4', 'ALPINA B4', alpinaCats),
  vehicle('alpina-b5_biturbo', 'ALPINA B5 Biturbo', ['Valved exhaust', '02bm05503001']),
  { model: 'chevrolet-corvette', name: 'Chevrolet Corvette', configurations: [
    { name: 'C6 Z06', versions: ['corvette_c6_z06'], parts: [['Valved exhaust', '02ch05703001']] },
    { name: 'C7 Z06', versions: ['corvette_c7_z06'], parts: [['Valved exhaust', 'chevrolet-corvette-c7-z06-valved-exhaust']] },
    { name: 'C8 Stingray / Z06 Europe', versions: ['corvette_c8_stingray', 'corvette_c8_z06_european_version'],
      parts: [['Exhaust', '02ch09003012']] },
  ] },
  vehicle('ferrari-288', 'Ferrari 288 GTO', ['Non-valved exhaust', '02fe03203001']),
  { model: 'ferrari-308', name: 'Ferrari 308', configurations: [
    { name: 'GTB Carburettor', versions: ['308_gtb_carburatore'], parts: [['Valved exhaust', '02fe05803004']] },
    { name: 'GTB / GTS QV', versions: ['308_qv'], parts: [qv] },
    { name: 'GTB / GTS QV (US Spec)', versions: ['308_qv_us_version'], parts: [qvUS] },
  ] },
  { model: 'ferrari-328', name: 'Ferrari 328', configurations: [
    { name: 'GTB / GTS Europe', versions: ['328_gtb', '328_gts_europa_version'], parts: [qv] },
    { name: 'GTB / GTS US', versions: ['328_gtb_us_version', '328_gts_us_version'], parts: [qvUS] },
  ] },
  vehicle('ferrari-348', 'Ferrari 348', ['Exhaust', 'ferrari-348-exhaust'],
    ['Catalysts', { catalysts: 'ferrari-348-sport-catalysts', replacement: '02fe06003003' }]),
  vehicle('ferrari-355', 'Ferrari F355', ['Sound 1/3 exhaust', '02fe03003001'], ['Bypass valve kit', '02fe03003005']),
  vehicle('ferrari-360', 'Ferrari 360', ['Exhaust', 'ferrari-360-exhaust'],
    ['Catalysts', { catalysts: '02fe02203009', replacement: '02fe02203004' }]),
  vehicle('ferrari-456', 'Ferrari 456 GT', ['Centre muffler replacement', '02fe06103002']),
  vehicle('ferrari-512', 'Ferrari 512 TR / M', ...flatTwelve),
  vehicle('ferrari-550', 'Ferrari 550 Maranello', maranello, ['X-pipe', '02fe06203008']),
  vehicle('ferrari-575m', 'Ferrari 575M Maranello', maranello, ['X-pipe', '02fe06203009']),
  vehicle('ferrari-599', 'Ferrari 599', ['Valved muffler and cat replacement pipes', '02fe02703001']),
  { model: 'ferrari-california', name: 'Ferrari California', configurations: [
    { name: '4.3 V8', versions: ['california_california'], parts: [
      ['Valved rear muffler', '02fe06303001'], ['250-cell sport catalysts', 'ferrari-california-sport-catalysts'],
    ] },
    { name: 'T', versions: ['california_t'], parts: [['Valved exhaust', '02fe08303001']] },
  ] },
  vehicle('ferrari-enzo', 'Ferrari Enzo', ['Valved rear muffler', '02fe04503001'], ['250-cell sport catalysts', '02fe04503005']),
  vehicle('ferrari-f40', 'Ferrari F40', ['Valved exhaust with CES-3', '02fe13903001']),
  vehicle('ferrari-f50', 'Ferrari F50', ['Full exhaust system', '02fe06503001']),
  vehicle('ferrari-ff', 'Ferrari FF', ['Valved rear mufflers', '02fe06403001'], v12Pipe),
  { model: 'ferrari-gtc4_lusso', name: 'Ferrari GTC4Lusso', configurations: [
    { name: 'V12', versions: ['gtc4lusso_v12'], parts: [['Valved rear mufflers', '02fe06403003'], v12Pipe] },
    { name: 'T', versions: ['gtc4lusso_t'], parts: [['Valved exhaust', '02fe06403009']] },
  ] },
  vehicle('ferrari-mondial', 'Ferrari Mondial 3.2', qv),
  vehicle('ferrari-portofino', 'Ferrari Portofino', ['Valved rear muffler', '02fe08303015'],
    ['Centre muffler replacement', '02fe08303008'], ['250-cell sport downpipes', '02fe08303009']),
  { model: 'ferrari-testarossa', name: 'Ferrari Testarossa', configurations: [
    { name: '1985–1987', versions: ['testarossa_years_1985_1987'], parts: [
      ['Exhaust', 'ferrari-testarossa-1985-1987-exhaust'], ['Manifolds', '02fe05905001'],
    ] },
    { name: '1988–1991', versions: ['testarossa_years_1988_1991'], parts: flatTwelve },
  ] },
  vehicle('jaguar-f_type', 'Jaguar F-Type', ['Valved exhaust', 'jaguar-f-type-valved-exhaust']),
  vehicle('lotus-evora', 'Lotus Evora', ['Rear silencer', '02lo12103001']),
  vehicle('mclaren-675lt', 'McLaren 675LT', ['Rear muffler with catless downpipes', '02ml11103001']),
  vehicle('mclaren-720s', 'McLaren 720S',
    ['Rear muffler with sport cats', 'mclaren-720s-rear-muffler-with-sport-cat-downpipes'],
    ['Tailpipes', '02ml11003021', ['LP-02ML11003010-', 'LP-02ML11003020-']]),
  vehicle('nissan-gt_r', 'Nissan GT-R R35',
    ['Valved rear muffler', 'nissan-gt-r-r35-valved-rear-muffler'],
    ['Centre muffler replacement', 'nissan-gt-r-r35-centre-muffler-replacement', ['02NI09503003', 'LP-02NI09503001-']],
    ['Sport cat downpipes', 'nissan-gt-r-r35-sport-cat-downpipes']),
  vehicle('nissan-z', 'Nissan Z', ['Valved exhaust', '02ni13603001']),
  vehicle('range_rover-sport_sv', 'Range Rover Sport SV', ['Valved rear muffler', '02lr08803002']),
  vehicle('rolls_royce-cullinan', 'Rolls-Royce Cullinan', ['Valved exhaust', 'rolls-royce-cullinan-valved-exhaust'],
    ['250-cell sport catalysts', '02rr12903001', ['02RR12903004']]),
  vehicle('toyota-supra', 'Toyota GR Supra A90', ['CES-3 exhaust', 'toyota-gr-supra-a90-ces-3-exhaust'],
    ['OPF replacement pipes', '02to11703003', ['LP-02TO11703001-']]),
];

export const catalogueSystemHandles = new Set(vehicles.flatMap(car =>
  car.configurations.flatMap(config => config.parts.flatMap(([, key]) =>
    typeof key === 'string' ? 'capristo-' + key : ['capristo-' + key.catalysts, 'capristo-' + key.replacement]))));

export function catalogueSystems(products: SystemProduct[]): SystemBuild[] {
  const byHandle = new Map(products.map(product => [product.handle, product]));
  function variantsFor(key: string, catalyst?: string): Section['options'] {
    const handle = 'capristo-' + key;
    const product = byHandle.get(handle);
    const variants = product?.variants;
    return !variants || variants.pageInfo.hasNextPage ? [] : variants.nodes.flatMap(variant => {
      const { sku, price, availableForSale, selectedOptions } = variant;
      const id = variant.id.split('/').pop();
      if (!sku || !id || !/^\d+$/.test(id) || !availableForSale || price.currencyCode !== 'AED' ||
          !Number.isFinite(Number(price.amount)) || Number(price.amount) <= 0) return [];
      const fields = selectedOptions.filter(field => field.name !== 'Title');
      if (catalyst) fields.unshift({ name: 'Catalyst', value: catalyst });
      return [{ handle, sku, price, href: '/products/' + handle + '?variant=' + id, selectedOptions: fields,
        ...(product?.previewOnly && { previewOnly: true }) }];
    });
  }
  function section([name, key, includedWith]: Component): Section {
    // One position in the exhaust, even though the alternatives have separate Shopify handles.
    const options = typeof key === 'string' ? variantsFor(key) : [
      ...variantsFor(key.catalysts, '250-cell sport catalysts'), ...variantsFor(key.replacement, 'Replacement pipes'),
    ];
    return { name, options, optional: true, includedWith };
  }

  return vehicles.flatMap(({ model, name, configurations }) => {
    const layouts: Layout[] = configurations.map(config => ({
      name: config.name, versions: config.versions, sections: config.parts.map(section),
    }));
    if (layouts.some(layout => layout.sections.some(section => !section.options.length))) return [];
    return [{ model, name, layouts, catalogue: true }];
  });
}
