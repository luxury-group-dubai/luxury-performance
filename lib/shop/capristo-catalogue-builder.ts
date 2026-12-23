import type { Layout, Section, SystemBuild } from './capristo-ferrari-builder';
import type { Variant } from './types';

export type SystemProduct = {
  handle: string;
  previewOnly?: boolean;
  variants: { nodes: Pick<Variant, 'sku' | 'id' | 'selectedOptions' | 'price' | 'availableForSale'>[]; pageInfo: { hasNextPage: boolean } };
};

type ProductChoice = { key: string; label?: string; reference?: string; note?: string };
type Component = [title: string, source: string | ProductChoice[], includedWith?: string[]];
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
function version(name: string, versions: string[], ...parts: Component[]): Configuration {
  return { name, versions, parts };
}
function catalysts(key: string, replacement: string, label = '250-cell sport catalysts'): Component {
  return ['Catalysts', [{ key, label }, { key: replacement, label: 'Replacement pipes' }]];
}

const astonV12: Component[] = [
  ['Valved muffler', '02am01803001'], catalysts('02am01803004', '02am01803002', '100-cell sport catalysts'),
];
const earlyVantage: Component[] = [
  ['Valved rear muffler', '02am05003001'], ['100-cell sport downpipes', '02am05003004'],
];
const continentalW12: Component = ['Rear muffler', '02be04103001'];
const continentalGen3: Component = ['Valved exhaust', 'bentley-continental-gt-and-gtc-w12-gen-3-exhaust'];
const firstContinental: Component[] = [continentalW12, ['Cat replacement pipes', '02be04903004']];
const maseratiCats: Component = ['Sport catalysts', 'maserati-ghibli-and-quattroporte-sport-catalysts'];
const gallardoCats: Component = ['Sport catalysts', 'lamborghini-gallardo-sport-catalysts'];
const urusCats: Component = ['250-cell sport downpipes', '02la11203027'];

function aventador(name: string, versionKey: string, muffler: string) {
  const svj = versionKey === 'svj';
  const parts: Component[] = [
    ['Rear muffler', muffler],
    ['Cat replacement pipes', [{ key: 'lamborghini-aventador-cat-replacement-pipes',
      reference: svj ? '02LA01303029' : '02LA01303028' }]],
  ];
  if (svj) parts.push(['Tailpipes', '02la01303018']);
  return version(name, ['aventador_' + versionKey], ...parts);
}

function huracan(name: string, versions: string[], tips?: string) {
  const parts: Component[] = [['Rear exhaust', [
    { key: 'lamborghini-huracan-x-pipe-rear-muffler', label: 'Valved X-pipe',
      reference: versions.includes('huracan_performante') ? '02LA08203029' : '02LA08203038',
      note: 'A heat-shielded X-pipe with vacuum valves and CES-3 control.' },
    { key: '02la08203043', label: 'Racing muffler', note: 'A racing muffler with vacuum valves and a heat-shielded X-pipe.' },
  ]]];
  if (tips) parts.push(['Tailpipes', [{ key: 'lamborghini-huracan-tailpipes', reference: tips }]]);
  return version(name, versions, ...parts);
}

