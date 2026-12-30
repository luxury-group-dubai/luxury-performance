import { readFileSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const modules = new Map();
function load(path) {
  if (extname(path) === '.json') return JSON.parse(readFileSync(path, 'utf8'));
  if (!extname(path)) path += '.ts';
  if (modules.has(path)) return modules.get(path).exports;
  const compiled = { exports: {} }; modules.set(path, compiled);
  const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } });
  new Function('require', 'module', 'exports', outputText)(specifier => load(specifier.startsWith('@/') ? resolve(root, specifier.slice(2)) : resolve(dirname(path), specifier)), compiled, compiled.exports);
  return compiled.exports;
}
const { shopBrandHref, shopPathFilters, legacyShopHref, vehicleBrowseHref, stockBrowseHref, productHref } = load(resolve(root, 'lib/shop/routes.ts'));
const { enquiryHref, enquiryVehicle, partEnquiry, partMessage } = load(resolve(root, 'lib/shop/part-enquiry.ts'));

test('NOVITEC wheel ranges follow the finish and carry compatible choices into enquiries', () => {
  const { wheelColours } = load(resolve(root, 'lib/shop/novitec-wheel-colours.ts'));
  const handle = 'novitec-ferrari-12cilindri-f4-012-10';
  const wheel = value => ({ id:'gid://shopify/ProductVariant/1', selectedOptions:[{ name:'Finish', value }] });
  const listing = {handle, title:'NOVITEC NF12', tags:['category_wheels', 'brand_novitec']};
  const solid = wheelColours(listing, wheel('Solid Finish'));
  const brushed = wheelColours(listing, wheel('Brushed Transparent'));
  assert.deepEqual(wheelColours(listing, wheel('Polished Transparent')), brushed);
  assert.equal(wheelColours(listing, wheel('Unknown')), undefined);
  assert.equal(wheelColours({...listing, title:'Wheel spacers'}, wheel('Solid Finish')), undefined);
  assert.equal(wheelColours({...listing, tags:['category_wheels','brand_techart']}, wheel('Solid Finish')), undefined);
  assert.equal(wheelColours({...listing, tags:[...listing.tags, 'condition_used']}, wheel('Solid Finish')), undefined);
  assert.equal(wheelColours({...listing, tags:['brand_novitec']}, wheel('Solid Finish')), undefined);
  for (const title of ['NF8','NF9','NF10','NF11','NF12','NL4','NL5','NL6','NL7','MC3','MC4','SP2','SP3','SP4']) {
    const set = {...listing, title: title + ' Forged Wheel Set'};
    assert.equal(wheelColours(set, wheel('Brushed Transparent')), brushed);
    assert.equal(wheelColours(set, wheel('Solid Finish')), solid);
    for (const name of ['Variant','Tyres']) for (const value of ['With Tyres','Without Tyres']) {
      assert.equal(wheelColours(set, {selectedOptions:[{name,value}]}), solid);
    }
  }
  const ghost = { title:'SPOFEC SP3', tags:['category_wheels','brand_spofec'] };
  assert.equal(wheelColours(ghost, wheel('Brushed or Polished Transparent')), brushed);
  assert.equal(wheelColours(ghost, {selectedOptions:[{name:'Variant',value:'Single wheel'}]}), undefined);
  for (const range of [solid, brushed]) {
    assert.equal(new Set(range.map(item => item.name)).size, 24);
    for (const item of range) assert.ok(readFileSync(resolve(root, 'public/images/novitec-wheel-colours', item.slug + '.jpg')).length);
  }
  const variant = wheel('Brushed Transparent');
  const product = { ...listing, variants:{nodes:[variant]} };
  const path = enquiryHref(product, variant, 'Ferrari', false, 1, undefined, 'Vintage Rosé');
  const params = Object.fromEntries(new URL(path, 'https://example.test').searchParams);
  const part = partEnquiry(product, params);
  assert.match(part.configuration, /Colour — Vintage Rosé/);
  assert.equal(new URL(part.url).searchParams.get('colour'), 'Vintage Rosé');
  assert.doesNotMatch(partEnquiry(product, {...params, colour:'Gloss Black'}).configuration, /Colour/);
});

test('Product enquiry keeps a selected 812 trim and the exact option, without guessing on shared listings', () => {
  const variant = { id: 'gid://shopify/ProductVariant/44932185948213', sku: 'F1 812 21', selectedOptions: [{name:'Variant',value:'Stainless steel'}] };
  const other = { ...variant, id: 'gid://shopify/ProductVariant/46', sku: 'F1 812 41', selectedOptions: [{name:'Variant',value:'Inconel'}] };
  const product = { handle: 'novitec-exhaust-with-flap-stainless-812', title: 'NOVITEC - Exhaust for Ferrari 812 Superfast & GTS - F1 812 21/ 41/ 71',
    tags: ['car_ferrari', 'model_812_superfast', 'model_812_gts'], variants: {nodes:[variant,other]} };
  assert.equal(enquiryVehicle(product), 'Ferrari 812');
  assert.equal(enquiryVehicle(product, '/vehicles/ferrari/812?version=gts&version=superfast'), 'Ferrari 812');
  assert.equal(enquiryVehicle(product, '/brands/novitec/ferrari/812/superfast'), 'Ferrari 812 Superfast');
  const car = enquiryVehicle(product, '/vehicles/ferrari/812?version=gts');
  assert.equal(car, 'Ferrari 812 GTS');
  const path = enquiryHref(product, variant, car, true, 2);
  const params = Object.fromEntries(new URL(path, 'https://example.test').searchParams);
  const part = partEnquiry(product, params);
  assert.equal(part.title,'NOVITEC - Exhaust for Ferrari 812 Superfast & GTS');
  const message = partMessage(part, params.vehicle, 'United Arab Emirates');
  assert.match(message, /^Vehicle: Ferrari 812 GTS$/m);
  const descriptive = { ...product, title: 'Sports catalyst - 200 cell' };
  assert.equal(partEnquiry(descriptive, params).title, descriptive.title);
  for (const value of ['Ferrari 812 GTS', variant.sku, 'Stainless steel', 'Requested in Dubai', 'Quantity: 2', 'United Arab Emirates',
    'https://www.luxuryperformance.com/products/novitec-exhaust-with-flap-stainless-812?variant=44932185948213']) assert.ok(message.includes(value));
  const changed = partMessage(partEnquiry(product, {variant:'46'}), car, 'Oman');
  assert.match(changed, /Inconel/);
  assert.match(changed, /Parts only/);
  assert.doesNotMatch(changed, /F1 812 21/);
  assert.equal(partEnquiry(product, {variant:'1234'}).sku, undefined);
});
test('shop catalogue filters stay on shop and preserve legacy make links', () => {
  const query = { vehicle: 'ferrari', supplier: 'capristo', page: '2' };
  assert.equal(legacyShopHref(query), '/shop');
  assert.equal(legacyShopHref({ make: 'ferrari' }), '/vehicles/ferrari');
  const { catalogueMetadata, pageHref } = load(resolve(root, 'lib/shop/catalogue-pages.ts'));
  assert.equal(pageHref('/shop', 'vehicle=ferrari&supplier=capristo', 2), '/shop?vehicle=ferrari&supplier=capristo&page=2#parts');
  assert.equal(catalogueMetadata(query).filtered, true);
  assert.equal(catalogueMetadata({ page: '2' }).suffix, '?page=2');
});

test('every make, model and version shares the vehicle hierarchy', () => {
  assert.equal(vehicleBrowseHref('ferrari'), '/vehicles/ferrari');
  assert.equal(legacyShopHref({ view: 'vehicles', make: 'ferrari' }), '/vehicles/ferrari');
  assert.equal(vehicleBrowseHref('ferrari', 'purosangue'), '/vehicles/ferrari/purosangue');
  assert.equal(vehicleBrowseHref('lamborghini'), '/vehicles/lamborghini');
});
test('brand paths round-trip manufacturer, model and variant without losing filters', () => {
  const target = shopBrandHref('novitec', { make: 'rolls_royce', model: 'cullinan', body: 'series_ii', category: 'Performance & Exhaust', sort: 'price-up' });
  const url = new URL(target, 'https://example.com');
  assert.equal(url.pathname, '/shop/novitec/rolls-royce/cullinan/series-ii');
  assert.deepEqual(shopPathFilters(url.pathname), { brand: 'novitec', make: 'rolls_royce', model: 'cullinan', body: 'series_ii' });
  assert.equal(url.searchParams.get('category'), 'Performance & Exhaust');
  assert.equal(url.searchParams.get('sort'), 'price-up');
  assert.equal(url.searchParams.has('brand'), false);
});
test('legacy model links retain their exact NOVITEC version', () => {
  assert.equal(legacyShopHref({ brand: 'novitec', make: 'ferrari', model: '812_gts' }), '/shop/novitec/ferrari/812/gts');
  assert.equal(legacyShopHref({ brand: 'novitec', make: 'ferrari', model: '12cilindri_spider' }), '/shop/novitec/ferrari/12cilindri/spider');
});
test('TECHART trim filters survive the clean vehicle URL', () => {
  const target = shopBrandHref('techart', { make: 'porsche', model: '911', body: 'targa', fit: '992_2_carrera_targa_gts' });
  assert.equal(target, '/shop/techart/porsche/911/992-2/targa-4-gts');
});
test('stock, vehicle and search legacy links use their production destinations', () => {
  assert.equal(legacyShopHref({ view: 'vehicles', make: 'ferrari', model: '12cilindri', body: 'spider' }), '/vehicles/ferrari/12cilindri?version=spider');
  assert.equal(legacyShopHref({ stock: 'in-stock' }), '/in-stock');
  assert.equal(stockBrowseHref({ view: 'stock', stock_group: 'used', show: '48' }), '/in-stock?stock_group=used&show=48');
  assert.equal(legacyShopHref({ q: 'carbon & exhaust' }), '/search?q=carbon+%26+exhaust');
  assert.equal(vehicleBrowseHref('alfa_romeo', '4c'), '/vehicles/alfa-romeo/4c');
  assert.deepEqual(shopPathFilters('/shop/search'), {});
  assert.deepEqual(shopPathFilters('/in-stock'), { view: 'stock' });
});

test('CAPRISTO generation and version survive category and sort links', () => {
  const url = new URL(shopBrandHref('capristo', { make: 'porsche', model: '911', generation: '992_1', fit: '992_1_gt3', category: 'Exhaust', sort: 'price-up' }), 'https://example.com');
  assert.equal(url.pathname, '/brands/capristo');
  assert.equal(url.searchParams.get('make'), 'porsche');
  assert.equal(url.searchParams.get('model'), 'porsche-911');
  assert.equal(url.searchParams.get('version'), '992_1_gt3');
  assert.equal(url.searchParams.get('upgrade'), 'performance-and-exhausts');
  assert.equal(url.searchParams.get('sort'), 'price-up');
});

