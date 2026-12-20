import type { Availability } from './vehicle-parts';

// Use the same priority for matched configurations as for individual SKUs.
export function combinedAvailability(states: ReadonlySet<Availability | undefined>): Availability | undefined {
  if (states.has('In Stock')) return 'In Stock';
  if (states.has(undefined)) return undefined;
  if (states.has('Special Order')) return 'Special Order';
  return states.has('Out of stock') ? 'Out of stock' : undefined;
}

export function availabilityFilters(products: readonly { id: string }[], availability: Record<string, Availability>) {
  const states = new Set(products.map(product => availability[product.id]));
  const stock = states.has('In Stock');
  const order = states.has('Special Order');
  const out = states.has('Out of stock');
  return {
    stock: stock && (order || out),
    order: order && (stock || out),
  };
}