// Model keys match the vehicle filter. A complete kit and its individual parts
// remain distinct products. Only offer add-ons when they are not included.
const vehicles: Vehicle[] = [
  vehicle('alfa_romeo-4c', 'Alfa Romeo 4C', ['Exhaust', 'alfa-romeo-4c-exhaust-system'],
    ['250-cell sport catalyst', '02ar04003007']),
  vehicle('alpina-b3', 'ALPINA B3', alpinaCats),
  vehicle('alpina-b4', 'ALPINA B4', alpinaCats),
  vehicle('alpina-b5_biturbo', 'ALPINA B5 Biturbo', ['Valved exhaust', '02bm05503001']),
  vehicle('aston_martin-db9', 'Aston Martin DB9', ...astonV12),
  vehicle('aston_martin-dbs_v12', 'Aston Martin DBS V12', ...astonV12),
  vehicle('aston_martin-vanquish', 'Aston Martin Vanquish (3rd generation)', ['250-cell sport catalysts', '02am05003022']),
  { model: 'aston_martin-vantage_v8', name: 'Aston Martin Vantage V8', configurations: [
    version('2005–2017', ['vantage_v8_years_2005_2017'], ...earlyVantage),
    version('2017–2024 · Electronic', ['vantage_v8_years_2017_2024'], ['Valved exhaust', '02am05003021']),
    version('2018–2024 · Vacuum', ['vantage_v8_years_2018_2024'], ['Valved rear muffler', '02am05003005'],
      ['Downpipes', 'aston-martin-vantage-v8-downpipes'],
      ['Centre pipes', [{ key: '02am05003014', label: 'OPF replacement' }, { key: '02am05003007', label: 'Post-cat pipes' }]]),
  ] },
  { model: 'aston_martin-vantage_v12', name: 'Aston Martin Vantage V12', configurations: [
    version('2009–2017', ['vantage_v12_years_2009_2017'], ...earlyVantage),
    version('2022–2024', ['vantage_v12_years_2022_2024'], ['Valved exhaust', '02am05003017'],
      ['Sport downpipes', 'aston-martin-vantage-v12-sport-cat-downpipes']),
  ] },
  vehicle('bentley-bentayga', 'Bentley Bentayga W12', ['Valved exhaust', '02be09803001'],
    ['Secondary cat replacement pipes', '02be09803006']),
  { model: 'bentley-continental_gt', name: 'Bentley Continental GT', configurations: [
    version('Gen 1 · Supersports W12', ['continental_gt_1st_generation_supersports_w12'], ...firstContinental),
    version('Gen 2 · Speed W12', ['continental_gt_2nd_generation_speed_w12'], continentalW12, ['Cat replacement pipes', '02be04103004']),
    version('Gen 2 · V8 / V8 S', ['continental_gt_2nd_generation_v8', 'continental_gt_2nd_generation_v8_s'],
      ['Rear muffler', '02be03503001'], ['Centre muffler replacement', '02be03503004']),
    version('Gen 3 · V8', ['continental_gt_3rd_generation_v8'], ['Valved exhaust', '02be04103007']),
    version('Gen 3 · W12', ['continental_gt_3rd_generation_w12'], continentalGen3),
  ] },
  { model: 'bentley-continental_gtc', name: 'Bentley Continental GTC', configurations: [
    version('Gen 1 · W12', ['continental_gtc_1st_generation_w12'], ...firstContinental),
    version('Gen 2 · W12', ['continental_gtc_2nd_generation_w12'], continentalW12),
    version('Gen 3 · W12', ['continental_gtc_3rd_generation_w12'], continentalGen3),
  ] },
  { model: 'chevrolet-corvette', name: 'Chevrolet Corvette', configurations: [
    { name: 'C6 Z06', versions: ['corvette_c6_z06'], parts: [['Valved exhaust', '02ch05703001']] },
    { name: 'C7 Z06', versions: ['corvette_c7_z06'], parts: [['Valved exhaust', 'chevrolet-corvette-c7-z06-valved-exhaust']] },
    { name: 'C8 Stingray / Z06 Europe', versions: ['corvette_c8_stingray', 'corvette_c8_z06_european_version'],
      parts: [['Exhaust', '02ch09003012']] },
  ] },
  { model: 'dodge-ram_1500', name: 'Dodge RAM 1500', configurations: [
    version('Standard', [], ['Valved exhaust', '02do10503003']),
    version('TRX', [], ['Centre muffler', [
      { key: '02do10503011', label: 'Valved muffler', note: 'Includes the EVCU-1 controller for the vacuum valves.' },
      { key: '02do10503021', label: 'Straight pipes', note: 'Straight pipes replace the centre muffler.' },
    ]], catalysts('dodge-ram-1500-trx-sport-cat-downpipes', '02do10503018', 'Sport downpipes')),
  ] },
  vehicle('dodge-viper', 'Dodge Viper Gen 5', ['Valved exhaust', '02do12403001'],
    ['Sport downpipes', 'dodge-viper-gen-5-sport-cat-downpipes']),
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
    catalysts('ferrari-348-sport-catalysts', '02fe06003003')),
  vehicle('ferrari-355', 'Ferrari F355', ['Sound 1/3 exhaust', '02fe03003001'], ['Bypass valve kit', '02fe03003005']),
  vehicle('ferrari-360', 'Ferrari 360', ['Exhaust', 'ferrari-360-exhaust'],
    catalysts('02fe02203009', '02fe02203004')),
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
  { model: 'lamborghini-aventador', name: 'Lamborghini Aventador', configurations: [
    aventador('LP 700-4', 'lp_700_4', 'lamborghini-aventador-lp-700-4-rear-muffler'),
    aventador('S', 's', '02la01303005'),
    aventador('SV', 'sv', 'lamborghini-aventador-sv-rear-muffler'),
    aventador('SVJ', 'svj', '02la01303011'),
  ] },
  vehicle('lamborghini-diablo', 'Lamborghini Diablo', ['Non-valved muffler', '02la04303001']),
  { model: 'lamborghini-gallardo', name: 'Lamborghini Gallardo', configurations: [
    version('500', ['gallardo_500'], ['Rear muffler', 'lamborghini-gallardo-500-520-rear-muffler'], gallardoCats),
    version('520', ['gallardo_520'], ['Rear muffler', [
      { key: 'lamborghini-gallardo-500-520-rear-muffler', reference: '02LA06903007' },
    ]], gallardoCats),
    version('LP 550 / 560 / 570', ['gallardo_lp_550', 'gallardo_lp_560', 'gallardo_lp_570'],
      ['Rear muffler', 'lamborghini-gallardo-lp-rear-muffler']),
    version('Superleggera · Gen 1', ['gallardo_superleggera_1st_generation'],
      ['Rear silencer', 'lamborghini-gallardo-superleggera-rear-silencer'], gallardoCats,
      ['Tailpipes', '02la06903009', ['LP-02LA06903008-']]),
  ] },
  { model: 'lamborghini-huracan', name: 'Lamborghini Huracán', configurations: [
    version('LP 580-2 / 610-4', ['huracan_lp580_2', 'huracan_lp610_4'],
      ['Valved rear muffler', 'lamborghini-huracan-lp-valved-rear-muffler']),
    huracan('EVO / STO', ['huracan_evo', 'huracan_sto'], '02LA08203035'),
    huracan('Performante', ['huracan_performante'], '02LA08203031'),
    huracan('Sterrato / Tecnica', ['huracan_sterrato', 'huracan_tecnica']),
  ] },
  { model: 'lamborghini-murcielago', name: 'Lamborghini Murciélago', configurations: [
    version('6.2', [], ['Valved exhaust', '02la01403001'], ['250-cell sport catalysts', '02la01403007']),
    version('LP 640', ['murcielago_lp_640'], ['Complete exhaust', [
      { key: 'lamborghini-murcielago-complete-exhaust', reference: '02LA01403008' },
    ]]),
    version('LP 670 SV', ['murcielago_lp_670_sv'], ['Complete exhaust', [
      { key: 'lamborghini-murcielago-complete-exhaust', reference: '02LA01403009' },
    ]]),
  ] },
  vehicle('lamborghini-revuelto', 'Lamborghini Revuelto (without OPF)',
    ['Valved rear muffler', 'lamborghini-revuelto-valved-rear-muffler'],
    ['Cat replacement pipes', '02la14803003', ['02LA14803002']]),
  vehicle('lamborghini-temerario', 'Lamborghini Temerario', ['Valved exhaust', '02la14303007'],
    catalysts('lamborghini-temerario-sport-catalysts', '02la14303011', 'Sport catalysts')),
  { model: 'lamborghini-urus', name: 'Lamborghini Urus', configurations: [
    version('Urus / Urus S', ['urus_urus', 'urus_s'], ['Valved exhaust', 'lamborghini-urus-valved-exhaust'],
      urusCats, ['Tailpipes', '02la11203020', ['LP-02LA11203023-', 'LP-02LA11203008-']]),
    version('Performante', ['urus_performante'], ['Valved exhaust', 'lamborghini-urus-performante-valved-exhaust'], urusCats),
  ] },
  vehicle('lotus-evora', 'Lotus Evora', ['Rear silencer', '02lo12103001']),
  vehicle('maserati-4200', 'Maserati 4200', ['Valved exhaust', '02ma12203001'],
    ['Centre muffler replacement', 'maserati-4200-centre-muffler-replacement']),
  { model: 'maserati-ghibli', name: 'Maserati Ghibli', configurations: [
    version('S / S Q4', ['ghibli_s', 'ghibli_s_q4'], ['Rear muffler and centre pipes', '02ma09303001']),
    version('Trofeo', ['ghibli_trofeo'], maseratiCats),
  ] },
  { model: 'maserati-granturismo', name: 'Maserati GranTurismo', configurations: [
    version('S', [], ['Rear muffler', 'maserati-granturismo-s-rear-muffler'], ['X-pipe', '02ma07003003']),
    version('Standard', [], ['X-pipe', '02ma07003003']),
  ] },
  vehicle('maserati-mc20', 'Maserati MC20', ['Valved exhaust', 'maserati-mc20-valved-exhaust'],
    ['Catalysts', [
      { key: '02ma09203015', label: '250-cell sport catalysts' },
      { key: '02ma09203011', label: '200-cell OPF replacement', note: 'These pipes replace the particulate filters and include 200-cell metal catalysts.' },
    ]]),
  { model: 'maserati-quattroporte', name: 'Maserati Quattroporte', configurations: [
    version('M139', ['quattroporte_m139'], ['Rear muffler', 'maserati-quattroporte-m139-rear-muffler'], ['X-pipe', '02ma07103003']),
    version('M156 GTS / Trofeo', ['quattroporte_m156_gts', 'quattroporte_m156_trofeo'], maseratiCats),
  ] },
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

