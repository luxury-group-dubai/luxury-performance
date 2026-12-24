const capristoGroup = (make: string, model: string, handle: string, skus: string[], variantCount = skus.length) => ({
  make,
  model,
  models: [model],
  variantCount,
  handle: `capristo-${handle}`,
  sourceHandles: skus.map(sku => `capristo-${sku.toLowerCase()}`),
});

// A single SKU is also its source handle. Multi-option sources list the handle stem first,
// followed by every orderable SKU. Never hide originals for a partially imported draft.
function configuredGroup(make: string, slug: string, models: string[], sources: (string | [string, ...string[]])[]) {
  const stems = sources.map(item => typeof item === 'string' ? item : item[0]);
  const skus = sources.flatMap(item => typeof item === 'string' ? [item] : item.slice(1));
  return { ...capristoGroup(make, models[0], make.replaceAll('_', '-') + '-' + slug, stems, skus.length), models, skus };
}

const ferrariGroup = configuredGroup.bind(null, 'ferrari');
const porscheGroup = configuredGroup.bind(null, 'porsche');
const lamborghiniGroup = configuredGroup.bind(null, 'lamborghini');

// CAPRISTO lists different programming requirements by catalyst, independent of tip finish.
// https://www.capristo.de/ferrari-296/?lang=en
export function ferrari296EcuNote(sku: string) {
  if (sku.startsWith('LP-02FE13803027-') || sku === '02FE13803023' || sku === '02FE13803012')
    return 'ECU programming required.';
  if (sku.startsWith('LP-02FE13803026-') || sku === '02FE13803002')
    return 'ECU programming may be required.';
}

// Keep the published groups as fallbacks until their combined listing is available.
const f430Cats = ferrariGroup('f430-sport-catalysts', ['f430'], ['02FE02303021', '02FE02303020']);
const scuderiaCats = ferrariGroup('430-scuderia-sport-catalysts', ['f430'], ['02FE02303014', '02FE02303010', '02FE02303023', '02FE02303022']);
const valved360 = ferrariGroup('360-valved-exhaust', ['360'], ['02FE02203002', '02FE02203010']);
const valved512 = ferrariGroup('512-testarossa-valved-exhaust', ['512', 'testarossa'], ['02FE05903002', '02FE05903010']);
const fixed512 = ferrariGroup('512-testarossa-non-valved-exhaust', ['512', 'testarossa'], ['02FE05903014', ['02FE05903001', 'LP-02FE05903001-S1', 'LP-02FE05903001-S2', 'LP-02FE05903001-S3']]);

function groupSource(group: ReturnType<typeof configuredGroup>): [string, ...string[]] {
  return [group.handle.slice('capristo-'.length), ...group.skus];
}

