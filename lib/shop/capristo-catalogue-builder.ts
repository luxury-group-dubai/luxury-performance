import type { Layout, Section, SystemBuild } from './capristo-ferrari-builder';
import type { Variant } from './types';

export type SystemProduct = {
  handle: string;
  previewOnly?: boolean;
  variants: { nodes: Pick<Variant, 'sku' | 'id' | 'selectedOptions' | 'price' | 'availableForSale'>[]; pageInfo: { hasNextPage: boolean } };
};

type ProductChoice = { key: string; label?: string; system?: 'Valved' | 'Non-valved'; reference?: string | string[]; note?: string };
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
const earlyVantageMuffler: Component = ['Valved rear muffler', '02am05003001'];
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

const s58Downpipes: Component = ['Sport cat downpipes', [
  { key: '02bm07403027', label: '250-cell' },
  { key: '02bm07403023', label: '100-cell' },
]];

const f8xCentre: Component = ['Centre section', [
  { key: 'bmw-m3-and-m4-f8x-centre-muffler-replacement', label: 'Centre muffler replacement' },
  { key: '02bm07403003', label: 'Post-cat pipes with muffler' },
]];

const f8xRear: Component = ['Rear muffler', [
  { key: 'bmw-m3-and-m4-f80-and-f82-rear-muffler', label: 'Standard' },
  { key: 'bmw-m3-and-m4-f8x-motorsport-rear-muffler', label: 'Motorsport' },
]];

const c63Centre: Component = ['Centre muffler replacement', [
  { key: '02mb02003007', label: 'For factory exhaust' },
  { key: '02mb02003006', label: 'For CAPRISTO exhaust' },
], ['02MB020030']];

