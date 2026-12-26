import type { StockProduct } from '@/app/preview/shop/stock-data';
import type { VehicleChoices } from '@/app/preview/shop/vehicle-navigation';
import type { CatalogueFitments } from './catalogue-fitments';
import { stockThumbnail } from './stock-thumbnails';
import { stockMakes } from './stock-makes';
import { isUsedPart } from './used-parts';
import { approvedWheelOffers } from './used-wheel-offers';
import { stockCollections, type StockCounts } from './stock-collections';
import { label, tagsFor } from './taxonomy';
import { normalizeSearch } from './search';
import { searchCardCopy } from './vehicle-parts';

export function stockCards(products: StockProduct[], choices: VehicleChoices) {
  return products.map(product => {
    const { title, reference } = searchCardCopy(product, product.stockedSku);
    const fittedModels = stockMakes(product);
    const tagged = tagsFor(product, 'model');
    // Earlier OEM imports use plain tags, e.g. "Porsche 911", instead of car_model_911.
    const used = isUsedPart(product);
    const plain = new Set(used ? product.tags.map(normalizeSearch) : []);
    // Match complete model names in the listing, never a substring in a part number.
    const modelText = used ? ' ' + normalizeSearch(title.split(' - ')[0]) + ' ' : '';
    const models = fittedModels.flatMap(make => {
      const cars = choices[make] ?? [];
      const names = new Map(tagged.map(slug => [slug, label(slug)]));
      for (const { slug, name } of cars) {
        const model = normalizeSearch(name);
        if (names.has(slug) || plain.has(model) || plain.has(normalizeSearch(label(make) + ' ' + name))
          || (model.length >= 2 && modelText.includes(' ' + model + ' '))) {
          names.set(slug, name);
        }
      }
      return [...names].map(([slug, name]) => ({ slug: make + '-' + slug, name, make }));
    });
    // applyWheelOffer already restricts the detail page to the approved offer.
    // Other cards still need their exact stocked option in the link.
    const approved = approvedWheelOffers[product.id];
    const stockedVariantId = approved?.variantId === 'gid://shopify/ProductVariant/' + product.stockedVariantId
      ? undefined : product.stockedVariantId;
    return { ...product, ...stockThumbnail(product), stockedVariantId, cardTitle: title, reference, fittedModels, models };
  });
}

export type StockCard = ReturnType<typeof stockCards>[number];

export function stockSelection(group: keyof StockCounts, available: StockCard[], used: StockCard[],
  params?: Pick<URLSearchParams, 'getAll'>) {
  const { groups, counts } = stockCollections(available, used);
  const products = groups[group];
  const modelByGeneration: Record<string, string> = {};
  const fitments: CatalogueFitments = {
    options: { generation: [], body_style: [], version: [] }, modelByGeneration, byHandle: {},
  };
  // Keep selected vehicles valid when the other condition has no matching stock.
  // Only this group's products contribute to results and option counts.
  const selectedMakes = new Set(params?.getAll('make'));
  const selectedModels = new Set(params?.getAll('model'));
  const makes = new Set(products.flatMap(item => item.fittedModels));
  const models = new Map(products.flatMap(item => item.models.map(model => [model.slug, model] as const)));
  for (const item of groups.all) {
    for (const make of item.fittedModels) if (selectedMakes.has(make)) makes.add(make);
    for (const model of item.models) {
      if (selectedMakes.has(model.make) && (selectedModels.has(model.slug)
        || selectedModels.has(model.slug.slice(model.make.length + 1)))) models.set(model.slug, model);
    }
  }
  for (const { slug, name, make } of models.values()) {
    modelByGeneration[slug] = make;
    fitments.options.generation.push({ slug, name });
  }
  fitments.options.generation.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
  for (const item of products) fitments.byHandle[item.handle] = item.models.map(model => ({ generation: model.slug }));
  return { products, fitments, counts, vehicleMakes: [...makes], models: [...models.values()] };
}