export const ferrariGroups = [
  ferrariGroup('12cilindri-sport-cat-downpipes', ['12cilindri'], ['02FE14903007', '02FE14903001']),
  ferrariGroup('12cilindri-midpipes', ['12cilindri'], ['02FE14903004', '02FE14903005']),
  ferrariGroup('purosangue-valved-exhaust', ['purosangue'], ['02FE14403006', '02FE14403007', '02FE14403009', '02FE14403010']),
  ferrariGroup('purosangue-sport-cat-downpipes', ['purosangue'], ['02FE14403016', '02FE14403011']),
  ferrariGroup('f8-carbon-rear-spoiler', ['f8'], [['03FE12310014', '03FE12310014LG', '03FE12310014LM'], ['03FE12310007', '03FE12310007LG', '03FE12310007LM']]),
  ferrariGroup('458-carbon-engine-lock-cover', ['458'], [['03FE00410010', '03FE00410010LG', '03FE00410010LM'], ['03FE00410003', '03FE00410003LG', '03FE00410003LM']]),
  ferrariGroup('roma-sport-cat-downpipes', ['roma'], ['02FE13003008', '02FE13003003']),
  ferrariGroup('sf90-sport-cat-downpipes', ['sf90'], ['02FE12703017', '02FE12703009']),
  ferrariGroup('812-opf-sport-cat-downpipes', ['812'], ['02FE03703013', '02FE03703012']),
  ferrariGroup('812-f12-sport-cat-downpipes', ['812', 'f12'], ['02FE03703011', '02FE03703015']),
  ferrariGroup('f8-sport-catalysts', ['f8'], ['02FE12303017', '02FE12303016']),
  ferrariGroup('296-sport-catalysts', ['296'], ['02FE13803023', '02FE13803002']),
  ferrariGroup('296-complete-exhaust', ['296'], [['02FE13803027', 'LP-02FE13803027-CF-BLK', 'LP-02FE13803027-CF-SLV', 'LP-02FE13803027-CF-BRZ', 'LP-02FE13803027-BCA-BLK', 'LP-02FE13803027-BCA-SLV', 'LP-02FE13803027-BCA-BRZ'], ['02FE13803026', 'LP-02FE13803026-CF-BLK', 'LP-02FE13803026-CF-SLV', 'LP-02FE13803026-CF-BRZ', 'LP-02FE13803026-BCA-BLK', 'LP-02FE13803026-BCA-SLV', 'LP-02FE13803026-BCA-BRZ']]),
  ferrariGroup('f8-complete-exhaust', ['f8'], ['02FE12303023', '02FE12303022', '02FE12303024']),
  ferrariGroup('f8-spider-bonnet-cover', ['f8'], [['03FE12310010', '03FE12310010LG', '03FE12310010LM'], ['03FE12310009', '03FE12310009LG', '03FE12310009LM']]),
  ferrariGroup('f8-carbon-front-spoiler', ['f8'], [['03FE1231000401', '03FE1231000401LG', '03FE1231000401LM'], ['03FE12310004', '03FE12310004LG', '03FE12310004LM']]),
  ferrariGroup('488-pista-carbon-front-spoiler', ['488'], [['03FE08710046', '03FE08710046LG', '03FE08710046LM'], ['03FE08710044', '03FE08710044LG', '03FE08710044LM']]),
  ferrariGroup('488-f8-carbon-side-skirts', ['488', 'f8'], [['03FE08710050', '03FE08710050LG', '03FE08710050LM'], ['03FE08710045', '03FE08710045LG', '03FE08710045LM']]),
  ferrariGroup('roma-carbon-side-skirts', ['roma'], [['03FE13010004', '03FE13010004LG', '03FE13010004LM'], ['03FE13010003', '03FE13010003LG', '03FE13010003LM']]),
  ferrariGroup('458-sport-catalysts', ['458'], [['02FE00403004', '02FE00403004', '02FE00403026'], ['02FE00403025', '02FE00403025', '02FE00403024']]),
  ferrariGroup('488-valved-exhaust', ['488'], ['02FE08703005', '02FE08703020']),
  ferrariGroup('488-sport-catalysts', ['488'], ['02FE08703028', '02FE08703027']),
  ferrariGroup('458-valved-exhaust', ['458'], ['02FE00403006', '02FE00403001']),
  ferrariGroup('458-carbon-rear-diffuser', ['458'], [['03FE00410021', '03FE00410021LG', '03FE00410021LM'], ['03FE00410020', '03FE00410020LG', '03FE00410020LM']]),
  f430Cats, scuderiaCats,
  ferrariGroup('f430-and-430-scuderia-sport-catalysts', ['f430'], [groupSource(f430Cats), groupSource(scuderiaCats)]),
  ferrariGroup('f430-muffler-mounting-kit', ['f430'], ['02FE02303017', '02FE02303003']),
  ferrariGroup('california-sport-catalysts', ['california'], ['02FE06303009', '02FE06303008', '02FE06303011', '02FE06303010']),
  ferrariGroup('348-sport-catalysts', ['348'], ['02FE06003009', '02FE06003008']),
  valved360, valved512, fixed512,
  ferrariGroup('360-exhaust', ['360'], [
    groupSource(valved360), ['02FE02203001', 'LP-02FE02203001-S1', 'LP-02FE02203001-S2', 'LP-02FE02203001-S3'],
  ]),
  ferrariGroup('512-testarossa-exhaust', ['512', 'testarossa'], [groupSource(valved512), groupSource(fixed512)]),
  ferrariGroup('488-f8-carbon-fuel-filler-cap', ['488', 'f8'], [
    ['03FE08710043', '03FE08710043LG', '03FE08710043LM'], ['03FE08710005', '03FE08710005LG', '03FE08710005LM'],
  ]),
  ferrariGroup('488-spider-rear-lid', ['488'], ['03FE08710012', ['03FE08710013', '03FE08710013LG', '03FE08710013LM']]),
  ferrariGroup('308-328-us-valved-exhaust', ['308', '328'], ['02FE05803005', '02FE05803007']),
  ferrariGroup('348-exhaust', ['348'], ['02FE06003001', ['02FE06003002', 'LP-02FE06003002-S1', 'LP-02FE06003002-S2', 'LP-02FE06003002-S3']]),
  ferrariGroup('550-575m-exhaust', ['550', '575m'], ['02FE06203002', ['02FE06203001', 'LP-02FE06203001-S1', 'LP-02FE06203001-S2', 'LP-02FE06203001-S3']]),
  ferrariGroup('308-328-mondial-exhaust', ['308', '328', 'mondial'], ['02FE05803002', ['02FE05803001', 'LP-02FE05803001-S1', 'LP-02FE05803001-S2', 'LP-02FE05803001-S3']]),
  ferrariGroup('testarossa-1985-1987-exhaust', ['testarossa'], ['02FE05903011', ['02FE05903006', 'LP-02FE05903006-S1', 'LP-02FE05903006-S2', 'LP-02FE05903006-S3']]),
  ferrariGroup('f430-exhaust', ['f430'], ['02FE02303001', ['02FE02303008', 'LP-02FE02303008-S1', 'LP-02FE02303008-S2', 'LP-02FE02303008-S3']]),
  ferrariGroup('f430-exhaust-manifolds', ['f430'], ['02FE02303002', '02FE02303013']),
];

