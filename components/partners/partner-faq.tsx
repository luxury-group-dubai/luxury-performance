import { Plus } from '@/components/icons';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { FaqEnquiryForm } from './faq-enquiry-form';
import { carBrandPath } from '@/lib/shop/routes';
import styles from './partner-faq.module.css';

const questions = {
  'fi-exhaust': [
    {
      question: 'How do I order an FI Exhaust system in Dubai?',
      answer: <>Send our team an <Link href="/contact?programme=FI%20Exhaust">FI Exhaust enquiry</Link> with your vehicle model, year, engine and the sound you have in mind. We can help identify the available system and confirm its configuration, price and availability.</>,
    },
    {
      question: 'How do I confirm an FI Exhaust system fits my car?',
      answer: 'Share your exact model, year, engine, body style and any existing exhaust modifications. We’ll check the fitting requirements and supplied components for the system you’re considering before you order.',
    },
    {
      question: 'How are the exhaust valves controlled?',
      answer: 'The control setup depends on the vehicle and system. Ask us to confirm how the valves operate, which controls are included and whether additional components are needed for your car.',
    },
    {
      question: 'Can you help with FI Exhaust installation in Dubai?',
      answer: 'Yes. Tell us which system you’re considering and what is already fitted to your car. Our team can discuss compatibility, installation options and timing with you.',
    },
    {
      question: 'How do I check FI Exhaust pricing and lead times?',
      answer: 'Ask our team for a quotation for your exact vehicle and configuration. We’ll confirm current availability, the supplied components and the delivery estimate before you place an order.',
    },
  ],
  gintani: [
    {
      question: 'Which cars does Gintani make exhausts for?',
      answer: <>The range above covers selected <Link href={carBrandPath('lamborghini')}>Lamborghini</Link> Aventador, Huracán and Revuelto models, <Link href={carBrandPath('ferrari')}>Ferrari</Link> 812, F12, 488 Pista, F8 and Purosangue models, the <Link href={carBrandPath('mclaren')}>McLaren</Link> 765LT and the <Link href={carBrandPath('porsche')}>Porsche</Link> 992 GT3 and GT3 RS.</>,
    },
    {
      question: 'How do I confirm fitment?',
      answer: <>Check the <Link href="/brands/gintani#parts">Gintani product listing</Link> for your vehicle. Tell our Dubai team your model year, exact trim and any changes to your current exhaust so we can check fitment and what the system includes.</>,
    },
    {
      question: 'Can I choose a valved exhaust?',
      answer: 'Some systems offer valved and non-valved configurations. Tell us how you want the car to sound and we’ll confirm the options and valve controls for your model.',
    },
    {
      question: 'How do I get pricing and a lead time?',
      answer: <>Check the <Link href="/brands/gintani#parts">Gintani shop</Link> for the price, available configurations and stock status of your system. For supplier orders or a specific delivery date, ask our Dubai team to confirm the current lead time and installation options before ordering.</>,
    },
    {
      question: 'Can I use a Gintani exhaust on the road?',
      answer: 'Some systems are intended for closed-course use. Tell us where and how you plan to use the car so we can confirm the manufacturer’s intended use for the exact system.',
    },
  ],
  capristo: [
    {
      question: 'Where can I buy CAPRISTO exhausts in Dubai?',
      answer: <>Browse our <Link href="/brands/capristo#parts">CAPRISTO catalogue</Link> to see exhaust systems and carbon fibre parts for your model. To compare brands, explore our <Link href={carBrandPath('audi')}>Audi upgrades</Link> or <Link href={carBrandPath('ferrari')}>Ferrari upgrades</Link>. Our Dubai team can confirm fitment, pricing and availability.</>,
    },
    {
      question: 'How do I find the right CAPRISTO system for my car?',
      answer: 'Choose your vehicle make and model, then select the generation and version where available. Check the listing for engine, body style and fitment notes. Share your model year and existing modifications if you need help confirming compatibility.',
    },
    {
      question: 'Can I order carbon fibre parts as well as an exhaust?',
      answer: <>Explore <Link href="/brands/capristo?upgrade=body-kits-and-aero#parts">CAPRISTO aerodynamic components</Link> alongside the <Link href="/brands/capristo?upgrade=performance-and-exhausts#parts">exhaust range</Link>. Carbon parts and finishes vary by model; check the supplied components and fitting requirements on each listing.</>,
    },
    {
      question: 'Can you help with CAPRISTO installation in Dubai?',
      answer: 'Tell us your vehicle details and the components you are considering. We can discuss fitting requirements, installation options and timing before you place your order.',
    },
    {
      question: 'Are CAPRISTO parts in stock or special order?',
      answer: 'Check the product listing for stock status. Availability depends on the exact part and specification. Ask our team to confirm current lead times for supplier orders before ordering for a particular date.',
    },
  ],
  techart: [
    {
      question: 'Where can I buy TECHART Porsche parts in Dubai?',
      answer: <>Explore the <Link href="/brands/techart#parts">TECHART shop at Luxury Performance</Link> for Porsche bodywork, carbon fibre parts, wheels, exhausts, suspension and interior upgrades. Start with your 911 or Cayenne, then select its generation, body style and trim. Our Dubai team can help confirm part numbers, availability and installation options.</>,
    },
    {
      question: 'Which Porsche models can I find TECHART parts for?',
      answer: <>Browse TECHART parts for the <Link href="/brands/techart/911">Porsche 911</Link> and <Link href="/brands/techart/cayenne">Cayenne</Link>, then select the correct generation and body style. Availability varies by variant and the upgrade you’re considering.</>,
    },
    {
      question: 'How do I confirm a TECHART part fits my Porsche?',
      answer: 'Check the exact generation, model, body style and any fitment notes on the listing. Share your model year, factory options and existing modifications with us if you need help. Parts marked for fitment confirmation need an additional check before ordering.',
    },
    {
      question: 'Can I order individual parts or a complete TECHART package?',
      answer: 'You can explore individual upgrades or plan a package for your Porsche. Some components require matching parts or specific factory equipment, so ask us to confirm the full requirements for your build.',
    },
    {
      question: 'Can you help with TECHART installation in Dubai?',
      answer: 'Yes. Send us your vehicle details and the parts you have in mind. We’ll discuss compatibility, fitting requirements, installation options and timing.',
    },
    {
      question: 'Are TECHART parts in stock or made to order?',
      answer: 'Check each listing for its stock status. Availability and lead times depend on the part and specification. Contact us to confirm timing for special orders and any painting or finishing required.',
    },
    {
      question: 'What is included with the part I’m ordering?',
      answer: 'Check the listing for the supplied components and finish. Photos may show a car fitted with several upgrades. Ask us to confirm whether painting, fitting hardware or additional components are included in your chosen part.',
    },
  ],
  novitec: [
    {
      question: 'Which cars does NOVITEC support?',
      answer: <>Explore NOVITEC for <Link href="/brands/novitec/ferrari">Ferrari</Link>, <Link href="/brands/novitec/lamborghini">Lamborghini</Link>, <Link href="/brands/novitec/mclaren">McLaren</Link> and <Link href="/brands/novitec/rolls-royce">Rolls-Royce</Link>. Available parts depend on the model, generation and body style. Choose your exact vehicle before ordering.</>,
    },
    {
      question: 'How do I check whether a NOVITEC part fits my car?',
      answer: 'Match the listing to your model, year and variant. Share your current wheels, suspension, bodywork or exhaust setup with us if it affects the part you’re considering.',
    },
    {
      question: 'Can I buy a single part or plan a complete build?',
      answer: <>You can order individual NOVITEC <Link href="/brands/novitec?upgrade=body-kits-and-aero#parts">carbon fibre and body kit components</Link>, <Link href="/brands/novitec?upgrade=performance-and-exhausts#parts">exhausts</Link>, <Link href="/brands/novitec?upgrade=wheels#parts">wheels</Link> or <Link href="/brands/novitec?upgrade=suspension#parts">suspension</Link>. For a complete build, our Dubai team can check component compatibility and discuss the fitting requirements. Parts and finishes vary by vehicle.</>,
    },
    {
      question: 'Can you help with NOVITEC installation in Dubai?',
      answer: 'Yes. Send us your vehicle details and the parts you have in mind. We’ll discuss the fitting requirements, installation options and timing.',
    },
    {
      question: 'How do I check availability and lead times?',
      answer: 'Check the product listing for its stock status. If a part is on special order or you need it by a specific date, ask us to confirm the current lead time before ordering.',
    },
  ],
  valvetronic: [
    {
      question: 'Which Valvetronic exhaust fits my car?',
      answer: <>Start with the <Link href="/brands/valvetronic#parts">Valvetronic Designs catalogue</Link> and select your vehicle make and model. Fitment depends on your exact year, engine and existing exhaust setup. Browse all <Link href={carBrandPath('bmw')}>BMW upgrades</Link> or <Link href={carBrandPath('lamborghini')}>Lamborghini upgrades</Link> to compare exhaust brands for those makes.</>,
    },
    {
      question: 'How do I control the exhaust valves?',
      answer: 'Valve controls vary by system. Some applications use the car’s existing controls, while others use a separate controller. Check the product listing or ask us what’s included for your vehicle.',
    },
    {
      question: 'How will it sound on my car?',
      answer: <>Vehicle, exhaust configuration and recording conditions all affect what you hear. Start with <a href="#hear-the-difference">Hear the difference</a>, then ask us for a comparable setup if cabin sound or drone is a priority.</>,
    },
    {
      question: 'Can you help with Valvetronic installation in Dubai?',
      answer: 'Yes. Tell us which system you’re considering and what’s already fitted. We’ll go over compatibility, fitting requirements and available installation options.',
    },
    {
      question: 'Are Valvetronic exhausts in stock or special order?',
      answer: 'Availability varies by system and specification. Check the listing for stock status and contact us for the current lead time on special orders.',
    },
    {
      question: 'What warranty applies to my Valvetronic system?',
      answer: 'Ask us for the warranty terms for your exact system before ordering. Product coverage and installation workmanship may have separate terms.',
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
