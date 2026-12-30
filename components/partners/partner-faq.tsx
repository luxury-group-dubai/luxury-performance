import { Plus } from '@/components/icons';
import Link from 'next/link';
import { Fragment, Suspense, type ReactNode } from 'react';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { getBrowseCatalog } from '@/lib/shop/capristo-catalogue';
import { fiRevuelto } from '@/lib/shop/featured-photos';
import { getCatalog, getProduct } from '@/lib/shop/storefront';
import type { Money, Variant } from '@/lib/shop/types';
import { FaqEnquiryForm } from './faq-enquiry-form';
import { carBrandPath, productHref } from '@/lib/shop/routes';
import styles from './partner-faq.module.css';

const priceExamples = {
  'fi-exhaust': [
    ['fi-exhaust-toyota-mk5-a90-supra-to-sprb58-cbe-tip63114s-2-cab-bt2b-act-bn', 'Toyota GR Supra A90 3.0 valved system'],
    ['fi-exhaust-bmw-g80-m3-g82-m4-bn-g82mpf-cbe-tip70101s-4-cab-btb-2', 'BMW M3 G80 and M4 G82 M Performance system'],
    [fiRevuelto, 'Lamborghini Revuelto Ultra valved muffler'],
  ],
  capristo: [
    ['capristo-bmw-m3-and-m4-g8x-valved-exhaust', 'BMW M3/M4 G8X valved exhaust'],
    ['capristo-porsche-911-992-gt3-complete-exhaust', 'Porsche 911 (992) GT3 complete valved exhaust'],
  ],
  gintani: [
    ['gintani-huracan', 'Lamborghini Huracán rear exhaust'],
    ['gintani-revuelto', 'Lamborghini Revuelto F1 exhaust'],
  ],
} as const;

function validPrice(price?: Money): price is Money {
  return price?.currencyCode === 'AED' && Number.isFinite(Number(price.amount)) && Number(price.amount) > 0;
}

async function PriceExamples({ brand }: { brand: keyof typeof priceExamples }) {
  // Reuse the same cached catalogue as the product grid.
  const products = await (brand === 'capristo' ? getBrowseCatalog() : getCatalog());
  return priceExamples[brand].map(([handle, label]) => {
    const product = products.find(item => item.handle === handle);
    const price = product?.priceRange.minVariantPrice;
    if (!product?.availableForSale || !validPrice(price)) return null;
    return <Fragment key={handle}>The <ShopProductLink handle={handle}>{label}</ShopProductLink> starts at <MoneyAmount price={price} />. </Fragment>;
  });
}

// Catalogue minimums can include paused NOVITEC finishes. Link to the exact
// orderable variant used for each example, as on the product page.
async function PartPrice({ handle, label, variants, from }: {
  from?: string;
  handle: string; label: string;
  variants?: readonly Pick<Variant, 'id' | 'price' | 'availableForSale'>[];
}) {
  // Nested Huracán pages already have a narrower, SKU-checked set.
  if (!variants) {
    const product = await getProduct(handle).catch(() => null);
    if (!product || product.variants.pageInfo.hasNextPage) return null;
    variants = product.variants.nodes;
  }
  const [starting] = variants
    .filter(variant => variant.availableForSale && validPrice(variant.price))
    .sort((a, b) => Number(a.price.amount) - Number(b.price.amount));
  if (!starting) return null;
  const path = productHref(handle, from);
  const href = path + (path.includes('?') ? '&' : '?') + 'variant=' + starting.id.split('/').pop();
  return <>The <ShopProductLink handle={handle} href={href} prefetch={false}>{label}</ShopProductLink> starts at <MoneyAmount price={starting.price} />. </>;
}

export { PartPrice as NovitecPartPrice };

async function RevueltoPrices() {
  const handle = 'lamborghini-revuelto-f1-exhaust-package';
  const product = await getProduct(handle).catch(() => null);
  const labels: Record<string, string> = {
    'LAM.REVU.F1.BR': 'Lamborghini Revuelto rear section',
    'LAM.REVU.F1.FF.BR': 'full Revuelto F1 Race system',
  };
  return product?.variants.nodes.map(({ id, sku, price, availableForSale }) => {
    const label = sku && labels[sku];
    if (!label || !availableForSale || !validPrice(price)) return null;
    return <Fragment key={id}>The <ShopProductLink handle={handle} href={`/products/${handle}?variant=${id.split('/').pop()}`} prefetch={false}>{label}</ShopProductLink> costs <MoneyAmount price={price} />. </Fragment>;
  });
}

