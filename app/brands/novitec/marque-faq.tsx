import Link from 'next/link';
import { Suspense } from 'react';
import { FaqSection, NovitecPartPrice, novitecWarrantyAndRoadUse } from '@/components/partners/partner-faq';

const questions = {
  ferrari: [
    {
      question: 'What is a NOVITEC Ferrari?',
      answer: <>It’s a Ferrari fitted with upgrades developed by NOVITEC. You can order individual components such as an exhaust or a set of forged wheels. A limited-run <Link href="/news/novitec-ferrari-12cilindri-n-largo">N-LARGO conversion</Link> also changes the width and shape of the bodywork.</>,
    },
    {
      question: 'How much do NOVITEC upgrades for a Ferrari SF90 cost?',
      answer: <><Suspense fallback={null}>
        <NovitecPartPrice handle="novitec-frontspoiler-lip-visible-carbon-sf90" label="SF90 carbon fibre front spoiler lip" />
        <NovitecPartPrice handle="novitec-exhaust-system-with-flap-regulation-stainless-steel-heat-protected-sf90" label="SF90 valved exhaust" />
      </Suspense>Prices vary by part and finish. Choose your <Link href="/brands/novitec/ferrari/sf90">SF90 version</Link> to compare options and request a fitted price.</>,
    },
    {
      question: 'Can I keep my Ferrari 12Cilindri exhaust tips?',
      answer: <>Yes. In <Link href="/brands/novitec/ferrari/12cilindri/coupe#build-your-system">Build Your System</Link>, choose the valved rear exhaust for Ferrari tips. The RACE system requires NOVITEC tailpipes. Check the total with your preferred finish before ordering.</>,
    },
    {
      question: 'What does the Purosangue ESTESO kit change?',
      answer: <>The <Link href="/brands/novitec/ferrari/purosangue">Purosangue ESTESO</Link> wheel arch extensions add 6 cm to the car’s overall width. Tell us which wheels you have so we can check the offsets and whether the conversion needs spacers.</>,
    },
    {
      question: 'Do the 12Cilindri Coupé and Spider use the same carbon parts?',
      answer: <>Some parts fit both cars. Compare the <Link href="/brands/novitec/ferrari/12cilindri/coupe">Coupé</Link> and <Link href="/brands/novitec/ferrari/12cilindri/spider">Spider</Link> listings by part number. For a front spoiler, also check whether your car has the factory front camera.</>,
    },
    {
      question: 'Can I buy NOVITEC NF12 wheels for my Ferrari without tyres?',
      answer: <>Yes, where the listing offers that option. Choose the wheel set for your model, then select the size, finish and tyre option. Check the front and rear specifications against your existing tyres before reusing them.</>,
    },
  ],
  lamborghini: [
    {
      question: 'Which Lamborghini models can I upgrade with NOVITEC?',
      answer: <>Choose your <a href="#models">Lamborghini model</a> to see the range for the Revuelto, Temerario, Huracán, Aventador or Urus. Select the exact version before comparing exhausts, wheels or bodywork.</>,
    },
    {
      question: 'How much does a NOVITEC Lamborghini exhaust cost?',
      answer: <><Suspense fallback={null}>
        <NovitecPartPrice handle="novitec-power-optimized-exhaust-system-with-flap-regulation-stainless-steel-heat-protected-revuelto" label="Revuelto valved exhaust" />
        <NovitecPartPrice handle="novitec-lamborghini-urus-l1-333-71" label="Urus SE valved exhaust" />
      </Suspense>Check your chosen finish and any additional tailpipes or controllers before requesting a fitting quote.</>,
    },
    {
      question: 'What is the difference between the Revuelto valved and RACE exhausts?',
      answer: <>The valved system uses exhaust flaps to vary the sound. The RACE rear exhaust has no flaps. Compare the two in the <Link href="/brands/novitec/lamborghini/revuelto#build-your-system">Revuelto exhaust builder</Link> before choosing tailpipes and finishes.</>,
    },
    {
      question: 'Will an Urus Performante ESTESO kit fit my Urus SE?',
      answer: <>NOVITEC lists a separate <Link href="/brands/novitec/lamborghini/urus/se">Urus SE</Link> kit. The ESTESO kit for the Urus S and Performante carries reference L6 333 05. Check the version and bumper design before ordering.</>,
    },
    {
      question: 'How do I find NOVITEC parts for my Huracán EVO?',
      answer: <>Open the <Link href="/brands/novitec/lamborghini/huracan/evo">Huracán EVO catalogue</Link> and match the Coupé or Spyder body to your car. Then choose rear-wheel drive or all-wheel drive to see the relevant parts.</>,
    },
    {
      question: 'Can I order Lamborghini carbon fibre parts individually?',
      answer: <>Yes. For example, you can order a <Link href="/products/novitec-frontspoiler-attachment-revuelto">Revuelto front spoiler lip</Link> on its own. For an ESTESO build, check whether each add-on requires the wider arches or matching panels.</>,
    },
  ],
  mclaren: [
    {
      question: 'Which McLaren models does NOVITEC make parts for?',
      answer: <>The <a href="#models">McLaren range</a> includes the 570S, 600LT, 720S, 750S, 765LT, Artura, GT and Senna. Choose your model and body style to compare exhausts, carbon fibre parts, wheels and suspension.</>,
    },
    {
      question: 'How much does a NOVITEC exhaust cost for a McLaren?',
      answer: <><Suspense fallback={null}>
        <NovitecPartPrice handle="novitec-mclaren-720s-c1-720-20" label="720S RACE exhaust" />
        <NovitecPartPrice handle="novitec-exhaust-system-race-stainless-mclaren-750s" label="750S RACE exhaust" />
      </Suspense>Use the <Link href="/brands/novitec/mclaren/750s/coupe#build-your-system">750S Coupé builder</Link> to compare finishes and see the total with additional components.</>,
    },
    {
      question: 'Can I buy a NOVITEC body kit for the McLaren 570S?',
      answer: <>You can build a package from individual <Link href="/brands/novitec/mclaren/570s">570S components</Link>, starting with the <Link href="/products/novitec-mclaren-570s-c6-570-10">front spoiler lip</Link>. Tell us whether you have a Coupé or Spider so we can check which pieces fit together.</>,
    },
    {
      question: 'Do the 750S Coupé and Spider use the same side air intakes?',
      answer: <>No. NOVITEC lists the ten-piece set C6 750 64 for the <Link href="/brands/novitec/mclaren/750s/coupe">750S Coupé</Link> and the six-piece set C6 750 84 for the <Link href="/brands/novitec/mclaren/750s/spider">750S Spider</Link>.</>,
    },
    {
      question: 'Will NOVITEC 720S parts fit my 765LT?',
      answer: <>Only where the listing covers both cars. For example, NOVITEC lists the same <Link href="/products/novitec-mclaren-720s-c6-720-52">Coupé side air intakes</Link> for both models. Check the <Link href="/brands/novitec/mclaren/765lt">765LT catalogue</Link> separately for exhausts and suspension.</>,
    },
    {
      question: 'Can I order McLaren wheels without tyres?',
      answer: 'Yes. We sell NOVITEC wheels as complete sets. Choose Without Tyres where available and confirm the front and rear dimensions before ordering. The selected finish can also affect the price.',
    },
  ],
  rolls_royce: [
    {
      question: 'Is SPOFEC part of NOVITEC?',
      answer: <>Yes. SPOFEC is the NOVITEC division dedicated to Rolls-Royce. Its <a href="#models">model range</a> includes the Cullinan, Ghost, Phantom, Spectre, Dawn and Wraith.</>,
    },
    {
      question: 'How much does a SPOFEC Cullinan OVERDOSE kit cost?',
      answer: <><Suspense fallback={null}>
        <NovitecPartPrice handle="spofec-overdose-s2-widebody-kit-rolls-royce-cullinan-series-ii" label="Cullinan Series II OVERDOSE S2 kit" />
        <NovitecPartPrice handle="spofec-cullinan-series-ii-r4-333-15" label="Cullinan Series II SP3 wheel set" />
      </Suspense>Ask for an itemised quote covering your chosen bodywork, wheels, paint and installation.</>,
    },
    {
      question: 'Which OVERDOSE kit fits my Rolls-Royce Cullinan?',
      answer: <>Choose between OVERDOSE and OVERDOSE S for the <Link href="/brands/novitec/rolls-royce/cullinan/series-i">Cullinan Series I</Link>. The <Link href="/brands/novitec/rolls-royce/cullinan/series-ii">Series II</Link> uses OVERDOSE S2. Confirm the series before selecting bumper or arch components.</>,
    },
    {
      question: 'Is the Ghost Series II the same as the Ghost II?',
      answer: <>No. Ghost Series II refers to the updated first generation. Ghost II is the second generation, which also has a Series II update. Match the generation and wheelbase in the <Link href="/brands/novitec/rolls-royce/ghost">Ghost catalogue</Link> before ordering bodywork.</>,
    },
    {
      question: 'What SPOFEC upgrades are available for the electric Spectre?',
      answer: <>The <Link href="/brands/novitec/rolls-royce/spectre">Spectre range</Link> includes a carbon fibre front lip, side panels, rear diffuser fins, wheel sets and a lowering kit. You can order the carbon pieces separately.</>,
    },
    {
      question: 'Can I change the exhaust sound on a Cullinan?',
      answer: <>SPOFEC offers a valved exhaust and a RACE system without valves. In the <Link href="/brands/novitec/rolls-royce/cullinan/series-ii#build-your-system">Cullinan Series II builder</Link>, choose the rear exhaust first to see which controls are compatible.</>,
    },
  ],
};

export function MarqueFaq({ make, name }: { make: keyof typeof questions; name: string }) {
  const brand = make === 'rolls_royce' ? 'SPOFEC' : 'NOVITEC';
  const entries = [
    ...questions[make],
    { ...novitecWarrantyAndRoadUse[0], question: `Will ${brand} upgrades affect my ${name} warranty?` },
    { ...novitecWarrantyAndRoadUse[1], question: `Are ${brand} exhausts for ${name} road legal in the UAE?` },
    {
      question: `Can you arrange fitting in Dubai or ship ${brand} parts across the GCC?`,
      answer: <>Yes. <a href="#upgrade-cta">Send our Dubai team</a> your {name} model, year, part numbers and delivery city. We’ll check fitment and quote for installation or shipping across the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. Special orders also depend on supplier lead time.</>,
    },
  ];
  return <FaqSection entries={entries} group={'novitec-' + make + '-faq'} headingId="partner-faq-title"
    enquirySubject={'NOVITEC ' + name} quoteHref="#parts" />;
}