function tipOptions(stem: string, withController = false): [string, ...string[]] {
  const suffixes = withController ? ['-EVCU1', '-RC'] : [''];
  return [stem, ...['CF', 'BCA'].flatMap(material => ['BLK', 'SLV', 'BRZ'].flatMap(colour =>
    suffixes.map(suffix => ['LP', stem, material, colour].join('-') + suffix)))];
}

export const lamborghiniGroups = [
  lamborghiniGroup('murcielago-complete-exhaust', ['murcielago'], ['02LA01403008', '02LA01403009']),
  lamborghiniGroup('temerario-sport-catalysts', ['temerario'], ['02LA14303010', '02LA14303009']),
  lamborghiniGroup('revuelto-valved-rear-muffler', ['revuelto'], ['02LA14803002', '02LA14803007']),
  lamborghiniGroup('aventador-cat-replacement-pipes', ['aventador'], ['02LA01303028', '02LA01303029']),
  lamborghiniGroup('aventador-lp-700-4-rear-muffler', ['aventador'], ['02LA01303001', '02LA01303026']),
  lamborghiniGroup('aventador-sv-rear-muffler', ['aventador'], ['10LA01303001', '10LA01303026']),
  lamborghiniGroup('huracan-carbon-engine-bonnet', ['huracan'], [['03LA08210008', '03LA08210008MG', '03LA08210008MM'], ['03LA08210009', '03LA08210009MG', '03LA08210009MM']]),
  lamborghiniGroup('huracan-lp-valved-rear-muffler', ['huracan'], ['02LA08203033', '02LA08203011', '02LA08203014']),
  lamborghiniGroup('huracan-x-pipe-rear-muffler', ['huracan'], ['02LA08203038', '02LA08203029']),
  lamborghiniGroup('huracan-tailpipes', ['huracan'], [tipOptions('02LA08203035'), tipOptions('02LA08203031')]),
  lamborghiniGroup('gallardo-lp-rear-muffler', ['gallardo'], ['02LA06803002', '02LA06803006']),
  lamborghiniGroup('gallardo-500-520-rear-muffler', ['gallardo'], ['02LA06903001', '02LA06903007']),
  lamborghiniGroup('gallardo-superleggera-rear-silencer', ['gallardo'], [['02LA06903010', 'LP-02LA06903010-EVCU1', 'LP-02LA06903010-RC'], tipOptions('02LA06903008', true)]),
  lamborghiniGroup('gallardo-sport-catalysts', ['gallardo'], [['02LA06903003', '02LA06903003', '02LA06903002'], ['02LA06903012', '02LA06903012', '02LA06903011']]),
  lamborghiniGroup('urus-valved-exhaust', ['urus'], ['02LA11203024', tipOptions('02LA11203023'), '02LA11203012', tipOptions('02LA11203008')]),
  lamborghiniGroup('urus-performante-valved-exhaust', ['urus'], [tipOptions('02LA11203028'), tipOptions('02LA11203030'), tipOptions('02LA11203029'), tipOptions('02LA11203031')]),
];

