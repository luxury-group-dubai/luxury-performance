import 'server-only';
import { cache } from 'react';
import { shopifyAdmin } from './admin';
import { storefront, getProduct } from './storefront';
import { withZacoeProgrammeOptions, type ZacoeListingProduct } from './zacoe-catalogue';
import { PRODUCT_CARD } from './queries';
import { zacoeCardPhoto, zacoeHandles, zacoeProductPhotos } from './zacoe-artwork';
import { formatDescription } from './description';
import type { CatalogProduct, Product, Variant } from './types';

type DraftVariant = Pick<Variant, 'id' | 'title' | 'sku' | 'selectedOptions'> & {
  price: string;
  inventoryItem: { requiresShipping: boolean };
};
type Draft = Pick<Product, 'id' | 'title' | 'handle' | 'vendor' | 'productType' | 'tags' | 'description' | 'descriptionHtml' | 'seo'> & {
  status: string; variants: {nodes: DraftVariant[]};
};
const handleSet = new Set(zacoeHandles);

const QUERY = `query ZacoeDrafts($query:String!, $first:Int!) {
  shop { currencyCode }
  products(first:$first,query:$query) {
    nodes {
      id title handle vendor productType tags status description descriptionHtml seo { title description }
      variants(first:8) { nodes { id title sku price selectedOptions { name value } inventoryItem { requiresShipping } } }
    }
  }
}`;

const fetchDrafts = cache(async (handle?: string): Promise<Product[]> => {
  // Never expose unpublished goods or Admin API data on the deployed storefront.
  if (process.env.NODE_ENV !== 'development' || (handle && !handleSet.has(handle))) return [];
  try {
    const result = await shopifyAdmin<{shop:{currencyCode:string}; products:{nodes:Draft[]}}>(QUERY,
      { query: handle ? 'handle:' + handle : 'vendor:ZACOE', first: handle ? 1 : 60 }, {cache:'no-store'});
    return result.products.nodes.filter(p => p.status === 'DRAFT' && p.vendor === 'ZACOE' &&
      p.tags.includes('zacoe_catalogue_2026_12') && handleSet.has(p.handle) &&
      (!handle || p.handle === handle) && p.variants.nodes.length > 0).map(p => {
      const variants = p.variants.nodes.map(({price,inventoryItem,...variant}) => ({
        ...variant, price:{amount:price,currencyCode:result.shop.currencyCode},
        availableForSale:true, currentlyNotInStock:true, requiresShipping:inventoryItem.requiresShipping, image:null,
      }));
      const lowest = [...variants].sort((a,b)=>Number(a.price.amount)-Number(b.price.amount))[0];
      const product: Product = {
        id:p.id, title:p.title, handle:p.handle, vendor:p.vendor, productType:p.productType, tags:p.tags,
        description:p.description, descriptionHtml:formatDescription(p.descriptionHtml), seo:p.seo,
        featuredImage:null, images:{nodes:[]}, availableForSale:true, priceRange:{minVariantPrice:lowest.price},
        variants:{nodes:variants,pageInfo:{hasNextPage:false}},
      };
      return zacoeProductPhotos(product);
    });
  } catch (error) {
    console.warn('ZACOE draft preview request failed',error);
    return [];
  }
});

export const getZacoeDraft = cache(async (handle: string) => (await fetchDrafts(handle))[0]);
export const getZacoeProducts = cache(async (): Promise<ZacoeListingProduct[]> => {
  const [live,drafts] = await Promise.all([
    storefront<{ products:{nodes:CatalogProduct[]} }>(`query ZacoeProducts { products(first:100,query:"vendor:ZACOE") { nodes { ${PRODUCT_CARD} } } }`, {}, true)
      .then(data => data.products.nodes.filter(item => item.vendor.toUpperCase() === 'ZACOE'))
      .catch(() => []),
    fetchDrafts(),
  ]);
  const products = new Map<string,ZacoeListingProduct>(drafts.map(product => [product.handle,withZacoeProgrammeOptions(product)]));
  // Published products always win, and live data is the only source in production.
  await Promise.all(live.map(async product => {
    const programmeSpecific = ['zacoe-lamborghini-temerario-carbon-fibre-engine-air-intake-set','zacoe-lamborghini-temerario-carbon-fibre-rear-wing-set'].includes(product.handle);
    const detail = programmeSpecific ? await getProduct(product.handle).catch(()=>null) : null;
    products.set(product.handle,detail ? withZacoeProgrammeOptions(zacoeProductPhotos(detail)) : zacoeCardPhoto(product));
  }));
  return [...products.values()];
});
