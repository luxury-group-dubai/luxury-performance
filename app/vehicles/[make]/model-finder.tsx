import Link from 'next/link';
import { X } from '@/components/icons';
import { VehicleModelPicture } from '@/components/shop/vehicle-model-cards';
import { vehicleChoiceHref, vehicleStepHref, type VehicleChoice } from '@/app/preview/shop/vehicle-navigation';
import type { CatalogProduct } from '@/lib/shop/types';
import { vehicleParts } from '@/lib/shop/vehicle-parts';
import { lxpCategoryOf } from '@/lib/shop/lxp-categories';
import { huracanVersions } from '@/lib/shop/novitec-huracan-fitment';
import { supplierOf, suppliers } from '@/lib/shop/taxonomy';
import { carBrandPath, supplierVehicleHref } from '@/lib/shop/routes';
import { ModelGrid } from './model-grid';
import { VersionPicker } from './version-picker';
import s from './model-finder.module.css';

type Props = {
  make: string;
  name: string;
  models: VehicleChoice[];
  products: CatalogProduct[];
  family?: string;
  supplier?: string;
  category?: { slug: string; name: string };
};

const featured: Record<string, string[]> = { ferrari: ['12cilindri', 'purosangue', '296', 'sf90', '812', 'f8', 'roma', '488'] };

// Use the destination catalogue's grouped listings for both the popup and the model page.
export function versionListings(products: CatalogProduct[], make: string, family: VehicleChoice, upgrade?: string, supplier?: string) {
  const showFullName = make === 'rolls_royce' || (make === 'ferrari' && family.slug === '12cilindri');
  return (family.variants ?? []).slice()
    .sort((a, b) => Number(b.body === 'coupe') - Number(a.body === 'coupe'))
    .map(version => {
      const parts = vehicleParts(products, make, version.slug, version.body).filter(part =>
        (!supplier || supplierOf(part) === supplier) && (!upgrade || lxpCategoryOf(part).slug === upgrade)
      );
      const original = supplier === 'novitec' && make === 'lamborghini' && version.body === 'original';
      const option = {
        label: original ? 'Original ' + family.name : !showFullName && version.name.startsWith(family.name + ' ')
          ? version.name.slice(family.name.length + 1) : version.name,
        name: original ? 'Original ' + family.name : version.name,
        href: vehicleChoiceHref(make, version, upgrade, supplier),
        profile: version.profile,
        count: parts.length,
        versionCount: supplier === 'novitec' && make === 'lamborghini' && family.slug === 'huracan'
          ? huracanVersions({ brand: supplier, make, model: family.slug, body: version.body }).length : undefined,
      };
      return { option, parts, body: version.body };
    });
}

export function VehicleFilters({ make, family, supplier, category }: Pick<Props, 'make' | 'family' | 'supplier' | 'category'>) {
  const brand = family && suppliers.find(item => item.slug === supplier);
  const clearCategory = !family ? carBrandPath(make) : supplier
    ? supplierVehicleHref(supplier, make, family) : vehicleStepHref(make, family);
  return <>
    {brand && <Link href={vehicleStepHref(make, family, undefined, category?.slug) + '#models'} aria-label={`Clear ${brand.name} filter`}>
      {brand.name} <X size={14} aria-hidden />
    </Link>}
    {category && <Link href={clearCategory + '#models'} aria-label={`Clear ${category.name} filter`}>
      {category.name} <X size={14} aria-hidden />
    </Link>}
  </>;
}

export function ModelFinder({ make, name, models, products, category, family, supplier }: Props) {
  const priority = featured[make] ?? [];
  const rank = (car: VehicleChoice) => priority.includes(car.slug) ? priority.indexOf(car.slug) : priority.length;
  const results = models.slice().sort((a, b) => family
    ? Number(b.body === 'coupe') - Number(a.body === 'coupe')
    : rank(a) - rank(b));
  const noun = family ? 'version' : 'model';
  const selected = category?.slug;

  return <section id="models" className={s.finder} aria-labelledby="model-heading">
    <div className={s.heading}>
      <h2 id="model-heading">{family ? 'Choose your version' : 'Shop by model'}</h2>
      <span>{results.length} {noun}{results.length !== 1 && 's'}</span>
      <VehicleFilters make={make} family={family} supplier={supplier} category={category} />
    </div>
    <ModelGrid key={selected} count={results.length} versions={!!family}>
      {results.map(car => {
        // Only supplier programmes offer a version picker before the catalogue.
        const versions = supplier
          ? versionListings(products, make, car, selected, supplier).map(entry => entry.option) : [];
        const href = vehicleChoiceHref(make, car, selected, supplier);
        const content = <>
          <VehicleModelPicture paper make={make} makeName={name} model={car.slug} profile={car.profile} />
          <span className={s.title}>
            {car.name}
            {versions.length > 1 && <span className={s.count}>{versions.length} versions</span>}
          </span>
        </>;
        return <li key={car.body ?? car.slug}>
          {versions.length > 1
            ? <VersionPicker make={make} makeName={name} model={car.slug} modelName={car.name}
                href={href} versions={versions}>{content}</VersionPicker>
            : <Link className={s.car} href={versions[0]?.href ?? href} prefetch={false}>{content}</Link>}
        </li>;
      })}
    </ModelGrid>
  </section>;
}