export const porscheGroups = [
  porscheGroup('911-992-1-valved-exhaust', ['911'], ['02PO11503016', '02PO11503015', '02PO11503013', '02PO11503010']),
  porscheGroup('911-992-1-rear-muffler', ['911'], ['02PO11503011', '02PO11503002']),
  porscheGroup('911-992-gt3-complete-exhaust', ['911'], [tipOptions('02PO08603015'), tipOptions('02PO08603011')]),
  porscheGroup('911-992-gt3-rear-muffler', ['911'], [tipOptions('02PO08603014'), tipOptions('02PO08603012'), tipOptions('02PO08603014-R')]),
  porscheGroup('911-992-2-gts-muffler-replacement', ['911'], ['02PO11503023', '02PO11503018', '02PO11503026']),
  porscheGroup('911-991-2-carrera-valved-exhaust', ['911'], ['02PO03903033', '02PO03903035', '02PO03903036']),
  porscheGroup('911-991-2-carrera-rear-muffler', ['911'], [tipOptions('02PO03903027'), tipOptions('02PO03903032')]),
  porscheGroup('911-991-2-carrera-sport-catalysts', ['911'], ['02PO03903031', '02PO03903034']),
  porscheGroup('911-991-turbo-valved-exhaust', ['911'], ['02PO03903001', '02PO03903037']),
  porscheGroup('911-991-gt3-manifolds', ['911'], ['02PO08605018', '02PO08605019']),
  porscheGroup('911-997-valved-rear-muffler', ['911'], ['02PO01103002', '02PO01203003']),
  porscheGroup('cayenne-po536-sport-downpipes', ['cayenne'], ['02PO07703013', '02PO07703033']),
  porscheGroup('cayenne-po536-gts-turbo-exhaust', ['cayenne'], ['02PO07703040', tipOptions('02PO07703037'), '02PO07703030', tipOptions('02PO07703029')]),
  porscheGroup('cayenne-po536-valved-exhaust', ['cayenne'], [tipOptions('02PO07703038'), tipOptions('02PO07703017')]),
  porscheGroup('cayenne-po536-single-pipe-exhaust', ['cayenne'], [tipOptions('02PO07703039'), tipOptions('02PO07703031'), tipOptions('02PO07703032')]),
  porscheGroup('cayenne-po536-ces-3-exhaust', ['cayenne'], [tipOptions('02PO07703009'), '02PO07703011']),
  porscheGroup('cayenne-92a-gts-rear-muffler', ['cayenne'], ['02PO01703003', '02PO01703008']),
  porscheGroup('cayenne-92a-turbo-rear-muffler', ['cayenne'], ['02PO01703001', '02PO07703001']),
  porscheGroup('macan-s-facelift-downpipe', ['macan'], ['02PO06603006', '02PO06603005']),
  porscheGroup('panamera-970-valved-exhaust', ['panamera'], ['02PO04703001', '02PO04703004', '02PO04703005', '02PO04703006']),
  porscheGroup('panamera-971-turbo-valved-exhaust', ['panamera'], ['02PO04703008', '02PO04703012']),
  porscheGroup('718-rs-opf-replacement-pipes', ['boxster', 'cayman'], ['02PO01003033', '02PO01003025']),
  porscheGroup('718-sport-cat-manifolds', ['boxster', 'cayman'], ['02PO01003014', '02PO01003020']),
  porscheGroup('718-opf-sport-catalysts', ['boxster', 'cayman'], ['02PO01003012', '02PO01003019']),
  porscheGroup('cayman-981-valved-rear-muffler', ['cayman'], ['02PO01003001', tipOptions('02PO01003005')]),
  porscheGroup('718-s-valved-rear-muffler', ['boxster', 'cayman'], ['02PO01003001-R', tipOptions('02PO01003005-R')]),
  porscheGroup('718-cayman-gt4-rs-rear-muffler', ['cayman'], ['02PO01003032', tipOptions('02PO01003024'), tipOptions('02PO01003031')]),
  porscheGroup('718-spyder-rs-rear-muffler', ['boxster'], ['02PO01003032-R', tipOptions('02PO01003024-R'), tipOptions('02PO01003031-R')]),
  porscheGroup('987-2-ces-3-rear-muffler', ['boxster', 'cayman'], ['02PO07303001', '02PO07303003']),
  porscheGroup('boxster-987-1-valved-exhaust', ['boxster'], ['02PO07203011', '02PO07203012', '02PO07203008', '02PO07203006']),
  porscheGroup('cayman-987-1-valved-exhaust', ['cayman'], ['02PO07203009', '02PO07203010', '02PO07203003', '02PO07203004']),
];

