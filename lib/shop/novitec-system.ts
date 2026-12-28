import type { ReviewPart, SystemRequest } from './capristo-system';
import type { Product } from './types';

// NOVITEC groups finishes under the base product number. Resolve by SKU, never option order.
const range = [
  ['70', 'rear', 'Valved exhaust for Ferrari tips', ['70', '72']],
  ['11', 'rear', 'Valved exhaust for NOVITEC tips', ['11', '31']],
  ['10', 'rear', 'RACE valved exhaust', ['10', '30']],
  ['17', 'tips', 'NOVITEC tailpipes (pair)', ['17', '18']],
  ['16', 'centre', 'X-pipe', ['16', '36']],
  ['15', 'cats', 'Sport metal catalysts', ['15', '35']],
  ['90', 'control', 'SWITCHTRONIC', ['90']],
  ['80', 'module', 'TECTRONIC', ['80']],
  ['88', 'gpf', 'GTRONIC', ['88']],
] as const;

// NOVITEC 12Cilindri, 2027 retail sheet, page 1. Some Shopify titles still
// describe the old material choices. Keep the orderable variant IDs and prices.
const finishesBySuffix: Record<string, string> = {
  '70': 'Stainless steel', '11': 'Stainless steel', '10': 'Stainless steel',
  '17': 'Black', '16': 'Stainless steel', '15': 'Heat protected',
  '72': '999 Gold Plated', '31': '999 Gold Plated', '30': '999 Gold Plated',
  '18': '999 Gold Plated', '36': '999 Gold Plated', '35': '999 Gold Plated',
};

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
    const { price, id } = variant;
    const detail = finishesBySuffix[sku.slice(-2)];
    const selectedOptions = detail ? [{ name: 'Finish', value: detail }] : variant.selectedOptions;
    return [{ code, group, title, handle, sku, price, selectedOptions,
      detail,
      href: '/products/' + handle + '?variant=' + id.split('/').pop(),
      image: variant.image?.url ?? product.featuredImage?.url }];
  });
}

// The valved system uses a different rear SKU with NOVITEC tips. Show the
// factory-tip base plus the net upgrade, while ordering the actual two SKUs.
export function tailpipeOffer(rears: ExhaustPart[], rear: ExhaustPart, pair: ExhaustPart) {
  const match = (code: '70' | '11') => rears.find(p =>
    p.code === code && p.detail?.toLowerCase() === rear.detail?.toLowerCase());
  const factory = rear.code === '70' ? rear : match('70');
  const novitec = rear.code === '11' ? rear : match('11');
  if (rear.code === '10' || !factory || !novitec) {
    return { alternate: undefined, base: rear.price, extra: pair.price };
  }
  const fils = (part: ExhaustPart) => Math.round(Number(part.price.amount) * 100);
  return {
    alternate: rear.code === '70' ? novitec : factory,
    base: factory.price,
    extra: { ...pair.price, amount: String((fils(novitec) + fils(pair) - fils(factory)) / 100) },
  };
}

export function validNovitecSystem(request: unknown): request is SystemRequest {
  const system = request as SystemRequest | undefined;
  if (typeof system?.configuration !== 'string' || system.configuration.length > 255 ||
    !/^NOVITEC Ferrari 12Cilindri( Coupé| Spider)?( · Keeping stock: [^\r\n]+)?$/.test(system.configuration) ||
    !Array.isArray(system.parts) || !system.parts.length || system.parts.length > 7) return false;
  const groups = new Map<ExhaustPart['group'], ExhaustPart['code']>();
  for (const part of system.parts) {
    const item = exhaustRange.find(entry => entry.handle === part?.handle && entry.skus.includes(part.sku));
    if (!item || groups.has(item.group) || !Number.isSafeInteger(part.fils) || part.fils <= 0 ||
      typeof part.variantId !== 'string' || !/^\d+$/.test(part.variantId)) return false;
    groups.set(item.group, item.code);
  }
  const needsTips = groups.get('rear') === '10' || groups.get('rear') === '11';
  return needsTips === groups.has('tips') && (!groups.has('control') || groups.has('rear')) &&
    (!groups.has('module') || groups.has('cats')) &&
    (!groups.has('gpf') || (groups.has('cats') && groups.has('rear')));
}
