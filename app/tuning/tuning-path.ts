import type { Model, Engine } from './engine-options';

export type Make = { name: string; slug: string; models: Model[] };
export type Selection = { make?: Make; model?: Model; engine?: Engine };

export function modelAnchor(model: Pick<Model, 'name'>) {
  return model.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Older links put the generation and engine in the model name.
export function resolveTuningModel(make: Make, hash?: string): Selection {
  if (!hash) return { make };
  const model = make.models.find(item => modelAnchor(item) === hash);
  if (model) return { make, model };
  for (const item of make.models) {
    const engine = item.engines.find(option =>
      option.legacyModel && modelAnchor({ name: option.legacyModel }) === hash);
    if (engine) return { make, model: item, engine };
  }
  return { make };
}

export function tuningPath({ make, model, engine }: Selection, generation?: string) {
  if (!make) return '/tuning#packages';
  const page = '/tuning/' + make.slug;
  if (!model) return page;
  const params = new URLSearchParams();
  if (engine && model.engines.length > 1) params.set('engine', engine.name);
  if (generation) params.set('generation', generation);
  return page + (params.size ? '?' + params : '') + '#' + modelAnchor(model);
}

