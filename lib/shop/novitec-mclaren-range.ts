const bodyNames = { coupe: 'Coupé', spider: 'Spider' } as const;

function bodyStyles(model: string, name: string, first: keyof typeof bodyNames = 'coupe') {
  const order = [first, first === 'coupe' ? 'spider' : 'coupe'] as const;
  return order.map(body => ({ key: body, name: `${name} ${bodyNames[body]}`, model: `${model}_${body}`, tag: model }));
}

export const mclarenVariantFamilies = {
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
  ...Object.fromEntries(Object.values(mclarenVariantFamilies).flat().map(version => [version.model, version.model.replace('_', '-')])),
};

export function mclarenModelCover(model: string) {
  return Object.hasOwn(coverNames, model) ? `/images/novitec-models/official-covers/mclaren-${coverNames[model]}.jpg` : undefined;
}

export function mclarenModelProfile(model: string) {
  if (!Object.hasOwn(coverNames, model)) return undefined;
  return `/images/novitec-models/shop-profiles/mclaren-${coverNames[model]}-v2.webp`;
}