test('Valvetronic legacy model aliases resolve to canonical models and retain selections', () => {
  assert.equal(shopBrandHref('valvetronic', { make: 'bmw', model: 'm240', generation: 'g42', fit: 'g42_m240i' }),
    '/brands/valvetronic?make=bmw&model=bmw-m240i&version=g42_m240i');
  assert.equal(shopBrandHref('valvetronic', { make: 'mercedes', model: 'g63' }), '/brands/valvetronic?make=mercedes&model=mercedes-g_class');
});

test('all 20 Valvetronic cards open their matching make in the brand catalogue', () => {
  const { valvetronicVehicles, valvetronicVehicleHref } = load(resolve(root, 'lib/valvetronic-vehicles.ts'));
  const expected = ['aston_martin', 'audi', 'bmw', 'chevrolet', 'dodge', 'ferrari', 'ford', 'honda',
    'lamborghini', 'lexus', 'lotus', 'maserati', 'mclaren', 'mercedes', 'nissan', 'porsche',
    'range_rover', 'subaru', 'toyota', 'volkswagen'];
  assert.deepEqual(valvetronicVehicles.map(vehicle => vehicle.make).sort(), expected);
  for (const vehicle of valvetronicVehicles) {
    assert.equal(valvetronicVehicleHref(vehicle), '/brands/valvetronic?make=' + vehicle.make + '#parts');
  }
});

const { legacyCollectionHref } = load(resolve(root, 'lib/shop/legacy-collections.ts'));
test('retired Shopify collection aliases keep vehicle and body context', () => {
  assert.equal(legacyCollectionHref('f8-spider-copy-1'), '/vehicles/ferrari/f8?version=spider');
  assert.equal(legacyCollectionHref('812-gts-copy'), '/vehicles/ferrari/812?version=gts');
  assert.equal(legacyCollectionHref('ferrari-812-copy-1'), '/vehicles/ferrari/812');
  assert.equal(legacyCollectionHref('750s-coupe-copy'), '/vehicles/mclaren/750s');
  assert.equal(legacyCollectionHref('urus-performante'), '/vehicles/lamborghini/urus?version=performante');
  assert.equal(legacyCollectionHref('car-rolls-royce-1'), '/vehicles/rolls-royce');
});
test('retired brand and category collections lead to relevant current ranges', () => {
  assert.equal(legacyCollectionHref('techart-porsche-911'), '/shop/techart/porsche/911');
  assert.equal(legacyCollectionHref('valvetronic-mercedes-amg'), '/brands/valvetronic?make=mercedes');
  assert.equal(legacyCollectionHref('valvetronic-aston-martin'), '/brands/valvetronic?make=aston_martin');
  assert.equal(legacyCollectionHref('rev-arts-scale-cars-copy'), '/collectibles?category=Model+Cars');
  assert.equal(legacyCollectionHref('category-exhaust'), '/search?q=Exhaust');
  assert.equal(legacyCollectionHref('ferrari-f8-copy', { brand: 'novitec' }), '/shop/novitec/ferrari/f8');
});
test('collections without a current equivalent do not redirect to unrelated shop content', () => {
  for (const handle of ['brand-abt', 'brand-liberty-walk', 'does-not-exist', '__proto__', 'constructor']) assert.equal(legacyCollectionHref(handle), null);
  assert.equal(legacyCollectionHref('unknown', { brand: '//evil.test' }), null);
});

const { parseTechartPath } = load(resolve(root, 'lib/shop/techart-routes.ts'));
const { techartStep, techartBodies } = load(resolve(root, 'lib/shop/techart-steps.ts'));
test('TECHART links express each selection step without fit query parameters', () => {
  const base = { make: 'porsche', model: '911' };
  assert.equal(shopBrandHref('techart', base), '/shop/techart/porsche/911');
  assert.equal(shopBrandHref('techart', { ...base, generation: '992_2' }), '/shop/techart/porsche/911/992-2');
  assert.equal(shopBrandHref('techart', { ...base, generation: '992_2', body: 'coupe' }), '/shop/techart/porsche/911/992-2/coupe');
  const full = shopBrandHref('techart', { ...base, fit: '992_2_carrera_t', body: 'coupe', category: 'Exhaust', sort: 'price-up' });
  assert.equal(full, '/shop/techart/porsche/911/992-2/carrera-t/coupe?category=Exhaust&sort=price-up');
  assert.deepEqual(shopPathFilters(full.split('?')[0]), { brand: 'techart', make: 'porsche', model: '911', generation: '992_2', body: 'coupe', fit: '992_2_carrera_t' });
});
test('TECHART GT3, Touring, RS, S/T, Targa and Cayenne hybrid fit keys round-trip', () => {
  for (const [model, fit, body] of [
    ['911','991_1_gt3_gt3_touring','coupe'], ['911','991_2_gt3_with_wing','coupe'],
    ['911','992_1_gt3_gt3_touring','coupe'], ['911','992_1_gt3_rs','coupe'], ['911','992_1_st','coupe'],
    ['911','992_2_carrera_4_gts','targa'], ['cayenne','e3_2_s_e_hybrid','suv'], ['cayenne','e3_1_turbo_gt','coupe'],
  ]) {
    const url = shopBrandHref('techart', { make:'porsche', model, fit, body });
    const parsed = shopPathFilters(url);
    assert.equal(parsed.fit, fit, url); assert.equal(parsed.body, body, url);
  }
  assert.equal(parseTechartPath('911', ['e3-2','coupe','s']), undefined);
  assert.equal(parseTechartPath('cayenne', ['992-2','suv','s']), undefined);
  assert.equal(parseTechartPath('911', ['992-2','suv']), undefined);
});

test('TECHART step validation rejects unavailable choices and skips single options', () => {
  const choice = { fit:'992_2_gt3_with_wing', name:'GT3', count:24, image:{src:'/car.webp',width:800,height:270} };
  const options = [{key:'992_2',name:'992.2',bodies:[{key:'coupe',name:'Coupé',choices:[choice]}]}];
  const base = {brand:'techart',make:'porsche',model:'911'};
  assert.equal(techartStep(options,base).next.generation,'992_2');
  assert.equal(techartStep(options,{...base,generation:'992_2'}).next.fit,choice.fit);
  assert.equal(techartStep(options,{...base,generation:'992_2',body:'coupe'}).next.fit,choice.fit);
  assert.equal(techartStep(options,{...base,body:'coupe',fit:choice.fit}).choice.fit,choice.fit);
  assert.equal(techartStep(options,{...base,generation:'991_1'}).invalid,true);
  assert.equal(techartStep(options,{...base,generation:'992_2',body:'targa'}).invalid,true);
  assert.equal(techartStep(options,{...base,body:'coupe',fit:'992_2_carrera_t'}).invalid,true);
});
test('Cayenne Turbo GT remains a distinct trim under the Coupé body', () => {
  const bodies = techartBodies({ key:'e3_2',name:'E3.2', bodies:[
    {key:'coupe',name:'Coupé',choices:[{fit:'e3_2_cayenne',name:'Cayenne',count:20}]},
    {key:'coupe',name:'Turbo GT',choices:[{fit:'e3_2_turbo_gt',name:'Turbo GT',count:21}]},
  ]});
  assert.equal(bodies.length,1); assert.equal(bodies[0].name,'Coupé');
  assert.deepEqual(bodies[0].choices.map(item=>item.fit),['e3_2_cayenne','e3_2_turbo_gt']);
});

test('legacy TECHART migrations retain category, sort and tracking values without a redirect loop', () => {
  const { techartRedirect } = load(resolve(root,'lib/shop/techart-routes.ts'));
  const target=techartRedirect('/shop/techart/porsche/911/coupe',new URLSearchParams('fit=992_2_carrera_t&category=Exhaust&sort=price-up&utm_source=google'));
  assert.equal(target,'/shop/techart/porsche/911/992-2/carrera-t/coupe?category=Exhaust&sort=price-up&utm_source=google');
  const next=new URL(target,'https://example.com');
  assert.equal(techartRedirect(next.pathname,next.searchParams),undefined);
  assert.equal(techartRedirect('/brands/techart',new URLSearchParams('model=cayenne')),'/shop/techart/porsche/cayenne');
  assert.equal(techartRedirect('/partners/techart',new URLSearchParams('model=cayenne')),'/shop/techart/porsche/cayenne');
  assert.equal(techartRedirect('/brands/techart',new URLSearchParams()),undefined);
  assert.equal(techartRedirect('/shop',new URLSearchParams('brand=capristo&make=ferrari')),undefined);
});

 test('Carrera and Targa share the variant step but retain separate body fitments', () => {
  const image={src:'/car.webp',width:800,height:270};
  const carrera={fit:'992_2_carrera_4s',name:'Carrera 4S',count:10,image};
  const targa={...carrera,name:'Targa 4S'};
  const options=[{key:'992_2',name:'992.2',bodies:[
    {key:'coupe',name:'Coupé',choices:[carrera]},
    {key:'cabriolet',name:'Cabriolet',choices:[{...carrera,image:{...image,src:'/cabriolet.webp'}}]},
    {key:'targa',name:'Targa',choices:[targa]},
  ]}];
  const base={brand:'techart',model:'911',generation:'992_2'};
  const state=techartStep(options,base);
  assert.deepEqual(state.variants.map(v=>v.name),['Carrera 4S','Targa 4S']);
  assert.equal(state.variants[0].image.src,'/car.webp');
  assert.equal(techartStep(options,{...base,fit:carrera.fit,body:'cabriolet'}).choice.image.src,'/cabriolet.webp');
  assert.equal(state.next,undefined);
  assert.deepEqual(techartStep(options,{...base,fit:carrera.fit}).availableBodies.map(b=>b.key),['coupe','cabriolet']);
  assert.equal(techartStep(options,{...base,fit:carrera.fit}).next,undefined);
  assert.equal(techartStep(options,{...base,fit:carrera.fit,body:'targa'}).choice.name,'Targa 4S');
  assert.equal(shopBrandHref('techart',{...base,fit:carrera.fit}),'/shop/techart/porsche/911/992-2/carrera-4s');
  assert.equal(shopBrandHref('techart',{...base,fit:carrera.fit,body:'targa'}),'/shop/techart/porsche/911/992-2/targa-4s');
});

const { productBreadcrumbs, productBackLink, sameSiteShopReferrer } = load(resolve(root,'lib/shop/product-breadcrumbs.ts'));
const { lxpCategoryOf, lxpCategoryScope } = load(resolve(root, 'lib/shop/lxp-categories.ts'));

