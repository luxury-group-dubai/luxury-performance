import { Suspense, type ReactNode } from 'react';
import { FaqSection, NovitecPartPrice, novitecWarrantyAndRoadUse } from '@/components/partners/partner-faq';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { lamborghiniOptions } from '@/lib/shop/novitec-lamborghini-system';
import { mcLarenSpofecSystem } from '@/lib/shop/novitec-mclaren-spofec-system';
import type { CatalogProduct } from '@/lib/shop/types';
import type { Programme } from './programme-page';
import { supportsSystem } from './system';

type Props = { page: Programme; products: CatalogProduct[]; versionLinks: ReactNode[] };

// Identify the example car when the family includes different exhaust programmes.
const exampleVersions: Record<string, [string, string]> = {
  aventador: ['svj', 'SVJ Coupé'], huracan: ['evo', 'EVO'], urus: ['se', 'SE'], ghost: ['ii', 'Ghost II'],
};

function examples({ page, products }: Props) {
  const { model, body, submodel, make, marque } = page;
  const [example, prefix] = (!body && exampleVersions[model]) || [body, ''];
  const route = [model, example, submodel].filter(Boolean).join('/');
  const options = make === 'lamborghini' ? lamborghiniOptions(route) : mcLarenSpofecSystem(marque, route)?.options;
  const listed = products.filter(p => p.availableForSale);
  const rear = options?.find(o => o.group === 'rear' && listed.some(p => p.handle === o.handle));
  const prices: { handle: string; label: string }[] = [];
  const sv = model === 'aventador' && (body === 'sv' || body === 'sv_roadster');
  if (rear) {
    const label = rear.kind === 'gtr' ? 'RACE GTR exhaust' : rear.kind === 'race' ? 'RACE exhaust'
      : rear.kind === 'withCats' ? 'valved exhaust with sport catalysts' : 'valved exhaust';
    prices.push({ handle: rear.handle, label: [prefix, label].filter(Boolean).join(' ') });
  } else if (sv) {
    const intake = listed.find(p => p.handle === 'novitec-lamborghini-aventador-l6-111-77');
    if (intake) prices.push({ handle: intake.handle, label: 'extended side intake' });
  } else {
    const suspension = listed.find(p => /sport spring|can.tronic|lowering kit/i.test(p.title));
    if (suspension) prices.push({ handle: suspension.handle, label: /sport spring/i.test(suspension.title) ? 'sport spring set'
      : /lowering kit/i.test(suspension.title) ? 'lowering kit' : 'CAN-Tronic suspension module' });
  }
  const design = { lamborghini: 'NL5', mclaren: 'MC3', rolls_royce: 'SP3' }[make];
  const wheel = listed.find(p => p.title.includes(design) && /wheel/i.test(p.title));
  if (wheel) {
    const application = page.versions.length && !page.versions.every(v => v.parts.some(p => p.id === wheel.id))
      ? page.versions.find(v => v.parts.some(p => p.id === wheel.id))?.option.name : undefined;
    prices.push({ handle: wheel.handle, label: design + ' wheel set' + (application ? ' for the ' + application : '') });
  } else if (model === 'urus' && body === 'original') {
    const kit = listed.find(p => p.handle === 'l6-333-00');
    if (kit) prices.push({ handle: kit.handle, label: 'ESTESO widebody kit' });
  }
  return { prices, design, wheel };
}

function fitment({ page, versionLinks }: Props) {
  const { name, submodel, guide, versions } = page;
  if (versions.length) return {
    question: 'Can I order parts from the combined ' + name + ' catalogue?',
    answer: <>Yes. Check the versions listed on each product. For a shorter list, choose the {versionLinks}. If a part has several options, match the reference to your car before ordering.</>,
  };
  if (versionLinks.length) return {
    question: 'How do I find the right parts for my ' + page.designation + '?',
    answer: <>Compare the listings for the {versionLinks}. Match the body style and drivetrain to your car to see the relevant part numbers.</>,
  };
  if (submodel) return {
    question: 'Can I use the same carbon parts on the Coupé and Spyder?',
    answer: <>Some parts fit both. {submodel.includes('spyder')
      ? 'Check the folding roof and rear deck before ordering any upper bodywork.'
      : 'Check the fixed roof and the intake surrounds behind the doors.'} This list matches the {name}. Send us a photo if the panels have changed.</>,
  };
  return { question: 'What should I check before ordering parts for my ' + name + '?', answer: guide };
}

