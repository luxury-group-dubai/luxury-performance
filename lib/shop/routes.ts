import type { Filters } from './taxonomy';
import { normalizeNovitecFilters } from './novitec-variants';
import { valvetronicModelKey } from './valvetronic-models';
import { normalizeTechartRoute, parseTechartPath, techartPath } from './techart-routes';
import { lxpCategoryScope } from './lxp-categories';

export type ShopRouteFilters = Filters & { choose?: string; view?: string; stock_group?: string; show?: string };
const slug = (value: string) => encodeURIComponent(value.replaceAll('_', '-'));
const key = (value?: string) => value?.replaceAll('-', '_');
const extraKeys = ['upgrade', 'category', 'sort', 'q', 'fit', 'generation', 'choose', 'view', 'stock_group', 'show', 'page', 'min_price', 'max_price'] as const;
function extras(path: string, filters: ShopRouteFilters, omit: string[] = []) {
  const query = new URLSearchParams();
  for (const name of extraKeys) if (filters[name] && !omit.includes(name)) query.set(name, filters[name]!);
  return path + (query.size ? `?${query}` : '');
}
export function shopBrandHref(brand: string, values: ShopRouteFilters = {}) {
  const filters = normalizeNovitecFilters({ ...values, brand, ...(brand === 'valvetronic' && values.model ? { model: valvetronicModelKey(values.model) } : {}) });
  if (brand === 'techart' && (!filters.make || filters.make === 'porsche')) return extras(techartPath(normalizeTechartRoute(filters), values.choose === '1'), filters, ['fit', 'generation', 'choose']);
  const path = ['/shop', slug(brand), ...(filters.make ? [slug(filters.make)] : []), ...(filters.make && filters.model ? [slug(filters.model)] : []), ...(filters.make && filters.model && filters.body ? [slug(filters.body)] : [])].join('/');
  const submodel = brand === 'novitec' && filters.make === 'lamborghini' && filters.model === 'huracan' && filters.body && filters.submodel;
  return extras(submodel ? `${path}/${slug(submodel)}` : path, { ...values, ...filters });
}
export function vehicleBrowseHref(make?: string, model?: string, body?: string, upgrade?: string) {
  const path = ['/shop/brands', ...(make ? [slug(make)] : []), ...(make && model ? [slug(model)] : []), ...(make && model && body ? [slug(body)] : [])].join('/');
  return withShopUpgrade(path, upgrade);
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
  return '/shop/in-stock' + (query.size ? `?${query}` : '');
}
export function shopPathFilters(pathname: string): ShopRouteFilters {
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] !== 'shop' || !segments[1]) return {};
  if (segments[1] === 'brands' || segments[1] === 'vehicles') return { view: 'vehicles', make: key(segments[2]), model: key(segments[3]), body: key(segments[4]) };
  if (segments[1] === 'in-stock') return { view: 'stock' };
  if (segments[1] === 'search') return {};
  if (segments[1] === 'techart' && segments[2] === 'porsche' && segments[3]) {
    const selection = parseTechartPath(segments[3], segments.slice(4));
    return { brand: 'techart', make: 'porsche', model: key(segments[3]), ...(selection ?? { generation: 'invalid' }) };
  }
  const isHuracan = segments[1] === 'novitec' && segments[2] === 'lamborghini' && segments[3] === 'huracan';
  return { brand: key(segments[1]), make: key(segments[2]), model: key(segments[3]), body: key(segments[4]), ...(isHuracan ? { submodel: key(segments[5]) } : {}) };
}
export function legacyShopHref(values: ShopRouteFilters) {
  if (values.q) return `/shop/search?${new URLSearchParams({ q: values.q })}`;
  if (values.stock === 'in-stock' || values.view === 'stock') return stockBrowseHref(values);
  if (values.brand) return shopBrandHref(values.brand, values);
  if (values.make || values.view === 'vehicles') return vehicleBrowseHref(values.make, values.model, values.body, values.upgrade);
  return '/shop';
}

// Navigation context does not change the product's canonical URL.
export function productHref(handle: string, from?: string) {
  const path = `/products/${handle}`;
  if (!from?.startsWith('/shop/')) return path;
  const query = new URLSearchParams({ from });
  // TECHART 092.100.822.009 uses the Cabrio/Targa base frame, not the Coupé frame.
  const cataloguePath = from.split('?')[0];
  if (
    handle === 'techart-rear-spoiler-iii-for-porsche-911-992-1-092-100-820-009'
    && /^\/shop\/techart\/porsche\/911\/992-2\/targa-4(?:s|-gts)$/.test(cataloguePath)
  ) {
    query.set('variant', '50519182049333');
  }
  return `${path}?${query}`;
}

export function productCardHrefs(handle: string, from?: string) {
  const canonical = productHref(handle);
  if (from && lxpCategoryScope(from.split('?')[0])) return { href: canonical, destination: productHref(handle, from) };
  const source = shopPathFilters(from?.split('?')[0] ?? '');
  if (!source.make || !source.model || !source.brand) return { href: canonical, destination: canonical };
  const destination = productHref(handle, from);

  // Exact Huracán fitment scopes the available SKUs on the server. The Targa
  // spoiler needs its preselected variant even when opened in a new tab.
  const needsFitment = Boolean(source.submodel) || new URLSearchParams(destination.split('?')[1]).has('variant');
  return { href: needsFitment ? destination : canonical, destination };
}