async function SvjPrices() {
  const handle = 'gintani-aventador-svj-ultimae';
  const product = await getProduct(handle).catch(() => null);
  const variants = product?.variants.nodes.filter(variant => variant.availableForSale && validPrice(variant.price));
  if (!variants?.length) return <>Ask our team for the current price of the Aventador SVJ exhaust. </>;
  return variants.map(({ id, title, price }) => (
    <Fragment key={id}>
      The <ShopProductLink handle={handle} href={`/products/${handle}?variant=${id.split('/').pop()}`}>{title.toLowerCase()} system</ShopProductLink> costs <MoneyAmount price={price} />.{' '}
    </Fragment>
  ));
}

export const novitecWarrantyAndRoadUse = [
  {
    question: 'Will NOVITEC modifications affect my manufacturer’s warranty?',
    answer: 'They can. Coverage depends on your warranty terms, the modification and the fault you’re claiming for. Before ordering, give your authorised dealer the NOVITEC part number and fitting plan. Ask them to confirm in writing which components or claims the change could affect.',
  },
  {
    question: 'Are NOVITEC exhausts road legal in the UAE?',
    answer: 'It depends on the exact system and vehicle. UAE traffic law prohibits driving a vehicle that makes excessive noise. Under Article 26 of Federal Decree-Law No. 14 of 2024, substantial changes to engine power require prior approval from the licensing authority, then inspection and approval before road use. Check your proposed setup with your emirate’s licensing authority before fitting it.',
  },
] as const;