const gt3Manifolds: Component = ['Manifolds', '02po08605013', ['LP-02PO08603015-', 'LP-02PO08603011-']];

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
    version('2005–2017', ['vantage_v8_years_2005_2017'], earlyVantageMuffler, ['100-cell sport downpipes', '02am05003004']),
    version('2017–2024 · Electronic', ['vantage_v8_years_2017_2024'], ['Valved exhaust', '02am05003021']),
    version('2018–2024 · Vacuum', ['vantage_v8_years_2018_2024'], ['Valved rear muffler', '02am05003005'],
      ['Downpipes', 'aston-martin-vantage-v8-downpipes'],
      ['Centre pipes', [{ key: '02am05003014', label: 'OPF replacement' }, { key: '02am05003007', label: 'Post-cat pipes' }]]),
  ] },
  { model: 'aston_martin-vantage_v12', name: 'Aston Martin Vantage V12', configurations: [
    version('2009–2017', ['vantage_v12_years_2009_2017'], earlyVantageMuffler,
      // Both pipe variants replace the same secondary catalysts as the sport cats.
      ['Catalysts', [
        { key: '02am05003004', label: '100-cell sport catalysts', note: 'Replaces the factory secondary catalysts with 100-cell sport catalysts.' },
        { key: '02am05003002', label: 'Replacement pipes', reference: ['02AM05003002', '02AM05003003'],
          note: 'Choose silenced or non-silenced pipes in place of the secondary catalysts. For motorsport use only.' },
      ]]),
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
  { model: 'audi-r8', name: 'Audi R8', configurations: [
    version('Type 42 · V8', ['r8_42_v8'],
      ['Valved exhaust', [{ key: 'audi-r8-type-42-valved-exhaust', reference: ['02AU00803008', '02AU00803012'] }]]),
    version('Type 42 · V10', ['r8_42_v10'],
      ['Valved exhaust', [{ key: 'audi-r8-type-42-valved-exhaust', reference: ['02AU00803001', '02AU00803014'] }]]),
    version('Type 42 · GT', ['r8_42_gt'],
      ['Valved exhaust', [{ key: 'audi-r8-type-42-valved-exhaust', reference: ['02AU00803005', '02AU00803016'] }]]),
    version('Type 42 facelift · V8', ['r8_42_facelift_v8'],
      ['Valved exhaust', [{ key: 'audi-r8-type-42-valved-exhaust', reference: ['02AU00803004', '02AU00803013'] }]]),
    version('Type 42 facelift · V10 / Plus / LMX', ['r8_42_facelift_lmx', 'r8_42_facelift_v10', 'r8_42_facelift_v10_plus'],
      ['Valved exhaust', [{ key: 'audi-r8-type-42-valved-exhaust', reference: ['02AU00803007', '02AU00803015'] }]]),
    version('Type 4S · V10 / Plus', ['r8_4s_v10', 'r8_4s_v10_plus'],
      ['Valved exhaust', [{ key: 'audi-r8-type-4s-valved-exhaust', reference: ['02AU00803017', '02AU00803021'] }]]),
    version('Type 4S facelift · With OPF', ['r8_4s_facelift_with_opf'],
      ['Valved exhaust', [{ key: 'audi-r8-type-4s-valved-exhaust', reference: '02AU00803033' }]],
      ['Cat and OPF replacement', '02au00803034']),
    version('Type 4S facelift · Without OPF', ['r8_4s_facelift_without_opf'],
      ['Valved exhaust', [{ key: 'audi-r8-type-4s-valved-exhaust', reference: '02AU00803040' }]]),
  ] },
  vehicle('audi-rs_q3', 'Audi RS Q3', ['Valved exhaust', '02au10903026']),
  vehicle('audi-rs_q8', 'Audi RS Q8', ['Valved exhaust', 'audi-rs-q8-valved-exhaust'],
    ['Downpipes', [
      { key: '02au11903015', label: '250-cell sport catalysts' },
      { key: '02au11903007', label: 'Catless' },
    ]]),
  vehicle('audi-rs3', 'Audi RS3 8YA', ['Valved exhaust', 'audi-rs3-8ya-exhaust-system']),
  { model: 'audi-rs4', name: 'Audi RS4', configurations: [
    version('B7', ['rs4_b7'],
      ['Valved exhaust', '02au05103001']),
    version('B8', ['rs4_b8'],
      ['Valved exhaust', 'audi-rs4-b8-valved-exhaust'],
      ['Centre muffler replacement', '02au05203002', ['02AU05203001', '02AU05203011']]),
    version('B9 · With OPF', ['rs4_b9_facelift_with_opf', 'rs4_b9_with_opf'],
      ['Valved exhaust', 'audi-rs4-b9-ces-3-exhaust'],
      ['Front silencer replacement', '02au00503022']),
    version('B9 · Without OPF', ['rs4_b9_without_opf'],
      ['Valved exhaust', 'audi-rs4-b9-ces-3-exhaust'],
      ['Front silencer replacement', '02au05203009']),
  ] },
  { model: 'audi-rs5', name: 'Audi RS5', configurations: [
    version('B8 Coupé / 8F Cabriolet', ['rs5_8f_facelift_cabriolet', 'rs5_b8_coupe', 'rs5_b8_facelift_coupe'],
      ['Valved exhaust', 'audi-rs5-b8-and-8f-valved-exhaust'],
      ['Centre muffler replacement', '02au00503002', ['02AU00503001', '02AU00503025']]),
    version('B9 Coupé · With OPF', ['rs5_b9_facelift_coupe', 'rs5_b9_with_opf_coupe'],
      ['Valved exhaust', [{ key: 'audi-rs5-b9-ces-3-exhaust', reference: ['02AU05003014-SV', '02AU05003014-EP', '02AU00503013'] }]],
      ['Front silencer replacement', '02au00503022']),
    version('B9 Coupé · Without OPF', ['rs5_b9_without_opf_coupe'],
      ['Valved exhaust', [{ key: 'audi-rs5-b9-ces-3-exhaust', reference: ['02AU05003014-SV', '02AU05003014-EP', '02AU00503013'] }]],
      ['Front silencer replacement', '02au00503015']),
    version('B9 Sportback · With OPF', ['rs5_b9_facelift_sportback', 'rs5_b9_with_opf_sportback'],
      ['Valved exhaust', [{ key: 'audi-rs5-b9-ces-3-exhaust', reference: ['02AU00503024-SV', '02AU00503024-EP', '02AU00503023'] }]],
      ['Front silencer replacement', '02au00503022']),
    version('B9 Sportback · Without OPF', ['rs5_b9_without_opf_sportback'],
      ['Valved exhaust', [{ key: 'audi-rs5-b9-ces-3-exhaust', reference: ['02AU00503024-SV', '02AU00503024-EP', '02AU00503023'] }]],
      ['Front silencer replacement', '02au00503015']),
  ] },
  { model: 'audi-rs6', name: 'Audi RS6', configurations: [
    version('C7', ['rs6_c7_rs6'],
      ['Valved exhaust', '02au01903003']),
    version('C8', ['rs6_c8_rs6'],
      ['Valved exhaust', [
        { key: 'audi-rs6-rs7-c8-valved-exhaust', label: 'Standard tips' },
        { key: 'audi-rs6-and-rs7-c8-oval-tip-exhaust', label: 'Oval tips', reference: ['02AU01903038-SV', '02AU01903038-EP', '02AU01903010-SV', '02AU01903010-EP'] },
        { key: 'audi-rs6-c8-ces-3-valved-exhaust', label: 'CES-3' },
      ]],
      ['Sport cat downpipes', '02au01903039']),
    version('C8 Performance', ['rs6_c8_performance'],
      ['Valved exhaust', [
        { key: 'audi-rs6-rs7-c8-valved-exhaust', label: 'Standard tips' },
        { key: 'audi-rs6-and-rs7-c8-oval-tip-exhaust', label: 'Oval tips', reference: ['02AU01903038-SV', '02AU01903038-EP'] },
      ]],
      ['Sport cat downpipes', '02au01903039']),
  ] },
  { model: 'audi-rs7', name: 'Audi RS7', configurations: [
    version('C7', ['rs7_c7_rs7'],
      ['Valved exhaust', '02au01903003']),
    version('C8', ['rs7_c8_rs7'],
      ['Valved exhaust', [
        { key: 'audi-rs6-rs7-c8-valved-exhaust', label: 'Standard tips' },
        { key: 'audi-rs6-and-rs7-c8-oval-tip-exhaust', label: 'Oval tips', reference: ['02AU01903038-SV', '02AU01903038-EP', '02AU01903010-SV', '02AU01903010-EP'] },
      ]],
      ['Sport cat downpipes', '02au01903039']),
    version('C8 Performance', ['rs7_c8_performance'],
      ['Valved exhaust', [
        { key: 'audi-rs6-rs7-c8-valved-exhaust', label: 'Standard tips' },
        { key: 'audi-rs6-and-rs7-c8-oval-tip-exhaust', label: 'Oval tips', reference: ['02AU01903038-SV', '02AU01903038-EP'] },
      ]],
      ['Sport cat downpipes', '02au01903039']),
  ] },
  vehicle('audi-s4', 'Audi S4 B8', ['Valved exhaust', '02au03103001'],
    ['Centre muffler replacement', '02au03103007'],
    ['Pre-silencer replacement', '02au03103009']),
  { model: 'audi-s5', name: 'Audi S5', configurations: [
    version('B8', ['s5_b8_cabriolet', 's5_b8_coupe', 's5_b8_sportback'],
      ['Valved exhaust', '02au03103001'],
      ['Centre muffler replacement', '02au03103007'],
      ['Pre-silencer replacement', '02au03103009']),
    version('B9 · Coupé / Sportback', ['s5_b9_coupe', 's5_b9_sportback'],
      ['Valved exhaust', 'audi-s5-b9-ces-3-exhaust'],
      ['Sport cat downpipes', '02au03103032']),
    version('B9 · Cabriolet', ['s5_b9_cabriolet'],
      ['Sport cat downpipes', '02au03103032']),
  ] },
  vehicle('audi-s6', 'Audi S6', ['Valved exhaust', '02au01903007']),
  vehicle('audi-s7', 'Audi S7', ['Valved exhaust', '02au01903007']),
  { model: 'audi-s8', name: 'Audi S8', configurations: [
    version('D4', ['s8_d4'],
      ['Rear muffler', '02au09403001'],
      ['Pre-silencer replacement', '02au09403002'],
      ['Sport catalysts', 'audi-s8-d4-sport-catalysts']),
    version('D5', ['s8_d5'],
      ['Valved exhaust', 'audi-s8-d5-valved-exhaust'],
      ['Sport cat downpipes', '02au01903039']),
  ] },
  { model: 'audi-sq8', name: 'Audi SQ8', configurations: [
    version('Pre-facelift', ['sq8_pre_facelift'],
      ['Valved exhaust', [{ key: 'audi-sq8-valved-exhaust', reference: '02AU11903024' }]]),
    version('Facelift', ['sq8_facelift'],
      ['Valved exhaust', [{ key: 'audi-sq8-valved-exhaust', reference: '02AU11903020' }]],
      ['Sport cat downpipes', '02au11903015']),
  ] },
  vehicle('audi-tt_rs', 'Audi TT RS', ['Valved exhaust', '02au10903012']),
  vehicle('bmw-550i', 'BMW 550i', ['Valved exhaust', '02bm00903008']),
  vehicle('bmw-650i', 'BMW 650i', ['Valved exhaust', '02bm00903007']),
  { model: 'bmw-m2', name: 'BMW M2', configurations: [
    version('F87 · M2', ['f87_m2'],
      ['Valved exhaust', 'bmw-m2-f87-ces-3-exhaust']),
    version('F87 · Competition / CS', ['f87_competition', 'f87_cs'],
      ['Valved exhaust', [
        { key: 'bmw-m2-competition-and-cs-f87-electronic-valved-exhaust', label: 'Electronic' },
        { key: 'bmw-m2-competition-and-cs-f87-vacuum-valved-exhaust', label: 'Vacuum' },
      ]]),
    version('G87', ['g87_cs', 'g87_m2'],
      ['Valved exhaust', 'bmw-m2-g87-valved-exhaust'],
      s58Downpipes),
  ] },
  { model: 'bmw-m3', name: 'BMW M3', configurations: [
    version('E92', ['e92_m3'],
      ['Valved exhaust', '02bm05603001']),
    version('F80', ['f80_m3'],
      f8xRear,
      f8xCentre),
    version('G80 / G81', ['g80_competition', 'g80_competition_xdrive', 'g80_cs', 'g80_m3', 'g81_competition_xdrive', 'g81_cs_touring'],
      ['Valved exhaust', 'bmw-m3-and-m4-g8x-valved-exhaust'],
      s58Downpipes,
      ['OPF replacement pipes', '02bm07403014', ['LP-02BM074030']]),
  ] },
  { model: 'bmw-m4', name: 'BMW M4', configurations: [
    version('F82 · M4', ['f82_m4'],
      f8xRear,
      f8xCentre),
    version('F82 Competition / F83', ['f82_competition', 'f83_competition', 'f83_m4'],
      ['Rear muffler', 'bmw-m3-and-m4-f8x-motorsport-rear-muffler'],
      f8xCentre),
    version('G82 / G83', ['g82_competition', 'g82_competition_xdrive', 'g82_cs', 'g82_csl', 'g82_m4', 'g83_competition_xdrive'],
      ['Valved exhaust', 'bmw-m3-and-m4-g8x-valved-exhaust'],
      s58Downpipes,
      ['OPF replacement pipes', '02bm07403014', ['LP-02BM074030']]),
  ] },
  { model: 'bmw-m5', name: 'BMW M5', configurations: [
    version('F10', ['f10_m5'],
      ['Rear muffler', '02bm03803019'],
      ['Sport catalysts', 'bmw-m5-and-m6-sport-catalysts']),
    version('F90 · With OPF', ['m5_f90_with_opf_m5'],
      ['Rear muffler', '02bm03803028']),
    version('F90 · Without OPF', ['m5_f90_without_opf_m5'],
      ['Rear muffler', 'bmw-m5-f90-non-opf-rear-muffler']),
    version('F90 · Competition / CS', ['f90_competition', 'f90_cs'],
      ['Valved exhaust', 'bmw-m5-f90-competition-and-cs-valved-exhaust']),
    version('G90', ['g90_m5'],
      ['Valved exhaust', [{ key: 'bmw-m5-g90-and-g99-electronic-valved-exhaust', reference: ['02BM03803044', '02BM03803039', '02BM03803043', '02BM03803038'] }]]),
    version('G99 Touring', ['g99_touring'],
      ['Valved exhaust', [{ key: 'bmw-m5-g90-and-g99-electronic-valved-exhaust', reference: ['02BM03803044', '02BM03803039'] }]]),
    version('G99 Touring · Europe', ['g99_touring_europa_version'],
      ['Valved exhaust', [{ key: 'bmw-m5-g90-and-g99-electronic-valved-exhaust', reference: ['02BM03803043', '02BM03803038'] }]]),
    version('G90 / G99 · US', ['g90_us_version', 'g99_touring_us_version'],
      ['Valved exhaust', 'bmw-m5-g90-and-g99-us-valved-exhaust']),
  ] },
  vehicle('bmw-m6', 'BMW M6', ['Rear muffler', '02bm03803009'],
    ['Sport catalysts', 'bmw-m5-and-m6-sport-catalysts']),
  { model: 'bmw-m8', name: 'BMW M8', configurations: [
    version('F92', ['f92'],
      ['Sport cat downpipes', 'bmw-m8-sport-cat-downpipes']),
    version('F93 · 07/2019–11/2020', ['f93_years_07_2019_11_2020'],
      ['Valved exhaust', [{ key: 'bmw-m8-f93-valved-exhaust', reference: '02BM11603012' }]],
      ['Sport cat downpipes', 'bmw-m8-sport-cat-downpipes']),
    version('F93 · From 11/2020', ['f93_years_from_11_2020'],
      ['Valved exhaust', [{ key: 'bmw-m8-f93-valved-exhaust', reference: '02BM11603024' }]],
      ['Sport cat downpipes', 'bmw-m8-sport-cat-downpipes']),
  ] },
  vehicle('bmw-m850i', 'BMW M850i', ['Valved exhaust', '02bm11603001'],
    ['OPF replacement pipes', '02bm11603002'],
    ['Sport cat downpipes', 'bmw-m850i-sport-cat-downpipes']),
  vehicle('bmw-x3_m', 'BMW X3 M', ['Valved exhaust', [
      { key: '02bm12503002', label: 'Rear silencer and connecting pipes' },
      { key: 'bmw-x3-m-and-x4-m-valved-exhaust', label: 'OPF replacement' },
    ]],
    s58Downpipes),
  vehicle('bmw-x4_m', 'BMW X4 M', ['Valved exhaust', [
      { key: '02bm12503002', label: 'Rear silencer and connecting pipes' },
      { key: 'bmw-x3-m-and-x4-m-valved-exhaust', label: 'OPF replacement' },
    ]],
    s58Downpipes),
  { model: 'bmw-x5_m', name: 'BMW X5 M', configurations: [
    version('F85', ['f85_x5_m'],
      ['Valved exhaust', 'bmw-x5-m-and-x6-m-f85-and-f86-valved-exhaust']),
    version('F95 · Pre-facelift', ['f95_competition_pre_facelift', 'f95_pre_facelift'],
      ['Valved exhaust', '02bm10203008']),
    version('F95 · Through 05/2020', ['f95_competition_pre_facelift_years_up_to_05_2020', 'f95_pre_facelift_years_up_to_05_2020'],
      ['Valved exhaust', [{ key: 'bmw-x5-m-and-x6-m-pre-facelift-opf-replacement-exhaust', reference: ['02BM10203013', '02BM10203007'] }]]),
    version('F95 · From 06/2020', ['f95_competition_pre_facelift_years_from_06_2020', 'f95_pre_facelift_years_from_06_2020'],
      ['Valved exhaust', [{ key: 'bmw-x5-m-and-x6-m-pre-facelift-opf-replacement-exhaust', reference: ['02BM10203016', '02BM10203015'] }]]),
    version('F95 · Facelift', ['f95_competition_facelift'],
      ['Valved exhaust', 'bmw-x5-m-and-x6-m-facelift-valved-exhaust']),
  ] },
  { model: 'bmw-x6_m', name: 'BMW X6 M', configurations: [
    version('F86', ['f86_x6_m'],
      ['Valved exhaust', 'bmw-x5-m-and-x6-m-f85-and-f86-valved-exhaust']),
    version('F96 · Pre-facelift', ['f96_competition_pre_facelift', 'f96_pre_facelift'],
      ['Valved exhaust', '02bm10203008']),
    version('F96 · Through 05/2020', ['f96_competition_pre_facelift_years_up_to_05_2020', 'f96_pre_facelift_years_up_to_05_2020'],
      ['Valved exhaust', [{ key: 'bmw-x5-m-and-x6-m-pre-facelift-opf-replacement-exhaust', reference: ['02BM10203013', '02BM10203007'] }]]),
    version('F96 · From 06/2020', ['f96_competition_pre_facelift_years_from_06_2020', 'f96_pre_facelift_years_from_06_2020'],
      ['Valved exhaust', [{ key: 'bmw-x5-m-and-x6-m-pre-facelift-opf-replacement-exhaust', reference: ['02BM10203016', '02BM10203015'] }]]),
    version('F96 · Facelift', ['f96_competition_facelift'],
      ['Valved exhaust', 'bmw-x5-m-and-x6-m-facelift-valved-exhaust']),
  ] },
  vehicle('bmw-xm', 'BMW XM', ['Valved exhaust', 'bmw-xm-valved-exhaust']),
  vehicle('mercedes-a35', 'Mercedes-AMG A35', ['Valved exhaust', 'mercedes-amg-a35-ces-3-exhaust']),
  { model: 'mercedes-a45', name: 'Mercedes-AMG A45', configurations: [
    version('W176', ['a45_w176'],
      ['Valved exhaust', [{ key: 'mercedes-amg-a45-ces-3-exhaust', reference: '02MB08403003' }]]),
    version('W177', ['a45_w177'],
      ['Valved exhaust', [{ key: 'mercedes-amg-a45-ces-3-exhaust', reference: '02MB08403022' }]],
      ['Sport cat downpipes', 'mercedes-amg-a45-and-cla45-sport-cat-downpipe']),
  ] },
  vehicle('mercedes-c43', 'Mercedes-AMG C43', ['Rear muffler', '02mb10303001']),
  vehicle('mercedes-c450', 'Mercedes-Benz C450', ['Rear muffler', '02mb10303001']),
  { model: 'mercedes-c63', name: 'Mercedes-AMG C63', configurations: [
    version('204 · C63', ['c63_c204', 'c63_s204', 'c63_w204'],
      ['Rear muffler', [{ key: 'mercedes-amg-c63-204-rear-muffler-set', reference: ['02MB02003001', '02MB02003008'] }]],
      ['Manifolds', 'mercedes-amg-c63-204-exhaust-manifolds'],
      c63Centre),
    version('204 · Black Series', ['c63_black_series_c204'],
      ['Rear muffler', [{ key: 'mercedes-amg-c63-204-rear-muffler-set', reference: ['02MB02003015', '02MB02003018'] }]],
      ['Manifolds', 'mercedes-amg-c63-204-exhaust-manifolds'],
      c63Centre),
    version('205 · With OPF', ['c63_c205_with_opf', 'c63_s205_with_opf', 'c63_w205_with_opf'],
      ['Valved exhaust', [{ key: 'mercedes-amg-c63-205-valved-exhaust', reference: '02MB02003027' }]],
      ['Sport cat downpipes', [{ key: 'mercedes-amg-c63-205-sport-cat-downpipes', reference: ['02MB02003032', '02MB02003031'] }]]),
    version('205 · Without OPF', ['c63_c205_without_opf', 'c63_s205_without_opf', 'c63_w205_without_opf'],
      ['Valved exhaust', [{ key: 'mercedes-amg-c63-205-valved-exhaust', reference: ['02MB02003027', '02MB02003010'] }]],
      ['Sport cat downpipes', [{ key: 'mercedes-amg-c63-205-sport-cat-downpipes', reference: '02MB02003030' }]]),
  ] },
  vehicle('mercedes-cla35', 'Mercedes-AMG CLA35', ['Valved exhaust', '02mb08403029']),
  { model: 'mercedes-cla45', name: 'Mercedes-AMG CLA45', configurations: [
    version('C117', ['cla45_c117'],
      ['Valved exhaust', [{ key: 'mercedes-amg-cla45-ces-3-exhaust', reference: '02MB08403016' }]]),
    version('C118', ['cla45_c118'],
      ['Valved exhaust', [{ key: 'mercedes-amg-cla45-ces-3-exhaust', reference: '02MB08403026' }]],
      ['Sport cat downpipes', 'mercedes-amg-a45-and-cla45-sport-cat-downpipe']),
  ] },
  vehicle('mercedes-cls63', 'Mercedes-AMG CLS63', ['Valved exhaust', '02mb01503001'],
    ['Sport cat downpipes', 'mercedes-amg-cls63-sport-cat-downpipes']),
  { model: 'mercedes-e400', name: 'Mercedes-Benz E400', configurations: [
    version('C238 · Without OPF', ['e400_c238_without_opf'],
      ['Rear muffler', '02mb02403023']),
    version('S213 / W213 · Without OPF', ['e400_s213_without_opf', 'e400_w213_without_opf'],
      ['Rear muffler', '02mb02403014']),
  ] },
  vehicle('mercedes-e43', 'Mercedes-AMG E43', ['Rear muffler', '02mb02403014']),
  vehicle('mercedes-e53', 'Mercedes-AMG E53', ['Rear muffler', 'mercedes-amg-e53-ces-3-rear-muffler']),
  vehicle('mercedes-e63', 'Mercedes-AMG E63 212', ['Valved exhaust', 'mercedes-amg-e63-212-ces-3-exhaust'],
    ['Catalysts', [
      { key: 'mercedes-amg-e63-212-sport-catalysts', label: 'Sport catalysts' },
      { key: '02mb02403005', label: 'Replacement pipes' },
    ]]),
  vehicle('mercedes-e63s', 'Mercedes-AMG E63S 213', ['Valved exhaust', [
      { key: '02mb02403034', label: 'Electronic · OEM actuators' },
      { key: '02mb02403008', label: 'Vacuum · CES-3' },
    ]]),
  { model: 'mercedes-g500', name: 'Mercedes-Benz G500', configurations: [
    version('W463', ['g500_w463_4x42', 'g500_w463_g500'],
      ['Rear muffler', 'mercedes-g500-and-g63-w463-valved-mufflers']),
    version('W463A · 2018–2020', ['g500_w463a_years_2018_2020'],
      ['Valved exhaust', [
        { key: 'mercedes-g500-w463a-four-tip-exhaust', label: 'Four tips', reference: ['02MB08503049-SV', '02MB08503049-EP'] },
        { key: 'mercedes-g500-w463a-evcu-1-mufflers', label: 'EVCU-1' },
      ]]),
    version('W463A · 2021–2024', ['g500_w463a_years_2021_2024'],
      ['Valved exhaust', [{ key: 'mercedes-g500-w463a-four-tip-exhaust', reference: '02MB08503043' }]]),
  ] },
  { model: 'mercedes-g63', name: 'Mercedes-AMG G63', configurations: [
    version('W463', ['g63_w463'],
      ['Rear muffler', 'mercedes-g500-and-g63-w463-valved-mufflers'],
      ['Sport cat downpipes', 'mercedes-amg-g63-w463-sport-cat-downpipes']),
    version('W463A', ['g63_w463a'],
      ['Valved exhaust', [
        { key: '02mb08503051', label: 'Electronic · Four tips' },
        { key: 'mercedes-amg-g63-w463a-valved-mufflers', label: 'Valved mufflers' },
      ]]),
    version('W465', ['g63_w465'],
      ['Valved exhaust', 'mercedes-amg-g63-w465-valved-exhaust']),
  ] },
  vehicle('mercedes-g63_4x42', 'Mercedes-AMG G 63 4×4²', ['Valved exhaust', '02mb08503092']),
  vehicle('mercedes-gl63', 'Mercedes-AMG GL63', ['Rear muffler', '02mb02903002']),
  vehicle('mercedes-gls63', 'Mercedes-AMG GLS63', ['Rear muffler', '02mb02903002']),
  vehicle('mercedes-gla45', 'Mercedes-AMG GLA45', ['Valved exhaust', '02mb08403015']),
  vehicle('mercedes-glc43', 'Mercedes-AMG GLC43', ['Valved exhaust', '02mb10703001']),
  vehicle('mercedes-glc63s', 'Mercedes-AMG GLC63S X253 (without OPF)', ['Valved exhaust', '02mb10703005'],
    ['Sport cat downpipes', '02mb10703018']),
  vehicle('mercedes-gle43', 'Mercedes-AMG GLE43', ['Rear muffler', 'mercedes-amg-gle43-and-gle450-rear-muffler']),
  vehicle('mercedes-gle450', 'Mercedes-Benz GLE450', ['Rear muffler', 'mercedes-amg-gle43-and-gle450-rear-muffler']),
  vehicle('mercedes-gle500', 'Mercedes-Benz GLE500', ['Rear muffler', '02mb09103002'],
    ['Sport catalysts', 'mercedes-gle500-and-amg-gle63-s-sport-catalysts']),
  { model: 'mercedes-gle63', name: 'Mercedes-AMG GLE63', configurations: [
    version('C292 / W166 · S', ['gle63_c292_s', 'gle63_w166_s'],
      ['Rear muffler', '02mb09103001'],
      ['Sport catalysts', 'mercedes-gle500-and-amg-gle63-s-sport-catalysts']),
    version('V167 · SUV', ['gle63_v167_gle63', 'gle63_v167_s'],
      ['Valved exhaust', [{ key: 'mercedes-amg-gle63-valved-exhaust', reference: ['02MB09103018', '02MB09103025'] }]]),
    version('C167 · Coupé', ['gle63_c167_s'],
      ['Valved exhaust', [{ key: 'mercedes-amg-gle63-valved-exhaust', reference: ['02MB09103026', '02MB09103027'] }]]),
  ] },
  { model: 'mercedes-gt', name: 'Mercedes-AMG GT', configurations: [
    version('C190 · GT / C / S without OPF', ['gt_c190_c_without_opf', 'gt_c190_s_without_opf', 'gt_c190_without_opf'],
      ['Valved exhaust', 'mercedes-amg-gt-c190-exhaust-with-cat-replacement-pipes']),
    version('C190 · R without OPF', ['gt_c190_r_without_opf'],
      ['Valved exhaust', '02mb08903017']),
  ] },
  { model: 'mercedes-gt63', name: 'Mercedes-AMG GT63', configurations: [
    version('X290', ['gt63_x290_gt63', 'gt63_x290_s'],
      ['Valved exhaust', 'mercedes-amg-gt63-x290-valved-exhaust']),
    version('C192 · CAN module', ['gt63_c192'],
      ['Valved exhaust', [{ key: 'mercedes-amg-gt63-c192-valved-exhaust', reference: '02MB08903033' }]]),
    version('C192 · E2E', ['gt63_c192_gt63'],
      ['Valved exhaust', [{ key: 'mercedes-amg-gt63-c192-valved-exhaust', reference: '02MB08903034' }]]),
    version('C192 · Pro / E Performance', ['gt63_pro_c192', 'gt63_e_performance_c192'],
      ['Valved exhaust', [{ key: 'mercedes-amg-gt63-c192-valved-exhaust', reference: ['02MB08903033', '02MB08903034'] }]]),
  ] },
  { model: 'mercedes-ml63', name: 'Mercedes-AMG ML63', configurations: [
    version('W164', ['ml63_w164'],
      ['Rear muffler', 'mercedes-amg-ml63-w164-rear-muffler'],
      ['Centre muffler replacement', '02mb07503004']),
    version('W166', ['ml63_w166'],
      ['Rear muffler', '02mb06703001']),
  ] },
  { model: 'mercedes-s500', name: 'Mercedes-Benz S500', configurations: [
    version('A217', ['s500_a217'],
      ['Rear muffler', '02mb08103001-r']),
    version('C217', ['s500_c217'],
      ['Rear muffler', '02mb08103001']),
    version('W222 · Pre-facelift', ['s500_w222_vorfacelift'],
      ['Rear muffler', '02mb04403002']),
  ] },
  vehicle('mercedes-s560', 'Mercedes-Benz S560', ['Rear muffler', '02mb04403044']),
  { model: 'mercedes-s63', name: 'Mercedes-AMG S63', configurations: [
    version('A217 / C217', ['s63_a217_s63', 's63_c217_s63'],
      ['Valved exhaust', '02mb08103008']),
    version('C217 · Without OPF', ['s63_c217_without_opf'],
      ['Rear muffler', '02mb08103001']),
    version('W222 · Pre-facelift', ['s63_w222_vorfacelift'],
      ['Rear muffler', '02mb04403002']),
    version('W222 · Facelift', ['s63_w222_facelift'],
      ['Rear muffler', '02mb04403009']),
    version('W223 · E Performance', ['s63_w223_e_performance'],
      ['Valved exhaust', 'mercedes-amg-s63-e-performance-cat-back-exhaust']),
  ] },
  vehicle('mercedes-s65', 'Mercedes-AMG S65', ['Valved exhaust', '02mb08103011']),
  vehicle('mercedes-sl500', 'Mercedes-Benz SL500', ['Valved exhaust', '02mb03403001']),
  vehicle('mercedes-sl55', 'Mercedes-AMG SL55', ['Valved exhaust', '02mb04603001-r']),
  { model: 'mercedes-sl63', name: 'Mercedes-AMG SL63', configurations: [
    version('R230', ['sl63_r230'],
      ['Valved exhaust', '02mb04603001-r']),
    version('R231', ['sl63_r231'],
      ['Rear muffler', '02mb03603006'],
      ['Sport cat downpipes', 'mercedes-amg-sl63-and-sl65-r231-sport-cat-downpipes']),
    version('R232', ['sl63_r232'],
      ['Valved exhaust', 'mercedes-amg-sl63-r232-valved-exhaust']),
  ] },
  { model: 'mercedes-sl65', name: 'Mercedes-AMG SL65', configurations: [
    version('R230', ['sl65_r230'],
      ['Valved exhaust', '02mb04603001']),
    version('R231', ['sl65_r231'],
      ['Rear muffler', '02mb03603006'],
      ['Sport cat downpipes', 'mercedes-amg-sl63-and-sl65-r231-sport-cat-downpipes']),
  ] },
  vehicle('mercedes-sls', 'Mercedes-AMG SLS', ['Rear muffler', '02mb03303001']),
  vehicle('porsche-718', 'Porsche 718 GT4 / GTS 4.0 / Spyder', ['Tailpipes', '02po01003007']),
  { model: 'porsche-911', name: 'Porsche 911', configurations: [
    version('992.2 · GTS', ['992_2_gts'],
      ['Muffler replacement', 'porsche-911-992-2-gts-muffler-replacement'],
      ['Sport cat downpipes', '02po11503019', ['02PO11503018', '02PO11503026']]),
    version('992.2 · GT3', ['992_2_gt3'],
      ['Valved exhaust', [
        { key: 'porsche-911-992-gt3-rear-muffler', label: 'Rear muffler', reference: '02PO08603014-R' },
        { key: 'porsche-911-992-gt3-complete-exhaust', label: 'Complete system' },
      ]],
      gt3Manifolds),
    version('992.1 · GT3 / Touring / RS', ['992_1_gt3', '992_1_gt3_rs', '992_1_gt3_touring'],
      ['Valved exhaust', [
        { key: 'porsche-911-992-gt3-rear-muffler', label: 'Rear muffler', reference: ['02PO08603014', '02PO08603012'] },
        { key: 'porsche-911-992-gt3-complete-exhaust', label: 'Complete system' },
      ]],
      gt3Manifolds),
    version('992.1 · Carrera / Targa / Turbo', ['992_1_carrera', '992_1_carrera_4', '992_1_carrera_4_gts', '992_1_carrera_4s', '992_1_carrera_gts', '992_1_carrera_s', '992_1_targa_4', '992_1_targa_4_gts', '992_1_targa_4s', '992_1_turbo', '992_1_turbo_s'],
      ['Valved exhaust', [
        { key: 'porsche-911-992-1-rear-muffler', label: 'Rear muffler' },
        { key: 'porsche-911-992-1-valved-exhaust', label: 'System with catalyst options' },
      ]],
      ['Sport catalysts', '02po11503014', ['02PO11503016', '02PO11503015', '02PO11503013', '02PO11503010']]),
    version('991.2 · Carrera / GTS with OPF', ['991_2_carrera_gts_with_opf', '991_2_carrera_with_opf'],
      ['Valved exhaust', [
        { key: 'porsche-911-991-2-carrera-rear-muffler', label: 'Rear muffler', reference: '02PO03903032' },
        { key: 'porsche-911-991-2-carrera-valved-exhaust', label: 'Exhaust system', reference: '02PO03903033' },
      ]],
      ['Sport catalysts', [{ key: 'porsche-911-991-2-carrera-sport-catalysts', reference: '02PO03903031' }], ['02PO03903033', '02PO03903035']]),
    version('991.2 · Carrera / GTS without OPF', ['991_2_carrera_gts_without_opf', '991_2_carrera_without_opf'],
      ['Valved exhaust', [
        { key: 'porsche-911-991-2-carrera-rear-muffler', label: 'Rear muffler', reference: '02PO03903027' },
        { key: 'porsche-911-991-2-carrera-valved-exhaust', label: 'Exhaust system', reference: '02PO03903035' },
      ]],
      ['Sport catalysts', [{ key: 'porsche-911-991-2-carrera-sport-catalysts', reference: '02PO03903034' }], ['02PO03903033', '02PO03903035']]),
    version('991.2 · Carrera S', ['991_2_carrera_s'],
      ['Valved exhaust', [{ key: 'porsche-911-991-2-carrera-valved-exhaust', reference: '02PO03903036' }]]),
    version('991.2 · GT2 RS', ['991_2_gt2_rs'],
      ['Sport catalysts', '02po03903039']),
    version('991.2 · GT3 / GT3 RS without OPF', ['991_2_gt3', '991_2_gt3_rs_without_opf'],
      ['Centre muffler replacement', '02po08603007'],
      ['Manifolds', [{ key: 'porsche-911-991-gt3-manifolds', reference: '02PO08605018' }]]),
    version('991.2 · GT3 RS with OPF', ['991_2_gt3_rs_with_opf'],
      ['Valved exhaust', [
        { key: '02po08603018', label: 'Rear muffler' },
        { key: '02po08603017', label: 'System with manifolds' },
      ]],
      ['Manifolds', [{ key: 'porsche-911-991-gt3-manifolds', reference: '02PO08605019' }], ['02PO08603017']]),
    version('991.2 · GT3 RS tailpipes', ['991_2_gt3_rs'],
      ['Tailpipes', '02po08603010']),
    version('991.1 / 991.2 · Turbo / Turbo S', ['991_1_turbo', '991_1_turbo_s', '991_2_turbo', '991_2_turbo_s'],
      ['Valved exhaust', 'porsche-911-991-turbo-valved-exhaust'],
      ['Sport catalysts', '02po03903038', ['02PO03903037']]),
    version('991.1 · Carrera S / GTS', ['991_1_carrera_s', '991_1_gts'],
      ['Rear muffler', '02po03903008']),
    version('991.1 · GT3', ['991_1_gt3'],
      ['Valved exhaust', [
        { key: '02po08603013', label: 'Muffler with manifolds' },
        { key: '02po08603007', label: 'Centre muffler replacement' },
      ]],
      ['Manifolds', [{ key: 'porsche-911-991-gt3-manifolds', reference: '02PO08605018' }], ['02PO08603013']],
      ['Tailpipes', '02po08603010']),
    version('991.1 · GT3 RS', ['991_1_gt3_rs'],
      ['Valved exhaust', [
        { key: '02po08603013', label: 'Muffler with manifolds' },
        { key: '02po08603007', label: 'Centre muffler replacement' },
      ]],
      ['Tailpipes', '02po08603010']),
    version('997.1 · Turbo / GT2 / GT2 RS', ['997_1_gt2', '997_1_gt2_rs', '997_1_turbo'],
      ['Rear muffler', [{ key: 'porsche-911-997-valved-rear-muffler', reference: '02PO01103002' }]]),
    version('997.2 · Turbo / Turbo S', ['997_2_turbo', '997_2_turbo_s'],
      ['Rear muffler', [{ key: 'porsche-911-997-valved-rear-muffler', reference: '02PO01203003' }]]),
  ] },
  { model: 'porsche-boxster', name: 'Porsche Boxster', configurations: [
    version('982 · Spyder RS', ['982_spyder_rs'],
      ['Rear muffler', 'porsche-718-spyder-rs-rear-muffler'],
      ['Catless manifolds', '02po01005008'],
      ['OPF replacement pipes', 'porsche-718-rs-opf-replacement-pipes']),
    version('982 · Spyder', ['982_spyder'],
      ['Valved exhaust', [
        { key: '02po01003008-r', label: 'Rear muffler' },
        { key: '02po01003021', label: 'Complete system' },
      ]],
      ['Manifolds', 'porsche-718-sport-cat-manifolds', ['LP-02PO01003021-']],
      ['OPF sport catalysts', 'porsche-718-opf-sport-catalysts', ['LP-02PO01003021-']]),
    version('982 · GTS', ['982_gts'],
      ['Complete exhaust', '02po01003021'],
      ['Manifolds', 'porsche-718-sport-cat-manifolds', ['LP-02PO01003021-']],
      ['OPF sport catalysts', 'porsche-718-opf-sport-catalysts', ['LP-02PO01003021-']]),
    version('982 · S', ['982_s'],
      ['Rear muffler', 'porsche-718-s-valved-rear-muffler']),
    version('981', ['981'],
      ['Manifolds', '02po01005007']),
    version('987.2 · Euro 4', ['987_2_euro_4'],
      ['Rear muffler', [{ key: 'porsche-987-2-ces-3-rear-muffler', reference: '02PO07303001' }]]),
    version('987.2 · Euro 5', ['987_2_euro_5'],
      ['Rear muffler', [{ key: 'porsche-987-2-ces-3-rear-muffler', reference: '02PO07303003' }]]),
    version('987.2 · 200-cell', ['987_2'],
      ['Rear muffler', '02po07303002']),
    version('987.1', ['987_1'],
      ['Valved exhaust', 'porsche-boxster-987-1-valved-exhaust']),
  ] },
  { model: 'porsche-cayman', name: 'Porsche Cayman', configurations: [
    version('982 · GT4 RS', ['982_gt4_rs'],
      ['Rear muffler', 'porsche-718-cayman-gt4-rs-rear-muffler'],
      ['Catless manifolds', '02po01005008'],
      ['OPF replacement pipes', 'porsche-718-rs-opf-replacement-pipes']),
    version('982 · GT4 / GTS', ['982_gt4', '982_gts'],
      ['Valved exhaust', [
        { key: '02po01003008', label: 'Rear muffler' },
        { key: '02po01003021', label: 'Complete system' },
      ]],
      ['Manifolds', 'porsche-718-sport-cat-manifolds', ['LP-02PO01003021-']],
      ['OPF sport catalysts', 'porsche-718-opf-sport-catalysts', ['LP-02PO01003021-']]),
    version('982 · S', ['982_s'],
      ['Rear muffler', 'porsche-718-s-valved-rear-muffler']),
    version('981 · Cayman / GT4', ['981_cayman', '981_gt4'],
      ['Rear muffler', 'porsche-cayman-981-valved-rear-muffler'],
      ['Manifolds', '02po01005007']),
    version('981', ['981'],
      ['Manifolds', '02po01005007']),
    version('987.2 · Euro 4', ['987_2_euro_4'],
      ['Rear muffler', [{ key: 'porsche-987-2-ces-3-rear-muffler', reference: '02PO07303001' }]]),
    version('987.2 · Euro 5', ['987_2_euro_5'],
      ['Rear muffler', [{ key: 'porsche-987-2-ces-3-rear-muffler', reference: '02PO07303003' }]]),
    version('987.2 · 200-cell', ['987_2'],
      ['Rear muffler', '02po07303002']),
    version('987.1', ['987_1'],
      ['Valved exhaust', 'porsche-cayman-987-1-valved-exhaust']),
  ] },
  { model: 'porsche-cayenne', name: 'Porsche Cayenne', configurations: [
    version('E3.2 · Cayenne', ['e3-2_cayenne_suv'],
      ['Sport cat downpipes', 'porsche-cayenne-po536-sport-downpipes']),
    version('E3.1 · Turbo GT', ['e3-1_turbo-gt_coupe'],
      ['Sport cat downpipes', '02po07703034']),
    version('E3.1 · GTS / Turbo / Turbo S E-Hybrid', ['e3-1_gts_coupe', 'e3-1_gts_suv', 'e3-1_turbo_coupe', 'e3-1_turbo-s-e-hybrid_coupe', 'e3-1_turbo-s-e-hybrid_suv', 'e3-1_turbo_suv'],
      ['Valved exhaust', [
        { key: 'porsche-cayenne-po536-gts-turbo-exhaust', label: 'Electronic / EVCU-1' },
        { key: 'porsche-cayenne-po536-ces-3-exhaust', label: 'CES-3' },
      ]],
      ['Sport cat downpipes', '02po07703034']),
    version('E3.1 · Cayenne SUV', ['e3-1_cayenne_suv'],
      ['Valved exhaust', 'porsche-cayenne-po536-valved-exhaust'],
      ['Sport cat downpipes', 'porsche-cayenne-po536-sport-downpipes']),
    version('E3.1 · E-Hybrid SUV', ['e3-1_e-hybrid_suv'],
      ['Valved exhaust', 'porsche-cayenne-po536-valved-exhaust']),
    version('E3.1 · S', ['e3-1_s'],
      ['Valved exhaust', [
        { key: 'porsche-cayenne-po536-valved-exhaust', label: 'Configurable tailpipes' },
        { key: 'porsche-cayenne-po536-ces-3-exhaust', label: 'CES-3', reference: '02PO07703009' },
      ]]),
    version('E3.1 · Cayenne / E-Hybrid single pipe', ['e3-1_cayenne', 'e3-1_e-hybrid'],
      ['Valved exhaust', [
        { key: 'porsche-cayenne-po536-single-pipe-exhaust', label: 'Single pipe' },
        { key: 'porsche-cayenne-po536-ces-3-exhaust', label: 'CES-3', reference: '02PO07703009' },
      ]],
      ['Front silencer replacement', '02po07703012', ['LP-02PO07703039-', 'LP-02PO07703032-']]),
    version('E2.2 · S / GTS', ['e2-2_gts_suv', 'e2-2_s_suv'],
      ['Rear muffler', '02po07703019']),
    version('E2.1 · S', ['e2-1_s_suv'],
      ['Rear muffler', '02po01703002']),
    version('E2.1 · GTS', ['e2-1_gts_suv'],
      ['Rear muffler', 'porsche-cayenne-92a-gts-rear-muffler'],
      ['Centre muffler replacement', '02po01703007', ['02PO01703003', '02PO01703008']]),
    version('E2.1 · Turbo / Turbo S', ['e2-1_turbo_suv', 'e2-1_turbo-s_suv'],
      ['Rear muffler', [{ key: 'porsche-cayenne-92a-turbo-rear-muffler', reference: '02PO01703001' }]]),
    version('E2.2 · Turbo / Turbo S', ['e2-2_turbo_suv', 'e2-2_turbo-s_suv'],
      ['Rear muffler', [{ key: 'porsche-cayenne-92a-turbo-rear-muffler', reference: '02PO07703001' }]]),
  ] },
  { model: 'porsche-macan', name: 'Porsche Macan', configurations: [
    version('95B · S / Turbo', ['95b_s', '95b_turbo'],
      ['Valved exhaust', '02po06603001']),
    version('95B facelift · S', ['95b_facelift_s'],
      ['Downpipes', 'porsche-macan-s-facelift-downpipe']),
  ] },
  { model: 'porsche-panamera', name: 'Porsche Panamera', configurations: [
    version('970 · S / 4S / GTS', ['970_s', '970_4s_4s', '970_gts'],
      ['Valved exhaust', [{ key: 'porsche-panamera-970-valved-exhaust', reference: '02PO04703001' }]]),
    version('970 · Turbo / Turbo S', ['970_turbo', '970_turbo_s_turbo_s'],
      ['Valved exhaust', [{ key: 'porsche-panamera-970-valved-exhaust', reference: '02PO04703004' }]]),
    version('970 Executive · 4S', ['970_4s_executive'],
      ['Valved exhaust', [{ key: 'porsche-panamera-970-valved-exhaust', reference: '02PO04703005' }]]),
    version('970 Executive · Turbo / Turbo S', ['970_turbo_executive', '970_turbo_s_executive'],
      ['Valved exhaust', [{ key: 'porsche-panamera-970-valved-exhaust', reference: '02PO04703006' }]]),
    version('971 · Turbo', ['971_turbo_sport_turismo', '971_turbo_turbo'],
      ['Valved exhaust', 'porsche-panamera-971-turbo-valved-exhaust']),
  ] },
];

function sources(source: Component[1]): ProductChoice[] {
  return typeof source === 'string' ? [{ key: source }] : source;
}

// These exhausts are also sold as two listings. Keep the actual variant links
// and Shopify options while presenting one choice of exhaust on the car.
const splitExhausts = new Map<string, ProductChoice[]>([
  ['ferrari-360-exhaust', [
    { key: 'ferrari-360-valved-exhaust', system: 'Valved' },
    { key: '02fe02203001', system: 'Non-valved' },
  ]],
  ['ferrari-512-testarossa-exhaust', [
    { key: 'ferrari-512-testarossa-valved-exhaust', system: 'Valved' },
    { key: 'ferrari-512-testarossa-non-valved-exhaust', system: 'Non-valved' },
  ]],
]);

export function hasPublishedSplitExhaust(handle: string, published: Set<string>) {
  return splitExhausts.get(handle.replace(/^capristo-/, ''))?.every(({ key }) => published.has('capristo-' + key)) ?? false;
}

export const catalogueSystemHandles = new Set(vehicles.flatMap(car =>
  car.configurations.flatMap(config => config.parts.flatMap(([, source]) =>
    sources(source).map(({ key }) => 'capristo-' + key)))));
for (const choices of splitExhausts.values()) {
  for (const { key } of choices) catalogueSystemHandles.add('capristo-' + key);
}

export function catalogueSystems(products: SystemProduct[]): SystemBuild[] {
  const byHandle = new Map(products.map(product => [product.handle, product]));
  // Shared products occur in several models. Reuse option objects so React
  // can send a reference instead of serializing each variant repeatedly.
  const resolved = new Map<string, Section['options']>();
  function variantsFor(choice: ProductChoice): Section['options'] {
    const id = JSON.stringify(choice);
    const cached = resolved.get(id);
    if (cached) return cached;
    const options = resolve(choice);
    resolved.set(id, options);
    return options;
  }
  function resolve({ key, label, system, reference, note }: ProductChoice): Section['options'] {
    const handle = 'capristo-' + key;
    const product = byHandle.get(handle);
    if (!product) return splitExhausts.get(key)?.flatMap(variantsFor) ?? [];
    const variants = product.variants;
    return variants.pageInfo.hasNextPage ? [] : variants.nodes.flatMap(variant => {
      const { sku, price, availableForSale, selectedOptions } = variant;
      const id = variant.id.split('/').pop();
      if (!sku || !id || !/^\d+$/.test(id) || !availableForSale || price.currencyCode !== 'AED' ||
          !Number.isFinite(Number(price.amount)) || Number(price.amount) <= 0) return [];
      // A single manufacturer reference can have multiple orderable tip finishes.
      if (reference) {
        // A racing suffix, e.g. 02PO08603014-R, is part of the reference.
        const base = sku.replace(/^LP-(.+)-(?:CF|BCA)-(?:BLK|SLV|BRZ)$/, '$1');
        if (Array.isArray(reference) ? !reference.includes(base) : reference !== base) return [];
      }
      const fields = selectedOptions.filter(field => field.name !== 'Title'
        && !(reference && ['Vehicle version', 'Version', 'Vehicle', 'Body style', 'Production', 'Model year'].includes(field.name))
        && !(field.name === 'Insert colour' && ['Not applicable', 'Original'].includes(field.value)));
      if (label) fields.unshift({ name: 'Configuration', value: label });
      if (system) fields.unshift({ name: 'System', value: system });
      return [{ handle, sku, price, href: '/products/' + handle + '?variant=' + id, selectedOptions: fields,
        ...(note && { note }), ...(product.previewOnly && { previewOnly: true }) }];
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
