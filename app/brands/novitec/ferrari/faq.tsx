import { Suspense } from 'react';
import { FaqSection, NovitecPartPrice, novitecWarrantyAndRoadUse } from '@/components/partners/partner-faq';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { ferrariSystems, programmeOptions } from '@/lib/shop/novitec-ferrari-system';
import { supplierVehicleHref } from '@/lib/shop/routes';
import { exhaustRange } from '@/lib/shop/novitec-system';
import type { CatalogProduct } from '@/lib/shop/types';
import { ferrariAdvice } from './guide';
import { programmes } from './programmes';

type Props = { model: string; name: string; body?: string; parts: CatalogProduct[] };

const priceLabels = {
  valved: 'valved exhaust', raceValved: 'valved RACE exhaust', race: 'non-valved RACE exhaust',
  fixed: 'non-valved exhaust', cross: 'centre X-pipe', tips: 'tailpipe set', sport: 'sport catalyst set',
};

// Match the builder's articles to the products listed for this version. In
// particular, a Pista or Speciale price must not represent the standard car.
function examples({ model, body, parts }: Props) {
  const available = new Set(parts.map(p => p.handle));
  if (model === '12cilindri') {
    return exhaustRange.filter(p => (p.code === '70' || p.code === '11') && available.has(p.handle))
      .map(p => ({ handle: p.handle, label: p.code === '70' ? 'valved exhaust for Ferrari tips' : 'valved exhaust for NOVITEC tips' }));
  }
  if (model === '812' && (body === 'competizione' || body === 'competizione_a')) {
    return [
      { handle: 'novitec-xpipe-heat-protected-812', label: priceLabels.cross },
      { handle: 'novitec-sport-cats-opf-heat-812', label: priceLabels.sport },
    ].filter(p => available.has(p.handle));
  }
  const compare = !body && (model === '458' || model === '488');
  const routes = compare
    ? model === '458' ? ['458/italia', '458/speciale'] : ['488/gtb', '488/pista']
    : [body ? model + '/' + body : model === '296' ? '296/gtb' : model];
  const options = routes.flatMap(route => programmeOptions(route).map(option => ({ ...option, route })));
  const prices = new Map<string, string>();
  for (const { handle, kind, route } of options) {
    if (!available.has(handle) || !(kind in priceLabels) || (compare && kind !== 'valved')) continue;
    const label = priceLabels[kind as keyof typeof priceLabels];
    prices.set(handle, compare ? ferrariSystems[route] + ' ' + label : label);
    if (prices.size === 2) break;
  }
  return Array.from(prices, ([handle, label]) => ({ handle, label }));
}

function fitment(model: string, body?: string) {
  if (model === '12cilindri') {
    if (body === 'spider') return {
      question: 'Does the Coupé rear spoiler fit my Spider?',
      answer: 'NOVITEC lists F6 012 25 for the Coupé only. For the Spider, start with the diffuser if you want carbon trim around the exhaust outlets.',
    };
    return {
      question: 'Which 12Cilindri front lip fits my car?',
      answer: 'F6 012 21 has an opening for the front camera. Choose F6 012 31 if your car has no front camera. We can check a photo of the bumper if you’re unsure.',
    };
  }
  if (model === 'gtc4_lusso') return {
    question: 'Can I combine a GTC4Lusso X-pipe with the valved exhaust?',
    answer: 'Yes. On the V12, the X-pipe is a separate centre section. Select it alongside the rear exhaust to compare the combined price.',
  };
  if (model === '458' && body) return {
    question: 'Can I add a front lift when lowering my 458?',
    answer: 'Compare the hydraulic lift and spring set with the springs alone. Confirm whether your car already has factory lift equipment before ordering.',
  };
  if (model === '488' && body) return {
    question: 'What do the two sizes on a 488 wheel set mean?',
    answer: 'The first diameter is for the front axle and the second is for the rear. A 20 / 21 set uses 20-inch front wheels and 21-inch rears. Match the tyres to each axle.',
  };
  const family = programmes[model];
  return { question: family.question, answer: family.fitment };
}