// Single-product previews for the remaining makes. Preserve both the original
// handles and the actual variant SKUs, including finish and racing suffixes.
export const otherMakeGroups = [
  configuredGroup('alfa_romeo', '4c-exhaust-system', ['4c'], ['10AR04010003', '02AR04003000']),
  configuredGroup('aston_martin', 'vantage-v12-sport-cat-downpipes', ['vantage_v12'], ['02AM05003019', '02AM05003018']),
  configuredGroup('aston_martin', 'vantage-v8-downpipes', ['vantage_v8'], ['02AM05003013', '02AM05003009']),
  configuredGroup('audi', 'rs-q8-valved-exhaust', ['rs_q8'], ['02AU11903013', '02AU11903019', '02AU11903016']),
  configuredGroup('audi', 'rs3-8ya-exhaust-system', ['rs3'], ['02AU10903013', '02AU10903015']),
  configuredGroup('audi', 'rs4-b8-valved-exhaust', ['rs4'], ['02AU05203001', '02AU05203011']),
  configuredGroup('audi', 'rs4-b9-ces-3-exhaust', ['rs4'], [['02AU05203007', '02AU05203007-SV', '02AU05203007-EP'], tipOptions('02AU05203006')]),
  configuredGroup('audi', 'rs5-b8-and-8f-valved-exhaust', ['rs5'], ['02AU00503001', '02AU00503025']),
  configuredGroup('audi', 'rs5-b9-ces-3-exhaust', ['rs5'], [['02AU05003014', '02AU05003014-SV', '02AU05003014-EP'], tipOptions('02AU00503013'), ['02AU00503024', '02AU00503024-SV', '02AU00503024-EP'], tipOptions('02AU00503023')]),
  configuredGroup('audi', 'rs6-and-rs7-c8-oval-tip-exhaust', ['rs6', 'rs7'], [['02AU01903038', '02AU01903038-SV', '02AU01903038-EP'], ['02AU01903010', '02AU01903010-SV', '02AU01903010-EP']]),
  configuredGroup('audi', 'rs6-c8-ces-3-valved-exhaust', ['rs6'], ['02AU01903027', '02AU01903014']),
  configuredGroup('audi', 's5-b9-ces-3-exhaust', ['s5'], ['02AU03103016', tipOptions('02AU03103011')]),
  configuredGroup('audi', 's8-d4-sport-catalysts', ['s8'], ['02AU09403004', '02AU09403013']),
  configuredGroup('audi', 's8-d5-valved-exhaust', ['s8'], ['02AU09403014', '02AU09403022']),
  configuredGroup('audi', 'sq8-valved-exhaust', ['sq8'], ['02AU11903024', tipOptions('02AU11903020')]),
  configuredGroup('bentley', 'continental-gt-and-gtc-w12-gen-3-exhaust', ['continental_gt', 'continental_gtc'], ['02BE04103015', '02BE04103011']),
  configuredGroup('bmw', 'm2-competition-and-cs-f87-electronic-valved-exhaust', ['m2'], [tipOptions('02BM09903020'), tipOptions('02BM09903030'), tipOptions('02BM09903029')]),
  configuredGroup('bmw', 'm2-competition-and-cs-f87-vacuum-valved-exhaust', ['m2'], [tipOptions('02BM09903018'), tipOptions('02BM09903015'), tipOptions('02BM09903016')]),
  configuredGroup('bmw', 'm2-f87-ces-3-exhaust', ['m2'], ['02BM09903001', tipOptions('02BM09903006')]),
  configuredGroup('bmw', 'm2-g87-valved-exhaust', ['m2'], [tipOptions('02BM09903022'), tipOptions('02BM09903031'), tipOptions('02BM09903021'), tipOptions('02BM09903032')]),
  configuredGroup('bmw', 'm3-and-m4-f80-and-f82-rear-muffler', ['m3', 'm4'], ['02BM07403001', '02BM07403004', '02BM07403005', tipOptions('02BM07403010')]),
  configuredGroup('bmw', 'm3-and-m4-f8x-centre-muffler-replacement', ['m3', 'm4'], ['02BM07403002', '02BM07403009']),
  configuredGroup('bmw', 'm3-and-m4-f8x-motorsport-rear-muffler', ['m3', 'm4'], ['02BM07403001-R', '02BM07403004-R', '02BM07403005-R', tipOptions('02BM07403010-R')]),
  configuredGroup('bmw', 'm3-and-m4-g8x-valved-exhaust', ['m3', 'm4'], [tipOptions('02BM07403012'), tipOptions('02BM07403025'), tipOptions('02BM07403011'), tipOptions('02BM07403026')]),
  configuredGroup('bmw', 'm5-and-m6-sport-catalysts', ['m5', 'm6'], ['02BM03803014', '02BM03803033']),
  configuredGroup('bmw', 'm5-f90-competition-and-cs-valved-exhaust', ['m5'], [tipOptions('02BM03803035'), tipOptions('02BM03803034')]),
  configuredGroup('bmw', 'm5-f90-non-opf-rear-muffler', ['m5'], [tipOptions('02BM03803022'), tipOptions('02BM03803027')]),
  configuredGroup('bmw', 'm5-g90-and-g99-electronic-valved-exhaust', ['m5'], [tipOptions('02BM03803044'), tipOptions('02BM03803039'), tipOptions('02BM03803043'), tipOptions('02BM03803038')]),
  configuredGroup('bmw', 'm5-g90-and-g99-us-valved-exhaust', ['m5'], [tipOptions('02BM03803046'), tipOptions('02BM03803045')]),
  configuredGroup('bmw', 'm8-f93-valved-exhaust', ['m8'], ['02BM11603012', '02BM11603024']),
  configuredGroup('bmw', 'm8-sport-cat-downpipes', ['m8'], ['02BM11603010', '02BM11603007']),
  configuredGroup('bmw', 'm850i-sport-cat-downpipes', ['m850i'], ['02BM11603022', '02BM11603021']),
  configuredGroup('bmw', 'x3-m-and-x4-m-valved-exhaust', ['x3_m', 'x4_m'], [tipOptions('02BM12503006'), tipOptions('02BM12503001')]),
  configuredGroup('bmw', 'x5-m-and-x6-m-f85-and-f86-valved-exhaust', ['x5_m', 'x6_m'], ['02BM10203001', tipOptions('02BM10203006')]),
  configuredGroup('bmw', 'x5-m-and-x6-m-facelift-valved-exhaust', ['x5_m', 'x6_m'], ['02BM10203020', '02BM10203019']),
  configuredGroup('bmw', 'x5-m-and-x6-m-pre-facelift-opf-replacement-exhaust', ['x5_m', 'x6_m'], [tipOptions('02BM10203013'), tipOptions('02BM10203007'), tipOptions('02BM10203016'), tipOptions('02BM10203015')]),
  configuredGroup('bmw', 'xm-valved-exhaust', ['xm'], [tipOptions('02BM13403001'), tipOptions('02BM13403002')]),
  configuredGroup('chevrolet', 'corvette-c7-z06-valved-exhaust', ['corvette'], ['02CH09003005', tipOptions('02CH09003009'), '02CH09003001', tipOptions('02CH09003008')]),
  configuredGroup('dodge', 'ram-1500-trx-sport-cat-downpipes', ['ram_1500'], ['02DO10503015', '02DO10503012']),
  configuredGroup('dodge', 'viper-gen-5-sport-cat-downpipes', ['viper'], ['02DO12403009', '02DO12403008']),
  configuredGroup('maserati', '4200-centre-muffler-replacement', ['4200'], ['02MA12203002', '02MA12203003']),
  configuredGroup('maserati', 'ghibli-and-quattroporte-sport-catalysts', ['ghibli', 'quattroporte'], ['02MA07103017', '02MA07103011']),
  configuredGroup('maserati', 'granturismo-s-rear-muffler', ['granturismo'], ['02MA07003001', '02MA07003002']),
  configuredGroup('maserati', 'mc20-valved-exhaust', ['mc20'], [tipOptions('02MA09203007'), tipOptions('02MA09203014')]),
  configuredGroup('maserati', 'quattroporte-m139-rear-muffler', ['quattroporte'], ['02MA07103001', '02MA07103002']),
  configuredGroup('mclaren', '720s-rear-muffler-with-sport-cat-downpipes', ['720s'], [tipOptions('02ML11003010'), tipOptions('02ML11003020')]),
  configuredGroup('mercedes', 'amg-a35-ces-3-exhaust', ['a35'], ['02MB08403017', '02MB08403027']),
  configuredGroup('mercedes', 'amg-a45-and-cla45-sport-cat-downpipe', ['a45', 'cla45'], ['02MB08403024', '02MB08403028']),
  configuredGroup('mercedes', 'amg-a45-ces-3-exhaust', ['a45'], ['02MB08403003', '02MB08403022']),
  configuredGroup('mercedes', 'amg-c63-204-exhaust-manifolds', ['c63'], ['02MB02005005', '02MB02005004']),
  configuredGroup('mercedes', 'amg-c63-204-rear-muffler-set', ['c63'], ['02MB02003001', '02MB02003008', '02MB02003015', '02MB02003018']),
  configuredGroup('mercedes', 'amg-c63-205-sport-cat-downpipes', ['c63'], ['02MB02003032', '02MB02003031', '02MB02003030']),
  configuredGroup('mercedes', 'amg-c63-205-valved-exhaust', ['c63'], ['02MB02003027', '02MB02003010']),
  configuredGroup('mercedes', 'amg-cla45-ces-3-exhaust', ['cla45'], ['02MB08403016', '02MB08403026']),
  configuredGroup('mercedes', 'amg-cls63-sport-cat-downpipes', ['cls63'], ['02MB01503002', '02MB01503017']),
  configuredGroup('mercedes', 'amg-e53-ces-3-rear-muffler', ['e53'], ['02MB02403027', '02MB02403029']),
  configuredGroup('mercedes', 'amg-e63-212-ces-3-exhaust', ['e63'], ['02MB02403001', '02MB02403004']),
  configuredGroup('mercedes', 'amg-e63-212-sport-catalysts', ['e63'], ['02MB02403006', '02MB02403037']),
  configuredGroup('mercedes', 'amg-g63-w463-sport-cat-downpipes', ['g63'], ['02MB08503007', '02MB08503056']),
  configuredGroup('mercedes', 'amg-g63-w463a-valved-mufflers', ['g63'], [['02MB08503031', '02MB08503031-SV', '02MB08503031-EP'], ['02MB08503036', '02MB08503036-SV', '02MB08503036-EP']]),
  configuredGroup('mercedes', 'amg-g63-w465-valved-exhaust', ['g63'], [['02MB08503089', '02MB08503089-SV', '02MB08503089-EP'], ['02MB08503095', '02MB08503095-SV', '02MB08503095-EP']]),
  configuredGroup('mercedes', 'amg-gle43-and-gle450-rear-muffler', ['gle43', 'gle450'], ['02MB09103013', '02MB09103016']),
  configuredGroup('mercedes', 'amg-gle63-valved-exhaust', ['gle63'], ['02MB09103018', '02MB09103025', '02MB09103026', '02MB09103027']),
  configuredGroup('mercedes', 'amg-gt-c190-exhaust-with-cat-replacement-pipes', ['gt'], ['02MB08903035', '02MB08903001']),
  configuredGroup('mercedes', 'amg-gt63-c192-valved-exhaust', ['gt63'], ['02MB08903033', '02MB08903034']),
  configuredGroup('mercedes', 'amg-gt63-x290-valved-exhaust', ['gt63'], ['02MB08903032', '02MB08903008']),
  configuredGroup('mercedes', 'amg-ml63-w164-rear-muffler', ['ml63'], ['02MB07503005', '02MB07503001']),
  configuredGroup('mercedes', 'amg-s63-e-performance-cat-back-exhaust', ['s63'], ['02MB04403036', '02MB04403045']),
  configuredGroup('mercedes', 'amg-sl63-and-sl65-r231-sport-cat-downpipes', ['sl63', 'sl65'], ['02MB03603007', '02MB03603011']),
  configuredGroup('mercedes', 'amg-sl63-r232-valved-exhaust', ['sl63'], ['02MB03603012', '02MB03603017']),
  configuredGroup('mercedes', 'g500-and-g63-w463-valved-mufflers', ['g500', 'g63'], [['02MB08503004', '02MB08503004-SV', '02MB08503004-EP'], ['02MB08503012', '02MB08503012-SV', '02MB08503012-EP']]),
  configuredGroup('mercedes', 'g500-w463a-evcu-1-mufflers', ['g500'], [['02MB08503018', '02MB08503018-SV', '02MB08503018-EP'], ['02MB08503035', '02MB08503035-SV', '02MB08503035-EP']]),
  configuredGroup('mercedes', 'g500-w463a-four-tip-exhaust', ['g500'], [['02MB08503049', '02MB08503049-SV', '02MB08503049-EP'], '02MB08503043']),
  configuredGroup('mercedes', 'gle500-and-amg-gle63-s-sport-catalysts', ['gle500', 'gle63'], ['02MB09103004', '02MB09103024', '02MB09103003', '02MB09103023']),
  configuredGroup('nissan', 'gt-r-r35-centre-muffler-replacement', ['gt_r'], ['02NI09503016', '02NI09503017', '02NI09503018']),
  configuredGroup('nissan', 'gt-r-r35-sport-cat-downpipes', ['gt_r'], ['02NI09503004', '02NI09503019']),
  configuredGroup('nissan', 'gt-r-r35-valved-rear-muffler', ['gt_r'], ['02NI09503003', tipOptions('02NI09503001')]),
  configuredGroup('rolls_royce', 'cullinan-valved-exhaust', ['cullinan'], ['02RR12903005', '02RR12903004']),
  configuredGroup('toyota', 'gr-supra-a90-ces-3-exhaust', ['gr_supra'], [tipOptions('02TO11703002'), ['02TO11703001', 'LP-02TO11703001-BLK', 'LP-02TO11703001-RED', 'LP-02TO11703001-SLV']]),
];

