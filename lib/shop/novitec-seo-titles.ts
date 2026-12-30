import type { Product } from './types';

// These imports share generic or truncated SEO titles. Match the original title
// AND listing, so later Shopify edits take precedence. SKUs alone aren't unique
// (e.g. F6 488 06 appears on both the Pista and GTB listings).
const replacements: Record<string, Record<string, string>> = {
  'Non-Valved Exhaust System | Ferrari 488': {
    'ferrari-488-f1-488-60': 'Non-Valved Exhaust for Ferrari 488 Pista & Pista Spider',
    'ferrari-488-f1-488-40': 'Non-Valved Exhaust for Ferrari 488 GTB, Spider & N-LARGO',
  },
  'Valved Exhaust System | Ferrari 488': {
    'ferrari-488-f1-488-65': 'Valved Exhaust for Ferrari 488 Pista & Pista Spider',
    'ferrari-488-f1-488-41': 'Valved Exhaust for Ferrari 488 GTB, Spider & N-LARGO',
  },
  'Cover Tail Lights | Ferrari 488': {
    'ferrari-488-f6-488-06': 'Tail Light Covers for Ferrari 488 Pista & Pista Spider',
    'ferrari-488-f6-488-06-529': 'Tail Light Covers for Ferrari 488 GTB, Spider & N-LARGO',
  },
  'Side Panels (Set) | Ferrari 488': {
    'ferrari-488-f6-488-12': 'Side Panel Set for Ferrari 488 Pista & Pista Spider',
    'ferrari-488-f6-488-03': 'Side Panel Set for Ferrari 488 GTB & Spider',
  },
  'Rear Spoiler Lip | Ferrari 488': {
    'ferrari-488-f6-488-13': 'Rear Spoiler Lip for Ferrari 488 Pista & Pista Spider',
    'ferrari-488-f6-488-04': 'Rear Spoiler Lip for Ferrari 488 GTB, Spider & N-LARGO',
  },
  'Cover for Mirrors (Set) | Ferrari 488': {
    'ferrari-488-f6-488-75': 'Mirror Covers for Ferrari 488 Pista & Pista Spider',
    'ferrari-488-f6-488-40': 'Mirror Covers for Ferrari 488 GTB, Spider & N-LARGO',
  },
  'Triangle Cover for Side Window | Ferrari 488': {
    'ferrari-488-f6-488-77': 'Side Window Triangle Cover for Ferrari 488 Pista & Pista Spider',
    'ferrari-488-f6-488-55': 'Side Window Triangle Cover for Ferrari 488 GTB, Spider & N-LARGO',
  },
  'Non-Valved Exhaust System | Ferrari 458': {
    'ferrari-458-f1-458-65': 'Non-Valved Exhaust for Ferrari 458 Speciale & Speciale Aperta',
    'ferrari-458-f1-458-20': 'Non-Valved Exhaust for Ferrari 458 Italia & Spider',
  },
  'Valved Exhaust System | Ferrari 458': {
    'ferrari-458-f1-458-66': 'Valved Exhaust for Ferrari 458 Speciale & Speciale Aperta',
    'ferrari-458-f1-458-21': 'Valved Exhaust for Ferrari 458 Italia & Spider',
  },
  'Hydraulic Front Lift and Spring Set | Ferrari 458': {
    'ferrari-458-f5-458-30': 'Hydraulic Front Lift & Springs for Ferrari 458 Speciale & Speciale Aperta',
    'ferrari-458-f5-458-02': 'Hydraulic Front Lift & Springs for Ferrari 458 Italia & Spider',
  },
  'Sport Spring Set | Ferrari 458': {
    'ferrari-458-f5-458-31': 'Sport Springs for Ferrari 458 Speciale & Speciale Aperta',
    'ferrari-458-f5-458-03': 'Sport Springs for Ferrari 458 Italia & Spider',
  },
  'Sport Spring Set | Lamborghini Aventador': {
    'lamborghini-aventador-l5-111-50': 'Sport Springs for Lamborghini Aventador S, SV, SVJ & Ultimae',
    'lamborghini-aventador-l5-111-03': 'Sport Springs for Lamborghini Aventador Coupé & Roadster',
  },
  'Mirror Covers | Lamborghini Aventador': {
    'lamborghini-aventador-l6-111-41': 'Mirror Covers for Lamborghini Aventador & Aventador S',
    'lamborghini-aventador-l6-111-75': 'Mirror Covers for Lamborghini Aventador SV Coupé & Roadster',
  },
  'Side Panels (Set) | Lamborghini Aventador': {
    'lamborghini-aventador-l6-111-68': 'Side Panel Set for Lamborghini Aventador S Coupé & Roadster',
    'lamborghini-aventador-l6-111-24': 'Side Panel Set for Lamborghini Aventador Coupé & Roadster',
    'lamborghini-aventador-l6-111-76': 'Side Panel Set for Lamborghini Aventador SV Coupé & Roadster',
  },
  'Air-Intake | Lamborghini Aventador': {
    'lamborghini-aventador-l6-111-69': 'Air Intake for Lamborghini Aventador S, SVJ & Ultimae',
    'lamborghini-aventador-l6-111-89': 'Air Intake for Lamborghini Aventador SV Coupé & Roadster',
  },
  'Front Spoiler Lip | Lamborghini Aventador': {
    'lamborghini-aventador-l6-111-65': 'Front Spoiler Lip for Lamborghini Aventador S & Ultimae',
    'lamborghini-aventador-l6-111-90': 'Front Spoiler Lip for Lamborghini Aventador SVJ Coupé & Roadster',
    'lamborghini-aventador-l6-111-21': 'Front Spoiler Lip for Lamborghini Aventador Coupé & Roadster',
    'lamborghini-aventador-l6-111-71': 'Front Spoiler Lip for Lamborghini Aventador SV Coupé & Roadster',
  },
  'Trunk Lid with Air-Ducts | Lamborghini Aventador': {
    'lamborghini-aventador-l6-111-06': 'Vented Trunk Lid for Lamborghini Aventador, S, SV, SVJ & Ultimae',
    'lamborghini-aventador-l6-111-26': 'Carbon Vented Trunk Lid for Lamborghini Aventador, S, SVJ & Ultimae',
    'lamborghini-aventador-l6-111-73': 'Carbon Vented Trunk Lid for Lamborghini Aventador SV Coupé & Roadster',
  },
  'Air-Outlet Trunk Lid (Extended | Lamborghini Aventador': {
    'lamborghini-aventador-l6-111-23': 'Extended Trunk Lid Vent for Lamborghini Aventador, S, SVJ & Ultimae',
    'lamborghini-aventador-l6-111-74': 'Extended Trunk Lid Vent for Lamborghini Aventador SV Coupé & Roadster',
  },
  'Air-Ventilation-Vents for The Engine Bonnet Not for Roadster |': {
    'lamborghini-aventador-l6-111-30': 'Bonnet Vents for Lamborghini Aventador, S & Ultimae | Coupé Only',
    'lamborghini-aventador-l6-111-81': 'Bonnet Vents for Lamborghini Aventador SV | Coupé Only',
  },
  'Rear Wing | Lamborghini Aventador': {
    'lamborghini-aventador-l6-111-08': 'Rear Wing for Lamborghini Aventador, S & Ultimae',
    'lamborghini-aventador-l6-111-82': 'Rear Wing for Lamborghini Aventador SV Coupé & Roadster',
  },
  'Front Strut | Lamborghini Aventador': {
    'lamborghini-aventador-l6-111-22': 'Front Strut for Lamborghini Aventador Coupé & Roadster',
    'lamborghini-aventador-l6-111-72': 'Front Strut for Lamborghini Aventador SV Coupé & Roadster',
  },
  'Side-Air-Intake (Extended | Lamborghini Aventador': {
    'lamborghini-aventador-l6-111-33': 'Extended Side Intake for Lamborghini Aventador Coupé & Roadster',
    'lamborghini-aventador-l6-111-77': 'Extended Side Intake for Lamborghini Aventador SV Coupé & Roadster',
  },
  'Carbon-Stainless Steel Tailpipes (2 Pieces) | Lamborghini Hura': {
    'lamborghini-huracan-l1-222-80': 'Carbon & Steel Tailpipes for Lamborghini Huracán EVO & Sterrato',
    'lamborghini-huracan-l1-222-31': 'Carbon & Steel Tailpipes for Lamborghini Huracán STO',
  },
  'Sport Spring Set | Lamborghini Huracán': {
    'lamborghini-huracan-l5-222-03': 'Sport Springs for Lamborghini Huracán with MAGNETO Dampers',
    'lamborghini-huracan-l5-222-04': 'Sport Springs for Lamborghini Huracán without MAGNETO Dampers',
  },
  'Trunk Lid | Lamborghini Huracán': {
    'lamborghini-huracan-l6-222-04': 'Trunk Lid for Lamborghini Huracán, EVO, Performante, Sterrato & Tecnica',
    'lamborghini-huracan-l6-222-24': 'Carbon Trunk Lid for Lamborghini Huracán, EVO, Sterrato & Tecnica',
  },
  'Roof-Air-Scoop Only for Cars with Glass-Bonnet (Not for Spyder': {
    'lamborghini-huracan-l6-222-29': 'Roof Scoop for Lamborghini Huracán & EVO Coupés | Glass Bonnet Only',
    'lamborghini-huracan-l6-222-09': 'Roof Scoop for Lamborghini Huracán Coupé | Glass Bonnet Only',
  },
  'Engine Bonnet N-LARGO (Only for Cars Original without Glass-Bo': {
    'lamborghini-huracan-l6-222-32': 'N-LARGO Bonnet for Lamborghini Huracán & EVO Coupés without Factory Glass Bonnet',
    'lamborghini-huracan-l6-222-12': 'N-LARGO Bonnet for Lamborghini Huracán Coupé without Factory Glass Bonnet',
  },
};

export function novitecFitmentTitle(product: Pick<Product, 'handle' | 'seo'>) {
  const title = product.seo.title?.trim();
  if (!title?.startsWith('NOVITEC ') || !product.handle?.startsWith('novitec-')) return;
  const replacement = replacements[title.slice('NOVITEC '.length)]?.[product.handle.slice('novitec-'.length)];
  if (typeof replacement === 'string') return 'NOVITEC ' + replacement;
}
