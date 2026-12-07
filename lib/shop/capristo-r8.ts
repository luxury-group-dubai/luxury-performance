export const r8DraftVariantCounts: Readonly<Record<string, number>> = {
  'capristo-audi-r8-type-42-valved-exhaust': 10,
  'capristo-audi-r8-type-4s-valved-exhaust': 4,
  'capristo-audi-r8-carbon-front-aero': 10,
  'capristo-audi-r8-carbon-side-fins': 4,
};

export const r8DraftHandles = Object.keys(r8DraftVariantCounts);

export const r8GroupedSourceHandles = new Set([
  ...[1, 4, 5, 7, 8, 12, 13, 14, 15, 16, 17, 21, 33, 40]
    .map(suffix => `capristo-02au008030${String(suffix).padStart(2, '0')}`),
  ...['03au00810008', '03au00810006', '10au00810009', '03au00810014', '03au00810015', '03au00810001', '03au00810012']
    .map(sku => `capristo-${sku}`),
]);

export const r8ReplacementPipesHandle = 'capristo-02au00803034';
export const r8ReplacementPipesTitle = 'CAPRISTO Audi R8 4S Catalyst & Particulate Filter Replacement Pipes';
