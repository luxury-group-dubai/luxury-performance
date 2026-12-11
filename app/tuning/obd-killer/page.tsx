import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { ActionArrow } from '@/components/action-arrow';
import { getProduct } from '@/lib/shop/storefront';
import { MoneyAmount } from '@/components/shop/money-amount';
import { defaultSocialImage } from '@/lib/social-images';
import styles from '../tuning.module.css';
import { ObdAddToCart } from './add-to-cart';
import { ProductDetailsTabs } from '@/components/shop/product-details-tabs';
import { ObdProductGallery } from './product-gallery';

const title = 'OBD Killer UAE | Catalyst & OPF Faults | Luxury Performance';
const description = 'Check OBD-Killer PRO fitment in Dubai, UAE for recurring catalyst and OPF/GPF fault codes on compatible Porsche and Lamborghini track cars.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/tuning/obd-killer' },
  openGraph: { title, description, url: '/tuning/obd-killer', type: 'website', images: [defaultSocialImage] },
};

const productHandle = 'obd-killer-pro';
const fitmentEnquiry = '/contact?programme=OBD-Killer+PRO';

const questions = [
  {
    question: 'Does the car need a petrol particulate filter?',
    answer: 'A car without an OPF can also qualify. Fitment depends on the OBD-II connection, the ignition signal and the specific emissions-related code stored by the engine control unit.',
  },
  {
    question: 'Does it work on hybrids and cars with two ECUs?',
    answer: 'On compatible cars, the PRO can monitor a detected second engine control unit. It can also stay active while the ignition is on, including during start-stop operation or electric driving in a hybrid.',
  },
  {
    question: 'Can I leave the module plugged in?',
    answer: 'On a compatible car, the module enters standby when the ignition is off. It also has a battery protection function.',
  },
  {
    question: 'Can I move it to another car?',
    answer: 'Yes, if the other car is compatible. When the module detects a different vehicle identification number (VIN), it resets its learned codes and retains the factory presets.',
  },
  {
    question: 'Does it change engine power or remap the ECU?',
    answer: 'The PRO communicates through the OBD-II port. It leaves the engine software and power settings as they are.',
  },
  {
    question: 'What if the check-engine light keeps coming back?',
    answer: 'Have the vehicle scanned and the cause diagnosed. An immediately recurring or permanent code needs further investigation, even when it first appeared after exhaust work.',
  },
];

export default async function ObdKillerPage() {
  const product = await getProduct(productHandle).catch(() => null);
  const variant = product?.variants.nodes[0];

  return (
    <article className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/tuning">LXP Tuning</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">OBD Killer</span>
      </nav>

      <header className={styles.feature}>
        <div className={styles.featureCopy}>
          <h1>OBD-Killer PRO</h1>
          <p>A plug-in module that clears supported, recurring catalyst and petrol particulate filter (OPF/GPF) fault codes after exhaust work on compatible track cars.</p>
          {product && variant && (
            <div className={styles.offer}>
              <data className={styles.price} value={variant.price.amount}><MoneyAmount price={variant.price} /></data>
              <ObdAddToCart
                handle={product.handle}
                title={product.title}
                variantId={variant.id}
                variantTitle={variant.title}
                availableForSale={variant.availableForSale}
              />
            </div>
          )}
          {variant?.currentlyNotInStock && (
            <p className={styles.useNote}><strong>Special order.</strong> Additional delivery time applies.</p>
          )}
          <p className={styles.useNote}>For motorsport and enclosed private premises only. The manufacturer excludes public-road use.</p>
        </div>
        <ObdProductGallery />
      </header>

      <ProductDetailsTabs className={styles.detailsTabs} label="OBD-Killer PRO details" tabs={[
        { key: 'description', label: 'Description', content: <DescriptionPanel /> },
        { key: 'compatibility', label: 'Compatibility & Fault Codes', content: <CompatibilityPanel /> },
        { key: 'installation', label: 'Installation & FAQ', content: <InstallationPanel /> },
      ]} />
    </article>
  );
}

