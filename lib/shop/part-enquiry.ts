import { wheelColours } from './novitec-wheel-colours';
import { shopPathFilters } from './routes';
import { fitLabel, label, tagsFor } from './taxonomy';
import { novitecListedVariants } from './novitec-variants';
import { jaguarExhaustApplications } from './jaguar-exhausts';
import type { Product, Variant } from './types';

export type PartEnquiry = {
  title: string;
  sku?: string;
  configuration: string;
  installation: boolean;
  quantity: number;
  url: string;
};

// Prefer the visitor's single selection. A multi-fit listing alone doesn't identify their trim.
export function enquiryVehicle(product: Product, from?: string, fit?: string, huracan?: string) {
  const makes = tagsFor(product, 'make');
  const models = tagsFor(product, 'model');
  if (huracan) return 'Lamborghini ' + huracan;
  const jaguar = fit && jaguarExhaustApplications.find(([id]) => id === fit);
  if (jaguar && makes.includes('jaguar')) return 'Jaguar ' + jaguar[1];
  const source = (from || '').replace(/^\/brands\/novitec\//, '/shop/novitec/');
  const route = shopPathFilters(source);
  const params = new URLSearchParams(source.split('#')[0].split('?')[1]);
  const single = (key: string) => params.getAll(key).length === 1 ? params.get(key)?.replaceAll('-', '_') : undefined;
  const makeHint = route.make || single('make');
  const make = makeHint && makes.includes(makeHint) ? makeHint : makes.length === 1 ? makes[0] : undefined;
  if (!make) return '';
  const modelHint = route.model || single('model')?.replace(make + '_', '');
  const model = modelHint && models.some(m => m === modelHint || m.startsWith(modelHint + '_'))
    ? modelHint : models.length === 1 ? models[0] : models.length && models.every(m => m.startsWith('812_')) ? '812' : '';
  if (!model) return '';
  const version = route.body || single('version');
  const selected = version && novitecListedVariants(make, model).find(v => v.key === version
    && (models.includes(v.tag) || models.includes(v.model)));
  return label(make) + ' ' + (selected ? selected.name : fitLabel(model));
}

export function enquiryHref(product: Product, variant: Variant | undefined, vehicle: string,
  installation: boolean, quantity: number, fit?: string, colour?: string) {
  const query = new URLSearchParams({ part: product.handle });
  if (variant) query.set('variant', variant.id.split('/').pop()!);
  if (vehicle) query.set('vehicle', vehicle);
  if (installation) query.set('installation', '1');
  if (quantity > 1) query.set('quantity', String(quantity));
  if (fit) query.set('fit', fit);
  if (colour) query.set('colour', colour);
  return '/contact?' + query;
}

export function partEnquiry(product: Product, params: Record<string, unknown>): PartEnquiry {
  const variant = product.variants.nodes.find(v => v.id.split('/').pop() === params.variant);
  const query = new URLSearchParams();
  if (variant) query.set('variant', String(params.variant));
  if (typeof params.fit === 'string' && jaguarExhaustApplications.some(([key]) => key === params.fit))
    query.set('fit', params.fit);
  const quantity = Number(params.quantity);
  const options = variant?.selectedOptions.filter(o => o.value !== 'Default Title')
    .map(o => /^(title|variant)$/i.test(o.name) ? o.value : o.name + ' — ' + o.value);
  const colour = variant && wheelColours(product.handle, variant)?.find(item => item.name === params.colour);
  if (colour) {
    options?.push('Colour — ' + colour.name);
    query.set('colour', colour.name);
  }
  // Some NOVITEC titles end in a list of SKUs, e.g. "F1 812 21/ 41/ 71".
  const separator = Math.max(product.title.lastIndexOf(' - '), product.title.lastIndexOf(' – '));
  const reference = product.title.slice(separator + 3).split('/')[0].trim();
  const title = separator > 0 && product.variants.nodes.some(v => v.sku?.trim() === reference)
    ? product.title.slice(0, separator) : product.title;
  return {
    title,
    sku: variant?.sku || undefined,
    configuration: variant ? options?.join(' · ') || 'Standard' : 'Help me choose',
    installation: params.installation === '1',
    quantity: Number.isInteger(quantity) && quantity > 0 && quantity <= 99 ? quantity : 1,
    url: 'https://www.luxuryperformance.com/products/' + product.handle + (query.size ? '?' + query : ''),
  };
}

export function partMessage(part: PartEnquiry, vehicle: string, delivery: string) {
  return [
    'I’m interested in ' + part.title + '.',
    vehicle && 'Vehicle: ' + vehicle,
    part.sku && 'Part number: ' + part.sku,
    'Configuration: ' + part.configuration,
    part.quantity > 1 && 'Quantity: ' + part.quantity,
    'Installation: ' + (part.installation ? 'Requested in Dubai' : 'Parts only'),
    delivery && 'Delivery country: ' + delivery,
    'Product link: ' + part.url,
    'Could you confirm availability and the estimated delivery time before I order?',
  ].filter(Boolean).join('\n');
}
