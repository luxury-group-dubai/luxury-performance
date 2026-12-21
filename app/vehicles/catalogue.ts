import { cache } from 'react';
import { getVehicleCatalog } from '@/lib/shop/fi-drafts';
import { eligiblePart } from '@/lib/shop/vehicle-parts';
import { filterProducts, supplierOf } from '@/lib/shop/taxonomy';
import { lxpCategories, lxpCategoryOf } from '@/lib/shop/lxp-categories';
import type { CatalogProduct } from '@/lib/shop/types';
import { prepareBrandCatalogue } from '../preview/shop/brand-catalogue';
import { buildVehicleChoices, compatibleVehicles } from '../preview/shop/vehicle-data';
import { vehicleManufacturers } from '../preview/shop/vehicle-navigation';
import { carBrandPath } from '@/lib/shop/routes';

export { carBrandPath };

const getBrandCatalogue = cache(async () => {
  const products = prepareBrandCatalogue(await getVehicleCatalog());
  const choices = buildVehicleChoices(products);
  return { products, choices, manufacturers: vehicleManufacturers(choices) };
});

export async function getCarBrands() {
  return (await getBrandCatalogue()).manufacturers;
}

export const getCarBrand = cache(async (slug: string) => {
  const { products, choices, manufacturers } = await getBrandCatalogue();
  const make = manufacturers.find(({ key }) => carBrandPath(key) === `/vehicles/${slug}`);
  if (!make) return;
  const models = choices[make.key];
  const inventory = filterProducts(products, { make: make.key });
  const matchingProducts = inventory.filter(eligiblePart);
  const suppliers = new Set(matchingProducts.map(supplierOf));
  const byCategory = new Map<string, CatalogProduct[]>();
  const supplierCategories = new Map<string, Set<string>>();
  for (const product of matchingProducts) {
    const { slug } = lxpCategoryOf(product);
    const supplier = supplierOf(product);
    const categories = supplierCategories.get(supplier) ?? new Set<string>();
    categories.add(slug);
    supplierCategories.set(supplier, categories);
    const group = byCategory.get(slug);
    if (group) group.push(product);
    else byCategory.set(slug, [product]);
  }
  const upgrades = lxpCategories.flatMap(category => {
    const products = byCategory.get(category.slug);
    if (!products) return [];
    const compatibleModels = compatibleVehicles(make.key, models, products);
    if (!compatibleModels?.length) return [];
    const cover = products.find(product => product.featuredImage) ?? products[0];
    return [{ ...category, compatibleModels, cover }];
  });
  return { ...make, models, choices, inventory, matchingProducts, suppliers, supplierCategories, upgrades };
});
