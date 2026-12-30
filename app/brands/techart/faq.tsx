import Link from 'next/link';
import type { ReactNode } from 'react';
import { FaqSection } from '@/components/partners/partner-faq';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { getCatalog } from '@/lib/shop/storefront';
import type { TechartModel } from './catalogue';

type Example = (handle: string, name: string) => ReactNode;
const article26 = <a href="https://www.uaelegislation.gov.ae/en/legislations/2598/download#page=13">Article 26 of the UAE traffic law</a>;

function brandQuestions(price: Example) {
  return [
    {
      question: 'What is TECHART and which Porsche models does it cover?',
      answer: <>TECHART is a German company based in Leonberg that develops upgrades for Porsche cars. Our <a href="#departments">TECHART range</a> covers the <Link href="/brands/techart/911">911</Link> and <Link href="/brands/techart/cayenne">Cayenne</Link>, from individual cabin details and wheels to complete exterior conversions.</>,
    },
    {
      question: 'How much do TECHART parts cost in the UAE?',
      answer: <>
        {price('techart-front-spoiler-for-porsche-911-992-2-carrera', '992.2 Carrera front spoiler')}
        {price('techart-carbon-side-mirror-trims-for-porsche-cayenne-e3-1-e3-2', 'Cayenne carbon mirror trim set')}
        Compare the <a href="#parts">current parts prices</a> in AED. Ask for paint and installation as separate items in your quote.
      </>,
    },
    {
      question: 'Where can I order TECHART parts in Dubai?',
      answer: <>Order through Luxury Performance in Al Quoz, Dubai. Choose a part online or <a href="#upgrade-cta">send us the part number</a> with your Porsche model and year. We’ll check local stock or confirm the supplier’s lead time for a special order.</>,
    },
    {
      question: 'Can I buy a spoiler or wheels without a full body kit?',
      answer: <>Yes. You can buy individual parts from the <Link href="/brands/techart?range=aerodynamics#parts">aerodynamics</Link> and <Link href="/brands/techart?range=wheels#parts">wheels</Link> collections. Some pieces attach to a specific TECHART bumper or wing, so check the mounting points and supplied hardware first.</>,
    },
    {
      question: 'How do I check whether a TECHART part fits my Porsche?',
      answer: <>Choose the model, then expand your generation to select the version and check the body style. For a bumper or diffuser, send a photo showing the factory aero package and exhaust outlets. For wheels, include the current front and rear sizes.</>,
    },
    {
      question: 'Will TECHART upgrades affect my Porsche warranty?',
      answer: <>Ask your Porsche Centre to check the part and installation plan against your warranty before ordering. <a href="https://www.techart.de/en/brand/techart-protect.html">TECHART PROTECT</a> is a separate warranty programme. TECHART lists the UAE and other GCC markets as subject to confirmation, so check eligibility and cover for your car in writing.</>,
    },
    {
      question: 'Do TECHART body kits need approval in the UAE?',
      answer: <>Under {article26}, substantial changes to the body, shape, chassis, engine power or colour need prior approval from the licensing authority. The authority must inspect and approve the changes before road use. Check the proposed kit with your emirate’s authority before fitting.</>,
    },
    {
      question: 'Can Luxury Performance arrange TECHART installation in Dubai?',
      answer: <>Yes. <a href="#upgrade-cta">Share your parts list</a> and tell us what’s already fitted. We’ll check whether the job needs additional brackets, paintwork or changes to the exhaust, and confirm the fitting schedule.</>,
    },
    {
      question: 'Can you ship TECHART parts to Saudi Arabia and the rest of the GCC?',
      answer: <>Yes. Send the product link and destination city for a quote to Saudi Arabia, Kuwait, Qatar, Bahrain, Oman or elsewhere in the UAE. For a special order, we’ll confirm supplier timing separately from the shipping estimate.</>,
    },
  ];
}

