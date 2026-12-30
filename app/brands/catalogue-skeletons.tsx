import finder from '@/app/preview/finder/finder.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import categories from '@/app/shop/category-shortcuts.module.css';
import results from '@/app/shop/vehicle-results.module.css';
import rail from '@/components/home/home-rail.module.css';
import s from './catalogue-skeletons.module.css';

export function FinderSkeleton({ title = 'Find your car', description, exhausts = false, showButton = true, showCategory = false, showBrand = false }: {
  title?: string; description?: string; exhausts?: boolean; showButton?: boolean; showCategory?: boolean; showBrand?: boolean;
} = {}) {
  return <div className={finder.finder} data-catalogue="" aria-busy="true">
    {showButton && <div className={finder.catalogueIntro}>
      <h2 className={finder.catalogueTitle}>{title}</h2>
      <p>{description ?? (exhausts ? 'See compatible exhausts.' : 'See compatible parts.')}</p>
    </div>}
    <div className={finder.fields + ' ' + s.fields} aria-hidden="true">
      {['make', 'model', 'version', ...(showCategory ? ['category'] : []), ...(showBrand ? ['brand'] : [])].map(key => <div key={key} className={finder.field}>
        <div className={finder.select}><span /></div>
      </div>)}
      {showButton && <div className={finder.primary} />}
    </div>
  </div>;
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
        <h2>{programme ? <>{programme} products</> : <span className={s.count} aria-hidden="true" />}{programme && vehicleLabels && <>&nbsp;<span className={s.count} aria-hidden="true" /></>}</h2>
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
