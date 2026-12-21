import type { CatalogProduct, Product, Variant } from './types';
import type { Part } from './capristo-system';

type Option = Part & { selectedOptions: Variant['selectedOptions']; note?: string };
export type Section = { name: string; options: Option[]; optional: boolean };
export type Layout = { name: string; sections: Section[] };
export type FerrariSystem = { model: string; name: string; layouts: Layout[] };

const downpipes = (slug: string) => 'capristo-ferrari-' + slug + '-sport-cat-downpipes';
const catalysts = (slug: string) => 'capristo-ferrari-' + slug + '-sport-catalysts';
const complete = (slug: string) => 'capristo-ferrari-' + slug + '-complete-exhaust';
const purosangue = 'capristo-ferrari-purosangue-valved-exhaust';

export const builderHandles = new Set([
  purosangue, downpipes('purosangue'), downpipes('812-opf'), downpipes('812-f12'),
  downpipes('roma'), downpipes('sf90'), complete('296'), catalysts('296'), complete('f8'), catalysts('f8'),
]);

function note(sku: string) {
  if (sku === '02FE14403006' || sku === '02FE14403007') return 'Includes the CAPRISTO CAN module.';
  if (sku === '02FE14403009' || sku === '02FE14403010') return 'Motorsport package without the CAN module.';
}

function priced(price: Part['price']) {
  return price?.currencyCode === 'AED' && Number.isFinite(Number(price.amount)) && Number(price.amount) > 0;
}

// Only expose complete, reviewed layouts. Never substitute a different model's component.
export function ferrariSystems(products: CatalogProduct[], groups: Product[]) {
  function grouped(name: string, handle: string, optional = false): Section {
    const group = groups.find(item => item.handle === handle);
    const options = group?.variants.nodes.flatMap(variant => {
      const id = variant.id.split('/').pop();
      if (!variant.sku || !id || !/^\d+$/.test(id) || !priced(variant.price) || !variant.availableForSale) return [];
      return [{ handle, href: '/products/' + handle + '?variant=' + id, sku: variant.sku,
        price: variant.price, image: variant.image?.url, selectedOptions: variant.selectedOptions, note: note(variant.sku) }];
    }) ?? [];
    return { name, options, optional };
  }

  function single(name: string, sku: string): Section {
    const handle = 'capristo-' + sku.toLowerCase();
    const card = products.find(item => item.handle === handle);
    const options = card?.availableForSale && priced(card.priceRange.minVariantPrice)
      ? [{ handle, href: '/products/' + handle, sku, price: card.priceRange.minVariantPrice,
        selectedOptions: [], image: card.featuredImage?.url, note: note(sku) }] : [];
    return { name, optional: true, options };
  }

  function layout(name: string, ...sections: Section[]): Layout {
    return { name, sections };
  }

  // Replacement pipes take the place of the catalysts, never a second line item.
  function withReplacement(section: Section, sku: string): Section {
    if (!section.options.length) return section;
    const pipes = single(section.name, sku).options.map(item => ({
      ...item, selectedOptions: [{ name: 'Catalyst', value: 'Replacement pipes' }],
    }));
    return { ...section, options: [...section.options, ...pipes] };
  }

  function v12(slug: string, name: string) {
    return layout(name, single('Valved rear muffler', '02FE03703001'), single('X-pipe', '02FE03703004'),
      withReplacement(grouped('Sport cat downpipes', downpipes(slug), true),
        slug === '812-opf' ? '02FE03703016' : '02FE03703005'));
  }

  const systems: FerrariSystem[] = [
    { model: 'purosangue', name: 'Purosangue', layouts: [
      layout('Purosangue', grouped('Valved exhaust', purosangue, true),
        grouped('Sport cat downpipes', downpipes('purosangue'), true)),
    ] },
    { model: '296', name: '296 GTB / GTS', layouts: [
      layout('Complete system', grouped('Complete exhaust', complete('296'))),
      layout('Individual parts', grouped('Sport catalysts', catalysts('296'), true),
        single('Valved GPF replacement pipes', '02FE13803012')),
    ] },
    { model: 'f8', name: 'F8', layouts: [
      layout('Complete system', grouped('Complete exhaust', complete('f8'))),
      layout('Downpipes only', withReplacement(grouped('Sport catalysts', catalysts('f8')), '02FE12303010')),
    ] },
    { model: 'sf90', name: 'SF90', layouts: [
      layout('SF90', single('Rear muffler and OPF pipes', '02FE12703006'),
        grouped('Sport cat downpipes', downpipes('sf90'), true)),
    ] },
    { model: 'roma', name: 'Roma', layouts: [
      layout('Roma', grouped('Sport cat downpipes', downpipes('roma'), true)),
    ] },
    { model: '812', name: '812', layouts: [
      v12('812-opf', 'GTS / Superfast with OPF'), v12('812-f12', 'Superfast without OPF'),
    ] },
    { model: 'f12', name: 'F12', layouts: [v12('812-f12', 'F12')] },
  ];
  return systems.filter(system => system.layouts.every(l => l.sections.every(section => section.options.length)));
}

