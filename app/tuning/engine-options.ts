export type Package = {
  sku: string; ps: number; nm?: number; scope: string[]; vMax?: string; note?: string;
  included?: string[]; optional?: string[]; conditions?: string[]; nmPlus?: boolean;
  priceAed?: number; priceFrom?: boolean; priceMaxAed?: number;
};
export type Engine = { name: string; legacyModel?: string; stock?: number; packages: Package[] };
export type Model = { name: string; family?: string; engines: Engine[] };

export type Match = { model: Model; engine: Engine; pkg: Package };

// Keep original model objects for search, anchors and filters. Only combine cards
// when every stage agrees, including torque, hardware, conditions and pricing.
export function groupSharedPackages(matches: Match[]) {
  const groups = new Map<string | Engine, Map<Engine, Match[]>>();
  for (const match of matches) {
    const { model, engine } = match;
    const title = engine.name.split(' · ')[0];
    const key = model.family || (engine.name.includes(' · ') && engine.stock)
      ? JSON.stringify([model.family ?? model.name, title, engine.stock, engine.packages])
      : engine;
    const group = groups.get(key) ?? new Map<Engine, Match[]>();
    const stages = group.get(engine) ?? [];
    stages.push(match);
    group.set(engine, stages);
    groups.set(key, group);
  }
  const families = new Map<string, Model>();
  return Array.from(groups.values()).flatMap(group => {
    const rows = Array.from(group.values());
    const first = rows[0];
    if (rows.length === 1) return first;
    const source = first[0];
    const family = source.model.family;
    const model = family ? families.get(family) ?? { name: family, engines: [] } : source.model;
    if (family) families.set(family, model);
    const title = source.engine.name.split(' · ')[0];
    const labels = rows.map(([row]) => {
      if (!family) return displayEngine(row.engine.name).split(' · ').slice(1)
        .filter(field => field !== source.engine.stock + ' PS stock').join(' ');
      if (row.model.name === family) return family === '458 Speciale' ? 'Speciale' : 'Coupé';
      return row.model.name.replace(family.split(' ')[0], '').trim();
    });
    const details = family ? labels : [source.engine.stock + ' PS stock', ...labels];
    const engine = { ...source.engine, name: [title, ...details].join(' · ') };
    return first.map(({ pkg }) => ({ model, engine, pkg }));
  });
}

const years = / · (\d{4})-(\d{4})?$/;

// Combine only continuous model years of exactly the same fitment and tune.
// The original engine names stay valid for links from search and saved URLs.
export function engineOptions(model: Model, make: string) {
  const groups = new Map<string, Engine[]>();
  for (const engine of model.engines) {
    const key = JSON.stringify([engine.name.replace(years, ''), engine.stock, engine.packages]);
    const group = groups.get(key) ?? [];
    group.push(engine);
    groups.set(key, group);
  }
  return Array.from(groups.values()).flatMap(group => {
    const ranges: { first: number; last: number; original: Engine[] }[] = [];
    for (const engine of group.sort((a, b) => a.name.localeCompare(b.name))) {
      const match = engine.name.match(years);
      const first = match ? Number(match[1]) : 0;
      const last = match?.[2] ? Number(match[2]) : Infinity;
      const previous = ranges.at(-1);
      if (previous && first && first <= previous.last + 1) {
        previous.last = Math.max(previous.last, last);
        previous.original.push(engine);
      } else {
        ranges.push({ first, last, original: [engine] });
      }
    }
    return ranges.map(({ first, last, original }) => {
      const source = original[0];
      const name = original.length === 1 ? source.name
        : source.name.replace(years, ' · ' + first + '-' + (last === Infinity ? '' : last));
      const parts = name.split(' · ');
      const code = parts[2] && !/^\d{4}-/.test(parts[2]) ? parts[2] : '';
      const generation = make === 'porsche'
        ? name.match(/^(9[A-Z0-9]{2}|Y1A)/)?.[1] ?? ''
        : code;
      return { ...source, name, generation, original, short: parts[0] };
    });
  });
}

export function enginePillLabel(name: string, model: string) {
  const prefix = model + ' ';
  const label = name.toLowerCase().startsWith(prefix.toLowerCase()) ? name.slice(prefix.length) : name;
  return displayEngine(label)
    .replace(/ – (?=\d+(?:\.\d+)?L )/, ' · ')
    .replace(/ (\d+ PS)$/, ' · $1').replace('stock · ', 'stock ');
}

export function displayEngine(name: string) {
  return name.replace(/(\d)l\b/g, '$1L').replace(/(\d{4})-\1$/, '$1').replace(/(\d{4})-$/, '$1+')
    .replace(/(\d{4})-(\d{4})$/, '$1–$2').replace(/(\d)PS\b/g, '$1 PS');
}

