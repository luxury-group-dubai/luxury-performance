import { fiPorscheFits } from './fi-porsche';
import { capristoProductFitments } from './capristo-fitment';
import { supplierOf, techartFitKeys } from './taxonomy';
import { cayenneOptions } from './techart-cayenne';
import { techartSelection, vehicleBodyMatch, vehicleOptions } from './techart-fitment';
import type { CatalogProduct } from './types';
import { valvetronicProductFitments } from './valvetronic-fitment';

import type { CatalogueFitments, Application } from './catalogue-fitments';
export type PorscheFitments = CatalogueFitments;

const slug = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Catalogue placement only. Both suppliers list the 992 family, so confirm
// the car's exact specification before ordering either exhaust.
export function needs992Confirmation(model: string, handle: string) {
  return model === '911' && (handle === 'gintani-porsche-992-gt3-gt3rs'
    || handle === 'porsche-992-gt3-valved-sport-exhaust-system');
}

// CAPRISTO lists the 958 as 92A and the third generation as PO536.
// Keep the published trim/body restrictions. An engine family alone cannot
// establish that a complete exhaust also fits the facelift.
// https://www.capristo.de/for-536-cayenne-v6/?lang=en
// https://www.capristo.de/for-536-cayenne-v8/?lang=en
const cayenneE31 = new Set(['009', '011', '012', '013', '017', '029', '030', '031', '032',
  '033', '034', '037', '038', '039', '040'].map(code => 'capristo-02po07703' + code));

const groupedCayenneDownpipes = 'capristo-porsche-cayenne-po536-sport-downpipes';

// These single-turbo downpipes are also listed by a dealer for E3 II.
// https://www.wydechowe.pl/porsche-3-0-e3-ii-cayenne-e-hybrid-s-e-hybrid
export function needsCayenneConfirmation(model: string, handle: string) {
  return model === 'cayenne' && (handle === groupedCayenneDownpipes || handle === 'capristo-02po07703013' || handle === 'capristo-02po07703033');
}

export function porscheFitments(products: CatalogProduct[], model: string): PorscheFitments {
  const byHandle: PorscheFitments['byHandle'] = {};
  const options: PorscheFitments['options'] = { generation: [], version: [], body_style: [] };
  function add(product: CatalogProduct, generation?: string, version?: string, body_style?: string) {
    const names = { generation, version, body_style };
    const application: Application = {};
    for (const field of Object.keys(names) as (keyof Application)[]) {
      const name = names[field];
      if (!name) continue;
      const key = slug(name);
      application[field] = key;
      if (!options[field].some(item => item.slug === key)) options[field].push({ slug: key, name });
    }
    const rows = byHandle[product.handle] ??= [];
    // Distinct factory exhaust layouts can resolve to the same catalogue trim.
    if (!rows.some(row => row.generation === application.generation && row.version === application.version
      && row.body_style === application.body_style)) rows.push(application);
  }

  // Use the TECHART picker's actual lineup and its body-specific approvals.
  // A shared tag (e.g. GT3 RS / S/T) cannot establish both applications.
  const techart = products.filter(p => supplierOf(p) === 'techart');
  const lineup = model === '911' ? vehicleOptions(techart) : model === 'cayenne' ? cayenneOptions(techart) : [];
  for (const gen of lineup) for (const body of gen.bodies) for (const choice of body.choices) {
    const selection = techartSelection({ brand: 'techart', model, fit: choice.fit, body: body.key });
    if (!selection) continue;
    const tags = techartFitKeys(choice.fit, body.key).map(key => 'fit_' + key);
    for (const product of techart) {
      if (!tags.some(tag => product.tags.includes(tag)) || vehicleBodyMatch(product, selection) !== 'allowed') continue;
      add(product, gen.name, choice.name, body.key === 'coupe' ? 'Coupé' : body.name);
    }
  }

  for (const product of products) {
    const brand = supplierOf(product);
    if (brand === 'fi-exhaust') {
      for (const fit of fiPorscheFits(product)) add(product, ...fit);
      continue;
    }
    if (needs992Confirmation(model, product.handle)) {
      for (const generation of ['992.1', '992.2']) {
        for (const version of ['GT3', 'GT3 RS']) add(product, generation, version, 'Coupé');
      }
      continue;
    }
    const fits = brand === 'capristo' ? capristoProductFitments(product, 'porsche', model)
      : brand === 'valvetronic' ? valvetronicProductFitments(product, 'porsche', model) : [];
    for (const fit of fits) {
      if (model === 'cayenne' && fit.generation === '92a') {
        // CAPRISTO 017-series Turbo and GTS entries also have unsuffixed tags.
        const original = fit.key.endsWith('_vor_facelift') || product.handle === 'capristo-02po01703001'
          || product.handle === 'capristo-02po01703003'
          || product.handle === 'capristo-porsche-cayenne-92a-gts-rear-muffler'
          || (product.handle === 'capristo-porsche-cayenne-92a-turbo-rear-muffler' && fit.key === '92a_turbo');
        const facelift = !original && fit.key.endsWith('_facelift');
        if (original || facelift) {
          add(product, original ? 'E2.1' : 'E2.2', fit.version.replace(/ (Pre-facelift|Facelift)$/, ''), 'SUV');
        }
        continue;
      }
      // Some entries specify a phase only in the version. Never assume one for an unqualified 992.
      const phase = fit.version.match(/ \((99[127]\.[12])\)$/);
      let name = fit.version.replace(/ \(99[127]\.[12]\)$/, '').replace(/ With(?:out)? OPF$/i, '')
        .replace(/ (Coupe|Coupé|Cabriolet|SUV|Singlepipe)$/i, '').replace(/^(.+) \1$/i, '$1');
      name = name.replace(/^GTS 4 0$/, 'GTS 4.0');
      if (model === 'boxster' || model === 'cayman') name = name.replace(/^(Boxster|Cayman) /, '');
      if (model === '718') name = name.replace(/^GT4$/, 'Cayman GT4').replace(/^Spyder$/, 'Boxster Spyder');
      const style = /\bCoup[eé]\b/i.test(fit.version) ? 'Coupé' : /\bCabriolet\b/i.test(fit.version) ? 'Cabriolet'
        : /^Targa\b/.test(fit.version) ? 'Targa' : /\bSUV\b/i.test(fit.version) ? 'SUV' : undefined;
      if (model === 'cayenne' && fit.generation === 'po536') {
        if (cayenneE31.has(product.handle) || product.handle.startsWith('capristo-porsche-cayenne-po536-')) {
          if (name === 'Turbo Gt') name = 'Turbo GT';
          const body = name === 'Turbo GT' ? 'Coupé' : style ?? (fit.version === name + ' ' + name ? 'SUV' : undefined);
          add(product, 'E3.1', name, body);
          if (name === 'Cayenne' && needsCayenneConfirmation(model, product.handle)) {
            add(product, 'E3.2', name, body);
          }
        }
        continue;
      }
      add(product, phase?.[1] ?? fit.generationLabel, /^(Standard|EURO [0-9])$/.test(name) ? undefined : name, style);
    }
  }
  for (const values of Object.values(options)) {
    values.sort((a,b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
  }
  const broad = options.generation.find(item => item.slug === '992');
  if (broad) broad.name = '992 (phase unspecified)';
  return { options, byHandle };
}

