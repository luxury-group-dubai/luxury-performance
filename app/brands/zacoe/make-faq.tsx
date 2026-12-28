import Link from 'next/link';
import type { ReactNode } from 'react';
import { zacoeBrandPath } from '@/lib/shop/zacoe-range';

export type Example = (handle: string, name: string) => ReactNode;
export type Entry = { question: string; answer: ReactNode };

const questions: Record<string, (example: Example) => Entry[]> = {
  lamborghini: example => [
    {
      question: 'How much is a ZACOE Lamborghini widebody kit in the UAE?',
      answer: <>
        {example('zacoe-lamborghini-revuelto-carbon-fibre-widebody-kit', 'Revuelto widebody kit')}
        {example('zacoe-lamborghini-temerario-carbon-fibre-widebody-kit', 'Temerario widebody kit')}
        See the <a href="#parts">Lamborghini catalogue</a> for current parts prices. We quote fitting and any wheel changes separately.
      </>,
    },
    {
      question: 'Should I choose the Temerario soft kit or widebody?',
      answer: <>Choose the soft kit to keep the factory arches. Choose the widebody for wider replacement fenders.{' '}
        {example('zacoe-lamborghini-temerario-carbon-fibre-soft-kit', 'Temerario soft kit')}
        You can <Link href={zacoeBrandPath('lamborghini', 'temerario')}>compare both programmes</Link> on the same car.</>,
    },
    {
      question: 'Does the Temerario widebody require cutting the original fenders?',
      answer: <>No. <a href="https://www.zacoe.com/products/lamborghini-temerario-carbon-fiber-widebody-kit">ZACOE’s Temerario fitting guide</a> specifies replacement front and rear fenders. Keep the original panels if you plan to return the car to its factory appearance.</>,
    },
    {
      question: 'What does the ZACOE Revuelto widebody change?',
      answer: <>The <Link href={zacoeBrandPath('lamborghini', 'revuelto')}>Revuelto programme</Link> widens the front and rear arches and adds a two-level rear wing. The range also includes a carbon fibre hood, door blades and engine air intakes. Ask us to confirm the items included in your quote.</>,
    },
    {
      question: 'Can I order just the Revuelto front lip or rear wing?',
      answer: <>Yes, we list both separately.{' '}
        {example('zacoe-lamborghini-revuelto-carbon-fibre-front-lip-set', 'Revuelto front lip set')}
        {example('zacoe-lamborghini-revuelto-carbon-fibre-rear-wing-set', 'Revuelto rear wing set')}
        Let us know if your car still has the original bumpers and spoiler so we can check the mounting points.</>,
    },
    {
      question: 'Which rear wing should I order for my Temerario?',
      answer: <>The rear wing has separate soft kit and widebody options. Select your programme on the <Link href={zacoeBrandPath('lamborghini', 'temerario')}>Temerario page</Link> to see the matching wing and its price. If you bought the car already modified, send us a rear three-quarter photo to check the bodywork.</>,
    },
    {
      question: 'Will my Lamborghini need new wheels for a widebody kit?',
      answer: <>That depends on your wheel widths, offsets and tyre sizes. The wider arches change how far the wheel faces sit inside the bodywork. <a href="#upgrade-cta">Send us the front and rear specifications</a> before you order wheels or arrange fitting in Dubai.</>,
    },
  ],
  ferrari: example => [
    {
      question: 'How much do ZACOE Ferrari body kits cost in the UAE?',
      answer: <>
        {example('zacoe-ferrari-sf90-stradale-carbon-fibre-soft-kit', 'SF90 Stradale soft kit')}
        {example('zacoe-ferrari-296-gtb-carbon-fibre-soft-kit', '296 GTB soft kit')}
        Check the <a href="#parts">Ferrari catalogue</a> for individual part prices. We quote installation separately.
      </>,
    },
    {
      question: 'What does a Ferrari soft kit change?',
      answer: <>It adds carbon fibre parts around the original bodywork. Both the <Link href={zacoeBrandPath('ferrari', '296-gtb')}>296 GTB</Link> and <Link href={zacoeBrandPath('ferrari', 'sf90')}>SF90 Stradale</Link> kits retain the factory arch width. The front lip changes the lower edge of the nose, so consider clearance on ramps and driveways.</>,
    },
    {
      question: 'Can I remove the SF90 Stradale kit later?',
      answer: <>Yes. <a href="https://www.zacoe.com/products/ferrari-sf90-stradale-body-kit">ZACOE describes the SF90 soft kit</a> as a reversible installation that leaves the factory panels and arches intact. Keep any original parts and mounting hardware you remove.</>,
    },
    {
      question: 'Does the Ferrari 296 GTB rear wing need drilling?',
      answer: <>The Type 1 swan-neck wing requires drilling. The Type 2 extension attaches to the factory wing. Compare <a href="https://www.zacoe.com/products/ferrari-296-gtb-body-kit">ZACOE’s two designs</a> and <a href="#upgrade-cta">confirm the wing type with us</a> before ordering.</>,
    },
    {
      question: 'Can I buy an SF90 front lip or diffuser on its own?',
      answer: <>Yes.{' '}
        {example('zacoe-ferrari-sf90-stradale-carbon-fibre-front-lip-set', 'SF90 front lip set')}
        {example('zacoe-ferrari-sf90-stradale-carbon-fibre-rear-diffuser-set', 'SF90 rear diffuser set')}
        The <Link href={zacoeBrandPath('ferrari', 'sf90')}>SF90 Stradale catalogue</Link> also lists the side skirts and spoiler lip separately.</>,
    },
    {
      question: 'Will the 296 GTB kit fit a 296 GTS or Speciale?',
      answer: <>The <Link href={zacoeBrandPath('ferrari', '296-gtb')}>parts listed here</Link> are specified for the GTB. For a GTS or Speciale, send the exact version and the part you want. We’ll check that component with the supplier before you commit.</>,
    },
    {
      question: 'Can you match carbon fibre parts already on my Ferrari?',
      answer: <>Send a close-up of the weave and a wider photo of the adjoining panel in daylight. We can compare the weave direction and finish with the proposed part and flag visible differences before fitting in Dubai.</>,
    },
  ],
  bmw: example => [
    {
      question: 'How much is the ZACOE BMW M2 G87 widebody kit in the UAE?',
      answer: <>
        {example('zacoe-bmw-m2-g87-widebody-kit', 'M2 G87 Meister widebody kit')}
        Choose your fender material and front scoop option for the parts price. Ask for a separate quote for paint and installation in Dubai.
      </>,
    },
    {
      question: 'What parts are available for the M2 Meister build?',
      answer: <>The <Link href={zacoeBrandPath('bmw', 'm2-g87')}>G87 Meister range</Link> includes front and rear fenders, a front lip, a scoop, side skirts, a spoiler lip and a rear wing. Check the selected kit contents before adding individual parts.</>,
    },
    {
      question: 'Should I choose FRP or carbon fibre fenders?',
      answer: <>Choose carbon fibre if you want to show the weave. FRP is fibreglass-reinforced plastic and suits a painted finish. For a body-colour build, compare the price of the panels together with preparation and paint.</>,
    },
    {
      question: 'Is the front scoop included in every BMW M2 kit?',
      answer: <>No. Both fender materials come with a choice of including or omitting the scoop.{' '}
        {example('zacoe-bmw-m2-g87-carbon-fibre-front-scoop', 'separate carbon fibre front scoop')}
        Check the selected option before adding a scoop to your order.</>,
    },
    {
      question: 'Can I replace a single damaged Meister fender?',
      answer: <>The <Link href={zacoeBrandPath('bmw', 'm2-g87')}>M2 G87 catalogue</Link> lists individual fenders and sets. Tell us front or rear, left or right, and whether the existing panel is carbon fibre or FRP. A photo will help us identify the matching piece.</>,
    },
    {
      question: 'What wheel offset works with the G87 widebody?',
      answer: <>Offset alone won’t tell you where the tyre sits. <a href="#upgrade-cta">Send us the wheel widths, offsets and tyre sizes</a> for both axles, along with any suspension changes. We’ll check the proposed setup against the wider arches.</>,
    },
    {
      question: 'Will the G87 kit fit an F87 M2 or M2 Competition?',
      answer: <>This Meister kit is designed for the G87 body. The earlier F87 has different panels and mounting points. Confirm your chassis code before ordering, especially if you’re buying a replacement panel.</>,
    },
  ],
  mclaren: example => [
    {
      question: 'How much is the ZACOE McLaren 720S Galaxy kit in the UAE?',
      answer: <>
        {example('zacoe-mclaren-720s-carbon-fibre-widebody-aero-kit', '720S Galaxy widebody aero kit')}
        The hood, exhaust conversion and installation are priced separately. <a href="#upgrade-cta">Request a quote</a> for the combination you want.
      </>,
    },
    {
      question: 'What does the 720S Galaxy aero kit include?',
      answer: <>The <Link href={zacoeBrandPath('mclaren', '720s')}>Galaxy aero package</Link> covers the front lip, widened front and rear fenders, side skirts, rear diffuser and rear wing. The gallery shows the completed car, which can include additional options.</>,
    },
    {
      question: 'Can I order the McLaren carbon fibre hood separately?',
      answer: <>Yes.{' '}
        {example('zacoe-mclaren-720s-carbon-fibre-hood', '720S carbon fibre hood')}
        If you plan to keep the factory fenders, let us check how the hood meets your existing panels before ordering.</>,
    },
    {
      question: 'Does the Galaxy widebody require cutting my 720S?',
      answer: <>Yes. <a href="https://www.zacoe.com/products/mclaren-720s-widebody-kit">ZACOE’s Galaxy fitting notes</a> specify cutting both the original front and rear fenders. Discuss the work with the installer first if you intend to return the car to stock.</>,
    },
    {
      question: 'Do I need the Fi Exhaust quad-exit conversion?',
      answer: <>It’s a separate option. The conversion replaces the twin outlets with four central tips and requires a cut in the upper rear bumper. <a href="#upgrade-cta">Send us your current exhaust layout</a> so we can confirm the bumper and diffuser combination.</>,
    },
    {
      question: 'Does the Galaxy kit fit the 720S Spider or 750S?',
      answer: <>Confirm the exact car before ordering. For a 720S Spider, we’ll check the panels and wing mounts against your body style. A 750S needs a separate fitment check, even if the part looks similar in photos.</>,
    },
    {
      question: 'What should I confirm before booking installation in Dubai?',
      answer: <>Choose the aero kit, hood and exhaust layout first. We’ll check wheel clearance, the panels that need cutting and the finishing work with the installer. Wait for a confirmed parts arrival date before booking the car in.</>,
    },
  ],
};

export function zacoeMakeQuestions(make: { slug: string; name: string }, example: Example): Entry[] {
  return [...questions[make.slug](example), ...zacoeOrderQuestions(make.name)];
}

export function zacoeOrderQuestions(name: string): Entry[] {
  return [
    {
      question: 'Do I need UAE approval for a ZACOE ' + name + ' body kit?',
      answer: <>For substantial changes to the vehicle’s body or shape, <a href="https://uaelegislation.gov.ae/en/legislations/2598/download#page=13">Article 26 of the UAE traffic law</a> requires approval from the licensing authority before work begins. The authority must inspect and approve the changes before road use. Check your proposed parts with the authority in your emirate first.</>,
    },
    {
      question: 'Can you deliver ZACOE ' + name + ' parts across the GCC?',
      answer: <>Yes. Luxury Performance can arrange delivery in the UAE and to Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. <a href="#upgrade-cta">Send your delivery city and parts list</a> for a freight quote. For special orders, we’ll confirm the supplier’s lead time separately from shipping time.</>,
    },
  ];
}
