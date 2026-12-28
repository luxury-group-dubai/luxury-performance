import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cache = new Map();
function load(path) {
  if (cache.has(path)) return cache.get(path).exports;
  const mod = {exports:{}};
  cache.set(path,mod);
  const compiled = ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  function req(specifier) {
    if (specifier === './taxonomy') return {tagsFor:(p,type)=>p.tags.filter(t=>t.startsWith(type+'_')).map(t=>t.slice(type.length+1))};
    return load(resolve(dirname(path),specifier+'.ts'));
  }
  new Function('require','module','exports',compiled)(req,mod,mod.exports);
  return mod.exports;
}
const artwork = load(resolve(root,'lib/shop/zacoe-artwork.ts'));
const {zacoeCatalogue,withZacoeProgrammeOptions,zacoeSelectedOption}=load(resolve(root,'lib/shop/zacoe-catalogue.ts'));
const price = amount => ({amount:String(amount),currencyCode:'AED'});
const handle='zacoe-lamborghini-temerario-carbon-fibre-engine-air-intake-set';
const product = {id:'gid://shopify/Product/1',handle,title:'ZACOE Lamborghini Temerario Carbon Fibre Engine Air Intake Set',vendor:'ZACOE',productType:'Aerodynamics',tags:['make_lamborghini','model_temerario','zacoe_softkit','zacoe_widebody'],featuredImage:null,images:{nodes:[]},availableForSale:true,priceRange:{minVariantPrice:price(39900)},variants:{nodes:[
  {id:'gid://shopify/ProductVariant/1',selectedOptions:[{name:'Programme',value:'Soft Kit'}],price:price(39900),image:null},
  {id:'gid://shopify/ProductVariant/2',selectedOptions:[{name:'Programme',value:'Widebody Kit'}],price:price(40700),image:null},
],pageInfo:{hasNextPage:false}}};

test('the routed picker counts distinct parts across makes and only offers a real programme choice',()=>{
  const {zacoeNavigation}=load(resolve(root,'lib/shop/zacoe-catalogue.ts'));
  const ferrari={...product,id:'2',handle:'296',tags:['make_ferrari','model_296','zacoe_softkit']};
  const nav=zacoeNavigation([product,ferrari],'ferrari','296');
  assert.equal(nav.model,'296-gtb');
  assert.equal(nav.makes.find(m=>m.slug==='ferrari').href,'/brands/zacoe/ferrari');
  const selected=nav.models.find(m=>m.slug===nav.model);
  assert.equal(selected.href,'/brands/zacoe/ferrari/296-gtb');
  assert.deepEqual(selected.versions,[]);
  const temerario=nav.models.find(m=>m.slug==='temerario');
  assert.equal(temerario.count,1);
  assert.deepEqual(temerario.versions.map(v=>[v.slug,v.count]),[['softkit',1],['widebody',1]]);
  const single=zacoeNavigation([{...product,tags:product.tags.slice(0,-1)}]);
  assert.deepEqual(single.models.find(m=>m.slug==='temerario').versions,[]);
});

