import { retiredShopTarget } from './retired-shop';
import { label, type Filters } from './taxonomy';
import { vehicleModelKey } from './vehicle-model-key';
import { hasNovitecProgramme, hasNovitecLamborghiniPage, normalizeNovitecFilters, novitecListedVariants } from './novitec-variants';
import { valvetronicModelKey } from './valvetronic-models';
import { normalizeTechartRoute, parseTechartPath, techartPath } from './techart-routes';
import { zacoeBrandPath } from './zacoe-range';

export type ShopRouteFilters = Filters & { choose?: string; view?: string; stock_group?: string; show?: string };
const slug = (value: string) => encodeURIComponent(value.replaceAll('_', '-'));
const key = (value?: string) => value?.replaceAll('-', '_');
const extraKeys = ['upgrade', 'category', 'sort', 'q', 'fit', 'generation', 'choose', 'view', 'stock_group', 'show', 'page', 'min_price', 'max_price'] as const;
export function carBrandPath(make: string) {
  return `/vehicles/${slug(make)}`;
}

function brandHrefWithFilters(path: string, filters: ShopRouteFilters, omit: string[] = []) {
  const query = new URLSearchParams();
  for (const name of extraKeys) if (filters[name] && !omit.includes(name)) query.set(name, filters[name]!);
  const retired = retiredShopTarget(path, query);
  if (retired) return retired;
  return (brandDirectoryPath(path, query) ?? path) + (query.size ? `?${query}` : '');
}

// Only these shop directories have an equivalent standalone catalogue.
// Make/model selectors for other suppliers still have their own fitment context.
const brandDirectories = new Set([
  '/shop/novitec', '/shop/novitec/ferrari', '/shop/novitec/lamborghini',
  '/shop/capristo', '/shop/gintani', '/shop/valvetronic', '/shop/fi-exhaust', '/shop/zacoe',
]);

export function brandDirectoryPath(path: string, params?: URLSearchParams) {
  if (!brandDirectories.has(path)) return;
  // Old selector states such as CAPRISTO accessories have no equivalent in the new finder.
  if (params && ['q', 'category', 'fit', 'generation', 'choose', 'view', 'stock_group', 'show',
    'make', 'model', 'body', 'submodel', 'min_price', 'max_price'].some(key => params.has(key))) return;
  return path.replace('/shop/', '/brands/');
}

export function shopBrandHref(brand: string, values: ShopRouteFilters = {}) {
  if (brand === 'collectibles') return brandHrefWithFilters('/collectibles', { category: values.category });
  if (brand === 'zacoe') return brandHrefWithFilters(zacoeBrandPath(values.make, values.model), values);
  const filters = normalizeNovitecFilters({ ...values, brand, ...(brand === 'valvetronic' && values.model ? { model: valvetronicModelKey(values.model) } : {}) });
  if (brand === 'techart' && (!filters.make || filters.make === 'porsche')) return brandHrefWithFilters(techartPath(normalizeTechartRoute(filters), values.choose === '1'), filters, ['fit', 'generation', 'choose']);
  const path = ['/shop', slug(brand), ...(filters.make ? [slug(filters.make)] : []), ...(filters.make && filters.model ? [slug(filters.model)] : []), ...(filters.make && filters.model && filters.body ? [slug(filters.body)] : [])].join('/');
  const submodel = brand === 'novitec' && filters.make === 'lamborghini' && filters.model === 'huracan' && filters.body && filters.submodel;
  return brandHrefWithFilters(submodel ? `${path}/${slug(submodel)}` : path, { ...values, ...filters });
}
// Special editions outside the model directory still use their supplier's route.
export function isCombinedVehicle(make?: string, model?: string, body?: string) {
  return !!make && !!model && (!body || novitecListedVariants(make, model).some(v => v.key === body));
}

