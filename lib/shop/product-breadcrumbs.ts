import type { CatalogProduct } from './types';
import { filterProducts, label, supplierOf, suppliers, tagsFor, type Filters } from './taxonomy';
import { novitecHuracanContext, vehicleBackLabel, productModelHref, shopPathFilters, supplierVehicleHref, vehicleBrowseHref } from './routes';
import { catalogueSource } from './product-return';
import { zacoeBrandPath, zacoeModel } from './zacoe-range';
import { isUsedPart } from './used-parts';
import { normalizeNovitecFilters } from './novitec-variants';
import { categoryPages, inShopCategory } from './category-pages';
import { prepareBrandCatalogue } from '@/app/preview/shop/brand-catalogue';
import { gintaniModelOptions, vehicleParts } from './vehicle-parts';
import { techartTrimSlug } from './techart-routes';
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
  if (!catalogueSource(url.pathname) && !url.pathname.startsWith('/shop/')) return;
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

export function productBreadcrumbs(product: CatalogProduct, from?: string, verifiedModels?: { name: string; href: string }[]): ProductCrumb[] {
  const brand = supplierOf(product);
  if (brand === 'collectibles') return [{ label: 'Home', href: '/' }, { label: 'LXP Collectibles', href: '/collectibles' }];
  if (brand === 'urban' || brand === 'oem') return [{ label: 'SHOP', href: '/shop' }];
  const crumbs: ProductCrumb[] = [{ label: 'SHOP', href: '/shop' }, { label: suppliers.find(item => item.slug === brand)?.name || product.vendor, href: '/brands/' + brand }];
  if (brand === 'zacoe') {
    const make = tagsFor(product, 'make')[0];
    const model = zacoeModel(make || '', tagsFor(product, 'model')[0] || '');
    if (model) crumbs.push({ label: model.makeName, href: zacoeBrandPath(model.make) },
      { label: model.modelName, href: zacoeBrandPath(model.make, model.model) });
    return crumbs;
  }
  if (verifiedModels) {
    if (verifiedModels.length === 1) {
      const [model] = verifiedModels;
      crumbs.push({ label: model.name, href: model.href });
    }
    return crumbs;
  }
  const context = matchingContext(product, from);
  const makes = tagsFor(product, 'make'), models = tagsFor(product, 'model');
  const filters = context || (makes.length === 1 && models.length === 1 ? { brand, make: makes[0], model: models[0] } : undefined);
  if (filters?.make && filters.model) {
    const { make, model } = filters;
    const family = normalizeNovitecFilters({ brand, make, model }).model ?? model;
    if (brand !== 'techart') crumbs.push({ label: label(make), href: vehicleBrowseHref(make) });
    crumbs.push({ label: label(family), href: productModelHref(brand, make, family) });
  }
  return crumbs;
}

export function productBackLink(product: CatalogProduct, from?: string, models?: { name: string; href: string }[]): ProductCrumb {
  if (product.handle === 'obd-killer-pro') return { label: 'Back to OBD Killer', href: '/tuning/obd-killer' };
  if (typeof from !== 'string') from = undefined;
  if (from && from.length <= 1800 && !/[\\#]/.test(from)) {
    if (/^\/in-stock(?:\?|$)/.test(from)) return { label: 'Back to in stock', href: from };
    const path = from.split('?')[0];
    if (path === '/shop' || path === '/search') return { label: path === '/shop' ? 'Back to shop' : 'Back to results', href: from };
    const brand = supplierOf(product);
    if (path.startsWith('/brands/') && catalogueSource(path) && path.split('/')[2] === brand) {
      if (brand === 'zacoe') {
        const [, , , make, model] = path.split('/');
        const scope = model && zacoeModel(make || '', model);
        if ((!make || tagsFor(product, 'make').includes(make)) && (!model || (scope && tagsFor(product, 'model').includes(scope.tag)))) {
          return { label: 'Back to ' + (scope ? scope.modelName + ' parts' : make ? label(make) + ' parts' : 'ZACOE'), href: from };
        }
      } else {
        const name = suppliers.find(item => item.slug === brand)?.name ?? product.vendor;
        return { label: 'Back to ' + name, href: from };
      }
    }
    const category = categoryAt(path);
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
      const query = new URLSearchParams({ make: scope.make });
      if (upgrade) query.set('upgrade', upgrade.slug);
      return { label: 'Back to ' + label(scope.make) + ' parts', href: '/brands/capristo?' + query + '#parts' };
    }
  }
  if (supplierOf(product) === 'collectibles') {
    const href = from && /^\/collectibles(?:\?|$)/.test(from) && !from.includes('\\') ? from : '/collectibles';
    return { label: 'Back to Collectibles', href };
  }
  const brand = supplierOf(product);
  if (isUsedPart(product) || brand === 'urban') return { label: 'Back to in stock', href: '/in-stock' };
  if (brand === 'oem') return { label: 'Back to shop', href: '/shop' };

  // Old shared links can have a verified /shop/... context. Translate the
  // selection, but never point the shopper back at the retired picker.
  const context = matchingContext(product, from);
  if (context?.make && context.model) {
    const { make, model, body, submodel, upgrade, sort, page } = context;
    const href = brand === 'novitec' ? supplierVehicleHref(brand, make, model, body, upgrade, submodel)
      : productModelHref(brand, make, model);
    const url = new URL(href, 'https://www.luxuryperformance.com');
    if (upgrade) url.searchParams.set('upgrade', upgrade);
    else if (context.category) {
      const category = lxpCategoryOf(product);
      if (category.supplierCategories.includes(context.category)) url.searchParams.set('upgrade', category.slug);
    }
    if (sort) url.searchParams.set('sort', sort);
    if (page) url.searchParams.set('page', page);
    if (brand === 'techart') {
      if (context.generation) url.searchParams.set('generation', context.generation.replaceAll('_', '-'));
      if (context.fit) url.searchParams.set('version', techartTrimSlug(context.fit));
      if (body) url.searchParams.set('body_style', body);
    }
    const name = huracanVersion(context)?.name ?? label(model);
    return { label: 'Back to ' + name + ' parts', href: url.pathname + url.search };
  }
  const crumbs = productBreadcrumbs(product, undefined, models);
  const destination = crumbs.at(-1)!;
  return { label: 'Back to ' + destination.label + (crumbs.length > 2 ? ' parts' : ''), href: destination.href };
}
