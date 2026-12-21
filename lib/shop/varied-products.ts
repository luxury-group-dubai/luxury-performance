import type { CatalogProduct } from './types';
import { supplierOf, tagsFor } from './taxonomy';
import { vehicleCardCopy } from './vehicle-parts';
import { lxpCategoryOf } from './lxp-categories';
import { jaguarExhaustSourceHandles } from './jaguar-exhausts';

export function variedProducts(eligible: CatalogProduct[], name: string, model: string | undefined, limit: number) {
  // Prefer different vehicles and types of parts to a row of near-identical variants.
  const picks: { product: CatalogProduct; title: string }[] = [];
  const candidates = eligible.map(product => ({
    product,
    title: model ? vehicleCardCopy(product, name, model).title : product.title.replace(/^(?:NOVITEC|CAPRISTO|TECHART|Valvetronic Designs|Gintani|FI Exhaust)\s+(?:- )?/i, '')
      .replace(/ - (?:[A-Z]\d[ -]\d{3}[ -]\d{2}|[0-9]{2}[A-Z]{2}\d{8}).*$/i, ''),
    category: lxpCategoryOf(product).slug,
    supplier: supplierOf(product),
    model: tagsFor(product, 'model')[0],
  }));
  const models = new Set<string>();
  const categories = new Set<string>();
  const suppliers = new Set<string>();
  const photos = new Set<string>();
  while (picks.length < limit) {
    let best;
    let highest = -1;
    for (const item of candidates) {
      if (jaguarExhaustSourceHandles.has(item.product.handle)
        && picks.some(pick => jaguarExhaustSourceHandles.has(pick.product.handle))) continue;
      if (photos.has(item.product.featuredImage!.url) || picks.some(pick => pick.title === item.title)) continue;
      const score = Number(!models.has(item.model)) * 4 + Number(!categories.has(item.category)) * 3
        + Number(!suppliers.has(item.supplier)) + Number(item.category !== 'accessories');
      if (score > highest) {
        best = item;
        highest = score;
      }
    }
    if (!best) break;
    picks.push(best);
    models.add(best.model);
    categories.add(best.category);
    suppliers.add(best.supplier);
    photos.add(best.product.featuredImage!.url);
  }
  return picks;
}
