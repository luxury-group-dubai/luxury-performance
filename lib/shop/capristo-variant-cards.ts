import type { Product, Variant } from './types';

// Each entry is the group of SKUs for one fitment. Finish choices remain on the product page.
const versions: Record<string, Record<string, string[]>> = {
  'capristo-audi-rs3-8ya-exhaust-system': {
    'rs3_8ya_sportback': ['02AU10903013'],
    'rs3_8ya_sedan': ['02AU10903015'],
  },
  'capristo-audi-rs5-b9-ces-3-exhaust': {
    'rs5_b9_facelift_coupe': ['02AU05003014-SV', '02AU05003014-EP', '02AU00503013'],
    'rs5_b9_with_opf_coupe': ['02AU05003014-SV', '02AU05003014-EP', '02AU00503013'],
    'rs5_b9_without_opf_coupe': ['02AU05003014-SV', '02AU05003014-EP', '02AU00503013'],
    'rs5_b9_facelift_sportback': ['02AU00503024-SV', '02AU00503024-EP', '02AU00503023'],
    'rs5_b9_with_opf_sportback': ['02AU00503024-SV', '02AU00503024-EP', '02AU00503023'],
    'rs5_b9_without_opf_sportback': ['02AU00503024-SV', '02AU00503024-EP', '02AU00503023'],
  },
  'capristo-audi-rs6-and-rs7-c8-oval-tip-exhaust': {
    'rs6_c8_performance': ['02AU01903038-SV', '02AU01903038-EP'],
    'rs6_c8_rs6': ['02AU01903038-SV', '02AU01903038-EP', '02AU01903010-SV', '02AU01903010-EP'],
    'rs7_c8_performance': ['02AU01903038-SV', '02AU01903038-EP'],
    'rs7_c8_rs7': ['02AU01903038-SV', '02AU01903038-EP', '02AU01903010-SV', '02AU01903010-EP'],
  },
  'capristo-audi-sq8-valved-exhaust': {
    'sq8_pre_facelift': ['02AU11903024'],
    'sq8_facelift': ['02AU11903020'],
  },
  'capristo-bmw-m5-g90-and-g99-electronic-valved-exhaust': {
    'g90_m5': ['02BM03803044', '02BM03803039', '02BM03803043', '02BM03803038'],
    'g99_touring': ['02BM03803044', '02BM03803039'],
    'g99_touring_europa_version': ['02BM03803043', '02BM03803038'],
  },
  'capristo-bmw-m8-f93-valved-exhaust': {
    'f93_years_07_2019_11_2020': ['02BM11603012'],
    'f93_years_from_11_2020': ['02BM11603024'],
  },
  'capristo-bmw-x5-m-and-x6-m-pre-facelift-opf-replacement-exhaust': {
    'f95_competition_pre_facelift_years_up_to_05_2020': ['02BM10203013', '02BM10203007'],
    'f95_pre_facelift_years_up_to_05_2020': ['02BM10203013', '02BM10203007'],
    'f96_competition_pre_facelift_years_up_to_05_2020': ['02BM10203013', '02BM10203007'],
    'f96_pre_facelift_years_up_to_05_2020': ['02BM10203013', '02BM10203007'],
    'f95_competition_pre_facelift_years_from_06_2020': ['02BM10203016', '02BM10203015'],
    'f95_pre_facelift_years_from_06_2020': ['02BM10203016', '02BM10203015'],
    'f96_competition_pre_facelift_years_from_06_2020': ['02BM10203016', '02BM10203015'],
    'f96_pre_facelift_years_from_06_2020': ['02BM10203016', '02BM10203015'],
  },
  'capristo-mercedes-amg-c63-205-sport-cat-downpipes': {
    'c63_c205_with_opf': ['02MB02003032', '02MB02003031'],
    'c63_s205_with_opf': ['02MB02003032', '02MB02003031'],
    'c63_w205_with_opf': ['02MB02003032', '02MB02003031'],
    'c63_c205_without_opf': ['02MB02003030'],
    'c63_s205_without_opf': ['02MB02003030'],
    'c63_w205_without_opf': ['02MB02003030'],
  },
  'capristo-mercedes-amg-a35-ces-3-exhaust': {
    'a35_w177': ['02MB08403017'],
    'a35_v177': ['02MB08403027'],
  },
  'capristo-mercedes-amg-a45-ces-3-exhaust': {
    'a45_w176': ['02MB08403003'],
    'a45_w177': ['02MB08403022'],
  },
  'capristo-mercedes-amg-cla45-ces-3-exhaust': {
    'cla45_c117': ['02MB08403016'],
    'cla45_c118': ['02MB08403026'],
  },
  'capristo-mercedes-amg-gt63-c192-valved-exhaust': {
    'gt63_c192': ['02MB08903033'],
    'gt63_e_performance_c192': ['02MB08903033', '02MB08903034'],
    'gt63_pro_c192': ['02MB08903033', '02MB08903034'],
    'gt63_c192_gt63': ['02MB08903034'],
  },
  'capristo-mercedes-amg-e63-212-ces-3-exhaust': {
    'e63_w212': ['02MB02403001'],
    'e63_s212': ['02MB02403004'],
  },
  'capristo-mercedes-g500-w463a-four-tip-exhaust': {
    'g500_w463a_years_2018_2020': ['02MB08503049-SV', '02MB08503049-EP'],
    'g500_w463a_years_2021_2024': ['02MB08503043'],
  },
  'capristo-mercedes-amg-e53-ces-3-rear-muffler': {
    'e53_s213': ['02MB02403027'],
    'e53_w213': ['02MB02403027'],
    'e53_c238': ['02MB02403029'],
  },
  'capristo-mercedes-amg-gle43-and-gle450-rear-muffler': {
    'gle43_w166': ['02MB09103013'],
    'gle450_w166': ['02MB09103013'],
    'gle43_c292': ['02MB09103016'],
    'gle450_c292': ['02MB09103016'],
  },
  'capristo-mercedes-amg-c63-204-rear-muffler-set': {
    'c63_c204': ['02MB02003001', '02MB02003008'],
    'c63_s204': ['02MB02003001', '02MB02003008'],
    'c63_w204': ['02MB02003001', '02MB02003008'],
    'c63_black_series_c204': ['02MB02003015', '02MB02003018'],
  },
  'capristo-mercedes-amg-c63-205-valved-exhaust': {
    'c63_c205_with_opf': ['02MB02003027'],
    'c63_c205_without_opf': ['02MB02003027', '02MB02003010'],
    'c63_s205_with_opf': ['02MB02003027'],
    'c63_s205_without_opf': ['02MB02003027', '02MB02003010'],
    'c63_w205_with_opf': ['02MB02003027'],
    'c63_w205_without_opf': ['02MB02003027', '02MB02003010'],
  },
  'capristo-mercedes-amg-gle63-valved-exhaust': {
    'gle63_v167_gle63': ['02MB09103018', '02MB09103025'],
    'gle63_v167_s': ['02MB09103018', '02MB09103025'],
    'gle63_c167_s': ['02MB09103026', '02MB09103027'],
  },
  'capristo-audi-r8-carbon-front-aero': {
    'r8_4s': ['03AU00810008KG', '03AU00810008KM', '03AU00810006KG', '03AU00810006KM', '10AU00810009KG', '10AU00810009KM'],
    'r8_4s_facelift': ['03AU00810014KG', '03AU00810014KM', '03AU00810015KG', '03AU00810015KM'],
  },
  'capristo-audi-r8-carbon-side-fins': {
    'r8_4s': ['03AU00810001KG', '03AU00810001KM'],
    'r8_4s_facelift': ['03AU00810012KG', '03AU00810012KM'],
  },
  'capristo-audi-r8-type-42-valved-exhaust': {
    'r8_42_v10': ['02AU00803001', '02AU00803014'],
    'r8_42_facelift_v8': ['02AU00803004', '02AU00803013'],
    'r8_42_gt': ['02AU00803005', '02AU00803016'],
    'r8_42_facelift_lmx': ['02AU00803007', '02AU00803015'],
    'r8_42_facelift_v10': ['02AU00803007', '02AU00803015'],
    'r8_42_facelift_v10_plus': ['02AU00803007', '02AU00803015'],
    'r8_42_v8': ['02AU00803008', '02AU00803012'],
  },
  'capristo-audi-r8-type-4s-valved-exhaust': {
    'r8_4s_v10': ['02AU00803017', '02AU00803021'],
    'r8_4s_v10_plus': ['02AU00803017', '02AU00803021'],
    'r8_4s_facelift_with_opf': ['02AU00803033'],
    'r8_4s_facelift_without_opf': ['02AU00803040'],
  },
  // CAPRISTO filters use full application tags. Vehicle filters can supply
  // a generation alone, or a generation and trim without the OPF distinction.
  'capristo-porsche-911-992-gt3-rear-muffler': {
    '992-1': ['02PO08603014', '02PO08603012'], '992-2': ['02PO08603014-R'],
  },
  'capristo-porsche-911-997-valved-rear-muffler': {
    '997-1': ['02PO01103002'], '997-2': ['02PO01203003'],
  },
  'capristo-porsche-911-991-2-carrera-valved-exhaust': {
    '991_2_carrera_with_opf': ['02PO03903033'], '991_2_carrera_gts_with_opf': ['02PO03903033'],
    '991_2_carrera_without_opf': ['02PO03903035'], '991_2_carrera_gts_without_opf': ['02PO03903035'],
    '991_2_carrera_s': ['02PO03903036'], 'carrera-s': ['02PO03903036'],
  },
  'capristo-porsche-911-991-2-carrera-rear-muffler': {
    '991_2_carrera_with_opf': ['02PO03903032'], '991_2_carrera_gts_with_opf': ['02PO03903032'],
    '991_2_carrera_without_opf': ['02PO03903027'], '991_2_carrera_gts_without_opf': ['02PO03903027'],
  },
  'capristo-porsche-911-991-2-carrera-sport-catalysts': {
    '991_2_carrera_with_opf': ['02PO03903031'], '991_2_carrera_gts_with_opf': ['02PO03903031'],
    '991_2_carrera_without_opf': ['02PO03903034'], '991_2_carrera_gts_without_opf': ['02PO03903034'],
  },
  'capristo-porsche-911-991-gt3-manifolds': {
    '991_1_gt3': ['02PO08605018'], '991_2_gt3': ['02PO08605018'],
    '991_2_gt3_rs_without_opf': ['02PO08605018'], '991_2_gt3_rs_with_opf': ['02PO08605019'],
  },
  'capristo-porsche-cayenne-92a-turbo-rear-muffler': {
    'e2-1': ['02PO01703001'], 'e2-2': ['02PO07703001'],
  },
  'capristo-porsche-cayenne-po536-ces-3-exhaust': {
    cayenne: ['02PO07703009'], 'e-hybrid': ['02PO07703009'], s: ['02PO07703009'],
  },
  'capristo-porsche-panamera-970-valved-exhaust': {
    '970_4s_4s': ['02PO04703001'], '970_gts': ['02PO04703001'], '970_s': ['02PO04703001'],
    '970_turbo': ['02PO04703004'], '970_turbo_s_turbo_s': ['02PO04703004'],
    '970_4s_executive': ['02PO04703005'], '970_turbo_executive': ['02PO04703006'],
    '970_turbo_s_executive': ['02PO04703006'],
  },
  'capristo-porsche-987-2-ces-3-rear-muffler': {
    '987_2_euro_4': ['02PO07303001'], '987_2_euro_5': ['02PO07303003'],
  },
  'capristo-lamborghini-murcielago-complete-exhaust': {
    murcielago_lp_640: ['02LA01403008'], murcielago_lp_670_sv: ['02LA01403009'],
  },
  'capristo-lamborghini-aventador-cat-replacement-pipes': {
    aventador_lp_700_4: ['02LA01303028'], aventador_coupe: ['02LA01303028'],
    aventador_s: ['02LA01303028'], aventador_sv: ['02LA01303028'], aventador_svj: ['02LA01303029'],
  },
  'capristo-lamborghini-huracan-x-pipe-rear-muffler': {
    huracan_evo: ['02LA08203038'], huracan_sto: ['02LA08203038'], huracan_sterrato: ['02LA08203038'],
    huracan_tecnica: ['02LA08203038'], huracan_performante: ['02LA08203029'],
  },
  'capristo-lamborghini-huracan-tailpipes': {
    huracan_evo: ['02LA08203035'], huracan_sto: ['02LA08203035'], huracan_performante: ['02LA08203031'],
  },
  'capristo-lamborghini-gallardo-500-520-rear-muffler': {
    gallardo_500: ['02LA06903001', '02LA06903007'], gallardo_520: ['02LA06903007'],
  },
  'capristo-ferrari-f8-carbon-rear-spoiler': {
    f8_tributo: ['03FE12310014LG', '03FE12310014LM'], f8_spider: ['03FE12310007LG', '03FE12310007LM'],
  },
  'capristo-ferrari-458-carbon-engine-lock-cover': {
    '458_speciale': ['03FE00410010LG', '03FE00410010LM'], '458_spider': ['03FE00410003LG', '03FE00410003LM'],
  },
  'capristo-ferrari-458-carbon-rear-diffuser': {
    '458_italia': ['03FE00410021LG', '03FE00410021LM'], '458_spider': ['03FE00410021LG', '03FE00410021LM'],
    '458_speciale': ['03FE00410020LG', '03FE00410020LM'],
  },
  'capristo-ferrari-458-valved-exhaust': {
    '458_italia': ['02FE00403006'], '458_spider': ['02FE00403006'], '458_speciale': ['02FE00403001'],
  },
  'capristo-ferrari-488-valved-exhaust': {
    '488_gtb': ['02FE08703005'], '488_spider': ['02FE08703005'],
    '488_pista': ['02FE08703020'], '488_pista_spider': ['02FE08703020'],
  },
  'capristo-ferrari-f430-and-430-scuderia-sport-catalysts': {
    f430_f430: ['02FE02303021', '02FE02303020'],
    f430_scuderia: ['02FE02303014', '02FE02303010', '02FE02303023', '02FE02303022'],
  },
  'capristo-ferrari-f430-exhaust-manifolds': {
    f430_f430: ['02FE02303002'], f430_scuderia: ['02FE02303013'],
  },
};

