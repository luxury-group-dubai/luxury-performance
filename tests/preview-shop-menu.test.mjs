import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import * as icons from '../components/icons.ts';
import { hasHeaderOverlay } from '../lib/brand-hero-images.ts';

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const modules = new Map();
function load(path) {
  if (path.endsWith('.webp')) return '/preview.webp';
  if (path.endsWith('brand-artwork')) return { BrandArtwork: ({ brand }) => React.createElement('span', null, brand) };
  if (path.endsWith('shop-menu-cards')) return { MenuLogo: ({ item }) => React.createElement('span', null, item.name) };
  if (path.endsWith('shop/manufacturer-logo')) return { ManufacturerLogo: ({ name }) => React.createElement('span', null, name) };
  if (path.endsWith('.css')) return {};
  if (extname(path) === '.json') return JSON.parse(readFileSync(path, 'utf8'));
  if (!extname(path)) path += existsSync(path + '.ts') ? '.ts' : '.tsx';
  if (modules.has(path)) return modules.get(path).exports;
  const compiled = { exports: {} }; modules.set(path, compiled);
  const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, esModuleInterop: true } });
  new Function('require', 'module', 'exports', outputText)(specifier => {
    if (specifier === 'next/link') return function MockLink({ href, children, ...props }) {
      delete props.prefetch;
      return React.createElement('a', { ...props, href }, children);
    };
    // Solar publishes ES modules. Use the real ESM icons alongside this CommonJS fixture.
    if (specifier === '@/components/icons') return icons;
    if (specifier.startsWith('@/')) return load(resolve(root, specifier.slice(2)));
    if (specifier.startsWith('.')) return load(resolve(dirname(path), specifier));
    return require(specifier);
  }, compiled, compiled.exports);
  return compiled.exports;
}
const { PreviewShopMenu } = load(resolve(root, 'components/preview-shop-menu.tsx'));
const { previewShopBrands, previewPopularVehicles, previewStockLinks, stockLinks } = load(resolve(root, 'app/preview/shop/navigation.ts'));
const props = { selected: 'brands', select() {}, close() {} };
const render = overrides => renderToStaticMarkup(React.createElement(PreviewShopMenu, { ...props, ...overrides }));

test('shop brands link to shopping or explicitly labelled enquiries', () => {
  for (const brand of ['novitec', 'capristo', 'valvetronic', 'gintani', 'techart', 'fi-exhaust', 'voltrix', 'zacoe']) {
    const item = previewShopBrands.find(item => item.artwork === brand);
    assert.equal(item.href.split('#')[0], '/brands/' + brand);
    assert.equal(item.note, brand === "zacoe" ? "Enquire for price" : undefined);
  }
  const enquiry = previewShopBrands.find(item => item.artwork === 'liberty-walk');
  assert.ok(enquiry.href.startsWith('/contact?programme='));
  assert.equal(enquiry.note, 'Private enquiry');
});
test('manufacturer shortcuts preserve the selected make and provide the complete directory', () => {
  for (const item of previewPopularVehicles) {
    const url = new URL(item.href, 'https://example.com');
    assert.equal(url.pathname, `/vehicles/${item.make.replaceAll('_', '-')}`);
  }
  assert(render({ selected: 'vehicles' }).includes('href="/vehicles"'));
});
test('stock links open the correct stock groups', () => {
  assert.deepEqual(previewStockLinks.map(item => new URL(item.href, 'https://example.com').searchParams.get('stock_group')), [null, 'new', 'used', 'urban']);
  const html = render({ selected: 'stock' });
  assert(html.includes('Used OEM')); assert(html.includes('stock_group=new')); assert(!html.includes('URBAN Kits'));
  const counts = { all: 44, new: 4, used: 40, urban: 0 };
  assert.deepEqual(stockLinks(counts).map(item => item.label), ['All (44)', 'New (4)', 'Used OEM (40)']);
  assert.equal(stockLinks({ ...counts, urban: 1 }).at(-1).label, 'URBAN Kits (1)');
  const params = new URLSearchParams('stock_group=used&make=lamborghini&model=lamborghini-urus&make=bentley&page=2');
  assert.equal(stockLinks(counts, params).find(item => item.key === 'new').href,
    '/in-stock?stock_group=new&make=lamborghini&make=bentley&model=lamborghini-urus');
});
test('full navigation shows the brand shortcuts with a direct Shop link', () => {
  const html = render({ fullNavigation: true });
  assert.match(html, /<a[^>]*data-full-menu-shop="true"[^>]*href="\/shop"[^>]*>SHOP/);
  assert(!html.includes('aria-expanded'));
  assert(html.includes('role="tablist"'));
  assert(html.includes('aria-label="Shop NOVITEC"'));
  assert.match(html, /<a[^>]*aria-label="Shop LXP Tuning"[^>]*href="\/tuning"/);
  assert(!html.includes('data-full-menu-tuning'));
  assert(!html.includes('SHOP OVERVIEW'));
});
test('desktop arrow keys traverse all three tabs and wrap correctly', () => {
  const changes = [], focused = [];
  const original = global.document;
  global.document = { getElementById: id => ({ focus: () => focused.push(id) }) };
  try {
    function flatten(node) { return Array.isArray(node) ? node.flatMap(flatten) : React.isValidElement(node) ? [node, ...flatten(node.props.children)] : []; }
    const buttons = flatten(PreviewShopMenu({ ...props, select: tab => changes.push(tab) })).filter(node => node.props.role === 'tab');
    assert.equal(buttons.length, 3);
    for (const [index, key] of [[1, 'ArrowRight'], [2, 'ArrowRight'], [0, 'ArrowLeft'], [0, 'End'], [2, 'Home']]) buttons[index].props.onKeyDown({ key, preventDefault() {} });
    assert.deepEqual(changes, ['stock', 'brands', 'stock', 'stock', 'brands']);
    assert.equal(focused.length, 5);
  } finally { global.document = original; }
});

