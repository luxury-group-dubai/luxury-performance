const capristoGroup = (make: string, model: string, handle: string, skus: string[], variantCount = skus.length) => ({
  make,
  model,
  variantCount,
  handle: `capristo-${handle}`,
  sourceHandles: skus.map(sku => `capristo-${sku.toLowerCase()}`),
});

export const capristoProductGroups = [
  capristoGroup('aston_martin', 'vantage_v12', 'aston-martin-vantage-v12-sport-cat-downpipes', ['02AM05003019', '02AM05003018']),
  capristoGroup('ferrari', 'purosangue', 'ferrari-purosangue-valved-exhaust', ['02FE14403006', '02FE14403007', '02FE14403009', '02FE14403010']),
  capristoGroup('ferrari', 'purosangue', 'ferrari-purosangue-sport-cat-downpipes', ['02FE14403016', '02FE14403011']),
  capristoGroup('ferrari', 'f8', 'ferrari-f8-carbon-rear-spoiler', ['03FE12310014', '03FE12310007'], 4),
  capristoGroup('ferrari', '458', 'ferrari-458-carbon-engine-lock-cover', ['03FE00410010', '03FE00410003'], 4),
  capristoGroup('bmw', 'm8', 'bmw-m8-sport-cat-downpipes', ['02BM11603010', '02BM11603007']),
  capristoGroup('mercedes', 'gle63', 'mercedes-amg-gle63-valved-exhaust', ['02MB09103018', '02MB09103025', '02MB09103026', '02MB09103027']),
];
