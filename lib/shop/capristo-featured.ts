// One flagship per make for the first desktop row. Filtering only removes
// cards, so the same systems lead the matching vehicle catalogues.
const highlights = [
  'capristo-ferrari-296-complete-exhaust',
  'capristo-lamborghini-revuelto-valved-rear-muffler',
  'capristo-porsche-911-992-gt3-complete-exhaust',
  'capristo-mclaren-720s-rear-muffler-with-sport-cat-downpipes',
  'capristo-bmw-m3-and-m4-g8x-valved-exhaust',
];

type Part = { handle: string; title: string };

function priority({ handle, title }: Part) {
  const highlight = highlights.indexOf(handle);
  if (highlight !== -1) return highlight - highlights.length;
  const name = title.toLowerCase();
  if (/\b(complete|full) (exhaust|system)\b/.test(name)) return 0;
  if (/\b(mounting|bracket|remote|controller|control unit|valve simulator|heat shield kit)\b/.test(name)) return 6;
  if (/\b(valved exhaust|exhaust system|cat[- ]back|rear mufflers?|rear silencers?)\b/.test(name)
    || /-exhaust$/.test(handle)) return 1;
  if (/\b(sports? (cats?|catalysts?|catalytic converters?)|downpipes?|manifolds?|midpipes?|x-pipe|gpf|opf)\b/.test(name)) return 2;
  if (/\b(diffuser|spoiler|side skirts?|splitter|aero kit)\b/.test(name)) return 3;
  if (/\b(tailpipes?|exhaust tips?|replacement pipes?)\b/.test(name)) return 4;
  return 5;
}

// Rank once on the server. Keep the original catalogue order within each tier.
export function capristoFeatured<T extends Part>(products: readonly T[]): T[] {
  return products.map(product => ({ product, rank: priority(product) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ product }) => product);
}
