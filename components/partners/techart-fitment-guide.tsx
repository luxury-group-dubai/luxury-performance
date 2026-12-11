import Image from 'next/image';
import Link from 'next/link';
import { ActionArrow } from '@/components/action-arrow';
import { UpgradeQuoteActions } from './upgrade-quote-actions';
import styles from './techart-fitment-guide.module.css';

const models = [
  {
    name: '911',
    href: '/shop/techart/porsche/911',
    photo: '/images/partners/techart-guide-911.webp',
    alt: 'Pale blue TECHART GTstreet R Touring based on the Porsche 911 on a mountain road',
    wordmark: '/brand/porsche-models/911.svg',
    width: 94, height: 25,
    detail: 'Match the generation, variant and body style to your car. Carrera, Turbo, GT3, GT3 RS and S/T parts should not be assumed interchangeable, even within the same generation. Check the product notes and any factory equipment requirements.',
  },
  {
    name: 'Cayenne',
    href: '/shop/techart/porsche/cayenne',
    photo: '/images/partners/techart-guide-cayenne.webp',
    alt: 'Black Porsche Cayenne with the TECHART MAGNUM package parked in front of snow-covered mountains',
    wordmark: '/brand/porsche-models/cayenne.svg',
    width: 245, height: 35,
    detail: 'Confirm the generation and SUV or Coupé body style before choosing parts. A facelift, hybrid powertrain or different factory equipment can change fitting requirements. Parts marked for fitment confirmation need a further compatibility check before ordering.',
  },
];

export function TechartFitmentGuide() {
  return <section className={styles.guide} aria-labelledby="techart-fitment-title">
    <header className={styles.intro}>
      <h2 id="techart-fitment-title">Built around your Porsche</h2>
      <p>Start with an individual carbon detail or plan a specification across bodywork, wheels, exhaust, suspension and interior. The TECHART range differs by model and generation. Choose your model and generation above, then select its variant and body style in the shop to explore matching parts and prices.</p>
    </header>
    <div className={styles.models}>
      {models.map(model => (
        <Link key={model.name} href={model.href} className={styles.modelCard} aria-label={`Shop TECHART ${model.name} parts`}>
          <div className={styles.photo}>
            <Image className={styles.car} src={model.photo} alt={model.alt} fill sizes="(max-width: 700px) 92vw, (min-width: 1710px) 780px, 45vw" />
            <Image className={styles.wordmark} src={model.wordmark} width={model.width} height={model.height} alt="" />
            <span className={`button-squircle ${styles.shopAction}`}>Shop TECHART {model.name} <ActionArrow /></span>
          </div>
          <div className={styles.cardCopy}>
            <h3>TECHART for the Porsche {model.name}</h3>
            <p>{model.detail}</p>
          </div>
        </Link>
      ))}
    </div>
    <div className={styles.planning}>
      <h3 id="plan-your-upgrades">Plan your upgrades in Dubai</h3>
      <p>Our team can help check part numbers and finishes, confirm the supplied components, availability and delivery estimates, and discuss installation options. Tell us which Porsche you drive and the changes you have in mind.</p>
      <UpgradeQuoteActions brandName="TECHART" whatsappMessage="Hi LXP, I’d like a quote for TECHART upgrades for my Porsche." />
    </div>
  </section>;
}
