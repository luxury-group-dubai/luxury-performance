import { Suspense } from 'react';
import { CategorySkeleton, FinderSkeleton } from '@/app/brands/catalogue-skeletons';
import { VehicleFinder } from './vehicle-form';
import { getVehicleCatalog } from '@/lib/shop/fi-drafts';
import { buildVehicleChoices } from '../shop/vehicle-data';
import { prepareBrandCatalogue } from '../shop/brand-catalogue';
import { featuredProductTabs } from '@/lib/shop/home-featured';
import { FeaturedProducts } from '@/app/shop/featured-products';
import { categoryCardCounts } from '@/app/categories/[category]/catalogue';
import { CategoryTiles } from '@/app/categories/category-tiles';
import s from './finder.module.css';
import { HomeBrands } from './home-brands';
import { FinderHero } from './finder-home';

async function loadHomepage() {
  const products = await getVehicleCatalog().catch((error: unknown) => {
    console.error('Unable to load the homepage vehicle finder', error);
    return null;
  });
  const catalogue = prepareBrandCatalogue(products ?? []);
  const models = buildVehicleChoices(catalogue);
  return { products, catalogue, models };
}

type HomepageData = { data: ReturnType<typeof loadHomepage> };

async function Finder({ data }: HomepageData) {
  const { models } = await data;
  return <VehicleFinder models={models} />;
}

async function ProductRails({ data }: HomepageData) {
  const { products, catalogue, models } = await data;
  const previews = featuredProductTabs(catalogue);
  return <>
    <FeaturedProducts previews={previews} id="featured-products" heading="Featured Products" />
    <section className={s.categories} id="shop-by-category">
      <CategoryTiles carouselCounts={products ? categoryCardCounts(catalogue, models.ferrari) : {}} />
    </section>
  </>;
}

export function HomeFinder() {
  const data = loadHomepage();
  return <div className={s.home}>
    <FinderHero />
    <section id="shop-by-vehicle" aria-label="Shop by vehicle" className={s.vehicleSection}>
      <Suspense fallback={<FinderSkeleton title="Shop by vehicle" description="Find parts that fit your car." />}>
        <Finder data={data} />
      </Suspense>
    </section>
    <HomeBrands />
    <Suspense fallback={<>
      <CategorySkeleton featured />
      <section className={s.categories} id="shop-by-category"><CategoryTiles carouselCounts={{}} /></section>
    </>}>
      <ProductRails data={data} />
    </Suspense>
  </div>;
}