// These already have dedicated model-page selectors and fallback rules.
// Include them once in the shared catalogue, without registering them twice
// in the legacy shop route.
export const selectorGroups = [
  configuredGroup('audi', 'r8-carbon-front-aero', ['r8'], [['03AU00810008', '03AU00810008KG', '03AU00810008KM'], ['03AU00810006', '03AU00810006KG', '03AU00810006KM'], ['10AU00810009', '10AU00810009KG', '10AU00810009KM'], ['03AU00810014', '03AU00810014KG', '03AU00810014KM'], ['03AU00810015', '03AU00810015KG', '03AU00810015KM']]),
  configuredGroup('audi', 'r8-carbon-side-fins', ['r8'], [['03AU00810001', '03AU00810001KG', '03AU00810001KM'], ['03AU00810012', '03AU00810012KG', '03AU00810012KM']]),
  configuredGroup('audi', 'r8-type-42-valved-exhaust', ['r8'], ['02AU00803001', '02AU00803004', '02AU00803005', '02AU00803007', '02AU00803008', '02AU00803012', '02AU00803013', '02AU00803014', '02AU00803015', '02AU00803016']),
  configuredGroup('audi', 'r8-type-4s-valved-exhaust', ['r8'], ['02AU00803017', '02AU00803021', '02AU00803033', '02AU00803040']),
  configuredGroup('audi', 'rs6-rs7-c8-valved-exhaust', ['rs6', 'rs7'], ['02AU01903036', '02AU01903037', '02AU01903028', '02AU01903030', '02AU01903029']),
  configuredGroup('jaguar', 'f-type-valved-exhaust', ['f_type'], ['02JA02803023', '02JA02803024', '02JA02803025', '02JA02803026', '02JA02803027', '02JA02803031', '02JA02803032', '02JA02803034', '02JA02803033', '02JA02803035']),
];

