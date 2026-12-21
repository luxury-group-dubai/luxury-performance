import { modelArticles, VehicleArticles } from '../related-articles';
import { VehicleEditorial } from './vehicle-editorial';
import { FaqSection } from '@/components/partners/partner-faq';
import { VehicleUpgradeBrands } from '../upgrade-brand-cards';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import type { CatalogProduct } from '@/lib/shop/types';
import theme from '@/app/brands/theme.module.css';
import { orderingQuestions } from './ordering-questions';

export function CatalogueSupport({ make, makeName, products, model, name, unconfirmed }: {
  unconfirmed: CatalogProduct[];
  make: string; makeName: string;
  products: CatalogProduct[]; model: string; name: string;
}) {
  const entries = [
    ...(unconfirmed.length ? [{
      question: 'Are there other exhaust options for this model?',
      answer: <>These listings specify the model only. Please confirm your {make === 'rolls_royce' ? 'series' : 'exact version'} with us before ordering.
        {unconfirmed.map(product => <span key={product.handle}><br />
          <ShopProductLink handle={product.handle} prefetch={false}>{product.title}</ShopProductLink>
        </span>)}
      </>,
    }] : []),
    {
      question: `How do I confirm fitment for my ${makeName} ${name}?`,
      answer: `Send us your ${name}’s model year, the listing you’re considering and a photo of the original part. Include any upgrades already fitted so we can check how they work together.`,
    },
    ...orderingQuestions,
  ];
  const articles = modelArticles(makeName, model);

  return <>
    <VehicleUpgradeBrands make={make} model={model} name={name} products={products} />
    <div className={theme.panels}>
      <VehicleArticles articles={articles} makeName={makeName} />
      <VehicleEditorial make={make} makeName={makeName} name={name} model={model} products={products} />
      <FaqSection entries={entries} group="coupe-faq" headingId="coupe-faq-title" enquirySubject={`${makeName} ${name}`} quoteHref="#parts" />
    </div>
  </>;
}
