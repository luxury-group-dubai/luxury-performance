import { carMakes } from './car-makes';
import { lxpCategories } from './lxp-categories';
import { valvetronicModelKey } from './valvetronic-models';
import { vehicleModelKey } from './vehicle-model-key';

const makes = new Set(carMakes);
const programmes = /^\/shop\/(capristo|valvetronic|gintani)\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?(?:\/([a-z0-9-]+))?$/;
const wheelOnly = /^\/shop\/novitec\/ferrari\/(california|ff|monza|portofino)$/;
const ferrariBodies: Record<string, string[]> = {
  '12cilindri': ['coupe', 'spider'], '812': ['gts', 'superfast'],
  f8: ['tributo', 'spider'], sf90: ['stradale', 'spider'],
};

function destination(url: string, params: URLSearchParams) {
  return url + (params.size ? '?' + params : '');
}

function currentFilters(search: URLSearchParams) {
  const params = new URLSearchParams(search);
  params.delete('choose');
  for (const name of params.getAll('category')) {
    const category = lxpCategories.find(item => item.supplierCategories.includes(name));
    if (category && !params.has('upgrade', category.slug)) params.append('upgrade', category.slug);
  }
  params.delete('category');
  return params;
}

// Keep legacy bookmarks and internally generated links on the same destination.
export function retiredShopTarget(path: string, search: URLSearchParams) {
  if (path === '/shop/oem' || path === '/shop/urban') {
    const params = currentFilters(search);
    // The old URBAN catalogue has no stock and no current filter.
    if (path === '/shop/oem') params.set('stock_group', 'used');
    return destination('/in-stock', params);
  }
  const wheels = wheelOnly.exec(path);
  if (wheels) {
    const params = currentFilters(search);
    params.set('supplier', 'novitec');
    return destination('/vehicles/ferrari/' + wheels[1], params);
  }

  const match = programmes.exec(path);
  if (!match) return;
  const [, brand, rawMake, rawModel, body] = match;
  const make = rawMake.replaceAll('-', '_');
  if (!makes.has(make)) return;
  const params = currentFilters(search);
  params.set('make', make);
  if (!rawModel) return destination('/brands/' + brand, params);

  const key = rawModel.replaceAll('-', '_');
  const model = vehicleModelKey(make, brand === 'valvetronic' ? valvetronicModelKey(key) : key);
  const fit = params.get('fit');
  const generation = params.get('generation');
  // Porsche generation-only bookmarks need the vehicle page's generation filter.
  if (!body && !fit && generation && make === 'porsche' && ['911', 'cayenne'].includes(model)) {
    params.delete('make');
    params.set('generation', generation.replaceAll('_', '-'));
    params.set('supplier', brand);
    return destination('/vehicles/porsche/' + model, params);
  }
  params.delete('fit');
  params.delete('generation');
  params.set('model', make + '-' + model);
  if (fit) params.set('version', fit);
  if (body) {
    if (make !== 'ferrari' || brand === 'gintani' || !Object.hasOwn(ferrariBodies, model) ||
        !ferrariBodies[model].includes(body) || (brand === 'valvetronic' && model === '12cilindri')) return;
    // Some identical product sets have no version control on the brand page.
    // The vehicle catalogue can still carry a confirmed body and supplier.
    if (model === '12cilindri' || (brand === 'valvetronic' && model !== 'sf90')) {
      params.delete('make');
      params.delete('model');
      params.set('version', body);
      params.set('supplier', brand);
      return destination('/vehicles/ferrari/' + model, params);
    }
    if (brand === 'capristo' && model === '812' && body === 'superfast') {
      const versions = ['812_superfast_with_opf', '812_superfast_without_opf'];
      const selected = fit && versions.includes(fit) ? [fit] : versions;
      params.delete('version');
      for (const value of selected) params.append('version', value);
    } else if (brand === 'capristo') {
      params.set('version', model + '_' + body.replaceAll('-', '_'));
    }
    // Valvetronic lists one SF90 system without confirmed body-specific options.
  }
  return destination('/brands/' + brand, params);
}
