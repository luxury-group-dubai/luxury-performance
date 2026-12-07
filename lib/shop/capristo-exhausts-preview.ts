import 'server-only';
import { cache } from 'react';
import { shopifyAdmin } from './admin';
import { formatDescription } from './description';
import { capristoProductGroups } from './capristo-product-groups';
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
const variantCounts = new Map(capristoProductGroups.map(group => [group.handle, group.variantCount]));
const QUERY = `query CapristoDrafts($query: String!, $limit: Int!) {
  shop { currencyCode }
  products(first: $limit, query: $query) {
    nodes {
      id title handle vendor productType tags status description descriptionHtml seo { title description }
      media(first: 60) { nodes { ... on MediaImage { image { url altText } } } }
      variants(first: 10) { nodes {
        id title sku price inventoryPolicy inventoryQuantity selectedOptions { name value }
        inventoryItem { requiresShipping }
        media(first: 1) { nodes { ... on MediaImage { image { url altText } } } }
      } }
    }
  }
}`;

export const getCapristoDraftExhausts = cache(async (...draftHandles: string[]): Promise<Product[]> => {
  if (process.env.NODE_ENV !== 'development' || !draftHandles.length) return [];
  try {
    const { shop, products } = await shopifyAdmin<{ shop: { currencyCode: string }; products: { nodes: DraftProduct[] } }>(
      QUERY, { query: draftHandles.map(handle => `handle:${handle}`).join(' OR '), limit: draftHandles.length }, { cache: 'no-store' },
    );
    return products.nodes.filter(product => product.status === 'DRAFT' && product.variants.nodes.length === (variantCounts.get(product.handle) ?? r8DraftVariantCounts[product.handle] ?? (product.handle === jaguarValvedExhaustHandle ? 10 : 5))).map(draft => {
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
  } catch {
    return [];
  }
});