test('LXP combines exhausts and engine tuning across suppliers', () => {
  const downpipe = { vendor: 'Valvetronic Designs', title: 'Lexus downpipes', productType: 'Downpipes', tags: ['make_lexus'] };
  const exhaust = { vendor: 'NOVITEC', title: 'Ferrari exhaust', productType: 'Exhaust', tags: [], programmeCategory: 'Performance & Exhaust' };
  const tuning = { ...exhaust, title: 'Ferrari engine tuning module', productType: 'Engine tuning' };
  assert.equal(lxpCategoryOf(downpipe).slug, 'performance-and-exhausts');
  assert.equal(lxpCategoryOf(exhaust).slug, 'performance-and-exhausts');
  assert.equal(lxpCategoryOf(tuning).slug, 'performance-and-exhausts');
  for (const legacy of ['exhausts', 'performance-and-tuning']) {
    assert.equal(lxpCategoryScope(`/shop/brands/ferrari/upgrades/${legacy}`).category.slug, 'performance-and-exhausts');
  }
});

test('upgrade browsing keeps the category across the model and supplier steps', () => {
  const { vehicleChoiceHref } = load(resolve(root, 'app/preview/shop/vehicle-navigation.ts'));
  const upgrade = 'performance-and-exhausts';
  const coupe = { slug: '12cilindri', body: 'coupe', brands: [{ href: '/shop/novitec/ferrari/12cilindri/coupe' }] };
  const family = { slug: '12cilindri', brands: [], variants: [coupe] };
  assert.equal(vehicleBrowseHref('ferrari', undefined, undefined, upgrade), '/vehicles/ferrari?upgrade=performance-and-exhausts');
  assert.equal(vehicleChoiceHref('ferrari', family, upgrade), '/vehicles/ferrari/12cilindri?upgrade=performance-and-exhausts');
  assert.equal(vehicleChoiceHref('ferrari', coupe, upgrade), '/vehicles/ferrari/12cilindri?version=coupe&upgrade=performance-and-exhausts');
  assert.equal(vehicleChoiceHref('ferrari', coupe), '/vehicles/ferrari/12cilindri?version=coupe');
  const spider = { ...coupe, body: 'spider', brands: [{ href: '/shop/novitec/ferrari/12cilindri/spider' }] };
  assert.equal(vehicleChoiceHref('ferrari', spider, upgrade), '/vehicles/ferrari/12cilindri?version=spider&upgrade=performance-and-exhausts');
  assert.equal(shopBrandHref('techart', { make: 'porsche', model: '911', upgrade }), '/shop/techart/porsche/911?upgrade=performance-and-exhausts');
});

test('the product back link retains a verified upgrade category', () => {
  const product = { handle: 'lexus-exhaust', vendor: 'Valvetronic Designs', title: 'Lexus valved exhaust system', productType: 'Exhaust', tags: ['make_lexus', 'model_lc_500'] };
  const from = '/shop/valvetronic/lexus/lc-500?upgrade=performance-and-exhausts&page=2';
  assert.equal(productHref(product.handle, from), '/products/lexus-exhaust');
  assert.equal(productBackLink(product, from).href, '/vehicles/lexus/lc-500?supplier=valvetronic&upgrade=performance-and-exhausts&page=2');
  assert.equal(productBackLink(product, '/shop/brands/lexus/upgrades/exhausts').href, '/vehicles/lexus?upgrade=performance-and-exhausts');
  assert.equal(productBackLink(product, from.replace('performance-and-exhausts', 'wheels')).href, '/vehicles/lexus/lc-500?supplier=valvetronic');
});
const hood = {handle:'techart-aero-engine-hood-for-porsche-cayenne-e3-2',title:'TECHART Aero Engine Hood',vendor:'TECHART',productType:'Aerodynamics',tags:['car_make_porsche','car_model_cayenne','fit_e3_2_turbo_e_hybrid'],priceRange:{minVariantPrice:{amount:'100',currencyCode:'AED'}}};
test('product breadcrumbs preserve verified vehicle context and exact final shop filters',()=>{
  const from='/shop/techart/porsche/cayenne/e3-2/turbo-e-hybrid/suv?category=Aerodynamics&sort=price-up';
  const crumbs=productBreadcrumbs(hood,from);
  assert.deepEqual(crumbs.map(c=>c.label),['SHOP','TECHART','Cayenne']);
  assert.equal(productBackLink(hood,from).href,'/brands/techart/cayenne?upgrade=body-kits-and-aero&sort=price-up&generation=e3-2&version=turbo-e-hybrid&body_style=suv');
  assert.equal(productBackLink(hood,from).label,'Back to Cayenne parts');
});
test('direct, unrelated and untrusted product contexts use broader breadcrumbs',()=>{
  const expected=['SHOP','TECHART','Cayenne'];
  for (const from of [undefined,'https://evil.example/shop/techart/porsche/cayenne','//evil.example/shop/techart','/shop/techart/porsche/911/992-2/carrera/coupe','/shop/techart/porsche/cayenne/e3-1/turbo/suv','/shop/capristo/porsche/cayenne','/shop/techart/porsche/cayenne/e3-2/invalid/suv']) {
    assert.deepEqual(productBreadcrumbs(hood,from).map(c=>c.label),expected,from);
  }
});
test('multi-model products do not invent a vehicle on direct visits',()=>{
  assert.deepEqual(productBreadcrumbs({...hood,tags:[...hood.tags,'car_model_911']}).map(c=>c.label),['SHOP','TECHART']);
});

test('direct product back links use the current TECHART catalogue',()=>{
  assert.equal(productBackLink(hood).href,'/brands/techart/cayenne');
});

test('clean product links retain a verified shop referrer for Back', () => {
  const host = 'www.luxuryperformance.com';
  const from = '/shop/techart/porsche/cayenne/e3-2/turbo-e-hybrid/suv?category=Aerodynamics';
  assert.equal(productBackLink(hood, sameSiteShopReferrer(`https://${host}${from}`, host)).href, '/brands/techart/cayenne?upgrade=body-kits-and-aero&generation=e3-2&version=turbo-e-hybrid&body_style=suv');
  for (const referrer of [null, 'invalid', `https://other.example${from}`, `https://${host}.other.example${from}`, `https://${host}/contact`, `ftp://${host}${from}`]) {
    assert.equal(sameSiteShopReferrer(referrer, host), undefined, referrer);
  }
});

const {novitecModelShopMetadata}=load(resolve(root,'lib/shop/novitec-model-seo.ts'));
test('Purosangue model SEO has its own canonical and indexable live page',()=>{
 const scope={brand:'novitec',make:'ferrari',model:'purosangue'};
 const metadata=novitecModelShopMetadata(scope,{},true);
 assert.match(metadata.title,/NOVITEC Ferrari Purosangue.*Dubai/);
 assert.equal(metadata.alternates.canonical,'/shop/novitec/ferrari/purosangue');
 assert.equal(metadata.robots.index,true);
 assert.equal(novitecModelShopMetadata(scope,{utm_source:'instagram'},true).robots.index,true);
 for(const query of [{category:'Wheels'},{sort:'price-up'},{q:'exhaust'},{choose:'1'},{category:['Suspension']}]) {
  const filtered=novitecModelShopMetadata(scope,query,true);
  assert.equal(filtered.robots.index,false);
  assert.equal(filtered.alternates.canonical,metadata.alternates.canonical);
 }
 assert.equal(novitecModelShopMetadata(scope,{},false).robots.index,false);
 assert.equal(novitecModelShopMetadata({...scope,make:'lamborghini'}, {},true),undefined);
 assert.equal(novitecModelShopMetadata({...scope,model:'unsupported'}, {},true),undefined);
});

test('NOVITEC model and version pages have distinct metadata and the expected canonicals', () => {
  const { novitecModelShopCopy } = load(resolve(root, 'lib/shop/novitec-model-seo.ts'));
  const lamborghiniVersions = {
    'urus/se': 'Urus SE',
    'huracan/base/rwd': 'Huracán RWD',
    'huracan/base/rwd-spyder': 'Huracán RWD Spyder',
    'huracan/base/coupe': 'Huracán Coupé',
    'huracan/base/spyder': 'Huracán Spyder',
    'huracan/evo/rwd': 'Huracán EVO RWD',
    'huracan/evo/rwd-spyder': 'Huracán EVO RWD Spyder',
    'huracan/evo/coupe': 'Huracán EVO Coupé',
    'huracan/evo/spyder': 'Huracán EVO Spyder',
    'huracan/performante/coupe': 'Huracán Performante Coupé',
    'huracan/performante/spyder': 'Huracán Performante Spyder',
  };
  const pathsByMake = {
    ferrari: [
      'purosangue', '12cilindri', '12cilindri/coupe', '12cilindri/spider',
      '812', '812/superfast', '812/gts', 'f8', 'f8/tributo', 'f8/spider',
      'sf90', 'sf90/stradale', 'sf90/spider',
    ],
    lamborghini: ['revuelto', 'urus', 'urus/original', 'urus/s', 'urus/performante', ...Object.keys(lamborghiniVersions)],
    mclaren: ['750s', 'senna'],
    'rolls-royce': ['cullinan', 'cullinan/series-i', 'cullinan/series-ii', 'spectre'],
  };
  const titles = new Map();
  for (const [make, paths] of Object.entries(pathsByMake)) {
    for (const path of paths) {
      const canonical = `/shop/novitec/${make}/${path}`;
      const scope = shopPathFilters(canonical);
      const copy = novitecModelShopCopy(scope);
      const metadata = novitecModelShopMetadata(scope, {}, true);

      assert.ok(copy?.introduction, canonical);
      assert.ok(copy.fitment, canonical);
      assert.ok(metadata?.title && metadata.description, canonical);
      assert.equal(shopBrandHref('novitec', scope), canonical, canonical);
      assert.equal(metadata.alternates.canonical, canonical, canonical);
      assert.equal(metadata.openGraph.url, canonical, canonical);
      assert.deepEqual(metadata.robots, { index: true, follow: true }, canonical);
      assert.equal(titles.has(metadata.title), false, `${canonical} shares its title with ${titles.get(metadata.title)}`);
      titles.set(metadata.title, canonical);

      const version = make === 'lamborghini' && lamborghiniVersions[path];
      if (version) assert.equal(metadata.title, `NOVITEC Lamborghini ${version} Parts Dubai`, canonical);

      const filtered = novitecModelShopMetadata(scope, { category: 'Wheels', sort: 'price-up' }, true);
      assert.deepEqual(filtered.robots, { index: false, follow: true }, canonical);
      assert.equal(filtered.alternates.canonical, canonical, canonical);
      assert.equal(novitecModelShopMetadata(scope, {}, false).robots.index, false, canonical);
    }
  }

  const spectre = novitecModelShopCopy({ brand: 'novitec', make: 'rolls_royce', model: 'spectre' });
  assert.doesNotMatch(spectre.introduction + spectre.description, /exhaust/i);
  const senna = novitecModelShopCopy({ brand: 'novitec', make: 'mclaren', model: 'senna' });
  assert.doesNotMatch(senna.introduction, /suspension|bodywork/);
  assert.equal(novitecModelShopMetadata({ brand: 'novitec', make: 'ferrari', model: 'f8', body: 'gts' }, {}, true), undefined);
  assert.equal(novitecModelShopMetadata({ brand: 'techart', make: 'ferrari', model: 'f8' }, {}, true), undefined);
});


