import { normalizeSearch } from '@/lib/shop/search';
import { label } from '@/lib/shop/taxonomy';
import { brandMenu } from '@/lib/shop-navigation';
import { lxpCategories } from '@/lib/shop/lxp-categories';
import { previewShopBrands } from './navigation';
import { vehicleChoiceHref, vehicleStepHref, type VehicleChoices } from './vehicle-navigation';

export type ShopSearchDestination = { name: string; href: string; note?: string; make?: string; artwork?: string; logoName?: string };
export type ShopSearchDestinations = {
  brands: ShopSearchDestination[];
  vehicles: ShopSearchDestination[];
  collections: ShopSearchDestination[];
};

/** Both shop search and the preview's global search use the actual selector destinations. */
export function searchShopDestinations(models: VehicleChoices, query: string): ShopSearchDestinations {
  const phrase = normalizeSearch(query);
  const terms = phrase.split(' ').filter(Boolean);
  if (phrase.length < 2) return { brands: [], vehicles: [], collections: [] };
  const matches = (text: string) => {
    const name = normalizeSearch(text);
    return terms.every(term => name.includes(term)) || name.replaceAll(' ', '').includes(phrase.replaceAll(' ', ''));
  };
  const rank = (items: ShopSearchDestination[]) => items.sort((a, b) => {
    const score = (name: string) => normalizeSearch(name) === phrase ? 2 : normalizeSearch(name).startsWith(phrase) ? 1 : 0;
    return score(b.name) - score(a.name) || a.name.localeCompare(b.name, 'en', { numeric: true });
  });
  const makes = Object.keys(models).filter(make => models[make].length);
  const brands = rank(previewShopBrands.filter(brand => matches(brand.name))).slice(0, 4);
  const cars = makes.flatMap(make => models[make].flatMap(model => model.variants ?? [model]).map(car => ({ make, car, name: `${label(make)} ${car.name}` })));
  const vehicles = rank([
    ...makes.filter(make => matches(label(make))).map(make => ({ name: label(make), href: vehicleStepHref(make), make, logoName: label(make) })),
    // A broad model search opens all versions. Narrow only when the query names a version.
    ...makes.flatMap(make => models[make].flatMap(model => {
      const logoName = label(make);
      const choices = matches(logoName + ' ' + model.name) ? [model]
        : (model.variants ?? []).filter(version => matches(logoName + ' ' + version.name));
      return choices.map(car => ({ name: logoName + ' ' + car.name, href: vehicleChoiceHref(make, car), make, logoName }));
    })),
  ]).slice(0, 6);
  // Always expose compatible brand collections for a matching car, even without a brand in the query.
  const collections = rank(cars.flatMap(({ name, car }) => car.brands
    .filter(brand => matches(`${brand.name} ${name}`))
    .map(brand => ({ name: `${brand.name} · ${name}`, href: brand.href, artwork: brand.artwork ?? brand.slug, logoName: brand.name }))
  )).slice(0, 6);
  return { brands, vehicles, collections };
}

/** Prefer a vehicle's combined page. Only offer a supplier-specific destination for a combined query. */
export function searchDirectory(models: VehicleChoices, query: string) {
  const matches = searchShopDestinations(models, query);
  const brands = matches.brands.map(item => brandMenu.find(brand => brand.artwork === item.artwork) ?? item);
  const phrase = normalizeSearch(query);
  const categories = phrase.length < 2 ? [] : lxpCategories
    .filter(category => [category.name, ...category.supplierCategories].some(name => normalizeSearch(name).includes(phrase)))
    .map(({ name, slug }) => ({ name, href: '/categories/' + slug }));
  const vehicles = matches.vehicles.length || brands.length ? matches.vehicles : matches.collections;
  return { brands, vehicles, categories };
}
