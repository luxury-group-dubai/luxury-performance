import { huracanProductSkus } from '@/lib/shop/novitec-huracan-fitment';

const scope = { brand: 'novitec', make: 'lamborghini', model: 'huracan', body: 'performante' };

export function performanteRestriction(handle: string) {
  const coupe = huracanProductSkus({ ...scope, submodel: 'coupe' }, handle)?.length;
  const spyder = huracanProductSkus({ ...scope, submodel: 'spyder' }, handle)?.length;
  if (coupe && !spyder) return 'Coupé only';
  if (spyder && !coupe) return 'Spyder only';
}