test('each new product has exact source artwork without raw supplier docs',()=>{
  assert.equal(artwork.zacoeHandles.length,45);
  for(const handle of artwork.zacoeHandles) {
    assert.ok(artwork.zacoePhotos(handle).length>0);
    for(const photo of artwork.zacoePhotos(handle)) {
      assert.match(photo.url,/\.webp$/);
      assert.ok(existsSync(resolve(root,'public'+photo.url)),photo.url);
    }
  }
});
test('Temerario widebody filter uses its actual variant rather than the cheaper soft-kit price',()=>{
  const card=withZacoeProgrammeOptions(artwork.zacoeProductPhotos(product));
  const {cards,fitments}=zacoeCatalogue([card]);
  assert.equal(cards.length,1);
  assert.deepEqual(fitments.byHandle[handle], [{generation:'lamborghini-temerario',version:'softkit'},{generation:'lamborghini-temerario',version:'widebody'}]);
  const wide=zacoeSelectedOption(cards[0].zacoeProgrammeOptions,['widebody']);
  assert.equal(wide.variantId,'2');
  assert.deepEqual(wide.price,price(40700));
  assert.match(wide.image.url,/-2\.webp$/);
  assert.equal(zacoeSelectedOption(cards[0].zacoeProgrammeOptions,['softkit','widebody']),undefined);
});
test('draft data is guarded against non-development access and does not query supplier costs',()=>{
  const source=readFileSync(resolve(root,'lib/shop/zacoe-draft-preview.ts'),'utf8');
  assert.match(source,/process\.env\.NODE_ENV !== 'development'/);
  assert.doesNotMatch(source,/unitCost|inventoryItem\s*\{\s*cost/);
});

test('dedicated model page excludes other makes and models while preserving exact variant-specific pricing',()=>{
  const {zacoeScope}=load(resolve(root,'lib/shop/zacoe-catalogue.ts'));
  const card=withZacoeProgrammeOptions(artwork.zacoeProductPhotos(product));
  const ferrari={...card,id:'2',handle:'zacoe-ferrari-sf90-stradale-carbon-fibre-soft-kit',tags:['make_ferrari','model_sf90','zacoe_softkit']};
  const revuelto={...card,id:'3',handle:'zacoe-lamborghini-revuelto-carbon-fibre-widebody-kit',tags:['make_lamborghini','model_revuelto','zacoe_widebody']};
  const {cards,fitments}=zacoeScope([card,ferrari,revuelto],'lamborghini','temerario');
  assert.equal(cards.length,1);
  assert.equal(cards[0].handle,handle);
  assert.deepEqual(fitments.byHandle[handle],[{version:'softkit'},{version:'widebody'}]);
  assert.equal(zacoeSelectedOption(cards[0].zacoeProgrammeOptions,['widebody']).price.amount,'40700');
  assert.equal(zacoeScope([card,ferrari,revuelto],'lamborghini').cards.length,2);
});

test('untracked ZACOE supplier orders remain special orders on product pages, without changing other brands',()=>{
  const {zacoeOrderProduct}=load(resolve(root,'lib/shop/zacoe-stock.ts'));
  const variant={...product.variants.nodes[0],availableForSale:true,currentlyNotInStock:false,requiresShipping:true};
  const p={...product,tags:[...product.tags,'special_order'],variants:{nodes:[variant],pageInfo:{hasNextPage:false}}};
  assert.equal(zacoeOrderProduct(p).variants.nodes[0].currentlyNotInStock,true);
  assert.equal(zacoeOrderProduct({...p,vendor:'CAPRISTO'}).variants.nodes[0].currentlyNotInStock,false);
  assert.equal(zacoeOrderProduct({...p,tags:product.tags}).variants.nodes[0].currentlyNotInStock,false);
});

test('each ZACOE make guide has four local photos linked to models for that make', () => {
  const { zacoeMakes, zacoeModel } = load(resolve(root, 'lib/shop/zacoe-range.ts'));
  const { zacoeMakeContent } = load(resolve(root, 'lib/shop/zacoe-make-content.ts'));
  for (const {slug} of zacoeMakes) {
    const {photos} = zacoeMakeContent[slug];
    assert.equal(new Set(photos.map(photo => photo.file)).size, 4);
    for (const photo of photos) {
      assert.ok(zacoeModel(slug, photo.model));
      assert.ok(photo.alt && existsSync(resolve(root, 'public/images/partners/zacoe', photo.file)));
    }
  }
});

test('every ZACOE model has its own search copy, sharing photo and fitting guide for each programme', () => {
  const { zacoeModels } = load(resolve(root, 'lib/shop/zacoe-range.ts'));
  const { zacoeModelContent, zacoeKitGuide } = load(resolve(root, 'lib/shop/zacoe-make-content.ts'));
  const titles = new Set();
  for (const vehicle of zacoeModels) {
    const copy = zacoeModelContent[vehicle.model];
    assert.ok(copy.title.includes(vehicle.makeName + ' ' + vehicle.modelName));
    assert.ok(copy.description.includes('AED') && copy.intro);
    titles.add(copy.title);
    for (const photo of [copy.hero, copy.share ?? copy.hero]) {
      assert.ok(photo.alt && existsSync(resolve(root, 'public/images/partners/zacoe', photo.file)));
    }
    for (const kit of vehicle.kits) assert.ok(zacoeKitGuide[kit.id]?.length);
  }
  assert.equal(titles.size, zacoeModels.length);
});
