export const lamborghiniModelOrder = ['temerario', 'revuelto', 'urus', 'aventador', 'huracan'] as const;

export const lamborghiniVariantFamilies = {
  urus: [
    { key: 'se', name: 'Urus SE', model: 'urus_se', tag: 'urus_se' },
    { key: 'performante', name: 'Urus Performante', model: 'urus_performante', tag: 'urus_performante' },
    { key: 's', name: 'Urus S', model: 'urus_s', tag: 'urus_s' },
    { key: 'original', name: 'Urus', model: 'urus_original', tag: 'urus' },
  ],
  aventador: [
    { key: 'ultimae', name: 'Aventador Ultimae', model: 'aventador_ultimae', tag: 'aventador_ultimae' },
    { key: 'svj', name: 'Aventador SVJ', model: 'aventador_svj', tag: 'aventador_svj' },
    { key: 'svj_roadster', name: 'Aventador SVJ Roadster', model: 'aventador_svj_roadster', tag: 'aventador_svj_roadster' },
    { key: 's', name: 'Aventador S', model: 'aventador_s', tag: 'aventador_s' },
    { key: 's_roadster', name: 'Aventador S Roadster', model: 'aventador_s_roadster', tag: 'aventador_s_roadster' },
    { key: 'sv', name: 'Aventador SV', model: 'aventador_sv', tag: 'aventador_sv' },
    { key: 'sv_roadster', name: 'Aventador SV Roadster', model: 'aventador_sv_roadster', tag: 'aventador_sv_roadster' },
    { key: 'coupe', name: 'Aventador', model: 'aventador_coupe', tag: 'aventador_coupe' },
    { key: 'roadster', name: 'Aventador Roadster', model: 'aventador_roadster', tag: 'aventador_roadster' },
  ],
  huracan: [
    { key: 'sterrato', name: 'Huracán Sterrato', model: 'huracan_sterrato', tag: 'huracan_sterrato' },
    { key: 'tecnica', name: 'Huracán Tecnica', model: 'huracan_tecnica', tag: 'huracan_tecnica' },
    { key: 'sto', name: 'Huracán STO', model: 'huracan_sto', tag: 'huracan_sto' },
    { key: 'evo', name: 'Huracán EVO', model: 'huracan_evo', tag: 'huracan_evo' },
    { key: 'performante', name: 'Huracán Performante', model: 'huracan_performante', tag: 'huracan_performante' },
    { key: 'base', name: 'Huracán', model: 'huracan_base', tag: 'huracan_base' },
  ],
};

export const lamborghiniFamilyCovers: Record<string, string> = {
  urus: 'urus-se',
  aventador: 'aventador-ultimae',
  huracan: 'huracan-tecnica',
};

export function lamborghiniProfilePath(slug: string) {
  return `/images/novitec-models/shop-profiles/${slug}-profile-v3.webp`;
}
