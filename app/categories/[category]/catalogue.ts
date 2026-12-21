import { buildVehicleChoices, compatibleVehicles } from '@/app/preview/shop/vehicle-data';
import { prepareBrandCatalogue } from '@/app/preview/shop/brand-catalogue';
import type { VehicleChoice } from '@/app/preview/shop/vehicle-navigation';
import { lxpCategories } from '@/lib/shop/lxp-categories';
import { inShopCategory } from '@/lib/shop/category-pages';
import { filterProducts, tagsFor } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import { modelOnlyExhausts, vehicleParts } from '@/lib/shop/vehicle-parts';

function unique(products: CatalogProduct[]) {
  return [...new Map(products.map(product => [product.handle, product])).values()];
}

// The vehicle page preview and its View all destination must count the same listings.
export function makeCategoryParts(make: string, matches: VehicleChoice[], inventory: CatalogProduct[],
  applications = new Map<VehicleChoice, CatalogProduct[]>()) {
  for (const family of matches) {
    if (family.variants) applications.set(family, modelOnlyExhausts(inventory, make, family.slug));
    for (const choice of family.variants ?? [family]) {
      applications.set(choice, vehicleParts(inventory, make, choice.slug, choice.body));
    }
  }
  const featured = matches.flatMap(model => applications.get(model.variants?.[0] ?? model)?.slice(0, 1) ?? []);
  const parts = matches.flatMap(model => partsForModel(model, applications));
  // Keep model-wide listings accessible without assigning them to a specific version.
  return unique([...featured, ...parts, ...(make === 'ferrari' ? [] : inventory)]);
}

function partsForModel(choice: VehicleChoice, applications: Map<VehicleChoice, CatalogProduct[]>) {
  return [choice, ...(choice.variants ?? [])].flatMap(version => applications.get(version) ?? []);
}

function unfilteredParts(items: CatalogProduct[], ferrariParts: CatalogProduct[] = []) {
  const eligible = new Set(ferrariParts.map(item => item.handle));
  return items.filter(item => !tagsFor(item, 'make').includes('ferrari') || eligible.has(item.handle));
}

// The unfiltered category page only checks Ferrari applications. Reuse the
// homepage directory instead of building every make's picker six more times.
export function categoryCardCounts(catalogue: CatalogProduct[], ferrariModels: VehicleChoice[] = []) {
  return Object.fromEntries(lxpCategories.map(({ slug }) => {
    const items = catalogue.filter(item => inShopCategory(item, slug));
    const inventory = filterProducts(items, { make: 'ferrari' });
    const ferrariParts = makeCategoryParts('ferrari', ferrariModels, inventory);
    return [slug, unfilteredParts(items, ferrariParts).length];
  }));
}

export function categoryCatalogue(raw: CatalogProduct[], slug: string) {
  const catalogue = prepareBrandCatalogue(raw);
  const items = catalogue.filter(item => inShopCategory(item, slug));
  // Keep version families intact even when only one version has parts in this category.
  const directory = buildVehicleChoices(catalogue);
  const models: typeof directory = {};
  const byMake = new Map<string, CatalogProduct[]>();
  const applications = new Map<VehicleChoice, CatalogProduct[]>();
  for (const [make, families] of Object.entries(directory)) {
    const inventory = filterProducts(items, { make });
    if (!inventory.length) continue;
    const matches = compatibleVehicles(make, families, inventory);
    if (!matches.length) continue;
    models[make] = matches;
    byMake.set(make, makeCategoryParts(make, matches, inventory, applications));
  }
  const all = unfilteredParts(items, byMake.get('ferrari'));

  function parts(make: string, choice?: VehicleChoice) {
    if (!make) return all;
    if (!choice) return byMake.get(make) ?? [];
    return unique(partsForModel(choice, applications));
  }
  // The finder only needs names and keys. Keep supplier URLs and artwork on the server.
  function option({ slug, name, body, variants }: VehicleChoice): VehicleChoice {
    return { slug, name, body, brands: [], variants: variants?.map(option) };
  }
  const finder = Object.fromEntries(Object.entries(models).map(([make, choices]) => [make, choices.map(option)]));
  return { models, finder, parts };
}