function configuration(page: Programme, hasSystem: boolean) {
  const { model, body, name, make, brand } = page;
  if (model === 'aventador' && (body === 'sv' || body === 'sv_roadster')) return {
    question: 'Which wheel mounting do I need for the ' + name + '?',
    answer: 'Look for the centre-lock wheel sets listed for the SV. Send a close-up of the hub if you’re unsure. A centre-lock look wheel uses a different mounting arrangement.',
  };
  if (!hasSystem) return make === 'rolls_royce' ? {
    question: 'Can I lower my ' + name + ' with SPOFEC wheels?',
    answer: 'Check the suspension and wheel specifications together. Share the current ride height, tyre sizes and wheel offsets so we can check the clearance before quoting the parts.',
  } : {
    question: 'Do I need a complete suspension kit to lower my ' + name + '?',
    answer: 'Sport springs are available separately. Tell us about any factory lift system or replacement dampers so we can check the spring reference before ordering.',
  };
  const advice = make === 'mclaren' ? {
    question: 'What else do I need with the ' + name + ' RACE' + (model === 'senna' ? ' GTR' : '') + ' exhaust?',
    answer: model === '750s' ? 'The RACE system requires NOVITEC tailpipes. Choose a metal or carbon-covered set to see the combined price.'
      : model === 'artura' || model === '765lt' ? 'The rear system, tailpipe sets and sport catalysts have separate prices. Compare metal and carbon-covered outlets before choosing the finish.'
      : 'Check the existing catalysts and any engine software changes first. The builder lists the rear exhaust and catalyst options separately.',
  } : model === 'temerario' ? {
    question: 'Can I control the valves on the Temerario RACE exhaust?',
    answer: 'Choose the valved RACE system if you want SWITCHTRONIC control. The fixed RACE version has no valves.',
  } : model === 'ghost' ? {
    question: 'Which Ghost exhausts can I configure?',
    answer: 'The builder covers the second-generation Ghost II and its Series II update. Choose valved or non-valved, then match the outlets to the rear bumper.',
  } : model === 'urus' && (!body || body === 'se') ? {
    question: 'Can I combine the Urus SE valved exhaust with an X-pipe?',
    answer: 'Yes. Select the SE rear system and add the centre X-pipe. Check the tailpipe finish and sport catalyst options before reviewing the total.',
  } : model === 'urus' ? {
    question: 'Is the Urus RACE exhaust valved?',
    answer: 'Yes. This RACE rear system has valves. A fixed, non-valved system is also available. Check the centre X-pipe and 70 mm Y-pipe separately.',
  } : {
    question: 'What’s the difference between the valved and RACE exhausts for the ' + name + '?',
    answer: (!body && model === 'aventador' ? 'For the SVJ and Ultimae, ' : !body && model === 'huracan' ? 'For the EVO, Performante, STO, Tecnica and Sterrato, ' : 'With ' + brand + ', ')
      + 'the valved system lets you control the exhaust note. The RACE system has no valves, so it can’t use SWITCHTRONIC.',
  };
  return { ...advice, answer: <>{advice.answer} <a href="#build-your-system">Build your system</a> to compare prices.</> };
}

export function ProgrammeFaq(props: Props) {
  const { page } = props;
  const { brand, marque, model, body, submodel, designation, make } = page;
  const car = marque + ' ' + designation;
  const hasSystem = supportsSystem({ marque, model, body: [body, submodel].filter(Boolean).join('/') });
  const { prices, design, wheel } = examples(props);
  const entries = [
    { question: 'How much do ' + brand + ' parts for the ' + car + ' cost in the UAE?',
      answer: <><Suspense fallback={null}>{prices.map(p =>
        <NovitecPartPrice key={p.handle} {...p} variants={page.exact?.[p.handle]} />)}</Suspense>
        Check the <a href="#parts">parts list</a> for your version and finish. Ask for a separate quote for fitting or shipping.</> },
    { question: page.question, answer: page.answer },
    fitment(props),
    configuration(page, hasSystem),
    wheel ? { question: 'Can I order ' + design + ' wheels for the ' + designation + ' without tyres?',
      answer: <>Open the <ShopProductLink handle={wheel.handle} prefetch={false}>{design} wheel set</ShopProductLink> and check the tyre options for your size and finish. If you plan to reuse tyres, send us the front and rear sizes first.</> }
      : model === 'urus' && body === 'original' ? { question: 'Can I keep the tow bar when changing the Urus rear diffuser?',
        answer: 'Choose the rear diffuser listed for cars with a tow bar. The version without a tow bar has a different part number.' }
      : { question: 'Can I order individual parts for the ' + designation + '?', answer: 'Yes. Check the contents of each listing and send us the references if you’d like to combine several parts.' },
    { ...novitecWarrantyAndRoadUse[0], question: 'Will ' + brand + ' parts affect my ' + car + ' warranty?' },
    hasSystem ? { ...novitecWarrantyAndRoadUse[1], question: 'Is a ' + brand + ' exhaust for the ' + designation + ' road legal in the UAE?' }
      : { question: 'Do I need approval to modify my ' + designation + ' in the UAE?',
        answer: <>Check your plans with your emirate’s licensing authority before fitting parts. Under <a href="https://uaelegislation.gov.ae/en/legislations/2598/download#page=13">Article 26 of the UAE traffic law</a>, substantial changes to the car’s shape, chassis, body, power or colour need approval in advance. The authority must inspect and approve those changes before road use.</> },
    { question: 'Can you arrange installation in Dubai?',
      answer: <>Yes. <a href="#upgrade-cta">Send our Al Quoz team</a> your {designation} model year, current modifications and the parts you want. We’ll check compatibility and quote for fitting with our UAE partners.</> },
    { question: 'How long does delivery to the UAE or another GCC country take?',
      answer: 'Timing depends on stock, finish and destination. For a special order, we check ' + brand + '’s lead time before estimating delivery. Send your city for a quote to the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain or Oman.' },
  ];
  return <FaqSection entries={entries} group={'novitec-' + make + '-faq'} headingId="brand-faq"
    quoteHref="#parts" enquirySubject={brand + ' ' + car} />;
}