const questions = {
  'fi-exhaust': [
    {
      question: 'How much does an FI Exhaust system cost in the UAE?',
      answer: <><Suspense fallback={null}><PriceExamples brand="fi-exhaust" /></Suspense>Choose your car in the <a href="#parts">catalogue</a> for current parts prices. Ask for a separate quote for fitting or delivery.</>,
    },
    {
      question: 'Are FI exhausts road legal in the UAE?',
      answer: <>It depends on the car and the exact setup. Closing the valves doesn’t guarantee approval. UAE law prohibits driving a vehicle that makes <a href="https://www.uaelegislation.gov.ae/en/legislations/2598/download#page=5">excessive noise</a>. Under <a href="https://www.uaelegislation.gov.ae/en/legislations/2598/download#page=13">Article 26</a>, substantial changes to engine power require prior approval, then inspection and approval before road use. Check the proposed parts with your emirate’s licensing authority before ordering.</>,
    },
    {
      question: 'Can I keep my factory valve controls or do I need a remote?',
      answer: <>Some FI systems keep the factory valve controls. Others use a separate controller. The <ShopProductLink handle="fi-exhaust-porsche-992-1-carrera-s-gts-turbo-ph-992c-cboe" prefetch={false}>Porsche 911 992.1 system</ShopProductLink>, for example, offers a choice of factory controls or the FI Pro app and remote. Check the control option on the product page before adding a remote.</>,
    },
    {
      question: 'How do I know if I need an OPF or non-OPF exhaust?',
      answer: <>OPF and GPF both refer to a petrol particulate filter. Check your car’s build specification or ask your dealer to confirm it from the VIN. Two cars of the same year can have different exhausts depending on the market. An OPF-compatible kit fits a car with that filter, but the parts list determines whether the filter stays in place.</>,
    },
    {
      question: 'Will an FI downpipe trigger a check engine light?',
      answer: <>It can. <a href="https://www.fi-exhaust.com/web/faq/faq.jsp?lang=en">FI’s technical FAQ</a> says both catless and 200-cell sport catalyst downpipes can trigger a fault on some cars. If you want to keep the factory catalysts, ask us which rear exhaust or cat-back system fits your car.</>,
    },
    {
      question: 'Which exhaust tips fit the BMW M3 G80 and M4 G82?',
      answer: <>Check the rear diffuser first. The <a href="#finishes">M Performance finish selector</a> shows four 101 mm tips in silver, titanium blue, diamond black, gold or carbon fibre. Choose a finish to see the system total. With a standard diffuser, check the <ShopProductLink handle="fi-exhaust-bmw-g80-m3-g82-m4-bn-g82mf-cbe-tip70114s-4-cab-btb-2" prefetch={false}>standard M3 and M4 system</ShopProductLink> instead.</>,
    },
    {
      question: 'What warranty does FI Exhaust offer?',
      answer: <><a href="https://www.fi-exhaust.com/web/faq/faq.jsp?lang=en">FI Exhaust lists a one-year product warranty</a>. Keep your invoice and part number for any claim. Your vehicle warranty is separate. Ask your authorised dealer how the proposed system could affect coverage before fitting it.</>,
    },
    {
      question: 'Where can I buy and install FI Exhaust in Dubai?',
      answer: <>Order through Luxury Performance in Al Quoz. <a href="#upgrade-cta">Send us your vehicle details</a> and the product link. We’ll check the parts against your existing exhaust, confirm stock or supplier lead time and arrange fitting in Dubai.</>,
    },
    {
      question: 'Do you ship FI Exhaust systems to Saudi Arabia and the rest of the GCC?',
      answer: <>Yes. We deliver across the UAE and ship to Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. Send us your city and the system you’ve chosen for a freight quote. For special orders, we’ll confirm supplier lead time and preparation in Dubai separately from courier transit.</>,
    },
  ],
  gintani: [
    {
      question: 'What is a Gintani exhaust?',
      answer: <>Gintani builds hand-welded performance exhausts in California. Each system follows the layout of a specific car. A rear section replaces the last part of the exhaust, while a full system can include the headers that carry exhaust gases away from the engine.</>,
    },
    {
      question: 'How much does a Gintani exhaust cost in the UAE?',
      answer: <><Suspense fallback={null}><PriceExamples brand="gintani" /></Suspense>Choose your car in the <a href="#parts">catalogue</a> to see the price for your model. Ask our Dubai team for a quote including fitting or delivery.</>,
    },
    {
      question: 'Are Gintani exhausts road legal in the UAE?',
      answer: <>It depends on the exact system and vehicle. Gintani specifies track use only for the Aventador SVJ and Ultimae full exhaust. Under <a href="https://uaelegislation.gov.ae/en/legislations/2598/download#page=13">Article 26 of the UAE traffic law</a>, substantial changes to engine power require prior approval, then inspection and approval before road use. Check the proposed exhaust with your emirate’s vehicle licensing authority before installation.</>,
    },
    {
      question: 'Which cars can be fitted with a Gintani exhaust?',
      answer: <>Our range covers selected <Link href={carBrandPath('lamborghini')}>Lamborghini</Link> Aventador, Huracán and Revuelto models, the <Link href={carBrandPath('ferrari')}>Ferrari</Link> 812, F12, 488 Pista, F8 and Purosangue, the <ShopProductLink handle="gintani-mclaren-765lt">McLaren 765LT</ShopProductLink> and the <ShopProductLink handle="gintani-porsche-992-gt3-gt3rs">Porsche 911 GT3 and GT3 RS (992)</ShopProductLink>. Check your exact version in the <a href="#vehicles">vehicle finder</a>.</>,
    },
    {
      question: 'How much does a Gintani exhaust cost for a Lamborghini Aventador SVJ?',
      answer: <><Suspense fallback={null}><SvjPrices /></Suspense>The <ShopProductLink handle="gintani-aventador-svj-ultimae">SVJ and Ultimae full exhaust</ShopProductLink> includes the headers and rear section. Gintani sells ECU tuning separately.</>,
    },
    {
      question: 'How loud is a Gintani F1 exhaust?',
      answer: <>The volume depends on the car, engine speed and valve position. <a href="#gintani-film">Listen to the Aventador SVJ film</a> to hear how the V12 changes pitch under acceleration. A recording can’t tell you the exact decibel level. For a track noise limit, check the measured result for your configuration and the circuit’s test method.</>,
    },
    {
      question: 'What is the difference between valved and non-valved Gintani exhausts?',
      answer: <>A valved system changes the path of exhaust gases so you can vary the sound. A non-valved system has a fixed path. Gintani offers both for the <ShopProductLink handle="gintani-aventador-s">Aventador S</ShopProductLink>, <ShopProductLink handle="gintani-aventador-sv">SV</ShopProductLink> and <ShopProductLink handle="gintani-aventador-svj-ultimae">SVJ and Ultimae</ShopProductLink>. Our team can confirm how the valves work with your car’s controls.</>,
    },
    {
      question: 'Does a Gintani exhaust require an ECU tune?',
      answer: <>It depends on which parts you replace and the software already on the car. Gintani sells the Aventador SVJ tune separately from the exhaust. Send us your model year, existing modifications and the system you’re considering so we can check whether your car needs a calibration.</>,
    },
    {
      question: 'Do you offer installation in Dubai and delivery across the GCC?',
      answer: <>Yes. We can arrange installation in Dubai and delivery across the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. <a href="#upgrade-cta">Send us your vehicle details and delivery city</a> for a quote. For special orders, we’ll check the supplier’s build time as well as shipping time.</>,
    },
  ],
  capristo: [
    {
      question: 'What is a CAPRISTO exhaust and where is it made?',
      answer: 'CAPRISTO makes performance exhausts in Sundern, Germany. Its engineers use 3D scans of the underside of the car to design the pipework for each model. The team then hand-welds the system from heat-resistant stainless steel.',
    },
    {
      question: 'Is Luxury Performance an official CAPRISTO dealer?',
      answer: 'Yes. Luxury Performance is an official CAPRISTO dealer in Dubai. We supply genuine CAPRISTO exhausts, individual components and carbon fibre parts across the UAE and GCC.',
    },
    {
      question: 'How much does a CAPRISTO exhaust cost in the UAE?',
      answer: <><Suspense fallback={null}><PriceExamples brand="capristo" /></Suspense>Choose your car in the <a href="#parts">catalogue</a> to see prices for your model. Check which pipes, catalysts and valve controls the price includes.</>,
    },
    {
      question: 'Are CAPRISTO exhausts road legal in the UAE?',
      answer: 'It depends on the vehicle and the exact exhaust configuration. Excessive noise and emissions can lead to penalties. Under Article 26 of Federal Decree-Law No. 14 of 2024, substantial changes to engine power require prior approval from the licensing authority, followed by inspection and approval before road use. Before fitting an exhaust, check the part number and proposed changes with your emirate’s vehicle licensing authority.',
    },
    {
      question: 'Which CAPRISTO exhaust fits my car?',
      answer: <>Select your make, model and version in the <a href="#parts">vehicle finder</a>. Match the product’s fitment notes to your engine, model year and factory exhaust. Even within one model, cars with and without a petrol particulate filter (OPF or GPF) can require different pipes.</>,
    },
    {
      question: 'How does a CAPRISTO valved exhaust work?',
      answer: 'With the valves closed, more exhaust gas passes through the silencer for a quieter drive. Opening the valves gives the gas a more direct path and the exhaust a stronger note. Depending on the system, the car’s factory controls or a separate CAPRISTO controller operate the valves.',
    },
    {
      question: 'Can I order individual parts or a complete exhaust system?',
      answer: 'Both options are available, depending on your car. You can order a rear silencer, midpipes or downpipes separately. On supported models, Build Your System lets you keep selected factory parts, compare compatible upgrades and review the total before adding the system to your cart.',
    },
    {
      question: 'Does CAPRISTO manufacture carbon fibre parts?',
      answer: <>Yes. CAPRISTO makes <Link href="/brands/capristo?upgrade=body-kits-and-aero#parts">carbon fibre components</Link> including rear diffusers, spoilers and engine covers. Check the bumper or body style in the listing and whether the part replaces a factory panel or fits over it.</>,
    },
    {
      question: 'Do you offer installation in Dubai and delivery across the GCC?',
      answer: 'We can help arrange fitting in Dubai and delivery across the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. Send your vehicle details, part number and delivery city for fitting options, shipping costs and timing. For special orders, allow for supplier lead time as well as transit.',
    },
  ],
  novitec: [
    {
      question: 'What is NOVITEC and where is it from?',
      answer: <><Link href="/news/novitec-at-luxury-performance">NOVITEC</Link> is a German tuning company. It develops model-specific upgrades, from valved exhausts and lowering springs to carbon fibre widebody conversions.</>,
    },
    {
      question: 'Where can I buy genuine NOVITEC parts in the UAE?',
      answer: <>You can order genuine NOVITEC parts from Luxury Performance in Dubai. Choose your car in the <a href="#parts">catalogue</a> to see prices and stock status. For a special order, <a href="#upgrade-cta">ask our team</a> to confirm the supplier lead time before you buy.</>,
    },
    {
      question: 'How much does a NOVITEC exhaust cost?',
      answer: <><Suspense fallback={null}>
        <PartPrice handle="novitec-ferrari-12cilindri-f1-012-70" label="Ferrari 12Cilindri valved exhaust" />
        <PartPrice handle="novitec-power-optimized-exhaust-system-with-flap-regulation-stainless-steel-heat-protected-revuelto" label="Lamborghini Revuelto valved exhaust" />
      </Suspense>Prices depend on the car, finish and components you choose. Check the <a href="#parts">parts for your model</a> and ask for a separate fitting quote.</>,
    },
    {
      question: 'Which cars does NOVITEC make parts for?',
      answer: <>Our catalogue covers <Link href="/brands/novitec/ferrari">Ferrari</Link>, <Link href="/brands/novitec/lamborghini">Lamborghini</Link>, <Link href="/brands/novitec/mclaren">McLaren</Link> and <Link href="/brands/novitec/rolls-royce">Rolls-Royce by SPOFEC</Link>. Select your model and version to check which parts fit your car.</>,
    },
    {
      question: 'What is NOVITEC N-LARGO and how limited is it?',
      answer: <>N-LARGO is NOVITEC’s limited-run widebody programme. Each model has its own production limit. For example, NOVITEC limited the Ferrari F8 Spider N-LARGO to 15 cars worldwide. Explore the <Link href="/news/novitec-ferrari-12cilindri-n-largo">12Cilindri N-LARGO</Link> to see how the wider carbon fibre bodywork changes the wheel fitment.</>,
    },
    ...novitecWarrantyAndRoadUse,
    {
      question: 'Can you install NOVITEC parts in Dubai?',
      answer: <>We can help arrange installation in Dubai. <a href="#upgrade-cta">Send our team</a> your model, year, part number and details of any existing upgrades so we can check compatibility, fitting costs and timing.</>,
    },
    {
      question: 'Do you ship NOVITEC parts across the GCC?',
      answer: <>Yes. We deliver across the UAE and ship to Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. Share your delivery city and the parts you want for a shipping quote. For special orders, we’ll check supplier lead time as well as transit time.</>,
    },
  ],
  valvetronic: [
    {
      question: 'How much does a Valvetronic exhaust cost in the UAE?',
      answer: <><Suspense fallback={null}>
        <PartPrice handle="bmw-f90-m5-valved-exhaust" label="BMW F90 M5 valved sport exhaust" />
        <RevueltoPrices />
      </Suspense>Choose your car in the <a href="#parts">catalogue</a> to see current prices. Ask us for a quote including fitting and delivery.</>,
    },
    {
      question: 'Are Valvetronic exhausts legal in Dubai and the UAE?',
      answer: <>It depends on the car and the exact system. Closing the valves alone doesn’t make an exhaust road legal. UAE traffic law prohibits driving a vehicle that makes <a href="https://www.uaelegislation.gov.ae/en/legislations/2598/download#page=5">excessive noise</a>. Under <a href="https://uaelegislation.gov.ae/en/legislations/2598/download#page=13">Article 26</a>, substantial changes to engine power require prior approval from the licensing authority, then inspection and approval before road use. Check the proposed setup with your emirate’s licensing authority before fitting it.</>,
    },
    {
      question: 'How does a Valvetronic exhaust work?',
      answer: <>A valve changes the route exhaust gases take through the system. Closing the valve directs gases through a quieter path in the silencer. Opening it gives the gases a more direct path and the engine a louder note. Use the slider to <a href="#exhaust-comparison">compare the stock and Valvetronic exhausts on a BMW M3</a>.</>,
    },
    {
      question: 'Is Valvetronic Designs a good exhaust brand?',
      answer: <>It’s a good choice if you want control over how your car sounds. Check the exact system, though. On the Audi R8, the <ShopProductLink handle="audi-r8-valved-exhaust-system">valved exhaust</ShopProductLink> lets you switch between settings, while the <ShopProductLink handle="audi-r8-true-f1-exhaust-system">True F1 system</ShopProductLink> has no valves to close for a quieter drive.</>,
    },
    {
      question: 'Can a Valvetronic exhaust damage my engine?',
      answer: 'An incorrect fit or a setup that conflicts with your engine calibration can cause problems. A cat-back system replaces the exhaust after the catalytic converters. If you’re also changing downpipes or catalysts, have a specialist check the sensors, heat shielding and any tuning requirements for your engine before installation.',
    },
    {
      question: 'How loud is a Valvetronic exhaust with the valves closed?',
      answer: <>It’s usually quieter than with the valves open. How close it sounds to stock depends on the engine, downpipes and silencers. Listen to the <Link href="/news/valvetronic-huracan-valved-exhaust">Huracán STO in both settings</Link> or explore <a href="#hear-the-difference">Hear the Difference</a> for other cars. An exterior recording can’t tell you the decibel level or how much drone you’ll hear inside.</>,
    },
    {
      question: 'Can I control the exhaust using my factory driving modes or a remote?',
      answer: <>Some systems support both. For example, the <ShopProductLink handle="bmw-f90-m5-valved-exhaust">BMW F90 M5 exhaust</ShopProductLink> can use the car’s factory valve controls or a separate remote. Tell us your model year and how you want to switch the valves so we can confirm which controller or wiring harness you need.</>,
    },
    {
      question: 'Will a Valvetronic exhaust affect my manufacturer’s warranty?',
      answer: <>It can. Your carmaker’s terms and the fault you’re claiming for matter. Ask your authorised dealer to confirm coverage in writing for the exact parts and fitting plan. The separate <a href="https://valvetronic.com/policies/refund-policy">Valvetronic Designs warranty</a> covers manufacturing defects for the original buyer. It includes three years for mufflers and resonators and one year for mechanical valves, electronic remotes and controllers, subject to exclusions.</>,
    },
    {
      question: 'Where can I buy and install a Valvetronic exhaust in the UAE or GCC?',
      answer: <>Buy through Luxury Performance online or <Link href="/contact?programme=Valvetronic%20Designs">contact our Dubai team</Link> to arrange fitting in Dubai. We deliver across the UAE and ship to Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. Send your model, year, engine and city so we can confirm fitment, stock and shipping costs. For special orders, we’ll check supplier lead time as well as delivery time.</>,
    },
  ],
};

