export const rollsRoyceModelOrder = ['cullinan', 'ghost', 'spectre', 'phantom', 'wraith', 'dawn'];

export const rollsRoyceVariantFamilies = {
  cullinan: [
    { key: 'series_ii', name: 'Cullinan Series II', model: 'cullinan_series_ii', tag: 'cullinan_series_ii' },
    { key: 'series_i', name: 'Cullinan Series I', model: 'cullinan_series_i', tag: 'cullinan' },
  ],
  ghost: [
    { key: 'ii_series_ii', name: 'Ghost II Series II', model: 'ghost_ii_series_ii', tag: 'ghost_ii_series_ii' },
    { key: 'ii', name: 'Ghost II', model: 'ghost_ii', tag: 'ghost_ii' },
    { key: 'series_ii', name: 'Ghost Series II', model: 'ghost_series_ii', tag: 'ghost_series_ii' },
    { key: 'original', name: 'Ghost Series I', model: 'ghost_original', tag: 'ghost_original' },
  ],
  phantom: [
    { key: 'series_ii', name: 'Phantom Series II', model: 'phantom_series_ii', tag: 'phantom_series_ii' },
    { key: 'original', name: 'Phantom Series I', model: 'phantom_original', tag: 'phantom_original' },
  ],
};

// These Series II listings also appear in SPOFEC's original Cullinan catalogue.
export const sharedCullinanListings = new Set([
  'spofec-rearspoiler-visible-carbon-rolls-royce-cullinan-series-ii',
  'spofec-cullinan-series-ii-r1-333-10',
  'spofec-cullinan-series-ii-r1-333-11',
  'spofec-cullinan-series-ii-r1-333-20',
  'spofec-cullinan-series-ii-r5-333-20',
]);

export const rollsRoyceNames = Object.fromEntries(Object.values(rollsRoyceVariantFamilies)
  .flat().map(version => [version.model, version.name]));

export const rollsRoyceCoverSlugs: Record<string, string> = {
  cullinan: 'cullinan',
  cullinan_series_i: 'cullinan',
  cullinan_series_ii: 'cullinan-series-ii',
  ghost: 'ghost-ii-series-ii',
  ghost_original: 'ghost',
  ghost_series_ii: 'ghost-series-ii',
  ghost_ii: 'ghost-ii',
  ghost_ii_series_ii: 'ghost-ii-series-ii',
  phantom: 'phantom-series-ii',
  phantom_original: 'phantom',
  phantom_series_ii: 'phantom-series-ii',
  spectre: 'spectre',
  wraith: 'wraith',
  dawn: 'dawn',
};
