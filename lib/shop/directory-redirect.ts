import { retiredShopTarget } from './retired-shop';
import { carMakes } from './car-makes';
import { lxpCategoryBySlug, lxpCategoryScope } from './lxp-categories';
import { brandDirectoryPath, isCombinedVehicle, shopPathFilters, supplierVehicleHref, vehicleBrowseHref } from './routes';
import { hasNovitecProgramme } from './novitec-variants';
import { techartRedirect } from './techart-routes';

const legacyMakes = new Set(carMakes);

// By Vehicle uses a single catalogue. Supplier-specific TECHART paths stay separate.
const porscheGenerations: Record<string, string[]> = {
  '911': ['997_1', '997_2', '991_1', '991_2', '992', '992_1', '992_2'],
  cayenne: ['92a', 'po536', 'e2_1', 'e2_2', 'e3_1', 'e3_2'],
  '718': ['982'], boxster: ['987_1', '987_2', '981', '982'], cayman: ['987_1', '987_2', '981', '982'],
  macan: ['95b'], panamera: ['970', '971'],
};

function porscheGeneration(make?: string, model?: string, body?: string) {
  return make === 'porsche' && model && body && Object.hasOwn(porscheGenerations, model) && porscheGenerations[model].includes(body);
}

function vehicleTarget(make: string, model: string | undefined, body: string | undefined, params: URLSearchParams) {
  if (!model && params.get('upgrade') === 'accessories' && ['ferrari', 'lamborghini'].includes(make)) {
    params.delete('upgrade');
    params.set('make', make);
    return '/categories/accessories?' + params;
  }
  if (body && porscheGeneration(make, model, body)) {
    params.set('generation', body.replaceAll('_', '-'));
    return vehicleBrowseHref(make, model) + '?' + params;
  }
  const target = vehicleBrowseHref(make, model, body);
  // The previous path scoped the whole catalogue to one version. Keep other
  // filters (including repeated categories) without widening that fitment.
  if (model && body) params.delete('version');
  return target + (params.size ? (target.includes('?') ? '&' : '?') + params : '');
}

export function directoryRedirect(path: string, search: URLSearchParams) {
  if (path.startsWith('/vehicles/')) {
    if (!/^\/vehicles\/[a-z0-9-]+\/[a-z0-9_-]+\/[a-z0-9_-]+$/.test(path)) return;
    const { make, model, body } = shopPathFilters(path);
    if (make && model && body && (isCombinedVehicle(make, model, body) || porscheGeneration(make, model, body))) {
      return vehicleTarget(make, model, body, new URLSearchParams(search));
    }
    return;
  }
  const destination = (pathname: string, params = search) => pathname + (params.size ? '?' + params : '');
  if (['/partners/urban', '/upgrades/urban', '/brands/urban'].includes(path)) {
    const params = new URLSearchParams(search);
    params.set('stock_group', 'urban');
    return destination('/in-stock', params);
  }
  const retired = retiredShopTarget(path, search);
  if (retired) return retired;
  const directory = brandDirectoryPath(path, search);
  if (directory) return destination(directory);
  // Keep legacy selectors on their existing page when the catalogue cannot apply their filters.
  if (/^\/shop\/novitec\/(?:(?:ferrari|lamborghini|mclaren|rolls-royce)\/[\w-]+(?:\/[\w-]+)?|lamborghini\/huracan\/[\w-]+\/[\w-]+)$/.test(path)
    && !['category', 'q', 'choose', 'fit', 'body', 'show'].some(key => search.get(key))) {
    const { make, model, body, submodel } = shopPathFilters(path);
    if (make && model && hasNovitecProgramme(make, model, body, submodel)) {
      return destination(supplierVehicleHref('novitec', make, model, body, undefined, submodel));
    }
  }
  const techart = techartRedirect(path, search);
  if (techart) return techart;
  if (path.startsWith('/partners/novitec/stories/')) return;
  if (/^\/(?:partners|upgrades)(?:\/|$)/.test(path)) {
    return destination(path.replace(/^\/(?:partners|upgrades)/, '/brands'));
  }
  if (path === '/shop/collectibles' || (path === '/shop' && search.get('brand') === 'collectibles')) {
    const params = new URLSearchParams(search);
    params.delete('brand');
    return destination('/collectibles', params);
  }
  if (path === '/shop/in-stock') return destination('/in-stock');
  const shop = path === '/shop' && !search.get('q');
  if (shop && (search.get('stock') === 'in-stock' || search.get('view') === 'stock')) {
    const params = new URLSearchParams(search);
    params.delete('view');
    params.delete('stock');
    return destination('/in-stock', params);
  }
  if (path === '/shop/vehicles' || path === '/shop/brands' ||
      (shop && !search.get('brand') && (search.has('make') || search.get('view') === 'vehicles'))) {
    const params = new URLSearchParams(search);
    params.delete('view');
    const [make, model, body] = ['make', 'model', 'body'].map(key => {
      const value = params.get(key);
      params.delete(key);
      return value && /^[a-z0-9_-]+$/.test(value) ? value.replaceAll('-', '_') : undefined;
    });
    if (make) return vehicleTarget(make, model, body, params);
    const category = lxpCategoryBySlug(params.get('upgrade'));
    if (!category) return destination('/vehicles', params);
    params.delete('upgrade');
    return destination('/categories/' + category.slug, params);
  }

  // Historical category pages used /shop/brands/MAKE/upgrades/CATEGORY.
  const category = lxpCategoryScope(path.replace(/^\/shop\/vehicles\//, '/shop/brands/'));
  if (category) {
    const params = new URLSearchParams(search);
    const model = params.get('model');
    params.delete('model');
    params.set('upgrade', category.category.slug);
    return vehicleTarget(category.make, model && /^[a-z0-9_-]+$/.test(model) ? model : undefined, undefined, params);
  }
  const vehicle = /^\/(brands|shop\/(?:brands|vehicles))\/([a-z0-9_-]+)(?:\/([a-z0-9_-]+)(?:\/([a-z0-9_-]+))?)?$/.exec(path);
  if (!vehicle) return;
  const [legacyMake, model, body] = vehicle.slice(2).map(segment => segment?.replaceAll('-', '_'));
  const make = legacyMake === 'mercedes_benz' ? 'mercedes' : legacyMake;
  if (vehicle[1] === 'brands' && !legacyMakes.has(make)) return;
  return vehicleTarget(make, model, body, new URLSearchParams(search));
}