const { VehicleMenu } = load(resolve(root, 'components/vehicle-menu.tsx'));
const vehicleModels = {
  ferrari: [...Array.from({ length: 17 }, (_, i) => ({ slug: String(i), name: String(i), brands: [] })),
    { slug: 'purosangue', name: 'Purosangue', brands: [] }],
  rolls_royce: [{ slug: 'ghost', name: 'Ghost', brands: [] }, { slug: 'dawn', name: 'Dawn', brands: [] }],
};
const vehicleMenuHtml = (pathname, mobile = false) => renderToStaticMarkup(React.createElement(VehicleMenu, {
  models: vehicleModels, pathname, paper: false, onBack: mobile ? () => {} : undefined,
}));

test('the header overlays the homepage both at build time and after regeneration', () => {
  assert.equal(hasHeaderOverlay('/'), true);
  assert.equal(hasHeaderOverlay('/index'), true);
  assert.equal(hasHeaderOverlay('/about'), true);
  for (const path of ['/indexing', '/shop', '/news', '/brands/novitec', '/vehicles/ferrari']) {
    assert.equal(hasHeaderOverlay(path), false, path);
  }
});

test('By Vehicle keeps navigation usable while its rows load', () => {
  const pending = (pathname, mobile = false) => renderToStaticMarkup(React.createElement(VehicleMenu, {
    pathname, models: null, paper: false, onBack: mobile ? () => {} : undefined,
  }));
  const desktop = pending('/');
  assert.match(desktop, /role="status".*Loading vehicles/);
  assert.match(desktop, /<h2>Make<\/h2>.*<h2>Model<\/h2>/);
  assert.match(desktop, /href="\/vehicles"/);
  assert.doesNotMatch(desktop, /<button|<img/);
  const drawer = pending('/', true);
  assert.match(drawer, /Menu<\/button>.*View all vehicles.*<h2>By vehicle<\/h2>/);
  const models = pending('/vehicles/ferrari/f8', true);
  assert.match(models, /All makes<\/button>.*href="\/vehicles\/ferrari".*<h2>Ferrari<\/h2>/);
  assert.equal(models.match(/<button/g)?.length, 1);
});

test('vehicle dropdown prioritises models and links the preview to the active model', () => {
  const html = vehicleMenuHtml('/vehicles');
  assert.match(html, /Next models/);
  assert.match(html, /href="\/vehicles\/ferrari\/purosangue"/);
  assert.doesNotMatch(html, /href="\/vehicles\/ferrari\/16"/);
  const later = vehicleMenuHtml('/vehicles/ferrari/16');
  assert.equal(later.match(/href="\/vehicles\/ferrari\/16"/g)?.length, 2);
  const rolls = vehicleMenuHtml('/vehicles/rolls-royce/dawn');
  assert.equal(rolls.match(/href="\/vehicles\/rolls-royce\/dawn"/g)?.length, 2);
  assert.match(rolls, /href="\/vehicles\/rolls-royce"/);
});

test('mobile vehicle drawer shows makes or the full model list one step at a time', () => {
  const makes = vehicleMenuHtml('/vehicles', true);
  assert.match(makes, /View all vehicles/);
  assert.doesNotMatch(makes, /Purosangue/);
  const cars = vehicleMenuHtml('/vehicles/ferrari', true);
  assert.match(cars, /All makes/);
  assert.match(cars, /Purosangue/);
  assert.match(cars, /href="\/vehicles\/ferrari\/16"/);
  assert.doesNotMatch(cars, /Next models|Rolls-Royce/);
});

const { DesktopBrandMenu, MobileBrandMenu } = load(resolve(root, 'components/brand-menu.tsx'));
const desktopBrands = pathname => renderToStaticMarkup(React.createElement(DesktopBrandMenu, { pathname }));

const { brandMenu } = load(resolve(root, 'lib/shop-navigation.ts'));

