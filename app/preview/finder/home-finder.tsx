import { getVehicleCatalog } from '@/lib/shop/fi-drafts';
import { buildVehicleChoices } from '../shop/vehicle-data';
import { prepareBrandCatalogue } from '../shop/brand-catalogue';
import { featuredProductTabs } from '@/lib/shop/home-featured';
import { FeaturedProducts } from '@/app/shop/featured-products';
import { categoryCardCounts } from '@/app/categories/[category]/catalogue';
import { CategoryTiles } from '@/app/categories/category-tiles';
import s from './finder.module.css';
import { HomeBrands } from './home-brands';
import { FinderHome } from './finder-home';

export async function HomeFinder() {
  const products = await getVehicleCatalog().catch((error: unknown) => {
    console.error('Unable to load the homepage vehicle finder', error);
    return null;
  });
  const catalogue = prepareBrandCatalogue(products ?? []);
  const models = buildVehicleChoices(catalogue);
  const previews = featuredProductTabs(catalogue);
  return <FinderHome models={models}>
    <HomeBrands />
    <FeaturedProducts previews={previews} id="featured-products" heading="Featured Products" />
    <section className={s.categories} id="shop-by-category">
      <CategoryTiles carouselCounts={products ? categoryCardCounts(catalogue, models.ferrari) : {}} />
    </section>
  </FinderHome>;
}
