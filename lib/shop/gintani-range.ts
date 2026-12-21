export const gintaniRange = [
  {
    make: 'lamborghini',
    title: 'Lamborghini',
    systems: [
      ['aventador-svj-ultimae', 'Aventador SVJ / Ultimae', 'Full exhaust system'],
      ['aventador-sv-cutout', 'Aventador SV', 'Full exhaust system'],
      ['aventador-s-cutout', 'Aventador S', 'Full exhaust system'],
      ['huracan-cutout', 'Huracán', 'Rear exhaust system'],
      ['revuelto', 'Revuelto', 'F1 exhaust system'],
    ],
  },
  {
    make: 'ferrari',
    title: 'Ferrari',
    systems: [
      ['ferrari-812-f12', '812 / F12', 'Valved exhaust system'],
      ['ferrari-488-pista-f8', '488 / Pista / F8', 'Full exhaust system'],
      ['ferrari-purosangue', 'Purosangue', 'F1 valved exhaust system'],
    ],
  },
  {
    make: 'mclaren',
    title: 'McLaren',
    systems: [['mclaren-765lt', '765LT', 'Full exhaust system']],
  },
  {
    make: 'porsche',
    title: 'Porsche',
    systems: [['porsche-992-gt3-gt3rs-cutout', '992 GT3 / GT3 RS', 'Exhaust system']],
  },
];

export function gintaniProductHandle(photo: string) {
  return `gintani-${photo.replace(/-cutout$/, '')}`;
}

const systemsByHandle = new Map(
  gintaniRange.flatMap(({ make, systems }) => systems.map(([photo, model]) =>
    [gintaniProductHandle(photo), { make, photo, model }] as const)),
);

export function gintaniRangeMake(handle: string) {
  return systemsByHandle.get(handle)?.make;
}

export function gintaniCard(handle: string, title: string) {
  const system = systemsByHandle.get(handle);
  if (!system) return;
  // Keep the model and version visible before the two-line title truncates.
  const suffix = ` for ${system.make} ${system.model}`;
  return {
    cardTitle: title.toLowerCase().endsWith(suffix.toLowerCase())
      ? `${system.model} ${title.slice(0, -suffix.length)}` : title,
    featuredImage: { url: `/images/partners/gintani/gintani-${system.photo}.webp`, altText: null },
  };
}
