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
const { shopBrandHref, shopPathFilters, legacyShopHref, vehicleBrowseHref, stockBrowseHref, productHref, productCardHrefs } = load(resolve(root, 'lib/shop/routes.ts'));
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
  assert.equal(legacyShopHref({ view: 'vehicles', make: 'ferrari', model: '12cilindri', body: 'spider' }), '/shop/brands/ferrari/12cilindri/spider');
  assert.equal(legacyShopHref({ stock: 'in-stock' }), '/shop/in-stock');
  assert.equal(stockBrowseHref({ view: 'stock', stock_group: 'used', show: '48' }), '/shop/in-stock?stock_group=used&show=48');
  assert.equal(legacyShopHref({ q: 'carbon & exhaust' }), '/shop/search?q=carbon+%26+exhaust');
  assert.equal(vehicleBrowseHref('alfa_romeo', '4c'), '/shop/brands/alfa-romeo/4c');
  assert.deepEqual(shopPathFilters('/shop/search'), {});
  assert.deepEqual(shopPathFilters('/shop/in-stock'), { view: 'stock' });
});

test('CAPRISTO generation and version survive category and sort links', () => {
  const url = new URL(shopBrandHref('capristo', { make: 'porsche', model: '911', generation: '992_1', fit: '992_1_gt3', category: 'Exhaust', sort: 'price-up' }), 'https://example.com');
  assert.equal(url.pathname, '/shop/capristo/porsche/911');
  assert.equal(url.searchParams.get('generation'), '992_1');
  assert.equal(url.searchParams.get('fit'), '992_1_gt3');
  assert.equal(url.searchParams.get('category'), 'Exhaust');
  assert.equal(url.searchParams.get('sort'), 'price-up');
});

test('Valvetronic legacy model aliases resolve to canonical models and retain selections', () => {
  assert.equal(shopBrandHref('valvetronic', { make: 'bmw', model: 'm240', generation: 'g42', fit: 'g42_m240i' }),
    '/shop/valvetronic/bmw/m240i?fit=g42_m240i&generation=g42');
  assert.equal(shopBrandHref('valvetronic', { make: 'mercedes', model: 'g63' }), '/shop/valvetronic/mercedes/g-class');
});

test('Valvetronic vehicle links preserve make scopes and untagged range searches', () => {
  const { valvetronicVehicles, valvetronicVehicleHref } = load(resolve(root, 'lib/valvetronic-vehicles.ts'));
  for (const vehicle of valvetronicVehicles) {
    const url = new URL(valvetronicVehicleHref(vehicle), 'https://example.com');
    assert.equal(shopPathFilters(url.pathname).brand, 'valvetronic');
    if (vehicle.make) {
      assert.equal(shopPathFilters(url.pathname).make, vehicle.make);
      assert.equal(url.search, '');
    } else {
      assert.equal(url.pathname, '/shop/valvetronic');
      assert.equal(url.searchParams.get('q'), vehicle.search);
    }
  }
});

const { legacyCollectionHref } = load(resolve(root, 'lib/shop/legacy-collections.ts'));
test('retired Shopify collection aliases keep vehicle and body context', () => {
  assert.equal(legacyCollectionHref('f8-spider-copy-1'), '/shop/brands/ferrari/f8/spider');
  assert.equal(legacyCollectionHref('812-gts-copy'), '/shop/brands/ferrari/812/gts');
  assert.equal(legacyCollectionHref('ferrari-812-copy-1'), '/shop/brands/ferrari/812');
  assert.equal(legacyCollectionHref('750s-coupe-copy'), '/shop/brands/mclaren/750s');
  assert.equal(legacyCollectionHref('urus-performante'), '/shop/brands/lamborghini/urus/performante');
  assert.equal(legacyCollectionHref('car-rolls-royce-1'), '/shop/brands/rolls-royce');
});
test('retired brand and category collections lead to relevant current ranges', () => {
  assert.equal(legacyCollectionHref('techart-porsche-911'), '/shop/techart/porsche/911');
  assert.equal(legacyCollectionHref('valvetronic-mercedes-amg'), '/shop/valvetronic/mercedes');
  assert.equal(legacyCollectionHref('valvetronic-aston-martin'), '/shop/valvetronic/aston-martin');
  assert.equal(legacyCollectionHref('rev-arts-scale-cars-copy'), '/shop/collectibles?category=Model+Cars');
  assert.equal(legacyCollectionHref('category-exhaust'), '/shop/search?q=Exhaust');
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
  assert.equal(techartRedirect('/upgrades/techart',new URLSearchParams('model=cayenne')),'/shop/techart/porsche/cayenne');
  assert.equal(techartRedirect('/partners/techart',new URLSearchParams('model=cayenne')),'/shop/techart/porsche/cayenne');
  assert.equal(techartRedirect('/upgrades/techart',new URLSearchParams()),undefined);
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
  assert.equal(vehicleBrowseHref('ferrari', undefined, undefined, upgrade), '/shop/brands/ferrari?upgrade=performance-and-exhausts');
  assert.equal(vehicleChoiceHref('ferrari', family, upgrade), '/shop/brands/ferrari/12cilindri?upgrade=performance-and-exhausts');
  assert.equal(vehicleChoiceHref('ferrari', coupe, upgrade), '/shop/novitec/ferrari/12cilindri/coupe?upgrade=performance-and-exhausts');
  assert.equal(vehicleChoiceHref('ferrari', coupe), coupe.brands[0].href);
  assert.equal(shopBrandHref('techart', { make: 'porsche', model: '911', upgrade }), '/shop/techart/porsche/911?upgrade=performance-and-exhausts');
});