test('product cards omit return paths and retain only product selection parameters', () => {
  const handle = 'example-part';
  const href = '/products/example-part';
  for (const source of [undefined, '/shop', '/in-stock', '/shop/techart', '/shop/brands/porsche/911', '/shop/novitec/ferrari/sf90/spider?category=Aerodynamics&sort=price-up']) {
    assert.equal(productHref(handle, source), href);
  }
  const exactFitment = '/shop/novitec/lamborghini/huracan/evo/rwd';
  const capristo = '/shop/capristo/audi/r8?fit=example&category=Exhaust';
  assert.equal(new URL(productHref(handle, exactFitment), 'https://example.com').searchParams.get('fitment'), exactFitment);
  assert.equal(new URL(productHref(handle, capristo), 'https://example.com').searchParams.get('fitment'), '/shop/capristo/audi/r8?fit=example');
});

test('only the two 992.2 Targa spoiler cards preselect the Cabrio/Targa part', () => {
  const spoiler = 'techart-rear-spoiler-iii-for-porsche-911-992-1-092-100-820-009';
  const base = { make: 'porsche', model: '911' };
  for (const fit of ['992_2_carrera_4s', '992_2_carrera_4_gts']) {
    const from = shopBrandHref('techart', { ...base, fit, body: 'targa', category: 'Aerodynamics' });
    const href = new URL(productHref(spoiler, from), 'https://example.com');
    assert.equal(href.pathname, `/products/${spoiler}`);
    assert.equal(href.searchParams.has('from'), false);
    assert.equal(href.searchParams.get('variant'), '50519182049333');
    assert.equal(new URL(productHref('another-part', from), 'https://example.com').searchParams.get('variant'), null);
  }
  for (const from of [
    '/shop/techart/porsche/911/992-2/carrera-4s/coupe',
    '/shop/techart/porsche/911/992-2/carrera-4s/cabriolet',
    '/shop/techart/porsche/911/992-2/gt3-touring/coupe',
    '/shop/techart/porsche/911/992-1/targa-4s',
  ]) {
    const href = new URL(productHref(spoiler, from), 'https://example.com');
    assert.equal(href.searchParams.has('from'), false);
    assert.equal(href.searchParams.get('variant'), null);
  }
  assert.equal(productHref(spoiler), `/products/${spoiler}`);
});

test('Huracán keeps nested version routes disjoint from the six main programmes', () => {
  const { huracanVersions } = load(resolve(root, 'lib/shop/novitec-huracan-fitment.ts'));
  const family = { brand: 'novitec', make: 'lamborghini', model: 'huracan' };
  const parent = '/shop/novitec/lamborghini/huracan';
  const groups = {
    base: ['rwd', 'rwd_spyder', 'coupe', 'spyder'],
    evo: ['rwd', 'rwd_spyder', 'coupe', 'spyder'],
    performante: ['coupe', 'spyder'],
    sterrato: [],
    tecnica: [],
    sto: [],
  };
  for (const [body, keys] of Object.entries(groups)) {
    assert.deepEqual(huracanVersions({ ...family, body }).map(version => version.key), keys);
    for (const submodel of keys) {
      const scope = { ...family, body, submodel };
      const path = `${parent}/${body}/${submodel.replaceAll('_', '-')}`;
      assert.equal(shopBrandHref('novitec', scope), path);
      assert.deepEqual(shopPathFilters(path), scope);
    }
  }
});

test('Huracán listings and options require positive fitment at SKU level', () => {
  const { filterProducts } = load(resolve(root, 'lib/shop/taxonomy.ts'));
  const { huracanProductSkus, matchesHuracanSku } = load(resolve(root, 'lib/shop/novitec-huracan-fitment.ts'));
  const { productBackLink } = load(resolve(root, 'lib/shop/product-breadcrumbs.ts'));
  const evo = { brand: 'novitec', make: 'lamborghini', model: 'huracan', body: 'evo' };
  const makeProduct = (sku, group = 'evo') => ({
    handle: 'novitec-lamborghini-huracan-' + sku,
    vendor: 'NOVITEC', tags: ['brand_novitec', 'car_lamborghini', 'model_huracan_' + group],
  });
  const badge = makeProduct('l6-222-99');
  const spoiler = makeProduct('l6-222-76');
  const scoop = makeProduct('l6-222-65', 'performante');
  assert.deepEqual(huracanProductSkus({ ...evo, submodel: 'rwd' }, badge.handle), ['L6 222 94']);
  assert.deepEqual(huracanProductSkus({ ...evo, submodel: 'coupe' }, badge.handle), ['L6 222 99']);
  assert.deepEqual(filterProducts([spoiler], { ...evo, submodel: 'rwd_spyder' }), [spoiler]);
  assert.deepEqual(filterProducts([spoiler], { ...evo, submodel: 'spyder' }), []);
  assert.deepEqual(filterProducts([scoop], { ...evo, body: 'performante', submodel: 'spyder' }), []);
  assert.deepEqual(filterProducts([scoop], { ...evo, body: 'performante', submodel: 'coupe' }), [scoop]);
  assert.equal(matchesHuracanSku(['L4 222 10 + L4 222 BR'], 'L4-222-10 + L4 222 BR'), true);
  assert.equal(matchesHuracanSku(['L4 222 10 + L4 222 BR'], 'L4 222 10'), false);
  const nl4 = huracanProductSkus({ ...evo, submodel: 'coupe' }, makeProduct('l4-222-55').handle);
  assert.deepEqual(nl4, ['L4 222 75', 'L4 222 85', 'L4 222 95', 'L4 222 55/65', 'L4 222 55/65 BR', 'L4 222 55/65 PO']);
  for (const finish of ['BR', 'PO']) {
    assert.equal(matchesHuracanSku(nl4, 'L4 222 55/65 ' + finish), true);
    assert.equal(matchesHuracanSku(nl4, 'L4 222 55/65 + L4 222 ' + finish), true);
    assert.equal(matchesHuracanSku(nl4, 'L4 222 50/60 ' + finish), false);
  }
  assert.equal(matchesHuracanSku(['L4 222 55/65 BR'], 'L4 222 55/65 PO'), false);
  assert.equal(matchesHuracanSku(nl4, 'L4 222 55/65 + L4 333 BR'), false);
  const destination = shopBrandHref('novitec', { ...evo, submodel: 'rwd' });
  assert.equal(productBackLink(badge, destination).href, '/brands/novitec/lamborghini/huracan/evo/rwd');
});

const { ferrariParts, ferrariCardCopy, coupeParts, coupeCardCopy, variantAvailability } = load(resolve(root, 'lib/shop/vehicle-parts.ts'));
test('Coupé combines both suppliers but excludes pending, Spider-only and unrelated fitments', () => {
  const part = (vendor, handle, ...tags) => ({
    vendor, handle, title: handle, productType: 'Exhaust',
    tags: ['make_ferrari', 'model_12cilindri', ...tags],
  });
  const novitec = part('NOVITEC', 'exhaust');
  const capristo = part('CAPRISTO', 'downpipes', 'fit_12cilindri_12cilindri', 'fit_12cilindri_spider');
  const parts = coupeParts([novitec, capristo,
    part('CAPRISTO', 'spider', 'fit_12cilindri_spider'),
    part('CAPRISTO', 'generic'),
    part('NOVITEC', 'unknown', 'review_fitment'),
    { ...novitec, tags: ['make_ferrari', 'model_812'] },
  ]);
  assert.deepEqual(parts.map(p => p.handle), ['exhaust', 'downpipes']);
  assert.equal(parts[0].programmeCategory, 'Performance & Exhaust');
  assert.deepEqual(coupeParts([capristo]), [capristo]);
});
test('Coupé cards preserve reference numbers and distinguish special-order variants', () => {
  const title = 'NOVITEC - Exhaust System for Ferrari 12Cilindri - F1 012 11/ 21/ 31';
  assert.deepEqual(coupeCardCopy(title), { title: 'Exhaust System', reference: 'F1 012 11/ 21/ 31' });
  assert.deepEqual(coupeCardCopy('Unusual listing'), { title: 'Unusual listing' });
  const onOrder = { availableForSale: true, currentlyNotInStock: true };
  const inStock = { availableForSale: true, currentlyNotInStock: false };
  assert.equal(variantAvailability([onOrder]), 'Special Order');
  assert.equal(variantAvailability([inStock]), 'In Stock');
  assert.equal(variantAvailability([onOrder, inStock]), 'In Stock');
  assert.equal(variantAvailability([inStock, onOrder]), 'In Stock');
  assert.equal(variantAvailability([onOrder, { ...inStock, availableForSale: false }]), 'Special Order');
  assert.equal(variantAvailability([{ ...onOrder, availableForSale: false }]), 'Out of stock');
});

test('Ferrari vehicle paths round trip through filters and preserve the exact Coupé return URL', () => {
  const coupe = vehicleBrowseHref('ferrari', '12cilindri', 'coupe');
  assert.equal(coupe, '/vehicles/ferrari/12cilindri?version=coupe');
  for (const path of [coupe, '/vehicles/ferrari/12cilindri/coupe', '/shop/vehicles/ferrari/12cilindri/coupe', '/shop/brands/ferrari/12cilindri/coupe']) {
    assert.deepEqual(shopPathFilters(path), { view: 'vehicles', make: 'ferrari', model: '12cilindri', body: 'coupe' });
  }
  assert.equal(shopPathFilters('/vehicles/ferrari/gtc4-lusso').model, 'gtc4_lusso');
  const host = 'www.luxuryperformance.com';
  const source = coupe + '&upgrade=wheels&upgrade=performance-and-exhausts&supplier=novitec&sort=price-up';
  const product = { vendor: 'NOVITEC', handle: 'test', title: 'Exhaust', productType: 'Exhaust', tags: ['make_ferrari', 'model_12cilindri'] };
  assert.equal(productHref(product.handle, source), '/products/test');
  assert.equal(productBackLink(product, sameSiteShopReferrer('https://' + host + source, host)).href, source);
  assert.notEqual(productBackLink({ ...product, tags: ['make_ferrari', 'model_812'] }, source).href, source);
  assert.equal(sameSiteShopReferrer('https://other.example' + source, host), undefined);
});