const homeQuestions = [
  {
    question: 'How do I find parts for my car?',
    answer: <>Start with <Link href="/vehicles">your car brand</Link>, then choose your model. Where a model has several versions, select your generation and body style to narrow down the parts.</>,
  },
  {
    question: 'How can I check that a part will fit?',
    answer: 'Check the fitment notes on the product page. If you’re unsure, send us the part number or product link along with your model year, trim and any modifications. We can check compatibility before you order.',
  },
  {
    question: 'Which parts are in stock, and what can I special order?',
    answer: <>Browse <Link href="/in-stock">in-stock parts</Link> for current availability. For a special order, tell us the part and finish you want so we can confirm the supplier’s price and estimated lead time.</>,
  },
  {
    question: 'Can I order a complete upgrade package?',
    answer: 'Yes. Tell us what you drive, what’s already fitted and what you’d like to change. We’ll check which parts work together and confirm pricing and lead times for the full package.',
  },
  {
    question: 'Can you help with installation in Dubai?',
    answer: <>Yes. Share the part you’re considering and what’s already fitted to your car. Our <Link href="/contact">Al Quoz team</Link> can check whether it needs extra hardware or finishing and discuss fitting options and timing.</>,
  },
  {
    question: 'Can you deliver within the UAE or to another GCC country?',
    answer: 'Send us the part number or product link and your delivery city and country. We’ll check shipping options for that item and confirm the cost and estimated delivery time for your address.',
  },
];

