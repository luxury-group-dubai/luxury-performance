import type { CatalogProduct } from './types';
import { capristoSourceHandles, configuredGroups } from './capristo-product-groups';

const capristoReferences = new Map(configuredGroups.map(group => [
  group.handle, [...group.skus, ...capristoSourceHandles(group).map(handle => handle.slice('capristo-'.length))],
]));

export const normalizeSearch = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function searchScore(product: CatalogProduct, phrase: string, terms: string[]) {
  const title = normalizeSearch(product.title);
  const number = phrase.replaceAll(' ', '');
  // Catalogue part references can contain spaces or punctuation, e.g. F6 012 21.
  if (number.length >= 5 && /\d/.test(number)) {
    const fields = [product.title.split(/\s+[-–—]\s+/).at(-1)!, ...product.tags, ...(capristoReferences.get(product.handle) ?? [])];
    if (fields.some(field => normalizeSearch(field).replaceAll(' ', '') === number)) return 1000;
    if (title.replaceAll(' ', '').includes(number)) return 100;
  }
  const text = normalizeSearch([title, product.vendor, product.productType, ...product.tags].join(' '));
  if (!terms.every(term => text.includes(term))) return -1;
  const titleMatches = terms.filter(term => title.includes(term)).length;
  return titleMatches * 4 + (title === phrase ? 3 : title.startsWith(phrase) ? 2 : title.includes(phrase) ? 1 : 0);
}

export function matchesSearch(product: CatalogProduct, query: string) {
  const phrase = normalizeSearch(query);
  return phrase ? searchScore(product, phrase, phrase.split(' ')) >= 0 : !query.trim();
}

export function searchProducts(products: CatalogProduct[], query: string) {
  const phrase = normalizeSearch(query);
  if (!phrase) return query.trim() ? [] : products.slice();
  const terms = phrase.split(' ');
  return products.map(product => ({ product, score: searchScore(product, phrase, terms) }))
    .filter(item => item.score >= 0).sort((a, b) => b.score - a.score).map(item => item.product);
}