test('Ferrari version pages combine suppliers by application and retain the exact filtered return path', () => {
  const part = (vendor, handle, ...tags) => ({
    vendor, handle, title: handle, productType: 'Exhaust', tags: ['make_ferrari', ...tags],
  });
  const items = [
    part('NOVITEC', 'novitec-ferrari-296-f1-296-10', 'model_296_gtb'),
    part('Capristo', 'shared', 'model_296', 'fit_296_gtb', 'fit_296_gts'),
    part('Valvetronic Designs', 'ferrari-296-gtb-gts-sport-exhaust-package', 'car_model_gtb', 'car_model_gts'),
    part('Capristo', 'on-hold', 'model_296', 'fit_296_gtb', 'review_price'),
    part('Capristo', 'no-version', 'model_296'),
  ];
  const handles = body => ferrariParts(items, '296', body).map(p => p.handle);
  assert.deepEqual(handles('gtb'), items.slice(0, 3).map(p => p.handle));
  assert.deepEqual(handles('gts'), items.slice(1, 3).map(p => p.handle));
  assert.deepEqual(handles('speciale'), []);
  assert.deepEqual(handles(), []);
  assert.deepEqual(handles('invalid'), []);
  const path = '/vehicles/ferrari/296?version=gtb&supplier=capristo&sort=price-up';
  const from = sameSiteShopReferrer('https://example.com' + path, 'example.com');
  assert.deepEqual(productBackLink(items[1], from), { label: 'Back to 296 GTB parts', href: path });
  assert.equal(productBackLink(items[2], from).href, path);
  const comparison = '/vehicles/ferrari/296?version=gts&version=gtb&sort=price-up';
  assert.equal(productBackLink(items[0], comparison).href, comparison);
  assert.notEqual(productBackLink(items[0], '/vehicles/ferrari/296?version=gts').href, '/vehicles/ferrari/296?version=gts');
  assert.notEqual(productBackLink(items[4], from).href, path);
  assert.deepEqual(ferrariCardCopy({ ...items[0], title: 'NOVITEC Exhaust for Ferrari 296 GTB' }, '296 GTB'),
    { title: 'Exhaust', reference: 'F1 296 10' });
});

test('Ferrari catalogues respect model aliases, body tags and NOVITEC exclusions', () => {
  const capristo = (model, fit) => ({ vendor: 'Capristo', title: fit, handle: fit, productType: 'Exhaust',
    tags: ['make_ferrari', 'model_' + model, 'fit_' + fit] });
  const items = [capristo('812', '812_superfast_with_opf'), capristo('812', '812_superfast_without_opf'),
    capristo('roma', 'roma_roma'), capristo('gtc4lusso', 'gtc4lusso_v12'),
    { vendor: 'NOVITEC', handle: 'novitec-rearspoiler-carbon-12cilindri-coupe', title: 'Rear spoiler',
      productType: 'Aero', tags: ['make_ferrari', 'model_12cilindri'] }];
  assert.equal(ferrariParts(items, '812', 'superfast').length, 2);
  assert.equal(ferrariParts(items, '812', 'gts').length, 0);
  assert.equal(ferrariParts(items, 'roma', 'coupe').length, 1);
  assert.equal(ferrariParts(items, 'roma', 'spider').length, 0);
  assert.equal(ferrariParts(items, 'gtc4_lusso').length, 1);
  assert.equal(ferrariParts(items, '12cilindri', 'coupe').length, 1);
  assert.equal(ferrariParts(items, '12cilindri', 'spider').length, 0);
});

test('Ferrari category links preselect the make and keep only eligible category products', () => {
  const { categoryHref } = load(resolve(root, 'lib/shop/category-pages.ts'));
  const { categoryCatalogue } = load(resolve(root, 'app/categories/[category]/catalogue.ts'));
  const part = (handle, make, model, type, tags = []) => ({
    handle, title: handle, vendor: 'CAPRISTO', productType: type,
    tags: ['make_' + make, 'model_' + model, ...tags],
  });
  const shared = part('exhaust', 'ferrari', '12cilindri', 'Exhaust', ['fit_12cilindri_12cilindri', 'fit_12cilindri_spider']);
  const spider = part('tips', 'ferrari', '12cilindri', 'Exhaust', ['fit_12cilindri_spider']);
  const other = part('r8', 'audi', 'r8', 'Exhaust');
  const { models, parts } = categoryCatalogue([shared, spider, other,
    part('unconfirmed', 'ferrari', '12cilindri', 'Exhaust', ['fit_12cilindri_spider', 'review_fitment']),
    part('box', 'ferrari', '12cilindri', 'Performance', ['fit_12cilindri_12cilindri']),
    part('spoiler', 'ferrari', '12cilindri', 'Aerodynamics', ['fit_12cilindri_12cilindri']),
  ], 'exhausts');
  const href = categoryHref('exhausts', 'ferrari');
  assert.equal(href, '/categories/exhausts?make=ferrari');
  assert.equal(categoryHref('exhausts'), '/categories/exhausts');
  assert.deepEqual(parts(''), [shared, spider, other]);
  assert.deepEqual(parts('ferrari'), [shared, spider]);
  assert.deepEqual(parts('ferrari', models.ferrari[0].variants.find(v => v.body === 'coupe')), [shared]);
  const source = href + '&supplier=capristo&page=2';
  assert.equal(productBackLink(shared, sameSiteShopReferrer('https://example.com' + source, 'example.com')).href, source);
  assert.notEqual(productBackLink(other, source).href, source);
});

test('home category counts match the linked catalogues including shared and held parts', () => {
  const { categoryCardCounts, categoryCatalogue } = load(resolve(root, 'app/categories/[category]/catalogue.ts'));
  const { buildVehicleChoices } = load(resolve(root, 'app/preview/shop/vehicle-data.ts'));
  const { prepareBrandCatalogue } = load(resolve(root, 'app/preview/shop/brand-catalogue.ts'));
  const { lxpCategories } = load(resolve(root, 'lib/shop/lxp-categories.ts'));
  const part = (handle, tags) => ({ handle, title: handle, vendor: 'CAPRISTO', productType: 'Exhaust', tags });
  const data = [
    part('shared', ['make_ferrari', 'model_12cilindri', 'fit_12cilindri_12cilindri', 'fit_12cilindri_spider']),
    part('review', ['make_ferrari', 'model_12cilindri', 'review_fitment']),
    part('r8', ['make_audi', 'model_r8']),
  ];
  const catalogue = prepareBrandCatalogue(data);
  const counts = categoryCardCounts(catalogue, buildVehicleChoices(catalogue).ferrari);
  assert.equal(counts['performance-and-exhausts'], 2);
  for (const { slug } of lxpCategories) {
    assert.equal(counts[slug], categoryCatalogue(data, slug).parts('').length, slug);
  }
});

test('accessories show make-wide results before a model is selected and preserve the product return link', () => {
  const { categoryHref, categoryPages } = load(resolve(root, 'lib/shop/category-pages.ts'));
  const { categoryCatalogue } = load(resolve(root, 'app/categories/[category]/catalogue.ts'));
  const accessory = (model, title) => ({
    handle: title, title, vendor: 'NOVITEC', productType: 'Accessories',
    tags: ['make_ferrari', 'model_' + model, 'category_accessories'],
  });
  const reflector = accessory('296_gtb', 'reflector');
  const lamp = accessory('458_italia', 'fog-light');
  const { models, parts } = categoryCatalogue([reflector, lamp,
    { ...lamp, handle: 'held', tags: [...lamp.tags, 'review_fitment'] },
    { ...lamp, handle: 'exhaust', productType: 'Exhaust' },
    { ...lamp, handle: 'module', tags: ['make_lamborghini', 'model_aventador'] },
  ], 'accessories');
  const href = categoryHref('accessories', 'ferrari');
  assert.equal(href, '/categories/accessories?make=ferrari');
  assert.equal(categoryPages.find(item => item.slug === 'accessories').name, 'Accessories & Other Parts');
  assert.deepEqual(parts('ferrari').map(item => item.handle).sort(), ['fog-light', 'reflector']);
  assert.deepEqual(parts('ferrari', models.ferrari.find(item => item.slug === '458')).map(item => item.handle), ['fog-light']);
  assert.equal(productBackLink(lamp, href).href, href);
});

const { directoryRedirect } = load(resolve(root, 'lib/shop/directory-redirect.ts'));
function migrated(href) {
  const url = new URL(href, 'https://www.luxuryperformance.com');
  return directoryRedirect(url.pathname, url.searchParams);
}

test('collectibles have a dedicated catalogue with direct product links and category returns', () => {
  const model = { vendor: 'LXP Collectibles', tags: [], handle: 'jesko' };
  const engines = '/collectibles?category=Model+Engines';
  assert.equal(migrated('/shop/collectibles'), '/collectibles');
  assert.equal(migrated('/shop?brand=collectibles&category=Model+Engines'), engines);
  assert.equal(legacyShopHref({ brand: 'collectibles' }), '/collectibles');
  assert.equal(productHref(model.handle, engines), '/products/jesko');
  assert.equal(productBreadcrumbs(model).at(-1).href, '/collectibles');
  assert.equal(productBackLink(model).href, '/collectibles');
  assert.equal(productBackLink(model, engines).href, engines);
});

test('Porsche generation links resolve to the vehicle catalogue without touching TECHART', () => {
  const filters = 'version=carrera&upgrade=wheels&upgrade=suspension';
  const goal = '/vehicles/porsche/911?' + filters + '&generation=992-1';
  for (const prefix of ['/vehicles', '/shop/vehicles', '/shop/brands', '/brands']) {
    assert.equal(migrated(prefix + '/porsche/911/992-1?' + filters), goal);
  }
  assert.equal(migrated(goal), undefined);
  assert.equal(migrated('/vehicles/porsche/cayenne/e3-2'), '/vehicles/porsche/cayenne?generation=e3-2');
  assert.equal(migrated('/vehicles/porsche/cayenne/992-1'), undefined);
  assert.equal(migrated('/shop/techart/porsche/911/992-1/carrera/coupe'), undefined);
});

test('every listed By Vehicle version redirects once to a filtered model and leaves NOVITEC alone', () => {
  const { novitecVariantFamilies } = load(resolve(root, 'lib/shop/novitec-variants.ts'));
  const filters = 'upgrade=wheels&upgrade=suspension&supplier=novitec&sort=price-up&page=2&utm_source=mail';
  for (const [make, models] of Object.entries(novitecVariantFamilies)) {
    for (const [model, variants] of Object.entries(models)) {
      for (const { key, soldOut } of variants) {
        const family = [make, model].join('/').replaceAll('_', '-');
        const version = key.replaceAll('_', '-');
        const path = family + '/' + version;
        assert.equal(migrated('/brands/novitec/' + path), undefined);
        if (soldOut) {
          assert.equal(migrated('/vehicles/' + path), undefined);
          continue;
        }
        const target = '/vehicles/' + family + '?version=' + version + '&' + filters;
        for (const base of ['/vehicles/', '/shop/vehicles/', '/shop/brands/', '/brands/']) {
          assert.equal(migrated(base + path + '?' + filters), target);
        }
        assert.equal(migrated(target), undefined);
        assert.equal(shopPathFilters(target).body, key);
      }
    }
  }
  assert.equal(migrated('/vehicles/lamborghini/huracan/evo?body_style=spyder&drivetrain=awd&version=sto'),
    '/vehicles/lamborghini/huracan?version=evo&body_style=spyder&drivetrain=awd');
  assert.equal(migrated('/vehicles/ferrari/12cilindri/unknown'), undefined);
  assert.equal(migrated('/vehicles/ferrari/12cilindri?version=coupe&version=spider'), undefined);
  assert.equal(migrated('/brands/novitec/lamborghini/huracan/evo/awd-spyder'), undefined);
});

