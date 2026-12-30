export type Application = { generation?: string; version?: string; body_style?: string };
export type Choice = { slug: string; name: string };

export type VehicleOption = Choice & { count: number; group?: string };

// Legacy CAPRISTO links may carry a plain version or a model-qualified one.
export function capristoVersionKey(value: string) {
  return value.replace(/^(?:ferrari-308:)?308_gt[bs]_qv(?:_us_version)?$/, key =>
    key.replace(/_gt[bs]_/, '_'));
}

export function searchVehicleOptions<T extends Choice & { group?: string }>(options: T[], query: string) {
  const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  const term = normalize(query);
  return term ? options.filter(({ name, group }) => normalize((group ?? '') + name).includes(term)) : options;
}

export type CatalogueFitments = {
  modelByGeneration?: Record<string, string>;
  options: Record<keyof Application, Choice[]>;
  byHandle: Record<string, Application[]>;
};

type Selected = Record<keyof CatalogueFitments['options'], string[]>;

export function catalogueVersionGroups(fits?: CatalogueFitments) {
  const groups = new Map<string, CatalogueFitments['options']['version']>();
  // Even a single matching model in Search still needs its vehicle versions.
  if (!fits || (!fits.modelByGeneration && fits.options.generation.length < 2)) return groups;
  const rows = Object.values(fits.byHandle).flat();
  // Keep the flat filter if nesting would hide any unassigned versions.
  if (rows.some(row => row.version && !row.generation)) return groups;
  for (const { slug } of fits.options.generation) {
    const versions = new Set(rows.filter(row => row.generation === slug).map(row => row.version));
    const options = fits.options.version.filter(option => versions.has(option.slug));
    if (options.length) groups.set(slug, options);
  }
  return groups;
}

// A plain version in an existing link applies to every requested generation.
// Only multi-generation selections need qualified values in the URL.
export function scopedVersions(generations: string[], versions: string[]) {
  if (!generations.length) return versions;
  const scoped = generations.flatMap(generation => versions.flatMap(value => {
    if (!value.includes(':')) return [generation + ':' + value];
    return value.startsWith(generation + ':') ? [value] : [];
  }));
  return [...new Set(scoped)];
}

// Require all active filters to match the same catalogue application.
export function matchesFitment(fits: CatalogueFitments, handle: string, { generation, version, body_style, vehicle }: Selected & { vehicle?: string[] }, models?: string[]) {
  const owners = fits.modelByGeneration;
  if (owners && vehicle?.length) {
    // Selecting a generation narrows only its model. A second model can stay unrestricted.
    if (!models?.some(model => vehicle.includes(model))) return false;
    if (models.some(model => vehicle.includes(model) && !generation.some(slug => owners[slug] === model))) return true;
  }
  if (!generation.length && !version.length && !body_style.length) return true;
  const scoped = version.some(value => value.includes(':'));
  return fits.byHandle[handle]?.some(row =>
    (!generation.length || generation.includes(row.generation ?? '')) &&
    (!version.length || (scoped
      ? !version.some(value => value.startsWith(row.generation + ':')) || version.includes(row.generation + ':' + row.version)
      : version.includes(row.version ?? ''))) &&
    (!body_style.length || body_style.includes(row.body_style ?? ''))
  ) ?? false;
}
