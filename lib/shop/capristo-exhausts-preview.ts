import 'server-only';
import { cache } from 'react';
import { shopifyAdmin } from './admin';
import { formatDescription } from './description';
import { completeCapristoGroup, configuredGroups } from './capristo-product-groups';
import { r8DraftVariantCounts } from './capristo-r8';
import { jaguarValvedExhaustHandle } from './jaguar-exhausts';
import type { Photo, Product, Variant } from './types';

type Media = { image?: Photo };
type DraftVariant = Pick<Variant, 'id' | 'title' | 'sku' | 'selectedOptions'> & {
  price: string;
  inventoryPolicy: 'CONTINUE' | 'DENY';
  inventoryQuantity: number | null;
  inventoryItem: { requiresShipping: boolean };
  media: { nodes: Media[] };
};
type DraftProduct = Pick<Product, 'id' | 'title' | 'handle' | 'vendor' | 'productType' | 'tags' | 'description' | 'descriptionHtml' | 'seo'> & {
  status: string;
  media: { nodes: Media[] };
  variants: { nodes: DraftVariant[] };
};
const variantCounts = new Map(configuredGroups.map(group => [group.handle, group.variantCount]));
const configuredHandles = new Set(configuredGroups.map(group => group.handle));
const QUERY = `query CapristoDrafts($query: String!, $limit: Int!, $variantLimit: Int!, $photoLimit: Int!) {
  shop { currencyCode }
  products(first: $limit, query: $query) {
    nodes {
      id title handle vendor productType tags status description descriptionHtml seo { title description }
      media(first: $photoLimit) { nodes { ... on MediaImage { image { url altText } } } }
      variants(first: $variantLimit) { nodes {
        id title sku price inventoryPolicy inventoryQuantity selectedOptions { name value }
        inventoryItem { requiresShipping }
        media(first: 1) { nodes { ... on MediaImage { image { url altText } } } }
      } }
    }
  }
}`;

export const getCapristoDraftExhausts = cache(async (...handles: string[]) => {
  if (process.env.NODE_ENV !== 'development') return [];
  // Shopify charges every product in the batch for the highest variant limit.
  const batches: string[][] = [];
  for (const large of [false, true]) {
    const size = large ? 3 : 8;
    const group = handles.filter(handle => ((variantCounts.get(handle) ?? 0) > 12) === large)
      .sort((a, b) => (variantCounts.get(a) ?? 0) - (variantCounts.get(b) ?? 0));
    for (let start = 0; start < group.length; start += size) {
      batches.push(group.slice(start, start + size));
    }
  }
  // Limit concurrent Admin requests when browsing all makes. Only a detail
  // page needs the full gallery. The catalogue still loads each variant photo.
  const result: Product[] = [];
  for (let start = 0; start < batches.length; start += 4) {
    const rows = await Promise.all(batches.slice(start, start + 4).map(batch =>
      draftExhausts(batch, false, handles.length === 1 ? 60 : 1)));
    result.push(...rows.flat());
  }
  return result;
});

export const getFiDraft = cache(async (handle: string) => {
  if (!/^fi-exhaust-[a-z0-9-]+$/.test(handle)) return;
  return (await draftExhausts([handle], true)).find(item => item.handle === handle);
});

async function draftExhausts(draftHandles: string[], fi: boolean, photoLimit = 60): Promise<Product[]> {
  if (process.env.NODE_ENV !== 'development' || !draftHandles.length) return [];
  try {
    const { shop, products } = await shopifyAdmin<{ shop: { currencyCode: string }; products: { nodes: DraftProduct[] } }>(
      QUERY, {
        query: draftHandles.map(handle => 'handle:' + handle).join(' OR '),
        limit: draftHandles.length, photoLimit,
        variantLimit: fi ? 16 : 1 + Math.max(...draftHandles.map(h => variantCounts.get(h) ?? r8DraftVariantCounts[h] ?? 10)),
      }, { cache: 'no-store' },
    );
    return products.nodes.filter(product => draftHandles.includes(product.handle) && product.status === 'DRAFT' && (fi
      ? product.vendor === 'FI Exhaust' && product.tags.includes('fi-2026') && product.variants.nodes.length > 0
      : configuredHandles.has(product.handle)
        ? product.vendor === 'Capristo' && completeCapristoGroup(product.handle, product.variants.nodes)
        : product.variants.nodes.length === (variantCounts.get(product.handle) ?? r8DraftVariantCounts[product.handle] ?? (product.handle === jaguarValvedExhaustHandle ? 10 : 5)))).map(draft => {
      const images = draft.media.nodes.flatMap(item => item.image ? [item.image] : []);
      const variants = draft.variants.nodes.map(({ price, inventoryQuantity, inventoryPolicy, inventoryItem, media, ...variant }) => ({
        ...variant,
        price: { amount: price, currencyCode: shop.currencyCode },
        availableForSale: (inventoryQuantity ?? 0) > 0 || inventoryPolicy === 'CONTINUE',
        currentlyNotInStock: (inventoryQuantity ?? 0) <= 0 && inventoryPolicy === 'CONTINUE',
        requiresShipping: inventoryItem.requiresShipping,
        image: media.nodes[0]?.image ?? null,
      }));
      const [lowest] = [...variants].sort((a, b) => Number(a.price.amount) - Number(b.price.amount));
      return {
        id: draft.id, handle: draft.handle, title: draft.title, vendor: draft.vendor, productType: draft.productType,
        tags: draft.tags, description: draft.description, descriptionHtml: formatDescription(draft.descriptionHtml),
        seo: draft.seo, images: { nodes: images }, featuredImage: images[0] ?? null,
        availableForSale: variants.some(variant => variant.availableForSale),
        priceRange: { minVariantPrice: lowest.price },
        variants: { nodes: variants, pageInfo: { hasNextPage: false } },
      };
    });
  } catch (error) {
    console.warn("CAPRISTO / FI draft preview request failed", error);
    return [];
  }
}