export function vehicleBackLabel(href?: string) {
  if (!href) return;
  const path = href.split(/[?#]/, 1)[0];
  if (!path || !/^\/vehicles(?:\/[a-z0-9-]+){1,3}$/.test(path)) return;
  const { make, model, body } = shopPathFilters(href);
  if (!make) return;
  if (!model) return 'Back to ' + label(make);
  const version = body && novitecListedVariants(make, model).find(v => v.key === body);
  return 'Back to ' + (version ? version.name : label(make)) + ' parts';
}

export function vehicleBrowseHref(make?: string, model?: string, body?: string, upgrade?: string) {
  const base = make ? carBrandPath(make) : '/vehicles';
  if (make && model) model = vehicleModelKey(make, model);
  const path = make && model ? base + '/' + slug(model) : base;
  const params = new URLSearchParams();
  if (make && model && body) params.set('version', body.replaceAll('_', '-'));
  if (upgrade) params.set('upgrade', upgrade);
  return path + (params.size ? '?' + params : '');
}
export function supplierVehicleHref(supplier: string, make: string, model: string, body?: string, upgrade?: string, submodel?: string) {
  if (supplier === 'zacoe') return shopBrandHref('zacoe', { make, model });
  if (supplier === 'novitec' && hasNovitecProgramme(make, model, body, submodel)) {
    const path = [make, model, body, submodel].filter((s): s is string => !!s).map(slug).join('/');
    return withShopUpgrade('/brands/novitec/' + path, upgrade);
  }
  const href = vehicleBrowseHref(make, model, body, upgrade);
  return href + (href.includes('?') ? '&' : '?') + 'supplier=' + encodeURIComponent(supplier);
}

// Product links use the same catalogue as the vehicle and brand finders.
export function productModelHref(brand: string, make: string, model: string) {
  if (brand === 'techart' && make === 'porsche' && ['911', 'cayenne'].includes(model)) {
    return '/brands/techart/' + model;
  }
  return supplierVehicleHref(brand, make, model);
}

export function withShopUpgrade(href: string, upgrade?: string) {
  if (!upgrade) return href;
  const [path, query] = href.split('?');
  const params = new URLSearchParams(query);
  params.set('upgrade', upgrade);
  return `${path}?${params}`;
}
export function stockBrowseHref(values: ShopRouteFilters = {}) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(values)) if (value && !['view', 'stock'].includes(name)) query.set(name, value);
  return '/in-stock' + (query.size ? `?${query}` : '');
}
export function shopPathFilters(href: string): ShopRouteFilters {
  const [pathname, search] = href.split('#', 1)[0].split('?');
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] === 'in-stock') return { view: 'stock' };
  if (segments[0] === 'vehicles' || (segments[0] === 'shop' && ['brands', 'vehicles'].includes(segments[1]))) {
    const [, make, model, body] = segments.slice(segments[0] === 'shop' ? 1 : 0);
    const versions = new URLSearchParams(search).getAll('version');
    return { view: 'vehicles', make: key(make), model: key(model), body: key(body ?? (versions.length === 1 ? versions[0] : undefined)) };
  }
  if (segments[0] !== 'shop' || !segments[1]) return {};
  if (segments[1] === 'in-stock') return { view: 'stock' };
  if (segments[1] === 'search') return {};
  if (segments[1] === 'techart' && segments[2] === 'porsche' && segments[3]) {
    const selection = parseTechartPath(segments[3], segments.slice(4));
    return { brand: 'techart', make: 'porsche', model: key(segments[3]), ...(selection ?? { generation: 'invalid' }) };
  }
  const isHuracan = segments[1] === 'novitec' && segments[2] === 'lamborghini' && segments[3] === 'huracan';
  return { brand: segments[1] === 'fi-exhaust' ? segments[1] : key(segments[1]), make: key(segments[2]), model: key(segments[3]), body: key(segments[4]), ...(isHuracan ? { submodel: key(segments[5]) } : {}) };
}
export function legacyShopHref(values: ShopRouteFilters) {
  if (values.q) return `/search?${new URLSearchParams({ q: values.q })}`;
  if (values.stock === 'in-stock' || values.view === 'stock') return stockBrowseHref(values);
  if (values.brand) return shopBrandHref(values.brand, values);
  if (values.make || values.view === 'vehicles') return vehicleBrowseHref(values.make, values.model, values.body, values.upgrade);
  return '/shop';
}

// Navigation context does not change the product's canonical URL.
export function novitecFitmentContext(source: string): ShopRouteFilters | undefined {
  const path = source.split('?')[0];
  const edition = /^\/brands\/novitec\/ferrari\/812\/(competizione(?:-a)?)$/.exec(path);
  if (edition) return { brand: 'novitec', make: 'ferrari', model: '812', body: key(edition[1]) };
  if (path === '/vehicles/ferrari/812') {
    const versions = new URLSearchParams(source.split('?')[1]).getAll('version');
    if (versions.length && versions.every(v => v === 'competizione' || v === 'competizione-a')) {
      return { brand: 'novitec', make: 'ferrari', model: '812', body: key(versions[0]) };
    }
  }
  const match = /^\/brands\/novitec\/lamborghini\/huracan\/([a-z-]+)\/([a-z-]+)$/.exec(path);
  if (!match) return;
  const body = key(match[1]), submodel = key(match[2]);
  if (hasNovitecLamborghiniPage('huracan', body, submodel)) {
    return { brand: 'novitec', make: 'lamborghini', model: 'huracan', body, submodel };
  }
}

export function productHref(handle: string, from?: string) {
  const path = `/products/${handle}`;
  if (!from) return path;
  const sourcePath = from.split(/[?#]/, 1)[0];
  if (novitecFitmentContext(from)) {
    const fitment = sourcePath === '/vehicles/ferrari/812' ? from.split('#')[0] : sourcePath;
    return path + '?' + new URLSearchParams({ fitment });
  }
  if (!from.startsWith('/shop/')) return path;
  const query = new URLSearchParams();
  // TECHART 092.100.822.009 uses the Cabrio/Targa base frame, not the Coupé frame.
  const cataloguePath = sourcePath;
  if (
    handle === 'techart-rear-spoiler-iii-for-porsche-911-992-1-092-100-820-009'
    && /^\/shop\/techart\/porsche\/911\/992-2\/targa-4(?:s|-gts)$/.test(cataloguePath)
  ) {
    query.set('variant', '50519182049333');
  }
  const scope = shopPathFilters(cataloguePath);
  const source = new URL(from, 'https://www.luxuryperformance.com');
  if (scope.submodel || (scope.brand === 'capristo' && scope.model)) {
    const fitment = new URLSearchParams();
    for (const key of ['fit', 'generation']) {
      const value = source.searchParams.get(key);
      if (value) fitment.set(key, value);
    }
    if (scope.submodel || fitment.size) {
      query.set('fitment', cataloguePath + (fitment.size ? `?${fitment}` : ''));
    }
  }
  return path + (query.size ? `?${query}` : '');
}
