import type { Money } from './types';
import type { Availability } from './vehicle-parts';

export type HuracanMatch = {
  version: string;
  style?: 'coupe' | 'spyder' | 'unspecified';
  drive?: 'awd' | 'rwd' | 'unspecified';
  href?: string;
  price?: Money;
  reference?: string;
  availability?: Availability;
};

export type HuracanSelection = { version: string[]; body_style: string[]; drivetrain: string[] };

export function hasDriveChoice(version?: string) {
  return version === 'base' || version === 'evo';
}

export function hasStyleChoice(version?: string) {
  return version === 'performante' || hasDriveChoice(version);
}

// Keep each SKU's three attributes together. A shared part can fit an EVO
// Spyder and a Performante Coupé without fitting a Performante Spyder.
export function matchingApplications(matches: HuracanMatch[], selection: HuracanSelection) {
  return matches.filter(match =>
    (!selection.version.length || selection.version.includes(match.version)) &&
    (!selection.body_style.length || match.style === 'unspecified' || (match.style && selection.body_style.includes(match.style))) &&
    (!selection.drivetrain.length || match.drive === 'unspecified' || (match.drive && selection.drivetrain.includes(match.drive))));
}

export const configurationFields = [
  { key: 'body_style', title: 'Body style', available: hasStyleChoice, options: [
    { slug: 'coupe', name: 'Coupé' }, { slug: 'spyder', name: 'Spyder' },
  ] },
  { key: 'drivetrain', title: 'Drivetrain', available: hasDriveChoice, options: [
    { slug: 'rwd', name: 'RWD' }, { slug: 'awd', name: 'AWD' },
  ] },
] as const;

export type ConfigurationKey = typeof configurationFields[number]['key'];
export type Configurations = Record<string, Partial<Record<ConfigurationKey, string>>>;

// Keep existing single-version links. When comparing versions, qualify each
// nested value so reordering or dropping one version cannot change another.
export function readConfigurations(params: Pick<URLSearchParams, 'getAll'>, versions: string[]) {
  const configs: Configurations = {};
  for (const version of versions) {
    for (const { key, available, options } of configurationFields) {
      if (!available(version)) continue;
      const values = params.getAll(key);
      const selected = options.find(({ slug }) => values.includes(version + ':' + slug)
        || (versions.length === 1 && values.includes(slug)));
      if (selected) (configs[version] ??= {})[key] = selected.slug;
    }
  }
  return configs;
}

export function writeConfigurations(params: URLSearchParams, versions: string[], configs: Configurations) {
  for (const { key, available } of configurationFields) {
    params.delete(key);
    for (const version of versions) {
      const value = configs[version]?.[key];
      if (available(version) && value) params.append(key, versions.length === 1 ? value : version + ':' + value);
    }
  }
}

// Edition-level exhausts don't need a roof warning. Keep the drivetrain
// check when a shopper specifically filters by drive and FI or another
// supplier doesn't identify it.
export function huracanFitmentNote(matches: HuracanMatch[], configs: Configurations) {
  if (matches.some(fit => fit.drive === 'unspecified' && configs[fit.version]?.drivetrain)) {
    return 'Confirm drivetrain';
  }
}

export function versionApplications(matches: HuracanMatch[], version: string, config: Configurations[string]) {
  return matchingApplications(matches, {
    version: [version],
    body_style: config.body_style ? [config.body_style] : [],
    drivetrain: config.drivetrain ? [config.drivetrain] : [],
  });
}