function sources(source: Component[1]): ProductChoice[] {
  return typeof source === 'string' ? [{ key: source }] : source;
}

export const catalogueSystemHandles = new Set(vehicles.flatMap(car =>
  car.configurations.flatMap(config => config.parts.flatMap(([, source]) =>
    sources(source).map(({ key }) => 'capristo-' + key)))));

export function catalogueSystems(products: SystemProduct[]): SystemBuild[] {
  const byHandle = new Map(products.map(product => [product.handle, product]));
  function variantsFor({ key, label, reference, note }: ProductChoice): Section['options'] {
    const handle = 'capristo-' + key;
    const product = byHandle.get(handle);
    const variants = product?.variants;
    return !variants || variants.pageInfo.hasNextPage ? [] : variants.nodes.flatMap(variant => {
      const { sku, price, availableForSale, selectedOptions } = variant;
      const id = variant.id.split('/').pop();
      if (!sku || !id || !/^\d+$/.test(id) || !availableForSale || price.currencyCode !== 'AED' ||
          !Number.isFinite(Number(price.amount)) || Number(price.amount) <= 0) return [];
      // A single manufacturer reference can have multiple orderable tip finishes.
      if (reference && sku !== reference && !sku.startsWith('LP-' + reference + '-')) return [];
      const fields = selectedOptions.filter(field => field.name !== 'Title'
        && !(reference && field.name === 'Vehicle version')
        && !(field.name === 'Insert colour' && ['Not applicable', 'Original'].includes(field.value)));
      if (label) fields.unshift({ name: 'Configuration', value: label });
      return [{ handle, sku, price, href: '/products/' + handle + '?variant=' + id, selectedOptions: fields,
        ...(note && { note }), ...(product?.previewOnly && { previewOnly: true }) }];
    });
  }
  function section([name, source, includedWith]: Component): Section {
    // One position in the exhaust, even though the alternatives have separate Shopify handles.
    const options = sources(source).flatMap(variantsFor);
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
