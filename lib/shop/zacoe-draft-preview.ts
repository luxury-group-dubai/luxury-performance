import 'server-only';
import { cache } from 'react';
import { shopifyAdmin } from './admin';
import { storefront } from './storefront';
import { withZacoeProgrammeOptions, type ZacoeListingProduct, type ZacoeProgrammeVariants } from './zacoe-catalogue';
import { PRODUCT_CARD } from './queries';
import { zacoeCardPhoto, zacoeHandles, zacoeProductPhotos, zacoeProgrammeHandles } from './zacoe-artwork';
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

// Get the two programme-dependent prices and photos alongside the cards, without
// waiting for a second round of full product and gallery requests.
const catalogueQuery = `query ZacoeProducts {
  products(first:100,query:"vendor:ZACOE") { nodes { ${PRODUCT_CARD} } }
  ${zacoeProgrammeHandles.map((handle, index) => `
    kit${index}: product(handle: "${handle}") {
      handle
      variants(first:100) { nodes { id selectedOptions { name value } price { amount currencyCode } image { url altText } } }
    }`).join('\n')}
}`;

async function publishedCards(): Promise<ZacoeListingProduct[]> {
  const data = await storefront<{ products: {nodes: CatalogProduct[]} } &
    Record<`kit${number}`, {handle: string; variants: ZacoeProgrammeVariants} | null>>(catalogueQuery, {}, true);
  const byHandle = new Map<string, ZacoeProgrammeVariants>();
  zacoeProgrammeHandles.forEach((_, index) => {
    const kit = data[`kit${index}`];
    if (kit) byHandle.set(kit.handle, kit.variants);
  });
  return data.products.nodes.filter(item => item.vendor.toUpperCase() === 'ZACOE').map(product => {
    const variants = byHandle.get(product.handle);
    return zacoeCardPhoto(variants ? withZacoeProgrammeOptions({...product, variants}) : product);
  });
}

export const getZacoeProducts = cache(async (): Promise<ZacoeListingProduct[]> => {
  const [live,drafts] = await Promise.all([
    publishedCards().catch(() => []),
    fetchDrafts(),
  ]);
  const products = new Map<string,ZacoeListingProduct>(drafts.map(product => [product.handle,withZacoeProgrammeOptions(product)]));
  // Published products always win, and live data is the only source in production.
  for (const product of live) products.set(product.handle, product);
  return [...products.values()];
});
