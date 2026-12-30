import type { CatalogProduct, Money, Photo, Variant } from './types';
import type { CatalogueFitments } from './catalogue-fitments';
import { tagsFor } from './taxonomy';
import { zacoeHandles, zacoePhotos, zacoeProgrammeHandles } from './zacoe-artwork';
import { zacoeBrandPath, zacoeMakes, zacoeModel, zacoeModels } from './zacoe-range';

const names: Record<string, string> = {
  'lamborghini-revuelto':'Revuelto', 'lamborghini-temerario':'Temerario',
  'ferrari-sf90':'SF90 Stradale','ferrari-296':'296 GTB','bmw-m2':'M2 G87','mclaren-720s':'720S',
};
export const zacoeProductOrder = [...zacoeHandles.filter(handle => /(?:widebody(?:-aero)?-kit|soft-kit)$/.test(handle)), ...zacoeHandles.filter(handle => !/(?:widebody(?:-aero)?-kit|soft-kit)$/.test(handle))];
export type ZacoeProgrammeOption = { key: 'softkit' | 'widebody'; variantId: string; price: Money; image: Photo | null };
export type ZacoeListingProduct = CatalogProduct & { zacoeProgrammeOptions?: ZacoeProgrammeOption[] };
export type ZacoeProgrammeVariants = { nodes: Pick<Variant, 'id' | 'selectedOptions' | 'price' | 'image'>[] };
export function withZacoeProgrammeOptions({variants, ...product}: CatalogProduct & { variants: ZacoeProgrammeVariants }): ZacoeListingProduct {
  const photos = !product.featuredImage && zacoeProgrammeHandles.includes(product.handle) ? zacoePhotos(product.handle) : [];
  const choices = variants.nodes.flatMap(variant => {
    const selected = variant.selectedOptions.find(option => option.name === 'Programme')?.value;
    const key = selected === 'Soft Kit' ? 'softkit' as const : selected === 'Widebody Kit' ? 'widebody' as const : undefined;
    const image = variant.image ?? photos[key === 'widebody' ? 1 : 0] ?? null;
    return key ? [{key, variantId:variant.id.split('/').pop()!, price:variant.price, image}] : [];
  });
  return choices.length ? {...product, zacoeProgrammeOptions:choices} : product;
}
export function zacoeSelectedOption(options: ZacoeProgrammeOption[] | undefined, versions: string[]) {
  const keys = [...new Set(versions.map(value => value.split(':').at(-1)))];
  return keys.length === 1 ? options?.find(option => option.key === keys[0]) : undefined;
}
export function zacoeCatalogue(products: ZacoeListingProduct[]) {
  const generation = new Map<string, string>();
  const version = new Map<string, string>();
  const modelByGeneration: Record<string, string> = {};
  const byHandle: CatalogueFitments['byHandle'] = {};
  const rank = new Map(zacoeProductOrder.map((handle,index)=>[handle,index]));
  const cards = [...products].filter(item => item.vendor.toUpperCase() === 'ZACOE').sort((a,b)=>
    (rank.get(a.handle) ?? 999) - (rank.get(b.handle) ?? 999)).flatMap(product => {
    const make = tagsFor(product,'make')[0];
    const model = tagsFor(product,'model')[0];
    const key = make + '-' + model;
    if (!names[key]) return [];
    generation.set(key,names[key]);
    modelByGeneration[key] = make;
    const types = ['softkit','widebody'].filter(type => product.tags.includes('zacoe_' + type));
    if (!types.length) byHandle[product.handle] = [{generation:key}];
    else {
      byHandle[product.handle] = types.map(type => {
        const keyVersion = type === 'softkit' ? 'softkit' : 'widebody';
        version.set(keyVersion,type === 'softkit' ? 'Soft Kit' : 'Widebody Kit');
        return {generation:key,version:keyVersion};
      });
    }
    const cardTitle = product.title.replace(/^ZACOE\s+/i,'') + (/bmw-m2-g87-widebody-(?:front|rear)-fenders$/.test(product.handle) ? ' (Singles & Set)' : '');
    return [{...product,cardTitle,fittedModels:[make]}];
  });
  const fitments: CatalogueFitments = {modelByGeneration,byHandle,options:{
    generation:[...generation].map(([slug,name])=>({slug,name})),
    version:[...version].map(([slug,name])=>({slug,name})), body_style:[],
  }};
  const availability = Object.fromEntries(cards.map(product => [product.id, product.availableForSale ? 'Special Order' as const : 'Out of stock' as const]));
  return {cards,fitments,availability};
}


// Count the whole range even when the current page only renders one vehicle.
export function zacoeNavigation(products: ZacoeListingProduct[], make = '', modelTag = '') {
  const models = zacoeModels.map(vehicle => {
    const href = zacoeBrandPath(vehicle.make, vehicle.model);
    const parts = products.filter(product => product.vendor.toUpperCase() === 'ZACOE' &&
      tagsFor(product, 'make')[0] === vehicle.make && tagsFor(product, 'model')[0] === vehicle.tag);
    const programmes = vehicle.kits.map(({ type }) => ({
      href, slug: type, name: type === 'softkit' ? 'Soft Kit' : 'Widebody Kit',
      count: parts.filter(part => part.tags.includes('zacoe_' + type)).length,
    })).filter(option => option.count > 0);
    return { make: vehicle.make, slug: vehicle.model, name: vehicle.modelName, href,
      count: parts.length, versions: programmes.length > 1 ? programmes : [] };
  });
  const makes = zacoeMakes.map(item => ({
    ...item, href: zacoeBrandPath(item.slug),
    count: models.filter(model => model.make === item.slug).reduce((sum, model) => sum + model.count, 0),
  }));
  return { makes, models, make, model: zacoeModel(make, modelTag)?.model ?? '', body: '' };
}

export function zacoeScope(products: ZacoeListingProduct[], make?: string, modelTag?: string) {
  const range = products.filter(product => (!make || tagsFor(product, 'make').includes(make)) &&
    (!modelTag || tagsFor(product, 'model').includes(modelTag)));
  const result = zacoeCatalogue(range);
  if (!modelTag) return result;
  // The model is already fixed in the route. Show a flat kit-version selector
  // so the two Temerario programmes use their own exact price and image.
  const fitments: CatalogueFitments = { options: { generation: [], version: result.fitments.options.version, body_style: [] },
    byHandle: Object.fromEntries(Object.entries(result.fitments.byHandle).map(([handle, rows]) =>
      [handle, rows.map(row => ({ version: row.version }))])) };
  return { ...result, fitments };
}
