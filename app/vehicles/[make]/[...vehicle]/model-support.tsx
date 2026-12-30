import Link from 'next/link';
import type { VehicleChoice } from '@/app/preview/shop/vehicle-navigation';
import theme from '@/app/brands/theme.module.css';
import { FaqSection } from '@/components/partners/partner-faq';
import { supplierOf, suppliers } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import { modelArticles, VehicleArticles } from '../related-articles';
import type { versionListings } from '../model-finder';
import { VehicleEditorial } from './vehicle-editorial';
import { orderingQuestions } from './ordering-questions';

const versionAdvice: Record<string, string> = {
  huracan: 'Start with the model designation, such as EVO, STO or Performante. For an EVO, also check whether the car is rear-wheel drive or all-wheel drive. For a Coupé or Spyder, check the body style on the individual listing.',
  aventador: 'Choose the edition first, then check the roof. For example, the SVJ and SVJ Roadster are separate options in the version filter. If you have an early Aventador, choose Aventador or Aventador Roadster.',
  urus: 'Check the model designation on your vehicle documents. Use the version filter to choose the original Urus, Urus S, Performante or SE. A bumper photo helps us identify the correct aero parts if the car has been modified.',
  '296': 'Choose GTB or GTS for the standard 296. If you have a Speciale, choose Speciale for the fixed roof or Speciale A for the open-top car.',
  '458': 'The fixed-roof 458 Italia and the 458 Spider have separate listings. If you drive a Speciale, choose Speciale or Speciale Aperta according to the body style.',
  '488': 'Start with GTB or Spider for the standard 488. The Pista and Pista Spider each have their own selection, so check the edition as well as the roof.',
  '812': 'Select Superfast or GTS for the standard 812. For the limited editions, choose Competizione for the fixed roof or Competizione A for the removable roof panel.',
  f8: 'Choose Tributo for the fixed-roof F8 or Spider for the convertible. Check the body style again on the listing, particularly for parts around the engine cover.',
  f12: 'Check whether your car is an F12berlinetta or an F12tdf. If it already has an aftermarket body kit, send us a photo of the area you want to change.',
  roma: 'Choose Coupé for the fixed-roof Roma or Spider for the soft-top car. For rear bodywork, include a photo of the boot lid and bumper when checking fitment.',
  sf90: 'Choose Stradale for the fixed-roof SF90 or Spider for the convertible. If your car has the Assetto Fiorano package, mention it when checking suspension or aero parts.',
  ghost: 'Check both the generation and the series. Ghost Series II and Ghost II are separate options in the version filter. Send us the build year and a front three-quarter photo if you’re unsure.',
  phantom: 'Check the series and whether your Phantom has the standard or extended wheelbase. Include both details when asking about bodywork or suspension.',
  cullinan: 'Choose Series I or Series II using the vehicle specification. If you drive a Black Badge, include that detail and a photo of the front bumper when checking a body kit.',
};

type Props = { make: string; makeName: string; family: VehicleChoice; products: CatalogProduct[]; versions: ReturnType<typeof versionListings> };

export function ModelSupport({ make, makeName, family, products, versions }: Props) {
  const { name, slug } = family;
  const car = makeName + ' ' + name;
  const list = new Intl.ListFormat('en');
  const brands = new Set<string>(products.map(supplierOf));
  const names = suppliers.filter(item => brands.has(item.slug)).map(item => item.name);
  const advice = versionAdvice[slug] ?? (make === 'mclaren'
    ? `Choose ${name} Coupé for the fixed-roof car or ${name} Spider for the retractable roof. For rear bodywork, check the listing against your engine cover and spoiler.`
    : `Check the full model name and body style on your vehicle documents against the version filters above. Send us your ${name}’s model year if you’re unsure.`);
  const entries = [
    {
      question: `Which ${car} version should I choose?`,
      answer: slug === 'huracan' ? <>{advice} Filter parts by version: {versions.map(({ option }, index) =>
        <span key={option.href}>{index > 0 && ' · '}<Link href={option.href + '#parts'} prefetch={false}>{option.name}</Link></span>)}.</> : advice,
    },
    ...(names.length ? [{
      question: `Which brands can I shop for my ${name}?`,
      answer: <>This selection includes {list.format(names)}. <a href="#parts">Filter by version</a> to see which parts are listed for your car.</>,
    }] : []),
    {
      question: `How can I check if a part fits my ${name}?`,
      answer: `Send us the part number or product link, your ${name}’s model year and a photo of the part you’re replacing. Let us know about any existing modifications so we can check the mounting points and hardware.`,
    },
    ...orderingQuestions,
  ];
  return <div className={theme.panels}>
    <VehicleArticles articles={modelArticles(makeName, slug)} makeName={makeName} />
    <VehicleEditorial make={make} makeName={makeName} name={name} model={slug} versions={versions} />
    <FaqSection entries={entries} group="model-faq" headingId="model-faq-title" enquirySubject={car} quoteHref="#parts" />
  </div>;
}