test('old vehicle paths resolve in one hop without redirecting supplier or product pages', () => {
  const { carMakes } = load(resolve(root, 'lib/shop/car-makes.ts'));
  for (const make of carMakes) {
    const path = make.replaceAll('_', '-');
    for (const base of ['/brands', '/shop/brands', '/shop/vehicles']) {
      assert.equal(migrated(base + '/' + path), '/vehicles/' + path);
    }
  }
  const query = '?upgrade=wheels&upgrade=suspension&supplier=novitec&utm_source=mail';
  assert.equal(migrated('/brands/ferrari/12cilindri/coupe' + query), '/vehicles/ferrari/12cilindri?version=coupe&' + query.slice(1));
  assert.equal(migrated('/brands/audi/rsq8'), '/vehicles/audi/rs-q8');
  assert.equal(migrated('/shop/vehicles/ferrari/gtc4lusso'), '/vehicles/ferrari/gtc4-lusso');
  assert.equal(migrated('/shop?make=lamborghini&model=huracan&body=sto&sort=price-up'), '/vehicles/lamborghini/huracan?version=sto&sort=price-up');
  assert.equal(migrated('/shop/brands?upgrade=interior'), '/categories/interior');
  assert.equal(migrated('/shop/brands/ferrari/upgrades/accessories'), '/categories/accessories?make=ferrari');
  for (const path of ['/brands', '/brands/novitec', '/brands/novitec/ferrari/812', '/vehicles', '/vehicles/audi',
    '/shop/novitec/ferrari/488/n-largo', '/products/gintani-huracan', '/in-stock', '/categories/exhausts', '/partners/novitec/stories/example']) {
    assert.equal(migrated(path), undefined, path);
  }
});

test('only equivalent shop directories move to the current brand catalogue', () => {
  const { brandDirectoryPath } = load(resolve(root, 'lib/shop/routes.ts'));
  const query = '?upgrade=wheels&upgrade=suspension&sort=price-up&page=2&utm_source=mail';
  for (const suffix of ['novitec', 'novitec/ferrari', 'novitec/lamborghini', 'capristo', 'gintani', 'valvetronic', 'fi-exhaust']) {
    const [brand, make] = suffix.split('/');
    const old = '/shop/' + suffix;
    const target = '/brands/' + suffix;
    assert.equal(brandDirectoryPath(old), target);
    assert.equal(migrated(old), target);
    assert.equal(migrated(old + query), target + query);
    assert.equal(migrated(target + query), undefined);
    assert.equal(shopBrandHref(brand, { make }), target);
    assert.equal(shopBrandHref(brand, { make, sort: 'price-up' }), target + '?sort=price-up');
    assert.equal(productBackLink({ handle: 'example', vendor: brand.replace('-', ' '), tags: [] }, target + query).href, target + query);
  }
  for (const path of ['/shop', '/shop/capristo?view=accessories', '/shop/novitec/ferrari?choose=1',
    '/shop/valvetronic?category=Exhaust', '/shop/capristo?min_price=1000', '/shop/capristo?fit=992_1_gt3']) {
    assert.equal(migrated(path), undefined, path);
  }
  assert.equal(shopBrandHref('capristo', { view: 'accessories' }), '/shop/capristo?view=accessories');
  assert.equal(shopPathFilters('/shop/fi-exhaust').brand, 'fi-exhaust');
});

test('retired shop directories go directly to a current catalogue with the car still selected', () => {
  for (const [old, target] of [
    ['/shop/oem', '/in-stock?stock_group=used'],
    ['/shop/urban', '/in-stock'],
    ['/shop/capristo/ferrari', '/brands/capristo?make=ferrari'],
    ['/shop/gintani/porsche/911', '/brands/gintani?make=porsche&model=porsche-911'],
    ['/shop/capristo/porsche/911?generation=992_1', '/vehicles/porsche/911?generation=992-1&supplier=capristo'],
    ['/shop/valvetronic/ferrari/812/gts', '/vehicles/ferrari/812?version=gts&supplier=valvetronic'],
    ['/shop/valvetronic/ferrari/sf90/spider', '/brands/valvetronic?make=ferrari&model=ferrari-sf90'],
    ['/shop/capristo/ferrari/812/gts', '/brands/capristo?make=ferrari&model=ferrari-812&version=812_gts'],
    ['/shop/capristo/ferrari/12cilindri/coupe', '/vehicles/ferrari/12cilindri?version=coupe&supplier=capristo'],
    ['/shop/capristo/ferrari/sf90/spider', '/brands/capristo?make=ferrari&model=ferrari-sf90&version=sf90_spider'],
    ['/shop/capristo/ferrari/f8/tributo', '/brands/capristo?make=ferrari&model=ferrari-f8&version=f8_tributo'],
    ['/shop/capristo/ferrari/f8?fit=f8_tributo', '/brands/capristo?make=ferrari&model=ferrari-f8&version=f8_tributo'],
  ]) {
    assert.equal(migrated(old), target, old);
    assert.equal(migrated(target), undefined);
  }
  for (const model of ['california', 'ff', 'monza', 'portofino']) {
    const link = '/vehicles/ferrari/' + model + '?supplier=novitec';
    assert.equal(migrated('/shop/novitec/ferrari/' + model), link);
    assert.equal(shopBrandHref('novitec', { make: 'ferrari', model }), link);
  }
  const params = new URL(migrated('/shop/capristo/ferrari/812/superfast?utm_source=mail&upgrade=wheels&upgrade=suspension'), 'https://example.com').searchParams;
  assert.deepEqual(params.getAll('version'), ['812_superfast_with_opf','812_superfast_without_opf']);
  assert.deepEqual(params.getAll('upgrade'), ['wheels','suspension']);
  assert.equal(params.get('utm_source'), 'mail');
  assert.equal(migrated('/shop/capristo/ferrari/812/invalid'), undefined);
  assert.equal(migrated('/shop?page=2'), undefined);
});

test('old upgrade paths retain campaign tracking, TECHART selections and stock groups', () => {
  for (const base of ['/partners', '/upgrades']) {
    assert.equal(migrated(base), '/brands');
    assert.equal(migrated(base + '/novitec/ferrari/296?utm_source=mail'), '/brands/novitec/ferrari/296?utm_source=mail');
    assert.equal(migrated(base + '/urban?utm_source=mail'), '/in-stock?utm_source=mail&stock_group=urban');
    assert.equal(migrated(base + '/techart?model=911&fit=992_2_carrera_t'), '/shop/techart/porsche/911/992-2/carrera-t');
  }
  assert.equal(migrated('/shop/in-stock?stock_group=used&sort=price-up'), '/in-stock?stock_group=used&sort=price-up');
  assert.equal(migrated('/shop?view=stock&stock_group=urban'), '/in-stock?stock_group=urban');
  const path = '/in-stock?stock_group=used&make=ferrari';
  assert.equal(sameSiteShopReferrer('https://example.com' + path, 'example.com'), path);
  assert.equal(productBackLink({ handle: 'used-part' }, path).href, path);
  assert.equal(sameSiteShopReferrer('https://example.com/brands/novitec', 'example.com'), '/brands/novitec');
});

test('NOVITEC vehicle links preserve supplier and category without changing unfiltered destinations', () => {
  const { vehicleChoiceHref } = load(resolve(root, 'app/preview/shop/vehicle-navigation.ts'));
  const version = { slug: '12cilindri', body: 'coupe', brands: [] };
  assert.equal(vehicleChoiceHref('ferrari', version, undefined, 'novitec'), '/brands/novitec/ferrari/12cilindri/coupe');
  assert.equal(vehicleChoiceHref('ferrari', version, 'wheels', 'novitec'), '/brands/novitec/ferrari/12cilindri/coupe?upgrade=wheels');
  const spider = { ...version, body: 'spider' };
  assert.equal(vehicleChoiceHref('ferrari', spider, undefined, 'novitec'), '/brands/novitec/ferrari/12cilindri/spider');
  assert.equal(vehicleChoiceHref('ferrari', spider), '/vehicles/ferrari/12cilindri?version=spider');
  assert.equal(vehicleChoiceHref('mclaren', { slug: 'artura', brands: [] }, undefined, 'novitec'), '/brands/novitec/mclaren/artura');
  assert.equal(vehicleChoiceHref('ferrari', version), '/vehicles/ferrari/12cilindri?version=coupe');
});

test('NOVITEC Ferrari model and version links keep the brand and the selected category', () => {
  const { vehicleChoiceHref } = load(resolve(root, 'app/preview/shop/vehicle-navigation.ts'));
  const { novitecVariantFamilies, hasNovitecFerrariPage } = load(resolve(root, 'lib/shop/novitec-variants.ts'));
  assert.equal(migrated('/shop/novitec/ferrari/488/n-largo'), undefined);
  assert.equal(migrated('/shop/novitec/ferrari/sf90?category=Exhaust'), undefined);
  const singles = ['purosangue', '849_testarossa', 'amalfi', 'gtc4_lusso', 'daytona_sp3'];
  for (const slug of [...Object.keys(novitecVariantFamilies.ferrari), ...singles]) {
    const versions = novitecVariantFamilies.ferrari[slug] ?? [];
    for (const version of [undefined, ...versions]) {
      const body = version?.key;
      assert.equal(hasNovitecFerrariPage(slug, body), !version?.soldOut);
      if (version?.soldOut) continue;
      const choice = { slug, body, brands: [] };
      const path = [slug, body].filter(Boolean).join('/').replaceAll('_', '-');
      assert.equal(vehicleChoiceHref('ferrari', choice, 'wheels', 'novitec'), '/brands/novitec/ferrari/' + path + '?upgrade=wheels');
      assert.equal(vehicleChoiceHref('ferrari', choice), '/vehicles/ferrari/' + path.replace('/', '?version='));
      assert.equal(migrated('/shop/novitec/ferrari/' + path + '?upgrade=wheels&sort=price-up'),
        '/brands/novitec/ferrari/' + path + '?upgrade=wheels&sort=price-up');
    }
    assert.equal(hasNovitecFerrariPage(slug, 'unknown'), false);
  }
});

