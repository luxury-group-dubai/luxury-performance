import type { CatalogProduct, Product, Variant } from './types';
import type { Part } from './capristo-system';

type Option = Part & { selectedOptions: Variant['selectedOptions']; note?: string };
export type Section = { name: string; options: Option[]; optional: boolean; requireExactSku?: boolean; includedWith?: string[] };
export type Layout = { name: string; sections: Section[]; versions?: string[] };
export type SystemBuild = { model: string; name: string; layouts: Layout[]; catalogue?: boolean };

const downpipes = (slug: string) => 'capristo-ferrari-' + slug + '-sport-cat-downpipes';
const catalysts = (slug: string) => 'capristo-ferrari-' + slug + '-sport-catalysts';
const complete = (slug: string) => 'capristo-ferrari-' + slug + '-complete-exhaust';
const purosangue = 'capristo-ferrari-purosangue-valved-exhaust';
export const pistaTips = 'capristo-02fe08703023';
const scuderiaKit = '02FE02303006';
const combined430 = catalysts('f430-and-430-scuderia');

export const builderHandles = new Set([
  purosangue, downpipes('purosangue'), downpipes('812-opf'), downpipes('812-f12'),
  downpipes('roma'), downpipes('sf90'), complete('296'), catalysts('296'), complete('f8'), catalysts('f8'),
  'capristo-ferrari-488-valved-exhaust', catalysts('488'), 'capristo-ferrari-458-valved-exhaust', catalysts('458'),
  'capristo-ferrari-f430-exhaust', 'capristo-ferrari-f430-exhaust-manifolds',
  combined430, catalysts('f430'), catalysts('430-scuderia'),
]);

function note(sku: string) {
  if (sku === scuderiaKit) return 'Includes heat-shielded 250-cell catalysts and remote control.';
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

  function version(name: string, versions: string[], ...sections: Section[]): Layout {
    return { name, versions, sections };
  }

  // A car-specific listing can hold multiple incompatible variants. Only the
  // exact SKU for this version may appear, even if the other one is available.
  function specific(name: string, handle: string, sku: string): Section {
    const section = grouped(name, 'capristo-ferrari-' + handle, true);
    return { ...section, options: section.options.filter(o => o.sku === sku)
      .map(o => ({ ...o, selectedOptions: [] })) };
  }

  // The layout already selects the vehicle. Only Scuderia buyers have a cell-count choice.
  function cats430(scuderia: boolean): Section {
    const name = scuderia ? 'Sport catalysts' : '250-cell sport catalysts';
    const handle = groups.some(group => group.handle === combined430)
      ? combined430 : catalysts(scuderia ? '430-scuderia' : 'f430');
    const section = grouped(name, handle, true);
    const allowed = scuderia ? ['02FE02303014', '02FE02303010', '02FE02303023', '02FE02303022']
      : ['02FE02303021', '02FE02303020'];
    const options = section.options.filter(item => allowed.includes(item.sku)).map(item => ({
      ...item,
      selectedOptions: item.selectedOptions
        .filter(field => field.name !== 'Version' && (scuderia || field.name !== 'Cell count'))
        .map(field => field.name === 'Cell count' ? { ...field, name: 'Catalyst' } : field),
    }));
    return { ...section, options, requireExactSku: true };
  }

  // Keep the individual links working while the grouped product awaits publication.
  const grouped488 = grouped('Sport catalysts', catalysts('488'), true);
  const cats488: Section = grouped488.options.length ? { ...grouped488, requireExactSku: true } : {
    name: 'Sport catalysts',
    optional: true,
    requireExactSku: true,
    options: [
      ['02FE08703028', '100-cell'],
      ['02FE08703027', '250-cell'],
    ].flatMap(([sku, value]) => single('Sport catalysts', sku).options.map(item => ({
      ...item, selectedOptions: [{ name: 'Catalyst', value }],
    }))),
  };
  const tips = grouped('Tailpipes', pistaTips, true);
  const cats296 = grouped('Sport catalysts', catalysts('296'), true);
  const gpf296 = single('Valved GPF replacement pipes', '02FE13803012');
  const systems: SystemBuild[] = [
    { model: 'purosangue', name: 'Purosangue', layouts: [
      layout('Purosangue', grouped('Valved exhaust', purosangue, true),
        grouped('Sport cat downpipes', downpipes('purosangue'), true)),
    ] },
    { model: '296', name: '296', layouts: [
      layout('Complete system', grouped('Complete exhaust', complete('296'))),
      layout('Individual parts', cats296, gpf296),
      version('Speciale', ['speciale'],
        withReplacement({ ...cats296, name: 'Catalysts' }, '02FE13803017'), gpf296),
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
      { ...v12('812-opf', 'GTS / Superfast with OPF'), versions: ['gts', 'superfast_with_opf'] },
      { ...v12('812-f12', 'Superfast without OPF'), versions: ['superfast_without_opf'] },
    ] },
    { model: 'f12', name: 'F12', layouts: [v12('812-f12', 'F12')] },
    { model: '488', name: '488', layouts: [
      version('GTB / Spider', ['gtb', 'spider', 'gts'],
        specific('Valved exhaust', '488-valved-exhaust', '02FE08703005'), cats488),
      version('Pista / Pista Spider', ['pista', 'pista_spider', 'pista_488'],
        specific('Valved exhaust', '488-valved-exhaust', '02FE08703020'), cats488,
        ...(tips.options.length ? [tips] : [])),
    ] },
    { model: '458', name: '458', layouts: [
      version('Italia / Spider', ['italia', 'spider'],
        specific('Valved exhaust', '458-valved-exhaust', '02FE00403006'),
        grouped('Sport catalysts', catalysts('458'), true), single('Manifolds', '02FE00405006')),
      version('Speciale', ['speciale'],
        specific('Valved exhaust', '458-valved-exhaust', '02FE00403001'),
        grouped('Sport catalysts', catalysts('458'), true), single('Manifolds', '02FE00405006-R')),
    ] },
    { model: 'f430', name: 'F430', layouts: [
      version('F430', ['f430'],
        grouped('Exhaust', 'capristo-ferrari-f430-exhaust', true),
        cats430(false),
        specific('Manifolds', 'f430-exhaust-manifolds', '02FE02303002')),
      version('430 Scuderia', ['scuderia'],
        single('Valved exhaust with catalysts', scuderiaKit),
        cats430(true),
        specific('Manifolds', 'f430-exhaust-manifolds', '02FE02303013')),
    ] },
  ];
  return systems.filter(system => system.layouts.every(l => l.sections.every(section => section.options.length)));
}

