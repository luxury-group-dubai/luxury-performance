import type { CatalogProduct } from './types';
import { filterProducts, label, supplierOf, suppliers, tagsFor, type Filters } from './taxonomy';
import { novitecHuracanContext, vehicleBackLabel, shopBrandHref, shopPathFilters, vehicleBrowseHref } from './routes';
import { categoryPages, inShopCategory } from './category-pages';
import { prepareBrandCatalogue } from '@/app/preview/shop/brand-catalogue';
import { gintaniModelOptions, vehicleParts } from './vehicle-parts';
import { techartSelection, vehicleBodyMatch } from './techart-fitment';
import { huracanVersion } from './novitec-huracan-fitment';
import { lxpCategoryBySlug, lxpCategoryOf, lxpCategoryScope } from './lxp-categories';

export type ProductCrumb = { label: string; href?: string };

function categoryAt(path: string) {
  return categoryPages.find(item => path === '/categories/' + item.slug);
}

export function sameSiteShopReferrer(referrer: string | null, host: string | null) {
  if (!referrer || !host || !URL.canParse(referrer)) return;
  const url = new URL(referrer);
  if (url.host !== host || !['https:', 'http:'].includes(url.protocol)) return;
  if (url.pathname !== '/collectibles' && url.pathname !== '/in-stock' && !url.pathname.startsWith('/shop/') && !vehicleBackLabel(url.pathname) && !categoryAt(url.pathname)) return;
  return url.pathname + url.search;
}

// Treat incoming navigation context as a suggestion, never as fitment evidence.
export function matchingContext(product: CatalogProduct, from?: string): Filters | undefined {
  if (typeof from !== 'string' || !from || from.length > 1800 || (!from.startsWith('/shop/') && !novitecHuracanContext(from.split('?')[0])) || /[\\\\#]/.test(from)) return;
  const url = new URL(from, 'https://www.luxuryperformance.com');
  const scope = novitecHuracanContext(url.pathname) ?? shopPathFilters(url.pathname);
  if (scope.brand !== supplierOf(product) || scope.view || !scope.model || !scope.make) return;
  const filters: Filters = { ...Object.fromEntries(['generation', 'fit'].flatMap(key => url.searchParams.get(key) ? [[key, url.searchParams.get(key)!]] : [])), ...Object.fromEntries(Object.entries(scope).filter(([, value]) => value !== undefined)) };
  if (!filterProducts([product], filters).length) return;
  const upgrade = lxpCategoryBySlug(url.searchParams.get('upgrade'));
  if (url.searchParams.has('upgrade') && (!upgrade || lxpCategoryOf(product).slug !== upgrade.slug)) return;
  if (upgrade) filters.upgrade = upgrade.slug;
  const selection = techartSelection(filters);
  if (filters.brand === 'techart' && (filters.body || filters.fit) && (!selection?.body || vehicleBodyMatch(product, selection) !== 'allowed')) return;
  return { ...filters, ...Object.fromEntries(['category', 'sort', 'page'].flatMap(key => url.searchParams.get(key) ? [[key, url.searchParams.get(key)!]] : [])) };
}

export function productBreadcrumbs(product: CatalogProduct, from?: string): ProductCrumb[] {
  const brand = supplierOf(product);
  if (brand === 'collectibles') return [{ label: 'Home', href: '/' }, { label: 'LXP Collectibles', href: '/collectibles' }];
  const crumbs: ProductCrumb[] = [{ label: 'SHOP', href: '/shop' }, { label: suppliers.find(item => item.slug === brand)?.name || product.vendor, href: shopBrandHref(brand) }];
  const context = matchingContext(product, from);
  const makes = tagsFor(product, 'make'), models = tagsFor(product, 'model');
  const filters = context || (makes.length === 1 && models.length === 1 ? { brand, make: makes[0], model: models[0] } : undefined);
  if (filters?.make && filters.model) {
    const base = { make: filters.make, model: filters.model };
    if (brand !== 'techart') crumbs.push({ label: label(filters.make), href: shopBrandHref(brand, { make: filters.make }) });
    crumbs.push({ label: label(filters.model), href: shopBrandHref(brand, base) });

  }
  return crumbs;
}

export function productBackLink(product: CatalogProduct, from?: string): ProductCrumb {
  if (product.handle === 'obd-killer-pro') return { label: 'Back to OBD Killer', href: '/tuning/obd-killer' };
  if (from && from.length <= 1800 && !/[\\#]/.test(from)) {
    if (/^\/in-stock(?:\?|$)/.test(from)) return { label: 'Back to in stock', href: from };
    const category = categoryAt(from.split('?')[0]);
    if (category && inShopCategory(product, category.slug)) {
      const make = new URL(from, 'https://www.luxuryperformance.com').searchParams.get('make');
      if (!make || tagsFor(product, 'make').includes(make)) return { label: 'Back to results', href: from };
    }
    const back = vehicleBackLabel(from);
    if (back) {
      const { make, model, body } = shopPathFilters(from);
      const prepared = prepareBrandCatalogue([product]);
      if (make && model) {
        const selected = new URL(from, 'https://www.luxuryperformance.com').searchParams.getAll('version');
        const versions = selected.length ? selected.map(value => value.replaceAll('-', '_')) : [body];
        if (versions.some(version => vehicleParts(prepared, make, model, version).length)
          || (!body && !selected.length && gintaniModelOptions(prepared, make, model).length)) {
          return { label: back, href: from };
        }
      } else if (make && tagsFor(prepared[0], 'make').includes(make)) {
        return { label: back, href: from };
      }
    }
  }
  if (from?.startsWith('/shop/brands/') && !/[\\\\#]/.test(from) && from.length <= 1800) {
    const url = new URL(from, 'https://www.luxuryperformance.com');
    const scope = lxpCategoryScope(url.pathname);
    if (scope && supplierOf(product) !== 'collectibles' && lxpCategoryOf(product).slug === scope.category.slug && filterProducts([product], { make: scope.make }).length) {
      return {
        label: `Back to ${label(scope.make)} ${scope.category.name}`,
        href: vehicleBrowseHref(scope.make, undefined, undefined, scope.category.slug),
      };
    }
  }
  if (from?.startsWith('/shop/capristo/') && from.length <= 1800 && !/[\\\\#]/.test(from)) {
    const url = new URL(from, 'https://www.luxuryperformance.com');
    const scope = novitecHuracanContext(url.pathname) ?? shopPathFilters(url.pathname);
    const upgrade = lxpCategoryBySlug(url.searchParams.get('upgrade'));
    if (scope.make && !scope.model &&
        filterProducts([product], { brand: 'capristo', make: scope.make }).length &&
        (!url.searchParams.has('upgrade') || upgrade?.slug === lxpCategoryOf(product).slug)) {
      return { label: `Back to ${label(scope.make)} models`, href: url.pathname + url.search };
    }
  }
  if (supplierOf(product) === 'collectibles') {
    const href = from && /^\/collectibles(?:\?|$)/.test(from) && !from.includes('\\') ? from : '/collectibles';
    return { label: 'Back to Collectibles', href };
  }
  const context = matchingContext(product, from);
  const huracan = context && huracanVersion(context);
  if (huracan) return { label: `Back to ${huracan.name} parts`, href: shopBrandHref('novitec', context) };
  const crumbs = productBreadcrumbs(product, from);
  const destination = crumbs.at(-1)!;
  return { label: `Back to ${destination.label === 'SHOP' ? 'shop' : destination.label + ' parts'}`, href: context ? shopBrandHref(supplierOf(product), context) : destination.href };
}
