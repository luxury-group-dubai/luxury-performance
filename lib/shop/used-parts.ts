import type { CatalogProduct } from './types';

export function isUsedPart(product: Pick<CatalogProduct, 'tags' | 'title'>) {
  if (product.tags.includes('condition_unused')) return false;
  return product.tags.some(tag => ['condition_used', 'LXP Used', 'Used Parts'].includes(tag)) || / - Used$/i.test(product.title);
}
// Imported OEM listings put the manufacturer's number(s) before the condition.
// The Shopify SKUs identify individual LXP stock items, including bundle components.
export function usedPartCopy(product: Pick<CatalogProduct, 'tags' | 'title' | 'vendor'>) {
  if (!isUsedPart(product)) return;
  const title = product.title.replace(/\s+-\s+Used$/i, '').trim();
  const split = title.lastIndexOf(' - ');
  const unknown = product.tags.includes('manufacturer_unconfirmed') ||
    /^(aftermarket|unconfirmed manufacturer)$/i.test(product.vendor);
  if (split < 1 || unknown) return { title, reference: undefined };
  const numbers = title.slice(split + 3).split('/').map(value => value.trim());
  const valid = numbers.every(number => /^(?!LXP)(?=.*\d)[A-Z0-9][A-Z0-9.-]{4,}$/i.test(number));
  return valid ? { title: title.slice(0, split), reference: numbers.join(' / ') } : { title, reference: undefined };
}

export function isFourWheelSet(product: Pick<CatalogProduct, 'tags'>) {
  return product.tags.includes('stockroom_set_only');
}


// Explicit offer size keeps group totals separate from per-wheel prices.
export function wheelGroupSize(product: Pick<CatalogProduct, 'tags'>): number | undefined {
  const tag = product.tags.find(tag => /^stockroom_group_size_[234]$/.test(tag));
  return tag ? Number(tag.split('_').pop()) : isFourWheelSet(product) ? 4 : undefined;
}

export function wheelGroupUnit(size: number): string {
  return size === 2 ? 'pair of 2' : size === 3 ? 'lot of 3' : 'set of 4';
}
