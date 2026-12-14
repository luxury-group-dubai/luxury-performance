import type { CatalogProduct } from './types';

type Version = { slug: string; parts: CatalogProduct[] };
type Entry = { product: CatalogProduct; versions: string[] };

// Use the same grouped products as each dedicated version page. A model tag
// alone must never add an item to the results for a specific version.
export function modelCatalogue(listings: Version[], unconfirmed: CatalogProduct[]) {
  const entries = new Map<string, Entry>();
  // Rotate through the versions so the first row represents the whole model.
  const rows = Math.max(0, ...listings.map(listing => listing.parts.length));
  for (let i = 0; i < rows; i++) {
    for (const { parts } of listings) {
      const product = parts[i];
      if (product && !entries.has(product.id)) entries.set(product.id, { product, versions: [] });
    }
  }
  for (const { slug, parts } of listings) {
    for (const product of parts) {
      const entry = entries.get(product.id)!;
      if (!entry.versions.includes(slug)) entry.versions.push(slug);
    }
  }
  for (const product of unconfirmed) {
    if (!entries.has(product.id)) entries.set(product.id, { product, versions: [] });
  }
  return Array.from(entries.values());
}
