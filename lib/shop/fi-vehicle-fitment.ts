import type { CatalogProduct } from './types';

// Keys are the immutable fi_application_N tags of the 2026 import. These
// identify price-list applications, not a model inferred from a product title.
// A shared SKU can have several tags, and a single line can name several cars.
type Fit = { make: string; model: string; versions: string[] };
const applications = new Map<number, Fit[]>();
function register(make: string, entries: Record<string, string>, versions: Record<string, string[]> = {}) {
  for (const [model, ranges] of Object.entries(entries)) {
    for (const range of ranges.split(' ')) {
      const [start, end = start] = range.split('-').map(Number);
      for (let row = start; row <= end; row++) {
        const fits = applications.get(row) ?? [];
        fits.push({ make, model, versions: versions[row] ?? versions[range] ?? [] });
        applications.set(row, fits);
      }
    }
  }
}

register('aston_martin', { vantage_v8: '1', dbx: '2' });
register('audi', {
  rs3: '3-4', rs4: '5-6', rs5: '5-6', rs_q3: '7', q8: '8', sq8: '9', rs_q8: '10',
  rs6: '11', rs7: '11', tt_rs: '12-14', r8: '15-17',
});
register('bentley', { continental_gt: '18', bentayga: '19-20' });
register('bmw', {
  x2: '21', m240i: '22-23', '320i': '24-26', '330i': '27-29', m340i: '30-31',
  '420i': '32-33', '430i': '34-35', m440i: '36-37', '520i': '38 45', '530i': '39 46',
  '540i': '40-41', m550i: '42-44', '840i': '47-48', m850i: '49-51',
  x3: '52-57', x4: '52-56', x5: '58-60', x6: '58-60', x7: '61-62', z4: '63-64',
  m2: '65-67', m3: '68-71', m4: '68-71', m5: '72-74', m8: '75-76',
  x3_m: '77-78', x4_m: '77-78', x5_m: '79-81', x6_m: '79-81', i8: '82',
});
// 83 (incomplete Corvette reference) and 105 (unpriced SVJ system) are held.
// No roof information on the 12Cilindri, Roma or McLarens. Keep those
// model-wide until FI identifies the body style for each part number.
register('ferrari', {
  sf90: '84', purosangue: '85', '296': '86', f8: '87', '12cilindri': '88',
  '812': '89', f12: '90', '488': '91-92', '458': '93-96', roma: '97',
}, {
  84: ['stradale'], 86: ['gtb', 'gts'], 87: ['tributo'], 89: ['superfast', 'gts'],
  90: ['berlinetta'], '91-92': ['gtb'], '93-96': ['italia', 'spider'],
});
register('ford', { focus: '98', mustang: '99' });
register('honda', { civic: '100-101' });
register('lamborghini', {
  revuelto: '102-103', aventador: '104 106-108 109 110-113', huracan: '114-115 116 117', urus: '118-119',
}, {
  104: ['svj'], '106-108': ['sv'], 109: ['s'], '110-113': ['coupe'],
  '114-115': ['base'], 116: ['performante'], 117: ['evo'], '118-119': ['original'],
});
register('land_rover', { defender: '120-121' });
register('range_rover', { sport: '122' });
register('lotus', { emira: '123' });
register('maserati', { mc20: '124' });
register('mercedes', {
  a250: '125', cla250: '126', a35: '127', gla35: '127', cla35: '128',
  a45: '129', a45s: '129', cla45: '130', cla45s: '130', glb35: '131',
  glc43: '132', glc63: '133', gle450: '134', gle53: '135', gle63: '136', gle63s: '136',
  c200: '137 141', c250: '137', c300: '137', c400: '138', c450: '138', c43: '138 142',
  c63: '139-140', c63s: '139-140 143', e43: '144 147', e53: '145 148', e63: '146',
  e63s: '146', e400: '147', e200: '149', cls53: '150', s63: '151-153',
  gt43: '154', gt53: '154', gt63: '155', gt: '156-158', sl43: '159',
  g63: '160-162 166-171', g500: '163-165',
});
register('mclaren', {
  '650s': '172-173', '600lt': '174', '720s': '175-177', '750s': '178',
  '540c': '179-180', '570s': '179-180', gt: '181', artura: '182',
});
register('mini', { cooper: '183 186-188', countryman: '184', clubman: '185' });
register('nissan', { z: '189', gt_r: '190-196' });
register('porsche', { '718': '197-200', '911': '201-218', panamera: '219-223', cayenne: '224-231', macan: '232-237' });
register('toyota', { supra: '238-244', gr86: '245', gr_yaris: '246-247', gr_corolla: '248' });
register('subaru', { brz: '245' });
register('volkswagen', { gti: '249', golf_r: '250-251', tiguan: '252' });

export function hasFiModel(make: string, model: string) {
  return Array.from(applications.values()).some(fits => fits.some(fit => fit.make === make && fit.model === model));
}

export function fiRows(product: CatalogProduct) {
  if (product.vendor !== 'FI Exhaust' || !product.tags.includes('fi-2026')) return [];
  return product.tags.flatMap(tag => {
    const id = /^fi_application_(\d+)$/.exec(tag);
    return id && applications.has(Number(id[1])) ? [Number(id[1])] : [];
  });
}

export function fiVehicles(product: CatalogProduct) {
  return fiRows(product).flatMap(row => applications.get(row) ?? []);
}

export function prepareFiVehicle(product: CatalogProduct): CatalogProduct {
  const tags = product.tags.filter(tag => !/^(car_|make_|model_|fit_)/.test(tag));
  for (const fit of fiVehicles(product)) tags.push('make_' + fit.make, 'model_' + fit.model);
  return { ...product, tags: [...new Set(tags)] };
}