function questions911(price: Example) {
  return [
    {
      question: 'How much is a TECHART body kit for a Porsche 911?',
      answer: <>
        {price('techart-gtstreet-r-aerokit-for-porsche-911-992-1-turbo-turbo-s', 'GTstreet R AeroKit for the 992.1 Turbo and Turbo S')}
        {price('techart-front-spoiler-for-porsche-911-992-2-carrera', 'individual front spoiler for the standard 992.2 Carrera bumper')}
        For a fitted price in Dubai, send your exact model and preferred finish so we can include paint and installation.
      </>,
    },
    {
      question: 'How do I choose between 991.1, 991.2, 992.1 and 992.2?',
      answer: <>The first three digits identify the 911 generation. The .1 and .2 identify the original and facelift versions. Check your build specification, then expand the generation in the <a href="#vehicles">Porsche finder</a> to select your trim. If you’re unsure, we can check the VIN before you order.</>,
    },
    {
      question: 'Which 911 models can take a TECHART GTstreet R conversion?',
      answer: <>
        The GTstreet R AeroKit covers the 992.1 Turbo and Turbo S. The Touring conversion with a fixed carbon ducktail is for the 992.1 Turbo S Coupé. {price('techart-gtstreet-r-touring-for-porsche-911-992-1-turbo-s', 'GTstreet R Touring package')}
      </>,
    },
    {
      question: 'Does a GT3 rear spoiler fit a GT3 Touring?',
      answer: <>
        TECHART’s Rear Spoiler III requires the factory rear wing on a 992.1 or 992.2 GT3. It won’t mount directly on a wingless GT3 Touring. {price('techart-rear-spoiler-iii-carbon-for-porsche-911-992-1-992-2-gt3-with-rear-wing', 'carbon Rear Spoiler III')}
      </>,
    },
    {
      question: 'Can I use the same aero parts on a Coupé, Cabriolet and Targa?',
      answer: <>Some front components are shared, while roof and rear panels can have different mounting points. Select the body style as well as the trim. If the car has SportDesign bumpers, include photos of the front and rear in your enquiry.</>,
    },
    {
      question: 'How much are TECHART wheels for a 911 Turbo S?',
      answer: <>
        {price('techart-formula-ix-race-wheel-set-for-porsche-911-992-2-turbo-s', 'Formula IX Race wheel set for the 992.2 Turbo S')}
        The 992.2 Turbo S set includes four centre-lock wheels. The ET25 front option also requires TECHART aero fenders, which you order separately.
      </>,
    },
    {
      question: 'Can I get a valve-controlled exhaust for my 911?',
      answer: <>
        {price('techart-sport-exhaust-system-with-valve-control-for-porsche-911-992-2-turbo-s', 'valve-controlled sport exhaust for the 992.2 Turbo S')}
        The 992.2 Turbo S system reuses the Porsche valve actuators and retains the factory catalysts and particulate filters. For other versions, check the <Link href="/brands/techart/911?range=exhaust#parts">911 exhaust range</Link>.
      </>,
    },
    {
      question: 'Can I add front lift to a Porsche 911 for steep ramps?',
      answer: <>
        TECHART NoseLift adds about 40 mm of clearance at the front splitter on compatible 992.2 models. {price('techart-noselift-system-for-porsche-911-992-2', '992.2 NoseLift system')}
        Tell us if the car already has factory lift, lowering springs or replacement suspension so we can check compatibility.
      </>,
    },
    {
      question: 'Can you fit my 911 upgrades in Dubai or deliver them across the GCC?',
      answer: <>Yes. <a href="#upgrade-cta">Send your 911 specification</a> and the items you’re considering. We can price installation in Dubai or quote for delivery to your city. For a large rear wing or a GTstreet R kit, we’ll check packing and freight costs before you order.</>,
    },
  ];
}