export type CapristoVariantCard = Pick<Variant, 'price' | 'image'> & { variantId: string; reference: string };
export type CapristoCardOptions = Record<string, CapristoVariantCard>;
export const versionedCapristoHandles = new Set(Object.keys(versions));

export function capristoVariantCards(product: Product) {
  const options: CapristoCardOptions = {};
  for (const [key, skus] of Object.entries(versions[product.handle] ?? {})) {
    // Remove only the finish suffix. The -R racing reference is a different part.
    const matches = product.variants.nodes.filter(v => v.sku && skus.includes(
      v.sku.replace(/^LP-(.+)-(?:CF|BCA)-(?:BLK|SLV|BRZ)$/, '$1')));
    // Tailpipe finish variants share one manufacturer reference per application.
    const available = matches.filter(v => v.availableForSale);
    const [variant] = (available.length ? available : matches).sort((a, b) => Number(a.price.amount) - Number(b.price.amount));
    const id = variant?.id.split('/').pop();
    if (!variant || !id || !/^\d+$/.test(id)) continue;
    const value = { price: variant.price, image: variant.image, variantId: id, reference: skus.length > 2 ? skus.slice(0, 2).join(' / ') + ' …' : skus.join(' / ') };
    options[key] = value;
    if (product.handle.startsWith('capristo-porsche-')) {
      if (key.startsWith('970_')) {
        options[key.slice(4).replace(/^(4s|turbo_s)_\1$/, '$1').replaceAll('_', '-')] = value;
      }
    } else if (/^capristo-(ferrari|lamborghini)-/.test(product.handle)) {
      options[key.slice(key.indexOf('_') + 1).replaceAll('_', '-')] = value;
    }
  }
  return options;
}

export function capristoVariantForFilter(options: CapristoCardOptions, versions: string[], generations: string[] = []) {
  const matches = versions.flatMap(value => {
    const key = value.split(':').at(-1)!;
    const phase = key.match(/^(99[127])_([12])_/);
    const cayenne = /^e[23]-[12]_/.test(key) ? key.slice(0, 4) : undefined;
    const trim = cayenne ? key.slice(5).replace(/_(suv|coupe)$/, '').replaceAll('_', '-') : undefined;
    const match = options[key] ?? (phase && options[phase[1] + '-' + phase[2]])
      ?? (trim && options[trim]) ?? (cayenne && options[cayenne]);
    return match ? [match] : [];
  });
  if (!matches.length) {
    for (const generation of generations) if (options[generation]) matches.push(options[generation]);
  }
  return matches.length && matches.every(item => item.variantId === matches[0].variantId) ? matches[0] : undefined;
}