test('NOVITEC Lamborghini selectors and leaf pages redirect once, retaining filters', () => {
  const { supplierVehicleHref } = load(resolve(root, 'lib/shop/routes.ts'));
  const { lamborghiniModelOrder, lamborghiniVariantFamilies } = load(resolve(root, 'lib/shop/novitec-lamborghini-range.ts'));
  const { huracanVersions } = load(resolve(root, 'lib/shop/novitec-huracan-fitment.ts'));
  const paths = new Set();
  for (const model of lamborghiniModelOrder) {
    for (const version of [undefined, ...(lamborghiniVariantFamilies[model] ?? [])]) {
      const body = version?.key;
      const scope = { brand: 'novitec', make: 'lamborghini', model, body };
      for (const trim of [undefined, ...huracanVersions(scope)]) {
        const url = supplierVehicleHref('novitec', 'lamborghini', model, body, 'wheels', trim?.key);
        const suffix = [model, body, trim?.key].filter(Boolean).join('/').replaceAll('_', '-');
        assert.equal(url, '/brands/novitec/lamborghini/' + suffix + '?upgrade=wheels');
        assert.equal(migrated('/shop/novitec/lamborghini/' + suffix + '?upgrade=wheels'), url);
        assert.equal(migrated(url), undefined);
        paths.add(url);
      }
    }
  }
  assert.equal(paths.size, 34);
  for (const path of ['huracan/sto/spyder', 'huracan/evo/n-largo', 'urus/se/spyder', 'huracan/base/n-largo-spyder']) {
    assert.equal(migrated('/shop/novitec/lamborghini/' + path), undefined);
  }
});

test('EVO product links keep the confirmed drivetrain SKU without including the current filters', () => {
  const { matchingContext } = load(resolve(root, 'lib/shop/product-breadcrumbs.ts'));
  const { huracanProductSkus } = load(resolve(root, 'lib/shop/novitec-huracan-fitment.ts'));
  const badge = { handle: 'novitec-lamborghini-huracan-l6-222-99', vendor: 'NOVITEC',
    tags: ['brand_novitec', 'car_lamborghini', 'model_huracan_evo'] };
  for (const [version, sku] of [['rwd', 'L6 222 94'], ['coupe', 'L6 222 99']]) {
    const path = '/brands/novitec/lamborghini/huracan/evo/' + version;
    const url = new URL(productHref(badge.handle, path + '?upgrade=body-kits-and-aero&sort=price-up'), 'https://example.com');
    assert.equal(url.searchParams.get('fitment'), path);
    assert.deepEqual(huracanProductSkus(matchingContext(badge, url.searchParams.get('fitment')), badge.handle), [sku]);
  }
  assert.equal(productHref(badge.handle, '/brands/novitec/lamborghini/huracan/evo'), '/products/' + badge.handle);
});

test('NOVITEC McLaren routes retain filters across all six families, GT and Senna', () => {
  const { supplierVehicleHref } = load(resolve(root, 'lib/shop/routes.ts'));
  for (const model of ['750s', 'artura', '765lt', '720s', '600lt', '570s', 'gt', 'senna']) {
    for (const body of [undefined, 'coupe', 'spider']) {
      const path = model + (body ? '/' + body : '');
      const old = '/shop/novitec/mclaren/' + path;
      if (body && ['gt', 'senna'].includes(model)) {
        assert.equal(migrated(old), undefined);
        continue;
      }
      const canonical = '/brands/novitec/mclaren/' + path;
      const query = '?upgrade=wheels&sort=price-up';
      assert.equal(supplierVehicleHref('novitec', 'mclaren', model, body), canonical);
      assert.equal(migrated(old + query), canonical + query);
      assert.equal(migrated(canonical), undefined);
    }
  }
  assert.equal(migrated('/shop/novitec/mclaren/720s/n-largo'), undefined);
  assert.equal(migrated('/shop/novitec/mclaren/570s?fit=570s_coupe'), undefined);
});

test('NOVITEC Rolls-Royce redirects only published models and versions and keeps catalogue filters', () => {
  const { supplierVehicleHref } = load(resolve(root, 'lib/shop/routes.ts'));
  const { rollsRoyceModelOrder, rollsRoyceVariantFamilies } = load(resolve(root, 'lib/shop/novitec-rolls-royce-range.ts'));
  const paths = new Set();
  for (const model of rollsRoyceModelOrder) {
    for (const variant of [undefined, ...(rollsRoyceVariantFamilies[model] ?? [])]) {
      const suffix = model + (variant ? '/' + variant.key.replaceAll('_', '-') : '');
      const target = '/brands/novitec/rolls-royce/' + suffix;
      const query = '?upgrade=wheels&sort=price-up';
      assert.equal(supplierVehicleHref('novitec', 'rolls_royce', model, variant?.key), target);
      assert.equal(migrated('/shop/novitec/rolls-royce/' + suffix + query), target + query);
      assert.equal(migrated(target), undefined);
      assert.equal(vehicleBrowseHref('rolls_royce', model, variant?.key), '/vehicles/rolls-royce/' + suffix.replace('/', '?version='));
      paths.add(target);
    }
  }
  assert.equal(paths.size, 14);
  for (const suffix of ['ghost/series-i', 'spectre/series-ii', 'ghost/ii?fit=unknown', 'unknown']) {
    assert.equal(migrated('/shop/novitec/rolls-royce/' + suffix), undefined);
  }
});

test('direct FI Exhaust links and saved catalogue visits return to current pages', () => {
  const { productFitmentNavigation } = load(resolve(root, 'app/preview/shop/vehicle-data.ts'));
  const { catalogueSource } = load(resolve(root, 'lib/shop/product-return.ts'));
  const item = { vendor: 'FI Exhaust', title: 'Ferrari 296 GTB/GTS', productType: 'Exhaust',
    handle: 'fi-exhaust-ferrari-296-gtb-gts-fr-296-cboe', tags: ['fi-2026','fi_application_86','make_ferrari','model_296'] };
  const { models } = productFitmentNavigation(item);
  const model = '/vehicles/ferrari/296?supplier=fi-exhaust';
  assert.deepEqual(models, [{ name: 'Ferrari 296', href: model }]);
  assert.equal(productBackLink(item, undefined, models).href, model);
  assert.equal(productBackLink(item, '/shop/fi-exhaust/ferrari/296', models).href, model);
  assert.equal(productBackLink(item, undefined, []).href, '/brands/fi-exhaust');
  assert.equal(productBackLink(item, undefined, [...models, ...models]).href, '/brands/fi-exhaust');
  for (const path of ['/shop/fi-exhaust/ferrari/296','/shop/capristo','/shop/techart/porsche/911','//example.com']) {
    assert.equal(catalogueSource(path), false);
  }
  const host = 'www.luxuryperformance.com';
  for (const path of ['/shop?supplier=fi-exhaust&page=2', '/brands/fi-exhaust?make=ferrari&model=ferrari-296-gtb-gts&sort=price-up', '/search?q=296']) {
    const ref = sameSiteShopReferrer('https://' + host + path, host);
    assert.equal(productBackLink(item, ref, models).href, path);
  }
});

test('saved browser history for an obsolete shop picker cannot override the product fallback', () => {
  const { productReturnForEntry } = load(resolve(root, 'components/shop/product-navigation.ts'));
  const entry = {handle: 'example', href: '/shop/capristo/ferrari/296'};
  globalThis.window = {history: {state: {__lxpProductReturn: entry}}};
  try {
    assert.equal(productReturnForEntry(entry.handle), undefined);
    for (const href of ['/brands/capristo?make=ferrari&model=ferrari-296#parts', '/#featured-products', '/vehicles/ferrari/296?version=gtb&version=gts#parts']) {
      entry.href = href;
      assert.equal(productReturnForEntry(entry.handle), href);
    }
  } finally {
    delete globalThis.window;
  }
});

test('returning to a cached catalogue uses one anchor and preserves the exact history position', () => {
  const { cataloguePosition } = load(resolve(root, 'components/shop/product-navigation.ts'));
  const pathname = '/brands/fi-exhaust';
  const search = '?make=ferrari&model=ferrari-296-gtb-gts&sort=price-up';
  const saved = { href: pathname + search + '#parts', end: 1, scroll: 988 };
  const state = { __lxpCataloguePosition: saved };
  const changes = [];
  globalThis.window = {
    location: { pathname, search, hash: '#parts#parts' },
    history: { state, replaceState: (...args) => changes.push(args) },
  };
  try {
    assert.equal(cataloguePosition(), saved);
    assert.deepEqual(changes, [[state, '', saved.href]]);
    window.location.hash = '#parts';
    assert.equal(cataloguePosition(), saved);
    window.location.hash = '#parts#other';
    assert.equal(cataloguePosition(), undefined);
    assert.equal(changes.length, 1);
  } finally {
    delete globalThis.window;
  }
});

test('only existing unfiltered stock pages get their own canonical URL', () => {
  const { stockPageMetadata } = load(resolve(root, 'lib/shop/catalogue-pages.ts'));
  assert.equal(stockPageMetadata({}, 0).filtered, false);
  assert.deepEqual(stockPageMetadata({ page: '2', utm_source: 'email' }, 25),
    { filtered: false, suffix: '?page=2', titleSuffix: ' | Page 2' });
  assert.equal(stockPageMetadata({ page: '2' }, 24).filtered, true);
  for (const query of [{ page: '3' }, { page: '02' }, { page: ['2','3'] }, { page: '0' }, { page: '2', sort: 'newest' },
    { stock_group: 'used', page: '2' }, { make: 'ferrari' }, { q: 'wheel' }]) {
    assert.deepEqual(stockPageMetadata(query, 44), { filtered: true, suffix: '', titleSuffix: '' });
  }
});

test('share images follow the canonical path and preserve article and catalogue metadata', () => {
  const { withSharing } = load(resolve(root, 'lib/share-metadata.ts'));
  const original = {
    title: 'Article', alternates: { canonical: '/news/example' },
    openGraph: { type: 'article', title: 'Article', images: ['old.jpg'] },
    robots: { index: false, follow: true },
  };
  const meta = withSharing(original);
  assert.equal(meta.openGraph.type, 'article');
  assert.equal(meta.openGraph.images[0].url, '/share/news/example.jpg');
  assert.deepEqual(meta.openGraph.images, meta.twitter.images);
  assert.equal(meta.twitter.card, 'summary_large_image');
  assert.deepEqual(meta.robots, original.robots);
  const page = withSharing({ title: 'Shop', alternates: { canonical: '/shop?page=2' } });
  assert.equal(page.openGraph.images[0].url, '/share/shop.jpg');
  assert.equal(page.alternates.canonical, '/shop?page=2');
  assert.equal(withSharing({ alternates: { canonical: '/' } }).twitter.images[0].url, '/share/home.jpg');
});

test('shop and search share the card layout while in-stock uses its own selection', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  const { withSharing } = load(resolve(root, 'lib/share-metadata.ts'));
  const shop = { layout: 'shop', title: 'SHOP', detail: 'LUXURY PERFORMANCE' };
  assert.deepEqual(shareCard('shop'), shop);
  assert.deepEqual(shareCard('search'), { ...shop, title: 'SEARCH' });
  assert.deepEqual(shareCard('in-stock'), { ...shop, title: 'IN STOCK', selection: 'stock' });
  assert.equal(withSharing({}, '/search?q=wheel').openGraph.images[0].url, '/share/search.jpg');
  assert.equal(withSharing({}, '/in-stock?page=2').openGraph.images[0].url, '/share/in-stock.jpg');
});

