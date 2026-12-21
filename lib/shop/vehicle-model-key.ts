const vehicleModelAliases: Record<string, Record<string, string>> = {
  audi: { rsq8: 'rs_q8', ttrs: 'tt_rs' },
  bmw: { x5m: 'x5_m', x6m: 'x6_m' },
  nissan: { gtr: 'gt_r', '400z': 'z' },
  toyota: { gr_supra: 'supra' },
  ferrari: { gtc4lusso: 'gtc4_lusso' },
};

export function vehicleModelKey(make: string, model: string) {
  const aliases = vehicleModelAliases[make];
  return aliases && Object.hasOwn(aliases, model) ? aliases[model] : model;
}
