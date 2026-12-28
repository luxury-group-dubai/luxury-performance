import type { ZacoeModel } from '@/lib/shop/zacoe-range';
import { zacoeOrderQuestions, type Entry, type Example } from './make-faq';

const questions: Record<string, (example: Example) => Entry[]> = {
  revuelto: example => [
    {
      question: 'How much is the ZACOE Revuelto widebody kit in the UAE?',
      answer: <>
        {example('zacoe-lamborghini-revuelto-carbon-fibre-widebody-kit', 'Revuelto carbon fibre widebody kit')}
        <a href="#upgrade-cta">Ask for a fitted price in Dubai</a> with your choice of panels, rear wing and paint finish.
      </>,
    },
    {
      question: 'What changes on the Revuelto with the widebody kit?',
      answer: <>The front and rear fenders extend the arches. Door blades and side skirts carry the wider profile along the sides. Use the <a href="#gallery">side view</a> to see where these pieces meet, then check the parts list in your quote.</>,
    },
    {
      question: 'Does the two-level wing sit on the original spoiler?',
      answer: <>No. <a href="https://www.zacoe.com/products/lamborghini-revuelto-widebody-kit">ZACOE’s two-level design</a> replaces the factory spoiler with a carbon fibre lower section and adds an upper wing. If you already have a spoiler fitted, send us a photo of its mounts before ordering.</>,
    },
    {
      question: 'Can I buy the Revuelto front splitter on its own?',
      answer: <>
        {example('zacoe-lamborghini-revuelto-carbon-fibre-front-lip-set', 'three-piece front lip set')}
        We list it separately. Send a photo of your front bumper so we can check the mounting edges against the version on your car.
      </>,
    },
    {
      question: 'Is the carbon fibre hood a cover or a replacement?',
      answer: <>
        It replaces the original hood. {example('zacoe-lamborghini-revuelto-carbon-fibre-hood', 'Revuelto carbon fibre hood')}
        Keep the original panel if you plan to return the car to factory specification.
      </>,
    },
    {
      question: 'Can I keep my current wheels with the wider arches?',
      answer: <>We need the width, offset and tyre size at each axle to check. A wheel can clear the fender but sit further inside the new arch than you want. Include any spacers in your measurements.</>,
    },
    {
      question: 'Can I order front and rear fenders separately?',
      answer: <>
        {example('zacoe-lamborghini-revuelto-carbon-fibre-widebody-front-fender-set', 'front fender set')}
        {example('zacoe-lamborghini-revuelto-carbon-fibre-widebody-rear-fender-set', 'rear fender set')}
        For repairs, send the affected side and a close-up of the adjoining skirt or bumper so we can check the matching set.
      </>,
    },
  ],
  temerario: example => [
    {
      question: 'How much do the two ZACOE Temerario kits cost in the UAE?',
      answer: <>
        {example('zacoe-lamborghini-temerario-carbon-fibre-soft-kit', 'Temerario soft kit')}
        {example('zacoe-lamborghini-temerario-carbon-fibre-widebody-kit', 'Temerario widebody kit')}
        Compare the <a href="#parts">parts prices</a> first. We quote fitting, paint and any wheel changes separately.
      </>,
    },
    {
      question: 'Which kit keeps the original Temerario body width?',
      answer: <>Choose the <a href="#gallery">soft kit</a> to keep your factory arches. The <a href="#gallery-widebody">widebody</a> uses wider front and rear fenders. Compare the same angle in both galleries to see the difference around the wheels.</>,
    },
    {
      question: 'Will the installer have to cut my factory fenders?',
      answer: <>ZACOE specifies <a href="https://www.zacoe.com/products/lamborghini-temerario-carbon-fiber-widebody-kit">replacement fenders at both axles</a> that fit without cutting the original panels. Ask the installer to return your original fenders and hardware.</>,
    },
    {
      question: 'Can I return a Temerario soft kit to standard?',
      answer: <>Yes. <a href="https://www.zacoe.com/products/lamborghini-temerario-carbon-fiber-body-kit">ZACOE describes the soft kit as reversible</a>. Ask your installer to keep the factory pieces and check whether any earlier modifications affect the mounts.</>,
    },
    {
      question: 'What is the difference between the ducktail and the rear wing?',
      answer: <>The ducktail replaces the original spoiler and follows the tail of the car. The swan-neck wing sits above it. Check the support hardware and the matching ducktail before ordering the wing separately.</>,
    },
    {
      question: 'Why are there two versions of the Temerario rear wing?',
      answer: <>The wing is listed by body type. Select Soft Kit or Widebody Kit under <a href="#zacoe-programme">Choose your programme</a> to see the price for your car. If you’re unsure, send us a photo showing the rear arches and spoiler.</>,
    },
    {
      question: 'Can I buy just the front lip or diffuser in Dubai?',
      answer: <>
        {example('zacoe-lamborghini-temerario-carbon-fibre-front-lip-set', 'Temerario front lip set')}
        {example('zacoe-lamborghini-temerario-carbon-fibre-rear-diffuser', 'rear diffuser')}
        Both are listed individually. Confirm the programme and bumper fitted to your car when you enquire.
      </>,
    },
  ],
  sf90: example => [
    {
      question: 'How much is a ZACOE Ferrari SF90 Stradale body kit in the UAE?',
      answer: <>
        {example('zacoe-ferrari-sf90-stradale-carbon-fibre-soft-kit', 'SF90 Stradale carbon fibre soft kit')}
        Compare <a href="#parts">individual part prices</a> if you already have some of the pieces. Installation in Dubai is quoted separately.
      </>,
    },
    {
      question: 'Is this an SF90 widebody conversion?',
      answer: <>No. This is the standard-width Stradale soft kit. The front lip, skirts, diffuser extensions and rear lip follow the original panels. The factory arches stay in place.</>,
    },
    {
      question: 'Does the SF90 kit need any cutting?',
      answer: <>No. <a href="https://www.zacoe.com/products/ferrari-sf90-stradale-body-kit">ZACOE specifies factory mounting points</a> for this kit. If the car already has aftermarket aero, have the installer check the mounting points before removing it.</>,
    },
    {
      question: 'How many pieces are in the front lip and side skirt sets?',
      answer: <>
        The front splitter has three pieces. The skirts have two pieces per side.
        {' '}{example('zacoe-ferrari-sf90-stradale-carbon-fibre-front-lip-set', 'front lip set')}
        {example('zacoe-ferrari-sf90-stradale-carbon-fibre-side-skirt-set', 'side skirt set')}
      </>,
    },
    {
      question: 'Does the diffuser set replace the entire rear diffuser?',
      answer: <>
        No. One carbon fibre extension fits on each side of the original diffuser. {example('zacoe-ferrari-sf90-stradale-carbon-fibre-rear-diffuser-set', 'SF90 diffuser set')}
        See the <a href="#gallery">rear view</a> for the position of each piece.
      </>,
    },
    {
      question: 'Can I fit the two-piece rear lip on its own?',
      answer: <>
        {example('zacoe-ferrari-sf90-stradale-carbon-fibre-spoiler-lip-set', 'SF90 spoiler lip set')}
        You can order the pair separately. Send us a rear photo so we can check the existing trim and mounting area before confirming fitment.
      </>,
    },
    {
      question: 'Does the Stradale kit also fit an SF90 Spider or XX?',
      answer: <>This listing covers the SF90 Stradale. For a Spider or XX, <a href="#upgrade-cta">send the exact version, year and parts you want</a>. We’ll check each panel with ZACOE before quoting.</>,
    },
  ],
  '296-gtb': example => [
    {
      question: 'How much does a ZACOE Ferrari 296 GTB body kit cost in the UAE?',
      answer: <>
        {example('zacoe-ferrari-296-gtb-carbon-fibre-soft-kit', '296 GTB soft kit')}
        Tell us which rear wing you want when requesting a Dubai installation quote. Mounting work depends on the design.
      </>,
    },
    {
      question: 'Is this the 296 GTB soft kit or the widebody kit?',
      answer: <>This catalogue covers the soft kit for the factory-width GTB. It keeps the original arches. For a car with widened fenders, send us the kit name and photos before selecting a lip or side skirts.</>,
    },
    {
      question: 'Which 296 GTB rear wing needs drilling?',
      answer: <>The fixed Type 1 swan-neck wing needs drilled mounts. Type 2 is a three-piece extension for the factory wing. Compare <a href="https://www.zacoe.com/products/ferrari-296-gtb-body-kit">ZACOE’s mounting designs</a> and confirm the type on your quote before ordering.</>,
    },
    {
      question: 'What is the difference between the front lip and the air splitter?',
      answer: <>
        The lip sits under the bumper. The air splitter fits the opening in the front luggage compartment lid.
        {' '}{example('zacoe-ferrari-296-gtb-carbon-fibre-front-lip-set', '296 GTB front lip set')}
        {example('zacoe-ferrari-296-gtb-carbon-fibre-front-trunk-air-splitter', 'front air splitter')}
      </>,
    },
    {
      question: 'Where do the rear side flaps fit?',
      answer: <>
        One fits on each side of the rear bumper beside the diffuser. {example('zacoe-ferrari-296-gtb-carbon-fibre-rear-side-flap-set', 'pair of rear side flaps')}
        Compare the lower corners in the <a href="#gallery">rear view</a>.
      </>,
    },
    {
      question: 'Can I buy the 296 side skirts without the rest of the kit?',
      answer: <>
        Yes. {example('zacoe-ferrari-296-gtb-carbon-fibre-side-skirt-set', '296 GTB side skirt set')}
        The set covers both sides of the car. For a repair, send us a photo of the remaining skirt to check the design and finish.
      </>,
    },
    {
      question: 'Can I order these parts for a 296 GTS or Speciale?',
      answer: <>We list these parts for the 296 GTB. <a href="#upgrade-cta">Send your version and model year</a> so we can confirm the individual part for a GTS, Speciale or Speciale A before you buy.</>,
    },
  ],
  'm2-g87': example => [
    {
      question: 'What is the price of the ZACOE Meister kit for a G87 M2?',
      answer: <>
        {example('zacoe-bmw-m2-g87-widebody-kit', 'BMW M2 G87 Meister widebody kit')}
        Select the fender material and front scoop on the product page to see the price in AED for your combination.
      </>,
    },
    {
      question: 'Why are there four M2 widebody configurations?',
      answer: <>Choose carbon fibre or FRP for the front and rear fenders. Each version comes with or without the carbon fibre front scoop. If you already own the scoop, choose the option without it.</>,
    },
    {
      question: 'Which parts change when I select FRP?',
      answer: <>The choice applies to the front and rear fenders. FRP stands for fibre-reinforced plastic. For a body-colour finish, include preparation and paint in your budget. For exposed carbon weave on the arches, choose carbon fibre.</>,
    },
    {
      question: 'Is the front scoop the same part as the splitter?',
      answer: <>
        No. The splitter runs along the bottom edge of the bumper. The scoop is a separate intake piece.
        {' '}{example('zacoe-bmw-m2-g87-carbon-fibre-front-lip', 'G87 front lip')}
        {example('zacoe-bmw-m2-g87-carbon-fibre-front-scoop', 'carbon fibre scoop')}
      </>,
    },
    {
      question: 'How many pieces make up the wider M2 arches?',
      answer: <>ZACOE lists a <a href="https://www.zacoe.com/products/bmw-g87-m2-widebody-kit">four-piece set at each axle</a>. If you’re repairing an existing build, identify the front or rear set and the material before ordering.</>,
    },
    {
      question: 'What is the difference between the M2 spoiler lip and wing?',
      answer: <>
        The lip sits along the boot edge. The taller wing stands above it.
        {' '}{example('zacoe-bmw-m2-g87-carbon-fibre-spoiler-lip', 'M2 spoiler lip')}
        {example('zacoe-bmw-m2-g87-carbon-fibre-rear-wing', 'M2 rear wing')}
      </>,
    },
    {
      question: 'What should I measure before ordering wheels for the Meister kit?',
      answer: <>Send us your front and rear wheel widths, diameters, offsets and tyre sizes. Include suspension changes and spacer thickness. Confirm clearance with your installer at your chosen ride height before ordering wheels.</>,
    },
  ],
  '720s': example => [
    {
      question: 'How much does the ZACOE McLaren 720S widebody cost in the UAE?',
      answer: <>
        {example('zacoe-mclaren-720s-carbon-fibre-widebody-aero-kit', '720S Galaxy widebody aero kit')}
        The carbon fibre hood and exhaust conversion are separate options. <a href="#upgrade-cta">Request a Dubai fitting quote</a> that includes panel work and paint.
      </>,
    },
    {
      question: 'What bodywork does the Galaxy conversion require?',
      answer: <>ZACOE specifies cutting the original front and rear fenders. Review the <a href="https://www.zacoe.com/products/mclaren-720s-widebody-kit">Galaxy fitting details</a> with your installer before committing, especially if you may want to return the car to standard.</>,
    },
    {
      question: 'Will the 720S doors still open with the wider front fenders?',
      answer: <>Yes. ZACOE designed the door blades to clear the doors as they open upwards. Ask the installer to check the full opening movement on both sides during the trial fit.</>,
    },
    {
      question: 'Does the carbon fibre hood fit over my existing bonnet?',
      answer: <>
        No. It replaces the bonnet. {example('zacoe-mclaren-720s-carbon-fibre-hood', '720S carbon fibre hood')}
        You can order it separately from the Galaxy aero kit.
      </>,
    },
    {
      question: 'Does the Galaxy kit include the four central exhaust tips?',
      answer: <>No. The quad-exit exhaust is a separate conversion. ZACOE specifies a cut in the upper centre of the rear bumper and a heat shield between the tips and bumper. Confirm your exhaust layout before the bodywork starts.</>,
    },
    {
      question: 'What does the Galaxy kit change at the rear?',
      answer: <>The rear arches curve towards a two-level wing, with a two-piece diffuser below. Compare the <a href="#gallery">rear and side views</a> to see the shape of the panels. Check your quote for the exact components supplied.</>,
    },
    {
      question: 'Can I use this kit on a 720S Spider or a 750S?',
      answer: <>Please confirm fitment first. Send us the model year, body style and photos of the rear deck and exhaust. We’ll check the panel and wing mounts for your exact McLaren before you order.</>,
    },
  ],
};

export function zacoeModelQuestions(vehicle: ZacoeModel, example: Example): Entry[] {
  return [
    ...questions[vehicle.model](example),
    ...zacoeOrderQuestions(vehicle.makeName + ' ' + vehicle.modelName),
  ];
}
