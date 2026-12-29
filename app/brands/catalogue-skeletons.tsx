import finder from '@/app/preview/finder/finder.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import categories from '@/app/shop/category-shortcuts.module.css';
import results from '@/app/shop/vehicle-results.module.css';
import rail from '@/components/home/home-rail.module.css';
import grid from '@/app/vehicles/[make]/model-finder.module.css';
import multi from './multi-make/catalogue.module.css';
import shared from './novitec/catalogue.module.css';
import s from './catalogue-skeletons.module.css';

export function FinderSkeleton({ title = 'Find your car', description, exhausts = false, showButton = true, showCategory = false }: {
  title?: string; description?: string; exhausts?: boolean; showButton?: boolean; showCategory?: boolean;
} = {}) {
  return <div className={finder.finder} data-catalogue="" aria-busy="true">
    {showButton && <div className={finder.catalogueIntro}>
      <h2 className={finder.catalogueTitle}>{title}</h2>
      <p>{description ?? (exhausts ? 'See compatible exhausts.' : 'See compatible parts.')}</p>
    </div>}
    <div className={finder.fields + ' ' + s.fields} aria-hidden="true">
      {(showCategory ? ['make', 'model', 'version', 'category'] : ['make', 'model', 'version']).map(key => <div key={key} className={finder.field}>
        <div className={finder.select}><span /></div>
      </div>)}
      {showButton && <div className={finder.primary} />}
    </div>
  </div>;
}

export function VehicleGridSkeleton({ expandable = true }: { expandable?: boolean }) {
  return <section id="vehicles" className={shared.group + ' ' + multi.vehicles} aria-busy="true">
    <h2>Shop by vehicle</h2>
    <ul className={grid.grid + ' ' + s.vehicles} data-collapsed="" aria-hidden="true">
      {Array.from({ length: expandable ? 8 : 4 }, (_, index) => <li key={index}><div /><span /></li>)}
    </ul>
    {expandable && <div className={s.toggle} aria-hidden="true" />}
  </section>;
}

function ProductCards({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => <div key={index} className={rail.slot + ' ' + results.gridCard}>
    <article className={s.card}><div /><span /><span /><span /><span /></article>
  </div>);
}

export function CategorySkeleton({ featured = false }: { featured?: boolean } = {}) {
  return <section id={featured ? 'featured-products' : undefined} className={categories.section} aria-busy="true">
    <div className={categories.header}><h2>{featured ? 'Featured Products' : 'Shop by category'}</h2></div>
    <div className={categories.options + ' ' + s.options} aria-hidden="true">
      <span /><span /><span /><span />
    </div>
    <div className={categories.preview} aria-hidden="true" inert>
      <div className={categories.cards + ' ' + rail.cards}><ProductCards count={5} /></div>
    </div>
  </section>;
}

export function PartsSkeleton({ programme, showCategories, fullWidth, vehicleLabels }: {
  programme?: string; showCategories?: boolean; fullWidth?: boolean; vehicleLabels?: string[];
}) {
  return <>
    {showCategories && <CategorySkeleton />}
    {programme && !fullWidth && <h2 className={categories.products}>{programme} products</h2>}
    <div id="parts" className={shop.listing + ' ' + results.listing} aria-busy="true">
      {!fullWidth && <div className={results.sidebar + ' ' + s.filters} aria-hidden="true">
        <span /><span /><span /><span />
      </div>}
      {fullWidth ? <div className={results.catalogueHeading}>
        <h2>{programme} products{vehicleLabels && <>&nbsp;<span className={s.count} aria-hidden="true" /></>}</h2>
        {vehicleLabels && <span className={s.sort} aria-hidden="true" />}
      </div> : <div className={results.toolbar + ' ' + s.tools} aria-hidden="true">
        <span /><span /><span />
        <div className={results.categoryPills}><span /><span /><span /></div>
      </div>}
      <div className={results.results} aria-hidden="true">
        {!!vehicleLabels?.length && <div className={results.chips}>
          {vehicleLabels.map(label => <span key={label} className={s.chip}>{label}</span>)}
        </div>}
        <div className={shop.productGrid + ' ' + results.grid}>
          <ProductCards count={fullWidth ? 10 : 8} />
        </div>
      </div>
    </div>
  </>;
}
