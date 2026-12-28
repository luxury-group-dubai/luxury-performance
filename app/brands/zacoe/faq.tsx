import Link from 'next/link';
import { FaqSection } from '@/components/partners/partner-faq';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { getZacoeProducts } from '@/lib/shop/zacoe-draft-preview';
import { zacoeBrandPath, type ZacoeModel } from '@/lib/shop/zacoe-range';
import { zacoeMakeQuestions } from './make-faq';
import { zacoeModelQuestions } from './model-faq';

export async function ZacoeFaq({ make, vehicle }: { make?: { slug: string; name: string }; vehicle?: ZacoeModel }) {
  // Share the catalogue request with the grid. Never quote a missing or unavailable part.
  const products = await getZacoeProducts();
  function example(handle: string, name: string) {
    const product = products.find(item => item.handle === handle);
    const price = product?.priceRange.minVariantPrice;
    if (!product?.availableForSale || price?.currencyCode !== 'AED' ||
        !Number.isFinite(Number(price.amount)) || Number(price.amount) <= 0) return null;
    return <>The <ShopProductLink handle={handle} prefetch={false}>{name}</ShopProductLink> starts at <MoneyAmount price={price} />. </>;
  }

  const entries = vehicle ? zacoeModelQuestions(vehicle, example) : make ? zacoeMakeQuestions(make, example) : [
    {
      question: 'How much does a ZACOE body kit cost in the UAE?',
      answer: <>
        {example('zacoe-bmw-m2-g87-widebody-kit', 'BMW M2 G87 widebody kit')}
        {example('zacoe-lamborghini-revuelto-carbon-fibre-widebody-kit', 'Lamborghini Revuelto widebody kit')}
        Prices depend on the car, materials and parts you select. Choose your car in the <a href="#parts">catalogue</a> for current prices and ask us for a separate fitting quote.
      </>,
    },
    {
      question: 'Where can I buy a ZACOE body kit in Dubai?',
      answer: <>You can order through Luxury Performance in Dubai. Choose your <Link href={zacoeBrandPath('lamborghini')}>Lamborghini</Link>, <Link href={zacoeBrandPath('ferrari')}>Ferrari</Link>, <Link href={zacoeBrandPath('bmw')}>BMW</Link> or <Link href={zacoeBrandPath('mclaren')}>McLaren</Link>, then <a href="#upgrade-cta">send us your model year and the kit you like</a>. We’ll confirm fitment, what’s included and the supplier’s lead time before you order.</>,
    },
    {
      question: 'What is the difference between a ZACOE soft kit and a widebody kit?',
      answer: <>
        A soft kit keeps the factory body width. A widebody kit adds wider arches and can change the wheel fitment. Compare both on the <Link href={zacoeBrandPath('lamborghini', 'temerario')}>Lamborghini Temerario</Link>.{' '}
        {example('zacoe-lamborghini-temerario-carbon-fibre-soft-kit', 'Temerario soft kit')}
        {example('zacoe-lamborghini-temerario-carbon-fibre-widebody-kit', 'Temerario widebody kit')}
      </>,
    },
    {
      question: 'Are ZACOE body kits made from real carbon fibre?',
      answer: <>Yes, ZACOE makes genuine carbon fibre components. Materials vary by panel and configuration. The <Link href={zacoeBrandPath('bmw', 'm2-g87')}>BMW M2 G87 Meister kit</Link>, for example, offers either carbon fibre or fibreglass-reinforced plastic (FRP) fenders. Check the material selected for each panel before ordering.</>,
    },
    {
      question: 'How much does it cost to install a ZACOE body kit?',
      answer: <>We quote installation separately. Fitting a front lip takes less work than aligning wider fenders, trimming panels and checking tyre clearance. <a href="#upgrade-cta">Send us your car, kit and wheel sizes</a> for a Dubai fitting estimate that accounts for any bodywork and paint.</>,
    },
    {
      question: 'Does installing a ZACOE widebody kit require cutting the original bodywork?',
      answer: <>Some widebody kits require permanent trimming or cutting to clear the tyres. A soft kit usually needs fewer changes. If you want to return the car to stock later, ask us to confirm which original panels the installer would need to modify. See <a href="https://www.zacoe.com/pages/faq">ZACOE’s fitting guidance</a>.</>,
    },
    {
      question: 'Are widebody kits road legal in the UAE?',
      answer: <>Approval depends on the vehicle and the proposed changes. Under <a href="https://www.uaelegislation.gov.ae/en/legislations/2598/download#page=13">Article 26 of the UAE traffic law</a>, substantial changes to the vehicle’s shape or body require prior approval from the licensing authority. After fitting, the authority must inspect the vehicle and approve the changes before road use. Check your kit with <a href="https://www.rta.ae/wps/portal/rta/ae/home/rta-services/service-details?serviceId=455">Dubai RTA</a> or your emirate’s licensing authority before ordering.</>,
    },
    {
      question: 'Can I buy individual ZACOE carbon fibre parts separately?',
      answer: <>
        Yes. You can order individual panels and aero parts for selected models.{' '}
        {example('zacoe-ferrari-sf90-stradale-carbon-fibre-front-lip-set', 'Ferrari SF90 Stradale front lip set')}
        {example('zacoe-mclaren-720s-carbon-fibre-hood', 'McLaren 720S carbon fibre hood')}
        Check whether the part fits the original body or requires the matching widebody kit.
      </>,
    },
    {
      question: 'Do you deliver ZACOE body kits across the GCC?',
      answer: <>Yes. We can arrange delivery across the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. <a href="#upgrade-cta">Send your kit choice and delivery city</a> for a freight quote. For special orders, we’ll check the supplier’s production time as well as transit time to your destination.</>,
    },
  ];

  return <FaqSection entries={entries} group="zacoe-faq" headingId="partner-faq-title"
    enquirySubject={vehicle ? 'ZACOE ' + vehicle.makeName + ' ' + vehicle.modelName : make ? 'ZACOE ' + make.name : 'ZACOE'} quoteHref="#parts" />;
}
