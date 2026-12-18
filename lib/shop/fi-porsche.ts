import { fiRows } from './fi-vehicle-fitment';
import type { CatalogProduct } from './types';

// FI's combined rows are pairs, not independent lists of generations and trims.
// For example, the 4.0 S in row 229 is E3.2 only. 9YA is the SUV, not 9YB.
type PorscheFit = [generation: string, version: string, body?: string];
const rows = new Map<number, PorscheFit[]>();
function add(ids: number[], generations: string[], versions: string[], body?: string) {
  for (const id of ids) {
    const fits = rows.get(id) ?? [];
    for (const generation of generations) for (const version of versions) fits.push([generation, version, body]);
    rows.set(id, fits);
  }
}
add([197], ['982'], ['Boxster', 'Cayman']);
add([198,199], ['982'], ['Cayman GT4', 'Boxster Spyder']);
add([200], ['982'], ['Cayman GT4 RS', 'Boxster Spyder RS']);
add([201], ['992.1'], ['Carrera', 'Carrera S', 'Carrera GTS', 'Turbo']);
add([202,203], ['991.1'], ['Carrera', 'Carrera S']);
add([204,205], ['991.2'], ['Carrera', 'Carrera S']);
add([206], ['992.1'], ['Turbo']);
add([207,208,209], ['991.1','991.2'], ['Turbo']);
add([210,211,212,213], ['991.2'], ['GT2 RS'], 'Coupé');
add([214,215,216], ['992.1'], ['GT3', 'GT3 RS'], 'Coupé');
add([217,218], ['991.1','991.2'], ['GT3', 'GT3 RS'], 'Coupé');
add([219], ['976'], ['Panamera']);
add([220], ['971'], ['Panamera']);
add([221,222], ['971'], ['S']);
add([223], ['971'], ['Turbo', 'GTS']);
add([224,225], ['E3.1','E3.2'], ['Cayenne'], 'SUV');
add([226], ['E3.2'], ['Cayenne'], 'SUV');
add([227,228], ['E3.1'], ['Cayenne'], 'SUV');
add([229], ['E3.1','E3.2'], ['GTS','Turbo'], 'SUV');
add([229], ['E3.2'], ['S'], 'SUV');
add([230,231], ['E3.1'], ['S'], 'SUV');
add([232,233], ['95B.2'], ['Macan']);
add([234], ['95B.3'], ['Macan']);
add([235,236], ['95B.2'], ['S']);
add([237], ['95B.2'], ['GTS']);

export function fiPorscheFits(product: CatalogProduct) {
  return fiRows(product).flatMap(id => rows.get(id) ?? []);
}
