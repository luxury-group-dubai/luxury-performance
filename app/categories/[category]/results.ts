import 'server-only';
import { notFound } from 'next/navigation';
import { vehicleAvailability } from '@/app/shop/vehicle-availability';
import { getVehicleCatalog } from '@/lib/shop/fi-drafts';
import { pageSize } from '@/lib/shop/catalogue-pages';
import { catalogPriceBounds } from '@/lib/shop/types';
import { filterProducts, suppliers, supplierOf } from '@/lib/shop/taxonomy';
import { categoryCatalogue } from './catalogue';

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? '';

export async function categoryResults(category: string, query: Record<string, string | string[] | undefined>) {
  const make = first(query.make);
  const model = first(query.model);
  const body = first(query.body);
  const { models, finder, parts } = categoryCatalogue(await getVehicleCatalog(), category);
  const family = Object.hasOwn(models, make) ? models[make].find(item => item.slug === model) : undefined;
  const choice = body ? family?.variants?.find(item => item.body === body) : family;
  if ((make && (!Object.hasOwn(models, make) || !models[make].length)) || ((model || body) && !choice)) notFound();

  const items = parts(make, choice);
  const brands = suppliers.map(({ slug, name }) => ({ slug, name,
    count: items.filter(item => supplierOf(item) === slug).length })).filter(brand => brand.count);
  const { floor, ceiling } = catalogPriceBounds(items);
  const low = Math.max(floor, Math.min(ceiling, Number(first(query.min_price)) || floor));
  const high = Math.max(low, Math.min(ceiling, Number(first(query.max_price)) || ceiling));
  const requested = new Set([query.supplier].flat());
  const selected = brands.filter(brand => requested.has(brand.slug)).map(brand => brand.slug);
  const sort = first(query.sort);
  const results = filterProducts(items, { min_price: String(low), max_price: String(high), sort })
    .filter(item => !selected.length || selected.includes(supplierOf(item)));
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const page = Number(first(query.page) || 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > pages) notFound();
  const visible = results.slice((page - 1) * pageSize, page * pageSize);
  const availability = await vehicleAvailability(visible);
  return { make, model, body, choice, finder, brands, selected, sort, floor, ceiling, low, high,
    total: results.length, page, visible, availability };
}
