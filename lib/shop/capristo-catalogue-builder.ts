import type { Layout, Section, SystemBuild } from './capristo-ferrari-builder';
import type { Variant } from './types';

export type SystemProduct = {
  handle: string;
  variants: { nodes: Pick<Variant, 'sku' | 'id' | 'selectedOptions' | 'price' | 'availableForSale'>[]; pageInfo: { hasNextPage: boolean } };
};

type Component = [title: string, handle: string, includedWith?: string[]];
type Configuration = { name: string; parts: Component[]; versions?: string[] };
type Vehicle = { model: string; name: string; configurations: Configuration[] };

const alpinaCats: Component = ['250-cell sport downpipes', '02bm07403027'];
function vehicle(model: string, name: string, ...parts: Component[]): Vehicle {
  return { model, name, configurations: [{ name, parts }] };
}

// Model keys match the vehicle filter. A complete kit and its individual parts
// remain distinct products. Only offer add-ons when they are not included.
const vehicles: Vehicle[] = [
  vehicle('alfa_romeo-4c', 'Alfa Romeo 4C', ['Exhaust', 'alfa-romeo-4c-exhaust-system'],
    ['250-cell sport catalyst', '02ar04003007']),
  vehicle('alpina-b3', 'ALPINA B3', alpinaCats),
  vehicle('alpina-b4', 'ALPINA B4', alpinaCats),
  vehicle('alpina-b5_biturbo', 'ALPINA B5 Biturbo', ['Valved exhaust', '02bm05503001']),
  { model: 'chevrolet-corvette', name: 'Chevrolet Corvette', configurations: [
    { name: 'C6 Z06', versions: ['corvette_c6_z06'], parts: [['Valved exhaust', '02ch05703001']] },
    { name: 'C7 Z06', versions: ['corvette_c7_z06'], parts: [['Valved exhaust', 'chevrolet-corvette-c7-z06-valved-exhaust']] },
    { name: 'C8 Stingray / Z06 Europe', versions: ['corvette_c8_stingray', 'corvette_c8_z06_european_version'],
      parts: [['Exhaust', '02ch09003012']] },
  ] },
  vehicle('jaguar-f_type', 'Jaguar F-Type', ['Valved exhaust', 'jaguar-f-type-valved-exhaust']),
  vehicle('lotus-evora', 'Lotus Evora', ['Rear silencer', '02lo12103001']),
  vehicle('mclaren-675lt', 'McLaren 675LT', ['Rear muffler with catless downpipes', '02ml11103001']),
  vehicle('mclaren-720s', 'McLaren 720S',
    ['Rear muffler with sport cats', 'mclaren-720s-rear-muffler-with-sport-cat-downpipes'],
    ['Tailpipes', '02ml11003021', ['LP-02ML11003010-', 'LP-02ML11003020-']]),
  vehicle('nissan-gt_r', 'Nissan GT-R R35',
    ['Valved rear muffler', 'nissan-gt-r-r35-valved-rear-muffler'],
    ['Centre muffler replacement', 'nissan-gt-r-r35-centre-muffler-replacement', ['02NI09503003', 'LP-02NI09503001-']],
    ['Sport cat downpipes', 'nissan-gt-r-r35-sport-cat-downpipes']),
  vehicle('nissan-z', 'Nissan Z', ['Valved exhaust', '02ni13603001']),
  vehicle('range_rover-sport_sv', 'Range Rover Sport SV', ['Valved rear muffler', '02lr08803002']),
  vehicle('rolls_royce-cullinan', 'Rolls-Royce Cullinan', ['Valved exhaust', 'rolls-royce-cullinan-valved-exhaust'],
    ['250-cell sport catalysts', '02rr12903001', ['02RR12903004']]),
  vehicle('toyota-supra', 'Toyota GR Supra A90', ['CES-3 exhaust', 'toyota-gr-supra-a90-ces-3-exhaust'],
    ['OPF replacement pipes', '02to11703003', ['LP-02TO11703001-']]),
];

export const catalogueSystemHandles = new Set(vehicles.flatMap(car =>
  car.configurations.flatMap(config => config.parts.map(([, handle]) => 'capristo-' + handle))));

export function catalogueSystems(products: SystemProduct[]): SystemBuild[] {
  const byHandle = new Map(products.map(product => [product.handle, product.variants]));
  function section([name, key, includedWith]: Component): Section {
    const handle = 'capristo-' + key;
    const variants = byHandle.get(handle);
    const options = !variants || variants.pageInfo.hasNextPage ? [] : variants.nodes.flatMap(variant => {
      const { sku, price, availableForSale, selectedOptions } = variant;
      const id = variant.id.split('/').pop();
      if (!sku || !id || !/^\d+$/.test(id) || !availableForSale || price.currencyCode !== 'AED' ||
          !Number.isFinite(Number(price.amount)) || Number(price.amount) <= 0) return [];
      return [{ handle, sku, price, href: '/products/' + handle + '?variant=' + id,
        selectedOptions: selectedOptions.filter(field => field.name !== 'Title') }];
    });
    return { name, options, optional: true, includedWith };
  }

  return vehicles.flatMap(({ model, name, configurations }) => {
    const layouts: Layout[] = configurations.map(config => ({
      name: config.name, versions: config.versions, sections: config.parts.map(section),
    }));
    if (layouts.some(layout => layout.sections.some(section => !section.options.length))) return [];
    return [{ model, name, layouts, catalogue: true }];
  });
}
