import { cache } from 'react';
import { getCatalog } from '@/lib/shop/storefront';
import { filterProducts, supplierOf } from '@/lib/shop/taxonomy';
import { lxpCategories, lxpCategoryOf } from '@/lib/shop/lxp-categories';
import type { CatalogProduct } from '@/lib/shop/types';
import { prepareBrandCatalogue } from '../preview/shop/brand-catalogue';
import { buildVehicleChoices } from '../preview/shop/vehicle-data';
import { vehicleManufacturers } from '../preview/shop/vehicle-navigation';

export function carBrandPath(make: string) {
  return `/brands/${encodeURIComponent(make.replaceAll('_', '-'))}`;
}

const getBrandCatalogue = cache(async () => {
  const products = prepareBrandCatalogue(await getCatalog());
  const choices = buildVehicleChoices(products);
  return { products, choices, manufacturers: vehicleManufacturers(choices) };
});

export async function getCarBrands() {
  return (await getBrandCatalogue()).manufacturers;
}

export const getCarBrand = cache(async (slug: string) => {
  const { products, choices, manufacturers } = await getBrandCatalogue();
  const make = manufacturers.find(({ key }) => carBrandPath(key) === `/brands/${slug}`);
  if (!make) return;
  const models = choices[make.key];
  const suppliers = new Set(models.flatMap(model => (model.variants ?? [model])
    .flatMap(version => version.brands.map(brand => brand.slug))));
  const matchingProducts = filterProducts(products, { make: make.key })
    .filter(product => suppliers.has(supplierOf(product)));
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
    const compatibleModels = buildVehicleChoices(products)[make.key];
    if (!compatibleModels?.length) return [];
    const cover = products.find(product => product.featuredImage) ?? products[0];
    return [{ ...category, compatibleModels, cover }];
  });
  return { ...make, models, suppliers, supplierCategories, upgrades };
});