test('the product back link retains a verified upgrade category', () => {
  const product = { handle: 'lexus-exhaust', vendor: 'Valvetronic Designs', title: 'Lexus valved exhaust system', productType: 'Exhaust', tags: ['make_lexus', 'model_lc_500'] };
  const from = '/shop/valvetronic/lexus/lc-500?upgrade=performance-and-exhausts&page=2';
  assert.deepEqual(productCardHrefs(product.handle, from), { href: '/products/lexus-exhaust', destination: productHref(product.handle, from) });
  assert.equal(productBackLink(product, from).href, from);
  assert.equal(productBackLink(product, '/shop/brands/lexus/upgrades/exhausts').href, '/shop/brands/lexus?upgrade=performance-and-exhausts');
  assert.equal(productBackLink(product, from.replace('performance-and-exhausts', 'wheels')).href, '/shop/valvetronic/lexus/lc-500');
});
const hood = {handle:'techart-aero-engine-hood-for-porsche-cayenne-e3-2',title:'TECHART Aero Engine Hood',vendor:'TECHART',productType:'Aerodynamics',tags:['car_make_porsche','car_model_cayenne','fit_e3_2_turbo_e_hybrid'],priceRange:{minVariantPrice:{amount:'100',currencyCode:'AED'}}};
test('product breadcrumbs preserve verified vehicle context and exact final shop filters',()=>{
  const from='/shop/techart/porsche/cayenne/e3-2/turbo-e-hybrid/suv?category=Aerodynamics&sort=price-up';
  const crumbs=productBreadcrumbs(hood,from);
  assert.deepEqual(crumbs.map(c=>c.label),['SHOP','TECHART','Cayenne']);
  assert.equal(productBackLink(hood,from).href,from);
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

test('direct product back links use the broad model shop',()=>{
  assert.equal(productBackLink(hood).href,'/shop/techart/porsche/cayenne');
});

test('clean product links retain a verified shop referrer for Back', () => {
  const host = 'www.luxuryperformance.com';
  const from = '/shop/techart/porsche/cayenne/e3-2/turbo-e-hybrid/suv?category=Aerodynamics';
  assert.equal(productBackLink(hood, sameSiteShopReferrer(`https://${host}${from}`, host)).href, from);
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


test('product cards expose clean links and retain model context for same-tab navigation', () => {
  const handle = 'example-part';
  const href = '/products/example-part';
  for (const source of [undefined, '/shop', '/shop/in-stock', '/shop/techart', '/shop/brands/porsche/911']) {
    assert.deepEqual(productCardHrefs(handle, source), { href, destination: href });
  }
  const from = '/shop/novitec/ferrari/sf90/spider?category=Aerodynamics&sort=price-up';
  assert.deepEqual(productCardHrefs(handle, from), { href, destination: productHref(handle, from) });
  const exactFitment = '/shop/novitec/lamborghini/huracan/evo/rwd';
  const destination = productHref(handle, exactFitment);
  assert.deepEqual(productCardHrefs(handle, exactFitment), { href: destination, destination });
});

test('only the two 992.2 Targa spoiler cards preselect the Cabrio/Targa part', () => {
  const spoiler = 'techart-rear-spoiler-iii-for-porsche-911-992-1-092-100-820-009';
  const base = { make: 'porsche', model: '911' };
  for (const fit of ['992_2_carrera_4s', '992_2_carrera_4_gts']) {
    const from = shopBrandHref('techart', { ...base, fit, body: 'targa', category: 'Aerodynamics' });
    const href = new URL(productHref(spoiler, from), 'https://example.com');
    assert.equal(href.pathname, `/products/${spoiler}`);
    assert.equal(href.searchParams.get('from'), from);
    assert.equal(href.searchParams.get('variant'), '50519182049333');
    const destination = productHref(spoiler, from);
    assert.deepEqual(productCardHrefs(spoiler, from), { href: destination, destination });
    assert.equal(new URL(productHref('another-part', from), 'https://example.com').searchParams.get('variant'), null);
    assert.equal(productCardHrefs('another-part', from).href, '/products/another-part');
  }
  for (const from of [
    '/shop/techart/porsche/911/992-2/carrera-4s/coupe',
    '/shop/techart/porsche/911/992-2/carrera-4s/cabriolet',
    '/shop/techart/porsche/911/992-2/gt3-touring/coupe',
    '/shop/techart/porsche/911/992-1/targa-4s',
  ]) {
    const href = new URL(productHref(spoiler, from), 'https://example.com');
    assert.equal(href.searchParams.get('from'), from);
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
  const destination = shopBrandHref('novitec', { ...evo, submodel: 'rwd' });
  assert.equal(productBackLink(badge, destination).href, destination);
});