export function selectedParts(layout: Layout, choices: Record<string, string>) {
  return layout.sections.flatMap(({ name, options, optional }, index) => {
    const choice = choices[name];
    if (optional && (choice === 'stock' || (!choice && index > 0))) return [];
    const option = options.find(item => item.sku === choice) ?? options[0];
    const detail = option.selectedOptions.map(o => o.value).join(' · ');
    return [{ ...option, title: name, detail }];
  });
}

// The rear silencers and centre pipes are one priced variant, with or without CAN.
export function purosangueAssembly(parts: Part[]) {
  const exhaust = parts.find(part => part.handle === purosangue);
  const cats = parts.find(part => part.handle === downpipes('purosangue'));
  const straight = exhaust?.sku === '02FE14403007' || exhaust?.sku === '02FE14403010';
  const mid: 'stock' | 'straight' | 'cross' = !exhaust ? 'stock' : straight ? 'straight' : 'cross';
  return { exhaust, mid, cats, density: cats?.sku === '02FE14403016' ? '100-cell' : cats ? '250-cell' : 'Stock' };
}

// Twin tailpipes are sold only in the complete system. Keep the standalone
// selections alongside the kit SKU so switching back never adds duplicate parts.
export function ferrari296Controls(system: FerrariSystem, layout: Layout, choices: Record<string, string>) {
  const [kit, separate] = system.layouts;
  const [exhaust] = kit.sections;
  const [cats, pipes] = separate.sections;
  const twin = layout === kit;
  const savedKit = exhaust.options.find(o => o.sku === choices[exhaust.name]);
  const activeKit = twin ? savedKit ?? exhaust.options[0] : undefined;
  const catalyst = (part: Option) => part.selectedOptions.find(o => o.name === 'Catalyst')?.value;
  const standalone = selectedParts(separate, choices);
  const cat = activeKit
    ? cats.options.find(o => catalyst(o) === catalyst(activeKit))
    : standalone.find(o => o.title === cats.name);
  const gpf = twin || standalone.some(o => o.title === pipes.name);

  function matchingKit(sku: string) {
    const part = cats.options.find(o => o.sku === sku);
    const matches = exhaust.options.filter(o =>
      (!part || catalyst(o) === catalyst(part)) && cats.options.some(c => catalyst(c) === catalyst(o)));
    return matches.find(o => savedKit && o.selectedOptions.every(field => field.name === 'Catalyst' ||
      savedKit.selectedOptions.some(f => f.name === field.name && f.value === field.value))) ?? matches[0];
  }

  const kitChoice = matchingKit(cat?.sku ?? 'stock');
  function change(field: 'cats' | 'pipes' | 'tips' | 'finish', sku: string) {
    const next = { ...choices };
    if (field === 'tips') {
      if (sku === 'stock' || !kitChoice) return { layout: separate, choices: next };
      next[exhaust.name] = kitChoice.sku;
    } else if (field === 'finish') {
      next[exhaust.name] = sku;
    } else {
      next[field === 'cats' ? cats.name : pipes.name] = sku;
      if (!twin) return { layout: separate, choices: next };
      if (sku === 'stock') {
        // Leaving the kit through one of its components keeps the other as shown.
        if (field === 'cats') next[pipes.name] = pipes.options[0].sku;
        else next[cats.name] = cat?.sku ?? 'stock';
        return { layout: separate, choices: next };
      }
      const match = matchingKit(sku);
      if (!match) return { layout, choices };
      next[exhaust.name] = match.sku;
    }
    return { layout: kit, choices: next };
  }

  return {
    cats: twin ? { ...cats, options: cats.options.filter(o => matchingKit(o.sku)) } : cats,
    pipes, exhaust, activeKit, cat, gpf, kitChoice, change,
  };
}