function DescriptionPanel() {
  return (
    <section className={styles.details} aria-labelledby="how-it-works">
      <div>
        <h2 id="how-it-works">How it works</h2>
        <p>OBD-Killer PRO is a compact module that connects to the car’s on-board diagnostic port. It monitors the engine control unit (ECU) for supported catalyst and petrol particulate filter faults and can clear those codes when they recur intermittently.</p>
        <p>It’s designed for compatible track cars after exhaust work, such as fitting a sport catalyst. It can also monitor a detected second engine ECU, which is useful on some performance and hybrid models. A known fault code and a checked exhaust setup are the starting points for confirming fitment.</p>
      </div>

      <dl className={styles.facts}>
        <div>
          <dt>Factory presets and learned codes</dt>
          <dd>Catalyst monitoring, catalyst efficiency and petrol particulate filter (OPF/GPF) codes are built in. The module can also learn additional compatible emissions-related codes.</dd>
        </div>
        <div>
          <dt>Automatic ignition detection</dt>
          <dd>The PRO uses the car’s ignition signal to switch between operation and standby. The factory presets work without an app or computer.</dd>
        </div>
        <div>
          <dt>Original engine calibration</dt>
          <dd>The module plugs into the existing diagnostic socket. The engine software, mapping and power settings stay as they are.</dd>
        </div>
      </dl>
    </section>
  );
}

function CompatibilityPanel() {
  return (
    <>
      <section className={styles.details} aria-labelledby="fitment">
        <div>
          <h2 id="fitment">Vehicle fitment</h2>
          <p>The manufacturer developed the PRO with these models in mind. Compatibility depends on the exact car, exhaust setup and stored fault codes.</p>
          <ul className={styles.vehicles}>
            <li>Porsche 911 <span>991 and 992</span></li>
            <li>Lamborghini Revuelto</li>
            <li>Lamborghini Temerario</li>
          </ul>
          <p className={styles.fitmentNote}>Fitment requires CAN-based OBD diagnostics, an ignition signal the PRO can read at the OBD-II port, and an engine ECU that allows the relevant intermittent code to be cleared.</p>
        </div>
        <div className={styles.enquiry}>
          <h3>Get a fitment check</h3>
          <p>For fitment support in Dubai, UAE, send your make, model, year and engine, plus what changed in the exhaust. Include the exact stored codes and when the warning appears.</p>
          <Link className={styles.textLink} href={fitmentEnquiry}>Ask our Dubai team <ActionArrow size={15} /></Link>
        </div>
      </section>

      <section className={styles.details} aria-labelledby="fault-codes">
        <div>
          <h2 id="fault-codes">Fault codes and limits</h2>
          <p>The exact code from a diagnostic scan matters more than the dashboard warning alone. Have the cause of the warning checked before considering the module.</p>
        </div>

        <dl className={styles.facts}>
          <div>
            <dt>Catalyst efficiency</dt>
            <dd>P0420 refers to catalyst efficiency below threshold on Bank 1. P0430 refers to Bank 2. A code by itself can’t confirm the underlying cause or module compatibility.</dd>
          </div>
          <div>
            <dt>OPF and GPF monitoring</dt>
            <dd>OPF and GPF are two names for a petrol particulate filter. Share the exact manufacturer-specific code along with the exhaust setup so we can check fitment.</dd>
          </div>
          <div>
            <dt>Faults outside its scope</dt>
            <dd>Permanent emissions codes (Mode 10), faults that reappear immediately and codes from the ABS, airbag or gearbox are outside the PRO’s intended use. Mechanical and electrical faults need diagnosis and repair.</dd>
          </div>
        </dl>
      </section>
    </>
  );
}

function InstallationPanel() {
  return (
    <>
      <section className={styles.details} aria-labelledby="installation">
        <div>
          <h2 id="installation">Installing the PRO</h2>
          <p>Confirm compatibility and resolve any mechanical or electrical faults before connecting the module. The PRO is intended for motorsport and enclosed private premises.</p>
        </div>
        <ol className={styles.installSteps}>
          <li>Turn the vehicle’s ignition off.</li>
          <li>Seat the module fully in the OBD-II port.</li>
          <li>Turn the ignition back on. Once the module connects to the vehicle, it runs automatically using its factory presets.</li>
        </ol>
      </section>

      <section className={styles.details} aria-labelledby="faq">
        <h2 id="faq">Frequently Asked Questions</h2>
        <div className={styles.faq}>
          {questions.map(({ question, answer }) => (
            <details key={question}>
              <summary>
                {question}
                <ChevronDown className={styles.faqChevron} size={17} aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
