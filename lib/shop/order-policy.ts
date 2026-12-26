import type { CartLine, Variant } from './types';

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

// Only units sold from stock count against current inventory. The same SKU can
// also have a separate supplier-order line.
export async function checkoutLines(lines: CartLine[], available: (line: CartLine) => Promise<number>) {
  const totals = new Map<string, number>();
  const physical = lines.filter(line => line.merchandise.requiresShipping && !isSpecial(line.attributes));
  for (const { merchandise: { id }, quantity } of physical) totals.set(id, (totals.get(id) ?? 0) + quantity);
  const unique = new Map(physical.map(line => [line.merchandise.id, line]));
  const short = new Set<string>();
  await Promise.all([...unique].map(async ([id, line]) => {
    const stock = line.merchandise.availableForSale ? await available(line) : 0;
    if (!Number.isFinite(stock) || stock < totals.get(id)!) short.add(id);
  }));
  return lines.map(line => !isSpecial(line.attributes) && short.has(line.merchandise.id) ? { ...line, confirmTiming: true } : line);
}

export function checkoutIssue(lines: CartLine[]) {
  const unavailable = lines.find(line => !line.merchandise.availableForSale);
  if (unavailable) return `${unavailable.merchandise.product.title} is no longer available. Remove it to continue.`;
  const changed = lines.find(line => needsTiming(line) && !isSpecial(line.attributes));
  if (changed) return `Stock changed for ${changed.merchandise.product.title}. Remove it and add it again to review availability.`;
}

export function lineColour(line: Pick<CartLine, 'attributes'>) {
  return line.attributes.find(attribute => attribute.key === 'Wheel colour')?.value;
}

export function deliveryRequest(lines: CartLine[]) {
  const parts = lines.filter(line => !line.attributes.some(attr => attr.key === '_installation_for'));
  return [
    'Hello Luxury Performance, could you confirm availability and the delivery time for my cart before I pay? Please include supplier lead time, preparation in Dubai and delivery to me.',
    ...parts.map(({ merchandise: item, quantity, installation, attributes }) => {
      const colour = lineColour({ attributes });
      return [
        quantity + ' × ' + item.product.title,
        attributes.find(attr => attr.key === '_lxp_system')?.value,
        item.sku && 'Part number: ' + item.sku,
        item.title !== 'Default Title' && item.title,
        colour && 'Wheel colour: ' + colour,
        installation?.included && 'Installation requested in Dubai',
        'https://www.luxuryperformance.com/products/' + item.product.handle + '?variant=' + item.id.split('/').pop()
          + (colour ? '&colour=' + encodeURIComponent(colour) : ''),
      ].filter(Boolean).join('\n');
    }),
  ].join('\n\n');
}

export function planAddition(lines: CartLine[], variant: Variant,
  stock: { tracked: boolean; quantity: number; policy: string }, quantity: number, used: boolean) {
  const matching = lines.filter(line => line.merchandise.id === variant.id);
  const inCart = matching.reduce((n, line) => n + (isSpecial(line.attributes) ? 0 : line.quantity), 0);
  const stockOnly = stock.policy === 'deny' || used;
  const plan = allocateOrder(stock.tracked ? Math.max(0, stock.quantity) : 0, quantity, inCart);
  const exceedsStock = stockOnly && stock.tracked && matching.reduce((n, line) => n + line.quantity, 0) + quantity > stock.quantity;
  // Supplier orders always need timing attributes. Only interrupt the shopper
  // when a stocked item spills over into a supplier order.
  const hasSpecial = !stockOnly && variant.requiresShipping && plan.special > 0;
  const needsNotice = hasSpecial && plan.stock > 0;
  return { matching, plan, exceedsStock, hasSpecial, needsNotice };
}

export function orderLines(merchandiseId: string, quantity: number, group: string,
  { plan, hasSpecial }: ReturnType<typeof planAddition>, configuration?: string, colour?: string) {
  const attributes = [{ key: '_lxp_installation_group', value: group }];
  if (configuration) attributes.push({ key: '_lxp_system', value: configuration });
  if (colour) attributes.push({ key: 'Wheel colour', value: colour });
  if (!hasSpecial) return [{ merchandiseId, quantity, attributes }];
  return [
    ...(plan.stocked ? [{ merchandiseId, quantity: plan.stocked, attributes }] : []),
    { merchandiseId, quantity: plan.special, attributes: [...attributes,
      { key: 'Order type', value: 'Special order — supplier lead time applies' },
      { key: '_lxp_fulfillment', value: 'special_order' },
    ] },
  ];
}
