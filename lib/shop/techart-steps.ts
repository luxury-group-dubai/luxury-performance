import type { Filters } from './taxonomy';
import type { VehicleGeneration } from './techart-fitment';
import { normalizeTechartRoute } from './techart-routes';

export function techartBodies(generation: VehicleGeneration) {
  // Cayenne Turbo GT is a trim of the Coupé, not a separate body style.
  const bodies = new Map<string, VehicleGeneration['bodies'][number]>();
  for (const body of generation.bodies) {
    const current = bodies.get(body.key);
    bodies.set(body.key, {
      ...body, name: body.key === 'coupe' ? 'Coupé' : body.name,
      choices: [...new Map([...(current?.choices ?? []), ...body.choices].map(choice => [choice.fit, choice])).values()],
    });
  }
  return [...bodies.values()];
}

export function techartStep(options: VehicleGeneration[], input: Filters) {
  const filters = normalizeTechartRoute(input);
  const generation = options.find(item => item.key === filters.generation);
  const bodies = generation ? techartBodies(generation) : [];
  const body = bodies.find(item => item.key === filters.body);
  // Preserve the first body profile (911 Coupé / Cayenne SUV); later body
  // alternatives must not overwrite the representative variant image.
  const variants = generation ? bodies.flatMap(style => style.choices.map(item => ({
    ...item, key: `${item.fit}${style.key === 'targa' ? ':targa' : ''}`,
    body: style.key === 'targa' ? 'targa' : undefined,
  }))).filter((item, index, all) => all.findIndex(candidate => candidate.key === item.key) === index) : [];
  const variant = variants.find(item => item.fit === filters.fit && (filters.body === 'targa' ? item.body === 'targa' : !item.body));
  const availableBodies = filters.fit ? bodies.filter(style => style.key !== 'targa' && style.choices.some(item => item.fit === filters.fit)) : [];
  const choice = body?.choices.find(item => item.fit === filters.fit);
  const invalid = !!filters.generation && !generation || !!filters.body && !!generation && !body
    || !!filters.fit && !!generation && !variant || !!filters.fit && !!body && !choice;
  const next = !generation && options.length === 1 ? { ...filters, generation: options[0].key }
    : generation && filters.fit && !body && availableBodies.length === 1 ? { ...filters, body: availableBodies[0].key }
    : generation && !filters.fit && !body && variants.length === 1 ? { ...filters, fit: variants[0].fit, body: variants[0].body }
    : body && !filters.fit && body.choices.length === 1 ? { ...filters, fit: body.choices[0].fit } : undefined;
  return { filters, generation, bodies, body, choice, variants, variant, availableBodies, invalid, next };
}

export function techartUpgradeOptions(options: VehicleGeneration[], upgrade?: string) {
  if (!upgrade) return options;
  return options.map(generation => ({
    ...generation,
    bodies: generation.bodies.map(body => ({
      ...body,
      choices: body.choices.filter(choice => choice.count > 0),
    })).filter(body => body.choices.length),
  })).filter(generation => generation.bodies.length);
}