const systemAdvice: Record<string, [string, string]> = {
  '12cilindri': ['Can I keep the original Ferrari exhaust tips?', 'Yes. Choose the valved system for factory tips, F1 012 70. The F1 012 11 and RACE systems take NOVITEC tips. Include the pair when comparing totals.'],
  '296': ['What changes between the valved and RACE exhausts?', 'The valved rear exhaust lets you vary the sound. The 296 RACE system has no flaps, so it cannot use a valve controller.'],
  '458': ['Do I need SWITCHTRONIC for a fixed exhaust?', 'No. SWITCHTRONIC controls exhaust valves. Choose a valved system if you want to adjust the sound.'],
  '488': ['Are sport catalysts included with a 488 rear exhaust?', 'No. The rear exhaust and the pair of sport catalysts are separate items. You can compare the two rear systems before adding catalysts to the total.'],
  '812': ['Can I order an 812 X-pipe without a rear silencer?', 'Yes. The centre X-pipe has its own listing. If a previous owner has changed the exhaust, check the connecting sections with us first.'],
  f8: ['Do the F8 tailpipes change the exhaust sound?', 'The carbon and stainless steel tips change the finish at the bumper. For sound, compare the rear systems with and without valve control.'],
  f12: ['Which part of the F12 exhaust does the X-pipe replace?', 'It replaces the centre section. The rear silencer is a separate choice, so check whether you want to retain your existing valves.'],
  sf90: ['Can I control the valves on an SF90 RACE exhaust?', 'The SF90 RACE rear system has no flaps. Choose the valved rear system if you want adjustable sound, then check the controller options for that configuration.'],
  roma: ['Can I keep the factory rear exhaust on my Roma?', 'Yes. The Roma builder retains the factory rear section. You can select the centre X-pipe, tailpipes and SWITCHTRONIC valve control separately.'],
  purosangue: ['Which spacers fit the ESTESO conversion?', 'NOVITEC lists spacers specifically for the wider ESTESO arches. Send your wheel widths, offsets and tyre sizes so we can check the fit before you order.'],
  amalfi: ['Can I order the Amalfi X-pipe separately?', 'Yes. The centre X-pipe is listed separately from the rear exhaust and tailpipes. Share the reference of any exhaust already on the car to check the connections.'],
  daytona_sp3: ['Can I adjust the sound of the Daytona SP3 exhaust?', 'The NOVITEC rear system has valves. Select it in the builder to see the SWITCHTRONIC control option and its price.'],
  '849_testarossa': ['Does the 849 Testarossa RACE exhaust have valves?', 'The RACE rear system has no flaps. Choose the valved version if you want to control the exhaust note.'],
  gtc4_lusso: ['Does the GTC4Lusso builder cover the V8 T?', 'The exhaust builder covers the V12. Send us the engine details and part number for a separate check on the turbocharged V8 T.'],
};

export function FerrariFaq(props: Props) {
  const { model, name, body, parts } = props;
  const { question, answer } = ferrariAdvice(model, body);
  const [systemQuestion, systemAnswer] = systemAdvice[model];
  const prices = examples(props);
  const from = supplierVehicleHref('novitec', 'ferrari', model, body);
  const hasBuilder = model === '12cilindri' || Object.hasOwn(ferrariSystems, body ? model + '/' + body : model);
  const wheel = parts.find(p => /\bNF12\b/i.test(p.title));
  const entries = [
    { question: 'How much do NOVITEC parts for the Ferrari ' + name + ' cost in the UAE?',
      answer: <><Suspense fallback={null}>{prices.map(p => <NovitecPartPrice key={p.handle} from={from} {...p} />)}</Suspense>
        Check the <a href="#parts">parts list</a> for your preferred finish. Ask for a separate quote for installation or shipping.</> },
    { question, answer },
    fitment(model, body),
    { question: systemQuestion, answer: <>{systemAnswer}{hasBuilder && <> <a href="#build-your-system">Build your system</a> to compare the options.</>}</> },
    wheel ? {
      question: 'Can I order NF12 wheels for the ' + name + ' without tyres?',
      answer: <>Open the <ShopProductLink from={from} handle={wheel.handle} prefetch={false}>NF12 wheel set</ShopProductLink> and check the tyre options for your size and finish. We sell complete sets. If you plan to reuse tyres, send us both front and rear sizes first.</>,
    } : {
      question: 'What should I check before ordering wheel spacers for the ' + name + '?',
      answer: 'Send the wheel widths, offsets and tyre sizes for both axles. Include any suspension changes so we can check arch clearance and the wheel bolts required.',
    },
    { ...novitecWarrantyAndRoadUse[0], question: 'Will NOVITEC parts affect my Ferrari ' + name + ' warranty?' },
    { ...novitecWarrantyAndRoadUse[1], question: 'Is a NOVITEC exhaust for the ' + name + ' road legal in the UAE?' },
    { question: 'Can you arrange installation in Dubai?',
      answer: <>Yes. <a href="#upgrade-cta">Send our Al Quoz team</a> your {name} model year, the parts you want and details of any existing upgrades. We’ll check compatibility and quote for fitting with our UAE partners.</> },
    { question: 'How long does delivery to the UAE or another GCC country take?',
      answer: 'Timing depends on stock, finish and destination. For a special order, we check NOVITEC’s lead time before estimating delivery. Send your city for a quote to the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain or Oman.' },
  ];
  return <FaqSection entries={entries} group="novitec-ferrari-faq" headingId="brand-faq"
    quoteHref="#parts" enquirySubject={'NOVITEC Ferrari ' + name} />;
}