export function versionLayout(system: SystemBuild, versions: string[]) {
  if (!versions.length) return;
  const keys = versions.map(value => {
    const key = value.split(':').at(-1)!.replaceAll('-', '_');
    return key.startsWith(system.model + '_') ? key.slice(system.model.length + 1) : key;
  });
  return system.layouts.find(layout => keys.every(key => layout.versions?.some(version => version.replaceAll('-', '_') === key)));
}

// The original illustrated Ferrari systems use short IDs, the catalogue uses full model IDs.
export function matchingSystem(systems: SystemBuild[], make: string, model: string, versions: string[]) {
  if (!model.startsWith(make + '-')) return null;
  if (model === 'ferrari-12cilindri') return { model: '12cilindri' };
  const system = systems.find(item => item.model === model || (make === 'ferrari' && 'ferrari-' + item.model === model));
  if (!system) return null;
  // The GTB and GTS have a kit toggle. Only the Speciale uses a fixed layout.
  if (system.model === '296') {
    if (versions.every(value => /^(?:ferrari-296:)?(?:296[_-])?(gtb|gts)$/.test(value))) return { model: system.model };
    const preset = versionLayout(system, versions);
    return preset ? { model: system.model, preset } : null;
  }
  const preset = versionLayout(system, versions);
  if (versions.length && !preset && system.layouts.some(layout => layout.versions)) return null;
  return { model: system.model, preset };
}

export function systemFinder(systems: SystemBuild[], current?: SystemBuild) {
  const id = (system?: SystemBuild) => system?.catalogue ? system.model : 'ferrari-' + (system?.model ?? '12cilindri');
  const models = new Set([id(), ...systems.map(id)]);
  return {
    model: id(current),
    models,
    makes: new Set(Array.from(models, model => model.split('-')[0])),
    supports: (make: string, model: string, versions: string[]) =>
      !!matchingSystem(systems, make, model, versions),
  };
}

export function activeSections(layout: Layout, choices: Record<string, string>) {
  const [rear] = layout.sections;
  // This kit already contains the cats. Keep the separate choice only for the stock rear.
  if (rear.options[0]?.sku === scuderiaKit && choices[rear.name] !== 'stock')
    return layout.sections.filter(section => section.name !== 'Sport catalysts');
  const chosen = choices[rear.name];
  const active = chosen === 'stock' ? undefined
    : (rear.options.find(option => option.sku === chosen) ?? rear.options[0])?.sku;
  const sections = layout.sections.filter(section => !section.includedWith?.some(prefix => active?.startsWith(prefix)));
  // GLE sport catalysts use different connections for the two rear mufflers.
  // A saved selection for the other connection must be explicitly reselected.
  return sections.map(section => {
    if (section.options[0]?.handle !== 'capristo-mercedes-gle500-and-amg-gle63-s-sport-catalysts') return section;
    const connection = active ? 'CAPRISTO' : 'Factory';
    const options = section.options.filter(part =>
      part.selectedOptions.some(field => field.name === 'Rear muffler' && field.value === connection));
    return { ...section, options, requireExactSku: true };
  }).filter(section => section.options.length);
}

export function selectedParts(layout: Layout, choices: Record<string, string>) {
  return activeSections(layout, choices).flatMap(({ name, options, optional, requireExactSku }, index) => {
    const choice = choices[name];
    if (optional && (choice === 'stock' || (!choice && index > 0))) return [];
    const match = options.find(item => item.sku === choice);
    // A saved catalyst may be unavailable. Don't substitute another cell count.
    if (requireExactSku && !match) return [];
    const option = match ?? options[0];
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
export function ferrari296Controls(system: SystemBuild, layout: Layout, choices: Record<string, string>) {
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
