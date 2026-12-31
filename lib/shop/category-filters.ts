// Keep category links in their original ?make=...&model=...&body=... format.
// Inside the shared finder, model and version keys include their parents.
export function categoryVehicle(make: string, model: string, bodies: string[]) {
  const family = make && model ? make + '-' + model : '';
  return {
    vehicle: make ? [make] : [],
    generation: family ? [family] : [],
    version: family ? bodies.filter(Boolean).map(body => family + '-' + body) : [],
  };
}

export function writeCategoryVehicle(query: URLSearchParams, selection: ReturnType<typeof categoryVehicle>) {
  for (const key of ['make', 'model', 'body']) query.delete(key);
  const [make] = selection.vehicle;
  const [model] = selection.generation;
  if (!make) return;
  query.set('make', make);
  if (!model?.startsWith(make + '-')) return;
  query.set('model', model.slice(make.length + 1));
  for (const version of selection.version) {
    const key = version.split(':').at(-1)!;
    if (key.startsWith(model + '-')) query.append('body', key.slice(model.length + 1));
  }
}
