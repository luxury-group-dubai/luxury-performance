import 'server-only';
import { cache } from 'react';
import { getBrowseCatalog } from './capristo-catalogue';
import { shopifyAdmin } from './admin';
import type { CatalogProduct, Photo } from './types';

type Card = CatalogProduct & { draftReference: string };
type Draft = Omit<CatalogProduct,'featuredImage' | 'availableForSale'> & {
  featuredMedia: { image?: Photo } | null;
  variants: { nodes: { sku: string | null }[] };
};
type Page = { products: { nodes: Draft[]; pageInfo: { hasNextPage: boolean; endCursor: string } } };

const query = `query FiPreview($after: String) {
  products(first: 80, sortKey: ID, after: $after, query: "vendor:'FI Exhaust' AND tag:fi-2026 AND status:draft") {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle title vendor tags productType createdAt
      featuredMedia { ... on MediaImage { image { url altText } } }
      priceRange: priceRangeV2 { minVariantPrice { amount currencyCode } }
      variants(first: 1) { nodes { sku } }
    }
  }
}`;

// Restrict the preview to this import. Sales channels remain the source of truth outside local development.
export const getFiDraftCards = cache(async (): Promise<Card[]> => {
  if (process.env.NODE_ENV !== 'development') return [];
  const cards: Card[] = [];
  let after: string | null = null;
  do {
    const { products }: Page = await shopifyAdmin<Page>(query, { after }, { next: { revalidate: 30 } });
    for (const { featuredMedia, variants, ...product } of products.nodes) {
      if (product.vendor !== 'FI Exhaust' || !product.tags.includes('fi-2026')) continue;
      cards.push({ ...product, draftReference: variants.nodes[0]?.sku ?? '',
        featuredImage: featuredMedia?.image ?? null, availableForSale: false });
    }
    after = products.pageInfo.hasNextPage ? products.pageInfo.endCursor : null;
  } while (after);
  return cards;
});

// Vehicle browsing and one homepage feature opt into local FI previews. Do not mix draft inventory into
// Storefront search, checkout, sitemaps, stock or any public environment.
export const getVehicleCatalog = cache(async (): Promise<CatalogProduct[]> => {
  const [live, drafts] = await Promise.all([getBrowseCatalog(), getFiDraftCards().catch(error => {
    console.error('Could not load local FI vehicle drafts', error);
    return [];
  })]);
  if (!drafts.length) return live;
  const seen = new Set(live.map(item => item.handle));
  return [...live, ...drafts.filter(item => !seen.has(item.handle))];
});