test('the brand directory has its own logo layout and individual brands pair photos with logos', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  assert.deepEqual(shareCard('brands'), { layout: 'brands', title: 'BRANDS', detail: 'LUXURY PERFORMANCE' });
  assert.deepEqual(shareCard('brands/voltrix'), {
    layout: 'brand-photo', image: '/images/voltrix/glossy-films.svg', logo: 'selectors/voltrix.webp',
  });
  assert.deepEqual(shareCard('brands/capristo'), {
    layout: 'brand-photo', image: '/images/partners/capristo-720s-carbon-tips.webp', logo: 'capristo.svg',
  });
  const { partners } = load(resolve(root, 'lib/partners.ts'));
  for (const partner of partners.filter(item => !item.stockOnly)) {
    const card = shareCard('brands/' + partner.slug);
    assert.ok(card?.image && card.logo, partner.slug);
  }
});

test('sharing distinguishes factory cars, tuner profiles, versions and nested Huracán specifications', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  assert.deepEqual(shareCard('vehicles'), { layout: 'vehicles', title: 'VEHICLES', detail: 'LUXURY PERFORMANCE' });
  assert.equal(shareCard('vehicles/ferrari').image, '/images/brand-models/ferrari/12cilindri.webp');
  assert.equal(shareCard('vehicles/ferrari').title, 'FERRARI');
  assert.equal(shareCard('vehicles/ferrari/12cilindri').title, '12CILINDRI');
  assert.equal(shareCard('vehicles/lamborghini/huracan').title, 'HURACÁN');
  assert.equal(shareCard('vehicles/porsche/911').title, '911');
  assert.equal(shareCard('vehicles/mercedes/g63-4x42').title, 'G 63 4×4²');
  assert.equal(shareCard('vehicles/rolls-royce').title, 'ROLLS-ROYCE');
  assert.equal(shareCard('brands/novitec/ferrari').title, 'Ferrari');
  assert.equal(shareCard('brands/novitec').title, undefined);
  const coupe = shareCard('brands/novitec/ferrari/12cilindri/coupe');
  const spider = shareCard('brands/novitec/ferrari/12cilindri/spider');
  assert.equal(coupe.detail, 'Coupé');
  assert.equal(spider.detail, 'Spider');
  assert.notEqual(coupe.image, spider.image);
  assert.equal(shareCard('brands/novitec/lamborghini/huracan/evo/rwd-spyder').detail, 'EVO RWD Spyder');
  assert.equal(shareCard('brands/novitec/rolls-royce/cullinan/series-ii').detail, 'Series II');
  const open750 = shareCard('brands/novitec/mclaren/750s/spider');
  assert.equal(open750.detail, 'Spider');
  assert.match(open750.image, /shop-profiles\/mclaren-750s-spider\.webp$/);
  assert.notEqual(open750.image, shareCard('brands/novitec/mclaren/750s/coupe').image);
  assert.equal(shareCard('shop/capristo/ferrari/12cilindri/spider').logo, 'capristo.svg');
  assert.equal(shareCard('vehicles/mercedes/c300').image, '/images/brand-models/mercedes/c300.webp');
  for (const key of ['products/example', 'vehicles/ferrari/bogus', 'brands/novitec/ferrari/296/spider', '../etc', 'news/bogus']) {
    assert.equal(shareCard(key), undefined, key);
  }
});

test('NOVITEC sharing uses framed model photos and version-specific profiles at every depth', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  const { novitecListedVariants, hasNovitecProgramme } = load(resolve(root, 'lib/shop/novitec-variants.ts'));
  const { huracanVersions } = load(resolve(root, 'lib/shop/novitec-huracan-fitment.ts'));
  const { supplierVehicleHref } = load(resolve(root, 'lib/shop/routes.ts'));
  const ranges = {
    ferrari: load(resolve(root, 'lib/shop/novitec-ferrari-range.ts')).ferrariModelOrder,
    lamborghini: load(resolve(root, 'lib/shop/novitec-lamborghini-range.ts')).lamborghiniModelOrder,
    mclaren: load(resolve(root, 'lib/shop/novitec-mclaren-range.ts')).mclarenModelOrder,
    rolls_royce: load(resolve(root, 'lib/shop/novitec-rolls-royce-range.ts')).rollsRoyceModelOrder,
  };
  for (const [make, models] of Object.entries(ranges)) {
    for (const model of models.filter(model => hasNovitecProgramme(make, model))) {
      const check = (body, submodel) => {
        const path = supplierVehicleHref('novitec', make, model, body, undefined, submodel).slice(1);
        const card = shareCard(path);
        assert.equal(card?.layout, 'novitec-model', path);
        assert.ok(card.title && card.logo === 'novitec.svg', path);
        assert.ok(readFileSync(resolve(root, 'public', card.image.slice(1))).length, path);
        if (body) {
          assert.equal(card.photo, undefined, path);
          if (make === 'ferrari' && model === '812' && ['competizione', 'competizione_a'].includes(body)) {
            assert.equal(card.image, '/images/brand-models/ferrari/812-' + body.replaceAll('_', '-') + '.webp', path);
          } else assert.match(card.image, /\/shop-profiles\//, path);
        } else {
          assert.ok(card.photo?.roof && card.photo.image === card.image, path);
        }
      };
      check();
      for (const { key: body } of novitecListedVariants(make, model)) {
        check(body);
        for (const spec of huracanVersions({ brand: 'novitec', make, model, body })) check(body, spec.key);
      }
    }
  }
  assert.match(shareCard('brands/novitec/mclaren/750s').image, /750s-coupe-/);
  assert.equal(shareCard('novitec-12cilindri-n-largo').layout, 'novitec-model');
  assert.equal(shareCard('shop/novitec/ferrari/ff').layout, 'novitec-model');
  assert.notEqual(shareCard('brands/novitec/ferrari').layout, 'novitec-model');
  assert.notEqual(shareCard('vehicles/ferrari/12cilindri').layout, 'novitec-model');
});

test('about keeps the showroom cover and contact uses a business card', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  assert.deepEqual(shareCard('about'), { layout: 'office', title: 'ABOUT', detail: 'LUXURY PERFORMANCE' });
  assert.deepEqual(shareCard('contact'), { layout: 'contact', title: 'CONTACT', detail: 'LUXURY PERFORMANCE' });
});

test('each store policy uses its own document seal and title', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  for (const [policy, title] of Object.entries({
    privacy: 'PRIVACY POLICY', terms: 'TERMS OF SALE', shipping: 'SHIPPING POLICY', returns: 'RETURNS & REFUNDS',
  })) {
    assert.deepEqual(shareCard('policies/' + policy), {
      layout: 'policy', policy, title, detail: 'LUXURY PERFORMANCE',
    });
  }
  assert.equal(shareCard('policies/unknown'), undefined);
});

test('news and archive show the latest three stories while articles keep their own covers', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  const { newsArticles } = load(resolve(root, 'lib/news.ts'));
  const stories = newsArticles.slice(0, 3).map(({ slug, title, summary }) => {
    const story = shareCard('news/' + slug);
    assert.equal(story.layout, 'news');
    assert.equal(story.title, title);
    return { title, summary, image: story.image };
  });
  const cover = { layout: 'news-cover', stories, title: 'NEWS', detail: 'LUXURY PERFORMANCE' };
  assert.deepEqual(shareCard('news'), cover);
  assert.deepEqual(shareCard('news/archive'), { ...cover, title: 'NEWS ARCHIVE' });
});

test('TECHART model shares use the matching Porsche photo and keep the brand cover separate', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  for (const [slug, title, file] of [['911', '911', '911-gtstreet-studio'], ['cayenne', 'Cayenne', 'cayenne-alpine']]) {
    const card = shareCard('brands/techart/' + slug);
    assert.equal(card.layout, 'techart-model');
    assert.equal(card.logo, 'techart.svg');
    assert.equal(card.title, title);
    assert.equal(card.photo.image, '/images/home/techart/' + file + '.jpg');
    assert.ok(card.photo.roof && readFileSync(resolve(root, 'public', card.photo.image.slice(1))).length);
  }
  assert.equal(shareCard('brands/techart').photo, undefined);
  assert.equal(shareCard('brands/techart/taycan'), undefined);
});

test('ZACOE shares front views for makes and three-quarter kit views for models', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  const { zacoeModels, zacoeBrandPath } = load(resolve(root, 'lib/shop/zacoe-range.ts'));
  const covers = { lamborghini: 'revuelto', ferrari: 'sf90', bmw: 'bmw', mclaren: 'mclaren' };
  for (const { make, makeName, model, modelName, kits } of zacoeModels) {
    const makeCard = shareCard(zacoeBrandPath(make).slice(1));
    const modelCard = shareCard(zacoeBrandPath(make, model).slice(1));
    assert.equal(makeCard.layout, 'zacoe-make');
    assert.equal(makeCard.title, makeName);
    assert.equal(makeCard.image, '/images/partners/zacoe/gallery/' + covers[make] + '-front-detail.webp');
    assert.equal(modelCard.layout, 'zacoe-model');
    assert.equal(modelCard.title, modelName);
    const kit = model === 'temerario' ? 'temerario-widebody' : kits[0].id;
    assert.equal(modelCard.image, '/images/partners/zacoe/' + kit + '-front.webp');
    for (const { image, logo } of [makeCard, modelCard]) {
      assert.equal(logo, 'zacoe.png');
      assert.ok(readFileSync(resolve(root, 'public', image.slice(1))).length);
      assert.ok(readFileSync(resolve(root, 'public/images/home/zacoe-masks', image.split('/').pop())).length);
    }
  }
  assert.equal(shareCard('brands/zacoe').image, '/images/partners/zacoe/gallery/revuelto-side.webp');
});

test('every known vehicle profile, ZACOE kit, category and news story has local sharing artwork', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  const { zacoeModels } = load(resolve(root, 'lib/shop/zacoe-range.ts'));
  const { newsArticles } = load(resolve(root, 'lib/news.ts'));
  const { categoryPages } = load(resolve(root, 'lib/shop/category-pages.ts'));
  assert.deepEqual(shareCard('categories'), { layout: 'categories', title: 'CATEGORIES', detail: 'LUXURY PERFORMANCE' });
  const paths = [
    ...Object.keys(load(resolve(root, 'app/vehicles/model-profiles.json'))).map(key => 'vehicles/' + key),
    ...zacoeModels.map(({make,model}) => 'brands/zacoe/' + make + '/' + model),
    ...categoryPages.map(({slug}) => 'categories/' + slug),
    ...newsArticles.map(({slug}) => 'news/' + slug),
  ];
  for (const path of paths) {
    const card = shareCard(path);
    assert.ok(card?.image, path);
    assert.ok(readFileSync(resolve(root, 'public', card.image.slice(1))).length, path);
    if (card.logo) assert.ok(readFileSync(resolve(root, 'public/brand', card.logo)).length, path);
  }
});
