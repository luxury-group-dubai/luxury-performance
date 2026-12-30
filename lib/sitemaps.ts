import { prepareBrandCatalogue } from '@/app/preview/shop/brand-catalogue';
import { getStockGroups } from '@/app/shop/stock-groups';
import tuningMakes from '@/app/tuning/packages.json';
import { newsArticles } from './news';
import { categoryHref, categoryPages, inShopCategory } from './shop/category-pages';
import { policyDefinitions } from './shop/policies';
import { shopPathFilters } from './shop/routes';
import { getCatalog } from './shop/storefront';
import { filterProducts, inStockShopPath, supplierOf } from './shop/taxonomy';
import type { CatalogProduct } from './shop/types';
import { eligiblePart, matchesVehicleModel } from './shop/vehicle-parts';
import { filterZacoeKits } from './shop/zacoe-range';
import { cataloguePaths } from './sitemap-catalogue';
import { brandDates, editorialDates, latestDate, productDate } from './sitemap-dates';
import { enabledGroups, urlSet, type SitemapEntry, type SitemapGroup } from './sitemap-xml';

function editorial(path: string): SitemapEntry {
  return { path, modified: editorialDates[path] };
}

async function pages(products: CatalogProduct[], live: boolean) {
  const pages = ['/', '/about', '/contact', '/novitec-12cilindri-n-largo'].map(editorial);
  for (const path of ['/tuning', '/tuning/obd-killer', ...tuningMakes.map(make => '/tuning/' + make.slug)]) {
    pages.push({ path, modified: '2026-12-21' }); // Tuning package and engine grouping launch
  }
  for (const { slug } of policyDefinitions) pages.push(editorial('/policies/' + slug));
  if (live) {
    pages.push({ path: '/shop', modified: latestDate(products, editorialDates['/shop']) });
    pages.push({ path: '/collectibles', modified: latestDate(products.filter(p => supplierOf(p) === 'collectibles'), editorialDates['/collectibles']) });
    const stock = await getStockGroups(products);
    pages.push({
      path: inStockShopPath,
      modified: latestDate([...stock.stockProducts, ...stock.usedStockProducts], editorialDates[inStockShopPath]),
    });
  }
  return pages;
}

function directoryEntries(group: 'vehicles' | 'brands', products: CatalogProduct[]) {
  const prepared = prepareBrandCatalogue(products);
  const paths = cataloguePaths(prepared);
  const entries: SitemapEntry[] = [];
  for (const path of paths) {
    const vehicle = path === '/vehicles' || path.startsWith('/vehicles/');
    if (vehicle !== (group === 'vehicles')) continue;
    if (path === '/vehicles' || path === '/brands') {
      entries.push(editorial(path));
      continue;
    }
    // Supplier-specific fitment pages still under /shop belong with their brand.
    const scope = shopPathFilters(path.replace(/^\/brands\//, '/shop/'));
    if (scope.brand === 'techart') {
      scope.make = 'porsche';
      scope.model = path.split('/')[3];
    }
    let matches: CatalogProduct[];
    if (vehicle && scope.make && scope.model) {
      const { make, model } = scope;
      matches = prepared.filter(p => eligiblePart(p) && matchesVehicleModel(p, make, model));
    } else if (scope.brand === 'zacoe') {
      const [, , , make = '', model = ''] = path.split('/');
      const handles = new Set(filterZacoeKits({ make, model, type: '' }).map(kit => kit.handle));
      matches = prepared.filter(p => handles.has(p.handle));
    } else {
      matches = filterProducts(prepared, scope);
    }
    const contentDate = path.startsWith('/brands/') && scope.brand ? brandDates[scope.brand] : undefined;
    entries.push({ path, modified: latestDate(matches, contentDate ?? '2026-12-21') });
  }
  return entries;
}

export async function sitemapResponse(group: SitemapGroup) {
  const live = process.env.SHOP_SEO_LIVE === 'true';
  if (!enabledGroups(live).includes(group)) return new Response(null, { status: 404 });
  if (group === 'news') {
    return urlSet(['/news', ...(live ? ['/news/archive', ...newsArticles.map(item => '/news/' + item.slug)] : [])].map(editorial));
  }
  const products = live ? await getCatalog('sitemap') : [];
  if (live && !products.length) throw new Error('Cannot publish a sitemap with an empty catalogue.');
  switch (group) {
    case 'pages':
      return urlSet(await pages(products, live));
    case 'products':
      return urlSet(products.map(product => ({ path: '/products/' + product.handle, modified: productDate(product) })));
    case 'categories':
      return urlSet([editorial('/categories'), ...categoryPages.map(({ slug }) => ({
        path: categoryHref(slug),
        modified: latestDate(products.filter(p => inShopCategory(p, slug)), editorialDates['/categories']),
      }))]);
    default:
      return urlSet(directoryEntries(group, products));
  }
}
