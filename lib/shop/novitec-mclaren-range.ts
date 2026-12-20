const bodyNames = { coupe: 'Coupé', spider: 'Spider' } as const;

function bodyStyles(model: string, name: string, first: keyof typeof bodyNames = 'coupe') {
  const order = [first, first === 'coupe' ? 'spider' : 'coupe'] as const;
  return order.map(body => ({ key: body, name: `${name} ${bodyNames[body]}`, model: `${model}_${body}`, tag: model }));
}

export const mclarenVariantFamilies = {
  '750s': bodyStyles('750s', '750S'),
  artura: bodyStyles('artura', 'Artura'),
  '765lt': bodyStyles('765lt', '765LT', 'spider'),
  '720s': bodyStyles('720s', '720S', 'spider'),
  '600lt': bodyStyles('600lt', '600LT'),
  '570s': bodyStyles('570s', '570S'),
};

export const mclarenModelOrder = ['750s', 'artura', '765lt', 'gt', 'senna', '720s', '600lt', '570s'];

export const mclarenNames: Record<string, string> = {
  artura: 'Artura', '765lt': '765LT', gt: 'GT', '720s': '720S', '600lt': '600LT', '570s': '570S',
  ...Object.fromEntries(Object.values(mclarenVariantFamilies).flat().map(version => [version.model, version.name])),
};

const coverNames: Record<string, string> = {
  artura: 'artura-coupe', '765lt': '765lt-spider', gt: 'gt', '720s': '720s-coupe',
  '600lt': '600lt-coupe', '570s': '570s-coupe',
  ...Object.fromEntries(Object.values(mclarenVariantFamilies).flat().filter(version => version.tag !== '750s')
    .map(version => [version.model, version.model.replace('_', '-')])),
};

// The original 750S stock has a model tag but no body tags. These are the
// first references on the published listings matched against both NOVITEC lists.
// Unknown parts need explicit fitment before they appear under either roof.
const shared750S = new Set([
  'C1 750 20', 'C1 750 40', 'C1 750 45', 'C1 750 50', 'C1 750 60', 'C1 750 70', 'C1 750 80', 'C1 750 85',
  'C4 750 82', 'C4 750 92', 'C5 750 10', 'C5 750 11',
  'C6 750 60', 'C6 750 61', 'C6 750 62', 'C6 750 65', 'C6 750 66', 'C6 750 67', 'C6 750 68',
  'C6 750 69', 'C6 750 70', 'C6 750 81',
]);

export function novitec750SFitment(title: string) {
  const ref = /\bC\d 750 \d\d\b/.exec(title)?.[0];
  if (ref === 'C6 750 63' || ref === 'C6 750 64') return ['750s_coupe'];
  if (ref === 'C6 750 84') return ['750s_spider'];
  return ref && shared750S.has(ref) ? ['750s_coupe', '750s_spider'] : [];
}

export function mclarenModelCover(model: string) {
  return Object.hasOwn(coverNames, model) ? `/images/novitec-models/official-covers/mclaren-${coverNames[model]}.jpg` : undefined;
}

export function mclarenModelProfile(model: string) {
  if (!Object.hasOwn(coverNames, model)) return undefined;
  return `/images/novitec-models/shop-profiles/mclaren-${coverNames[model]}-v2.webp`;
}
