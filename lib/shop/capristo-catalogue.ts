import 'server-only';
import { cache } from 'react';
import { after } from 'next/server';
import { getCapristoDraftExhausts } from './capristo-exhausts-preview';
import { capristoVariantCards, versionedCapristoHandles } from './capristo-variant-cards';
import { builderHandles, pistaTips } from './capristo-ferrari-builder';
import { configuredGroups, consolidatedCapristoCards, ferrariGroups } from './capristo-product-groups';
import { getCatalog, getProduct, storefront } from './storefront';
import { catalogueSystemHandles, catalogueSystems, hasPublishedSplitExhaust, type SystemProduct } from './capristo-catalogue-builder';
import { variantAvailability } from './vehicle-parts';
import type { CatalogProduct, Product } from './types';

// Share one short-lived, development-only snapshot across brand and vehicle
// navigation. Repeated filters otherwise exhaust the Shopify Admin rate limit.
const handles = configuredGroups.map(group => group.handle);
const preview = globalThis as typeof globalThis & {
  capristoSnapshot?: { key: string; expires: number; products: Promise<Product[]>; staleUntil?: number; refreshing?: boolean };
};
function loadDrafts(key: string, pending: string[]) {
  const snapshot = { key, expires: Infinity, staleUntil: 0, products: getCapristoDraftExhausts(...pending) };
  snapshot.products = snapshot.products.then(products => {
    const complete = products.length === pending.length;
    snapshot.expires = Date.now() + (complete ? 60_000 : 5_000);
    if (complete) snapshot.staleUntil = Date.now() + 300_000;
    return products;
  }).catch(error => {
    snapshot.expires = 0;
    throw error;
  });
  return snapshot;
}

const getDrafts = cache(async () => {
  if (process.env.NODE_ENV !== 'development') return [];
  const published = new Set((await getCatalog()).map(product => product.handle));
  // Don't hide orderable exhausts behind a preview-only combined listing.
  const pending = handles.filter(handle => !published.has(handle) && !hasPublishedSplitExhaust(handle, published));
  if (!pending.length) return [];
  const key = pending.join(',');
  const previous = preview.capristoSnapshot;
  if (previous?.key === key && previous.expires > Date.now()) return previous.products;
  // Only serve a complete snapshot during refresh. Never hide a missing group
  // behind stale results indefinitely, or allow an older refresh to win.
  if (previous?.key === key && previous.staleUntil && previous.staleUntil > Date.now()) {
    if (!previous.refreshing) {
      previous.refreshing = true;
      after(async () => {
        try {
          const fresh = loadDrafts(key, pending);
          await fresh.products;
          if (fresh.staleUntil && preview.capristoSnapshot === previous) preview.capristoSnapshot = fresh;
        } finally {
          previous.refreshing = false;
          previous.expires = Math.min(previous.staleUntil ?? 0, Date.now() + 5_000);
        }
      });
    }
    return previous.products;
  }
  preview.capristoSnapshot = loadDrafts(key, pending);
  return preview.capristoSnapshot.products;
});

// Only opt local browsing into the grouped preview. Never replace a published group with a draft.
export const getBrowseCatalog = cache(async (): Promise<CatalogProduct[]> => {
  const [catalog, drafts] = await Promise.all([getCatalog(), getDrafts()]);
  // These two standalone parts also fit the original Urus. Their Shopify tags
  // list only the suffixed trims, unlike the grouped Urus / Urus S systems.
  const cards = catalog.map(item =>
    (item.handle === 'capristo-02la11203020' || item.handle === 'capristo-02la11203027') && !item.tags.includes('fit_urus_urus')
      ? { ...item, tags: [...item.tags, 'fit_urus_urus'] } : item);
  for (const { id, handle, title, vendor, tags, productType, featuredImage, priceRange, variants } of drafts) {
    if (catalog.some(item => item.handle === handle)) continue;
    const card = { id, handle, title, vendor, tags, productType, featuredImage, priceRange,
      availableForSale: false, draftReference: variants.nodes.slice(0, 2).map(item => item.sku).join(' / ') + (variants.nodes.length > 2 ? ' …' : ''),
      draftAvailability: variantAvailability(variants.nodes) };
    cards.push(card);
  }
  const visible = drafts.length ? consolidatedCapristoCards(cards) : cards;
  await Promise.all(visible.map(async (card, index) => {
    if (!versionedCapristoHandles.has(card.handle)) return;
    const source = drafts.find(item => item.id === card.id) ?? await getProduct(card.handle).catch(() => null);
    if (!source) return;
    const enriched = { ...card, capristoOptions: capristoVariantCards(source) };
    visible[index] = enriched;
  }));
  return visible;
});

// Only request the variant fields needed for the builder.
const systemQuery = `query CapristoOptions($ids: [ID!]!) {
  nodes(ids: $ids) {
    ... on Product {
      handle
      variants(first: 32) {
        nodes { id sku availableForSale price { amount currencyCode } selectedOptions { name value } }
        pageInfo { hasNextPage }
      }
    }
  }
}`;

export async function getCatalogueSystems(products: CatalogProduct[]) {
  const cards = products.filter(card => catalogueSystemHandles.has(card.handle));
  const ids = cards.filter(card => !('draftReference' in card)).map(card => card.id);
  // Shopify limits nodes queries to 250 IDs. Keep each response small enough to cache.
  const batches = [];
  for (let start = 0; start < ids.length; start += 100) {
    batches.push(storefront<{ nodes: (SystemProduct | null)[] }>(systemQuery, { ids: ids.slice(start, start + 100) })
      .then(data => data.nodes.filter((item): item is SystemProduct => !!item)).catch(() => []));
  }
  const published = (await Promise.all(batches)).flat();
  // The local catalogue can preview a consolidated product before it is published.
  const drafts = (await getDrafts()).filter(item => cards.some(card => card.id === item.id && 'draftReference' in card));
  return catalogueSystems([...published, ...drafts.map(item => ({ ...item, previewOnly: true }))]);
}

export async function getSystemGroups(products: CatalogProduct[]) {
  const drafts = await getDrafts();
  const handles = ferrariGroups.filter(group => group.model === '12cilindri' || builderHandles.has(group.handle))
    .map(group => group.handle);
  // The Pista tailpipes are one original product with six finishes.
  const results = await Promise.all([...handles, pistaTips, 'capristo-02fe14903010'].map(handle => {
    const card = products.find(item => item.handle === handle);
    if (!card) return;
    return drafts.find(item => item.id === card.id) ?? getProduct(handle).catch(() => null);
  }));
  return results.filter((item): item is Product => !!item);
}
