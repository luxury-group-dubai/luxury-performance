import type { ReviewPart, SystemRequest } from './capristo-system';
import type { Product } from './types';

// NOVITEC groups finishes under the base product number. Resolve by SKU, never option order.
const range = [
  ['70', 'rear', 'Valved exhaust for Ferrari tips', ['70', '71', '72']],
  ['11', 'rear', 'Valved exhaust for NOVITEC tips', ['11', '21', '31']],
  ['10', 'rear', 'RACE valved exhaust', ['10', '20', '30']],
  ['17', 'tips', 'NOVITEC tailpipes (pair)', ['17', '18']],
  ['16', 'centre', 'X-pipe', ['16', '36']],
  ['15', 'centre', 'Sport metal catalysts', ['15', '35']],
  ['90', 'control', 'SWITCHTRONIC', ['90']],
  ['80', 'module', 'TECTRONIC', ['80']],
  ['88', 'module', 'GTRONIC', ['88']],
] as const;

export const exhaustRange = range.map(([code, group, title, finishes]) => ({
  code, group, title, handle: 'novitec-ferrari-12cilindri-f1-012-' + code,
  skus: finishes.map(suffix => suffix === '90' ? 'F1-012-90' : 'F1 012 ' + suffix),
}));
export type ExhaustPart = ReviewPart & Pick<typeof exhaustRange[number], 'code' | 'group'>;
export function exhaustOptions(product: Product | null): ExhaustPart[] {
  if (!product || product.variants.pageInfo.hasNextPage) return [];
  const entry = exhaustRange.find(item => item.handle === product.handle);
  if (!entry) return [];
  const { code, group, title, handle } = entry;
  return entry.skus.flatMap(sku => {
    const variant = product.variants.nodes.find(v => v.sku === sku);
    if (!variant?.availableForSale || variant.price.currencyCode !== 'AED' || !(Number(variant.price.amount) > 0)) return [];
    const { price, id, selectedOptions } = variant;
    return [{ code, group, title, handle, sku, price, selectedOptions,
      detail: variant.title === 'Default Title' ? undefined : variant.title,
      href: '/products/' + handle + '?variant=' + id.split('/').pop(),
      image: variant.image?.url ?? product.featuredImage?.url }];
  });
}

export function validNovitecSystem(request: unknown): request is SystemRequest {
  const system = request as SystemRequest | undefined;
  if (typeof system?.configuration !== 'string' || system.configuration.length > 255 ||
    !/^NOVITEC Ferrari 12Cilindri (Coupé|Spider)( · Keeping stock: [^\r\n]+)?$/.test(system.configuration) ||
    !Array.isArray(system.parts) || !system.parts.length || system.parts.length > 5) return false;
  const groups = new Map<string, string>();
  for (const part of system.parts) {
    const item = exhaustRange.find(entry => entry.handle === part?.handle && entry.skus.includes(part.sku));
    if (!item || groups.has(item.group) || !Number.isSafeInteger(part.fils) || part.fils <= 0 ||
      typeof part.variantId !== 'string' || !/^\d+$/.test(part.variantId)) return false;
    groups.set(item.group, item.code);
  }
  const needsTips = groups.get('rear') === '10' || groups.get('rear') === '11';
  return needsTips === groups.has('tips') && (!groups.has('control') || groups.has('rear')) &&
    (!groups.has('module') || groups.get('centre') === '15') &&
    (groups.get('module') !== '88' || groups.has('rear'));
}