function cayenneQuestions(price: Example) {
  return [
    {
      question: 'How much does a TECHART MAGNUM kit cost in the UAE?',
      answer: <>
        {price('techart-magnum-aero-kit-for-porsche-cayenne-e3-2', 'Cayenne E3.2 MAGNUM Aero Kit')}
        {price('techart-magnum-sport-aero-kit-for-porsche-cayenne-e3-2', 'MAGNUM Sport Aero Kit')}
        Ask for an itemised quote covering paint, fitting, wheels and any exhaust changes.
      </>,
    },
    {
      question: 'What’s the difference between MAGNUM and MAGNUM Sport?',
      answer: <>
        MAGNUM uses side exhaust outlets. <a href="https://www.techart.de/fileadmin/content/PDF/brochures/09Y991200020_MAGNUM_E3.2_EN_doublepage_lowres.pdf#page=28">MAGNUM Sport</a> uses a centre-exit diffuser and requires a matching muffler sold separately. {price('techart-magnum-center-exit-rear-muffler-for-porsche-cayenne-e3-2', 'MAGNUM centre-exit rear muffler')}
      </>,
    },
    {
      question: 'Will the E3.2 MAGNUM kit fit an E3.1 Cayenne?',
      answer: <>Our MAGNUM kits are listed for the E3.2 facelift. For an earlier car, browse <Link href="/brands/techart/cayenne?generation=e3-1#parts">E3.1 parts</Link> and check the front bumper and rear apron against your factory specification.</>,
    },
    {
      question: 'Are Cayenne SUV and Coupé spoilers interchangeable?',
      answer: <>
        The roof and rear hatch have different profiles. {price('techart-carbon-roof-spoiler-coupe-for-porsche-cayenne-e3-2', 'carbon roof spoiler for the E3.2 Coupé')}
        For the SUV, choose SUV in the body style filter and tell us whether your current spoiler is fixed or active.
      </>,
    },
    {
      question: 'Does my Cayenne need the SportDesign front apron?',
      answer: <>
        TECHART Front Spoiler I for the E3.2 needs the SportDesign front apron. If you have the standard bumper, you can retrofit the apron first. {price('techart-sportdesign-front-apron-retrofit-for-porsche-cayenne-e3-2', 'E3.2 SportDesign front apron retrofit')}
      </>,
    },
    {
      question: 'Are TECHART Cayenne wheels priced individually or as a set?',
      answer: <>
        We sell the 22-inch Formula VI individually. {price('techart-formula-vi-22-inch-forged-wheel-for-porsche-cayenne-e3-1-e3-2', 'Formula VI forged wheel')}
        For a complete set, send the tyre sizes on both axles and tell us whether the car has wider arches.
      </>,
    },
    {
      question: 'What exhaust options are available for the Cayenne E-Hybrid?',
      answer: <>
        For the E3.1 E-Hybrid, choose the TECHART rear muffler ending in 602. For the E3.2 E-Hybrid, the 600 version is listed for racing or export only. Confirm your factory exhaust before ordering. {price('techart-valve-controlled-sport-rear-muffler-for-porsche-cayenne-e3-1-e3-2', 'valve-controlled sport rear muffler range')}
      </>,
    },
    {
      question: 'Do I need approval for a Cayenne widebody conversion in the UAE?',
      answer: <>Speak to your emirate’s licensing authority before fitting wider arches. {article26} requires prior approval for substantial changes to the vehicle’s shape or body, followed by inspection and approval before road use.</>,
    },
    {
      question: 'Can you deliver a MAGNUM kit across the GCC?',
      answer: <>Yes. <a href="#upgrade-cta">Send your delivery city and Cayenne details</a> for a freight estimate. If you prefer installation in Dubai, we can check the workshop schedule, paint finish and wheel fitment alongside supplier availability.</>,
    },
  ];
}

export async function TechartFaq({ model }: { model?: TechartModel }) {
  // Share the grid's catalogue request. Keep every answer useful if an example goes off sale.
  const products = await getCatalog();
  function price(handle: string, name: string) {
    const product = products.find(item => item.handle === handle);
    const minimum = product?.priceRange.minVariantPrice;
    if (!product?.availableForSale || minimum?.currencyCode !== 'AED' ||
        !Number.isFinite(Number(minimum.amount)) || Number(minimum.amount) <= 0) return null;
    return <>The <ShopProductLink handle={handle} prefetch={false}>{name}</ShopProductLink> starts at <MoneyAmount price={minimum} />. </>;
  }
  const questions = model === '911' ? questions911 : model === 'cayenne' ? cayenneQuestions : brandQuestions;
  const subject = model ? 'TECHART Porsche ' + (model === '911' ? '911' : 'Cayenne') : 'TECHART';
  return <FaqSection entries={questions(price)} group="techart-faq" headingId="partner-faq-title"
    enquirySubject={subject} quoteHref="#parts" />;
}