export const capristoProductGroups = [...ferrariGroups, ...lamborghiniGroups, ...porscheGroups, ...otherMakeGroups];
export const configuredGroups = [...capristoProductGroups, ...selectorGroups];
const groupsByHandle = new Map(configuredGroups.map(group => [group.handle, group]));

// Collections can contain an original SKU and the newest listing but omit the intermediate group.
export function capristoSourceHandles(group: typeof configuredGroups[number]): string[] {
  return group.sourceHandles.flatMap(handle => {
    const previous = groupsByHandle.get(handle);
    return previous ? [handle, ...capristoSourceHandles(previous)] : [handle];
  });
}

// Only suppress a source if its replacement is present in this catalogue.
// Retired product links and cart lines use the frozen variant map in capristo-retired.
export function consolidatedCapristoCards<T extends { handle: string }>(cards: T[]): T[] {
  const handles = new Set(cards.map(card => card.handle));
  const replaced = new Set(configuredGroups.filter(group => handles.has(group.handle))
    .flatMap(capristoSourceHandles));
  return replaced.size ? cards.filter(card => !replaced.has(card.handle)) : cards;
}

export function completeCapristoGroup(handle: string, variants: { sku: string | null }[]) {
  const group = groupsByHandle.get(handle);
  return !!group && group.skus.length === variants.length &&
    group.skus.every(sku => variants.some(variant => variant.sku === sku));
}
