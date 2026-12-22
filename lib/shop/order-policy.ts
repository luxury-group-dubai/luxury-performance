import type { CartLine } from './types';

export function allocateOrder(stock: number, quantity: number, inCart: number) {
  const stocked = Math.min(quantity, Math.max(0, stock - inCart));
  return { stock, inCart, stocked, special: quantity - stocked };
}
export function isSpecial(attributes: { key: string; value: string }[]) {
  return attributes.some(a => (a.key === '_lxp_fulfillment' && a.value === 'special_order')
    || (a.key === 'Order type' && /^special order\b/i.test(a.value)));
}

export function needsTiming(line: CartLine) {
  return isSpecial(line.attributes) || !!line.confirmTiming ||
    (line.merchandise.requiresShipping && line.merchandise.currentlyNotInStock);
}

// A cart may contain multiple rows for a SKU, for example with and without installation.
export async function checkoutLines(lines: CartLine[], available: (line: CartLine) => Promise<number>) {
  if (lines.some(needsTiming)) return lines;
  const totals = new Map<string, number>();
  const physical = lines.filter(line => line.merchandise.requiresShipping);
  for (const { merchandise: { id }, quantity } of physical) totals.set(id, (totals.get(id) ?? 0) + quantity);
  const unique = new Map(physical.map(line => [line.merchandise.id, line]));
  const short = new Set<string>();
  await Promise.all([...unique].map(async ([id, line]) => {
    const stock = line.merchandise.availableForSale ? await available(line) : 0;
    if (!Number.isFinite(stock) || stock < totals.get(id)!) short.add(id);
  }));
  return lines.map(line => short.has(line.merchandise.id) ? { ...line, confirmTiming: true } : line);
}

export function deliveryRequest(lines: CartLine[]) {
  const parts = lines.filter(line => !line.attributes.some(attr => attr.key === '_installation_for'));
  return [
    'Hello Luxury Performance, could you confirm availability and the delivery time for my cart before I pay? Please include supplier lead time, preparation in Dubai and delivery to me.',
    ...parts.map(({ merchandise: item, quantity, installation }) => [
      quantity + ' × ' + item.product.title,
      item.sku && 'Part number: ' + item.sku,
      item.title !== 'Default Title' && item.title,
      installation?.included && 'Installation requested in Dubai',
      'https://www.luxuryperformance.com/products/' + item.product.handle + '?variant=' + item.id.split('/').pop(),
    ].filter(Boolean).join('\n')),
  ].join('\n\n');
}