type FaqSectionProps = {
  entries: readonly { question: string; answer: ReactNode }[];
  group: string;
  headingId: string;
  enquirySubject?: string;
  quoteHref?: string;
};

export function FaqSection({ entries, group, headingId, enquirySubject, quoteHref }: FaqSectionProps) {
  return (
    <section id="faq" className={styles.section} data-combined={quoteHref ? true : undefined} aria-labelledby={headingId}>
      <div className={styles.intro}>
        <h2 id={headingId}>Frequently asked questions</h2>
        <div className={styles.questions}>
          {entries.map(({ question, answer }) => (
            <details key={question} name={group} className={styles.item}>
              <summary>
                <span>{question}</span>
                <span className={styles.toggle} aria-hidden="true"><Plus size={16} /></span>
              </summary>
              <div className={styles.answer}><p>{answer}</p></div>
            </details>
          ))}
        </div>
      </div>
      <FaqEnquiryForm subject={enquirySubject} quoteHref={quoteHref} />
    </section>
  );
}

export function PartnerFaq({ brand, brandName, quoteHref }: {
  brand: keyof typeof questions; brandName: string; quoteHref: string;
}) {
  return <FaqSection entries={questions[brand]} group={`${brand}-faq`} headingId="partner-faq-title" enquirySubject={brandName}
    quoteHref={quoteHref} />;
}

export function HomeFaq() {
  return <FaqSection entries={homeQuestions} group="home-faq" headingId="home-faq-title" quoteHref="/shop" />;
}
