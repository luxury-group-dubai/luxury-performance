import type { PorscheFitments } from './porsche-fitments';
import type { Choice, VehicleOption } from './catalogue-fitments';

export { matchesFitment as matchesPorsche, catalogueVersionGroups as porscheVersionGroups, scopedVersions } from './catalogue-fitments';

// The same trim name can occur in several generations. Keep its count and
// selection tied to the exact generation, even when browsing all versions.
export function porscheVersionOptions(generations: Choice[], selected: string[], groups: Map<string, Choice[]>, counts: Map<string, number>) {
  const visible = selected.length ? generations.filter(item => selected.includes(item.slug)) : generations;
  return visible.flatMap(generation => (groups.get(generation.slug) ?? []).map((trim): VehicleOption => {
    const slug = generation.slug + ':' + trim.slug;
    return { slug, name: trim.name, group: visible.length > 1 ? generation.name : undefined, count: counts.get(slug) ?? 0 };
  }));
}

// The brand catalogue has separate model branches. Keep model-level availability
// on each card and send only the distinct generation/version pairs to the filters.
export function combinePorscheFitments(models: { key: string; fits: PorscheFitments }[]): PorscheFitments {
  const modelByGeneration: Record<string, string> = {};
  const options: PorscheFitments['options'] = { generation: [], version: [], body_style: [] };
  const byHandle: PorscheFitments['byHandle'] = {};
  for (const { key, fits } of models) {
    for (const generation of fits.options.generation) {
      modelByGeneration[generation.slug] = key;
      options.generation.push(generation);
    }
    for (const version of fits.options.version) {
      if (!options.version.some(item => item.slug === version.slug)) options.version.push(version);
    }
    for (const [handle, rows] of Object.entries(fits.byHandle)) {
      const seen = new Set<string>();
      for (const { generation, version } of rows) {
        const pair = generation + ':' + version;
        if (!generation || seen.has(pair)) continue;
        seen.add(pair);
        (byHandle[handle] ??= []).push({ generation, version });
      }
    }
  }
  return { modelByGeneration, options, byHandle };
}

// Older 911 links used generation=992, including scoped versions in comparisons.
export function expand992Filters(values: string[]) {
  return values.flatMap(value => value === '992' || value.startsWith('992:')
    ? ['992-1' + value.slice(3), '992-2' + value.slice(3)] : [value]);
}

// Preserve old Cayenne links, including 92A versions which carried the phase
// in the trim name rather than the generation.
export function cayenneFilters(generations: string[], versions: string[]) {
  if (!generations.some(g => g === '92a' || g === 'po536') && !versions.some(v => v.endsWith('-facelift'))) {
    return { generation: generations, version: versions };
  }
  const generation: string[] = [];
  const version: string[] = [];
  const scopes = generations.length ? generations : versions.some(v => v.endsWith('-facelift')) ? ['92a'] : [];
  for (const scope of scopes) {
    const trims = versions.filter(v => !v.includes(':') || v.startsWith(scope + ':'))
      .map(v => v.split(':').at(-1)!);
    const phases = scope === '92a' ? ['e2-1', 'e2-2'] : scope === 'po536' ? ['e3-1', 'e3-2'] : [scope];
    for (const phase of phases) {
      const fits = scope === '92a' ? trims.filter(trim => {
        const facelift = trim.endsWith('-facelift') && !trim.endsWith('-pre-facelift');
        return phase === (facelift ? 'e2-2' : 'e2-1');
      }) : trims;
      if (trims.length && !fits.length) continue;
      generation.push(phase);
      for (const trim of fits) version.push(phase + ':' + trim.replace(/-(pre-)?facelift$/, ''));
    }
  }
  return { generation, version: scopes.length ? version : versions };
}
