export const rollsRoyceModelOrder = ['cullinan', 'ghost', 'spectre', 'phantom', 'wraith', 'dawn'];

export const rollsRoyceVariantFamilies = {
  cullinan: [
    { key: 'series_ii', name: 'Cullinan Series II', model: 'cullinan_series_ii', tag: 'cullinan_series_ii' },
    { key: 'series_i', name: 'Cullinan', model: 'cullinan_series_i', tag: 'cullinan' },
  ],
  ghost: [
    { key: 'ii_series_ii', name: 'Ghost II Series II', model: 'ghost_ii_series_ii', tag: 'ghost_ii_series_ii' },
    { key: 'ii', name: 'Ghost II', model: 'ghost_ii', tag: 'ghost_ii' },
    { key: 'series_ii', name: 'Ghost Series II', model: 'ghost_series_ii', tag: 'ghost_series_ii' },
    { key: 'original', name: 'Ghost', model: 'ghost_original', tag: 'ghost_original' },
  ],
  phantom: [
    { key: 'series_ii', name: 'Phantom Series II', model: 'phantom_series_ii', tag: 'phantom_series_ii' },
    { key: 'original', name: 'Phantom', model: 'phantom_original', tag: 'phantom_original' },
  ],
};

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