test('desktop preview and logo share one brand destination, even from a shop URL', () => {
  for (const item of brandMenu.filter(item => item.href.startsWith('/brands/'))) {
    for (const path of [item.href.split('#')[0], '/shop/' + item.artwork + '/model']) {
      const menu = desktopBrands(path);
      assert.ok(menu.includes('data-brand="' + item.artwork + '"'));
      assert.equal(menu.split('href="' + item.href + '"').length - 1, 2);
      assert.equal(menu.match(/button-primary/g)?.length, 1);
      assert.ok(menu.includes('Explore ' + item.name.replace(' Designs', '')));
      assert.ok(!menu.includes('href="/shop/' + item.artwork + '"'));
    }
  }
});

test('desktop brand menu retains enquiry and in-house destinations', () => {
  const html = desktopBrands('/vehicles/ferrari');
  assert.ok(html.includes('Explore NOVITEC'));
  assert.equal(html.match(/href="\/brands"/g)?.length, 1);
  assert.match(html, /<\/div><a [^>]*href="\/brands">View all brands .*<\/a>$/);
  assert.ok(html.includes('href="/contact?programme=Liberty%20Walk"'));
  assert.ok(html.includes('href="/brands/voltrix"'));
  assert.ok(html.includes('aria-label="LXP Used" href="/in-stock?stock_group=used"'));
  assert.equal(previewShopBrands.find(item => item.artwork === 'lxp-used').href, previewStockLinks.find(item => item.key === 'used').href);
  assert.ok(desktopBrands('/tuning').includes('Explore LXP Tuning'));
  assert.ok(desktopBrands('/collectibles').includes('lxp-collectibles-jesko.webp'));
});

test('mobile brand logos link directly to all twelve destinations without a preview step', () => {
  const html = renderToStaticMarkup(React.createElement(MobileBrandMenu, { onBack() {} }));
  const [upgrades, inHouse] = html.split('<h2>Luxury Performance</h2>');
  assert.ok(upgrades.includes('<h2>Upgrade brands</h2>'));
  assert.ok(upgrades.includes('href="/brands"'));
  assert.equal(upgrades.match(/<a [^>]*aria-label=/g)?.length, 9);
  assert.equal(inHouse.match(/<a [^>]*aria-label=/g)?.length, 3);
  for (const item of brandMenu) {
    const group = ['collectibles', 'lxp-tuning', 'lxp-used'].includes(item.artwork) ? inHouse : upgrades;
    assert.ok(group.includes('aria-label="' + item.name + '" href="' + item.href + '"'));
  }
  assert.ok(!html.includes('button-primary'));
  assert.ok(!html.includes('<img'));
});

const { CategoryMenu } = load(resolve(root, 'components/category-menu.tsx'));
const { lxpCategories } = load(resolve(root, 'lib/shop/lxp-categories.ts'));

test('category menu links each thumbnail directly to its listing in catalogue order', () => {
  const html = renderToStaticMarkup(React.createElement(CategoryMenu));
  assert.deepEqual([...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(match => match[1]),
    lxpCategories.map(({ slug }) => '/categories/' + slug));
  const images = [...html.matchAll(/<img [^>]*src="([^"]+)"/g)];
  assert.equal(images.length, 6);
  for (const [, src] of images) {
    const path = new URL(src, 'https://example.com');
    const file = path.searchParams.get('url') ?? path.pathname;
    assert.ok(existsSync(resolve(root, 'public', file.slice(1))), file);
  }
});

const { featuredStock } = load(resolve(root, 'lib/shop/featured-stock.ts'));
const menuItem = (handle, extra = {}) => ({
  handle, title: handle, availableForSale: true, tags: [], stockedVariantId: '413',
  priceRange: { minVariantPrice: { amount: '10500', currencyCode: 'AED' } },
  featuredImage: { url: '/stock.webp' }, ...extra,
});

test('featured stock keeps the stocked offer and makes room for one used OEM product', () => {
  const available = ['exhaust', 'spoiler', 'suspension'].map(name => menuItem(name));
  const used = menuItem('wheels', { tags: ['condition_used', 'stockroom_set_only'], stockedVariantId: '568' });
  const cards = featuredStock(available, [used]);
  assert.deepEqual(cards.map(card => card.handle), ['exhaust', 'spoiler', 'wheels']);
  assert.equal(cards[2].variant, '568');
  assert.equal(cards[2].unit, 'set of 4');
  assert.equal(cards[2].used, true);
  assert.deepEqual(cards[2].price, used.priceRange.minVariantPrice);
  assert.equal(featuredStock(available, []).length, 3);
});

test('featured stock skips duplicates, missing photos and unverified offers', () => {
  const bad = [
    menuItem('unavailable', { availableForSale: false }), menuItem('blank', { featuredImage: null }),
    menuItem('unknown', { stockedVariantId: '' }), menuItem('unpriced', { priceRange: { minVariantPrice: { amount: '0' } } }),
  ];
  assert.deepEqual(featuredStock(bad, []), []);
  const used = menuItem('used', { tags: ['condition_used'] });
  assert.deepEqual(featuredStock([...bad, used], [used, used]).map(card => card.handle), ['used']);
});
