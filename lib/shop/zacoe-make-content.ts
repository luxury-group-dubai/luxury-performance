// Copy describes only the supplied programmes and their verified model coverage.
type ZacoePageContent = {
  title: string;
  description: string;
  intro: string;
  hero: { file: string; alt: string; focus: string; split?: boolean };
  share?: { file: string; alt: string };
};

type ZacoeMakeContent = ZacoePageContent & {
  paragraphs: string[];
  photos: { file: string; alt: string; model: string; focus?: string; leftPanel?: boolean }[];
};

export const zacoeMakeContent: Record<string, ZacoeMakeContent> = {
  lamborghini: {
    title: 'ZACOE Lamborghini Body Kits in the UAE & GCC',
    description: 'Compare ZACOE Revuelto and Temerario carbon fibre kits in AED. Check soft kit and widebody fitment, Dubai installation and delivery across the UAE and GCC.',
    intro: 'Explore the Revuelto widebody or compare the soft kit and widebody for your Temerario.',
    paragraphs: [
      'For the Lamborghini Temerario, the first decision is whether to keep the original arches. The ZACOE soft kit follows the factory width. The widebody replaces the front and rear fenders with wider carbon fibre panels.',
      'The Revuelto widebody pairs wider arches with a two-level rear wing. You can also order individual pieces, including the front lip, door blades and side skirts. Check which panels they attach to before planning a partial build.',
      'Send Luxury Performance your model year, wheel dimensions and delivery city. Our Dubai team can check the fit, quote installation and confirm supplier timing and freight across the UAE and GCC.',
    ],
    hero: { file: 'media-lamborghini.webp', alt: 'ZACOE Lamborghini Revuelto widebody in profile', focus: '50% 72%' },
    photos: [
      { file: 'guide-revuelto-front.webp', model: 'revuelto', alt: 'Front splitter and wider arches on the ZACOE Lamborghini Revuelto' },
      { file: 'guide-revuelto-overhead.webp', model: 'revuelto', alt: 'Revuelto widebody with the two-level rear wing viewed from above' },
      { file: 'guide-temerario-front.webp', model: 'temerario', alt: 'ZACOE Lamborghini Temerario front aero at SEMA', focus: '50% 59%' },
      { file: 'guide-temerario-rear.webp', model: 'temerario', alt: 'ZACOE Temerario widebody with the swan-neck rear wing at SEMA', focus: '50% 62%' },
    ],
  },
  ferrari: {
    title: 'ZACOE Ferrari Body Kits in the UAE & GCC',
    description: 'See AED prices for ZACOE Ferrari 296 GTB and SF90 Stradale soft kits, front lips and rear wings. Ask about Dubai fitting and UAE or GCC delivery.',
    intro: 'Choose a carbon fibre soft kit or individual aero parts for the 296 GTB or SF90 Stradale.',
    paragraphs: [
      'The ZACOE soft kits for the Ferrari SF90 Stradale and 296 GTB keep the original wheel arches. On the SF90 Stradale, the three-piece front lip, side skirts, diffuser extensions and spoiler lip follow the factory body lines.',
      'On the 296 GTB, pay particular attention to the rear wing. The fixed swan-neck wing requires drilling, while the add-on extension works with the original wing. Tell us which design you prefer so we can confirm the exact parts.',
      'For a fitting quote in Dubai, send our team the model year and photos of any existing carbon fibre parts. We can also price individual pieces and arrange delivery in the UAE and across the GCC.',
    ],
    hero: { file: 'media-ferrari.webp', alt: 'ZACOE Ferrari SF90 Stradale by a cable-stayed bridge', focus: '50% 62%' },
    photos: [
      { file: 'guide-sf90-front.webp', model: 'sf90', alt: 'Black Ferrari SF90 Stradale with the ZACOE carbon fibre front lip', focus: '50% 74%' },
      { file: 'media-sf90.webp', model: 'sf90', alt: 'ZACOE SF90 Stradale rear diffuser extensions and spoiler lip', focus: '50% 68%' },
      { file: 'media-296-gtb.webp', model: '296-gtb', alt: 'Red Ferrari 296 GTB with ZACOE soft kit on the road', leftPanel: true },
      { file: 'guide-296-gtb-rear.webp', model: '296-gtb', alt: 'ZACOE rear wing and side skirts on a Ferrari 296 GTB', focus: '87% 50%' },
    ],
  },
  bmw: {
    title: 'ZACOE BMW M2 G87 Widebody Kits in the UAE & GCC',
    description: 'Compare ZACOE Meister widebody kit prices for the BMW M2 G87 in AED. Choose carbon fibre or FRP fenders, check wheel fitment and request GCC delivery.',
    intro: 'Configure the M2 G87 Meister widebody with carbon fibre or FRP fenders and an optional front scoop.',
    paragraphs: [
      'The ZACOE Meister kit widens the front and rear arches of the BMW M2 G87. Choose carbon fibre fenders for a visible weave or fibreglass-reinforced plastic (FRP) if you plan to paint the panels to match the car.',
      'Both fender options are available with or without the carbon fibre front scoop. The front lip, side skirts, spoiler lip and rear wing are also listed separately, so you can price a specific part before committing to a full kit.',
      'Wheel width and offset affect how the tyres sit under the new arches. Send our Dubai team your wheel and tyre sizes for a fitment check, a fitting quote or delivery costs to your city in the UAE or GCC.',
    ],
    hero: { file: 'media-bmw.webp', alt: 'Purple ZACOE BMW M2 G87 Meister widebody on the salt flats', focus: '50% 68%' },
    photos: [
      { file: 'guide-m2-front.webp', model: 'm2-g87', alt: 'Front view of the ZACOE BMW M2 G87 Meister with widened fenders', focus: '50% 70%' },
      { file: 'guide-m2-rear.webp', model: 'm2-g87', alt: 'Rear arches and wing of the ZACOE BMW M2 G87', focus: '50% 68%' },
      { file: 'guide-m2-profile.webp', model: 'm2-g87', alt: 'Side profile of a liveried BMW M2 G87 with ZACOE widebody' },
      { file: 'guide-m2-livery.webp', model: 'm2-g87', alt: 'Rear three-quarter view of the liveried ZACOE M2' },
    ],
  },
  mclaren: {
    title: 'ZACOE McLaren 720S Body Kits in the UAE & GCC',
    description: 'Check AED prices for the ZACOE McLaren 720S Galaxy widebody and separate carbon fibre hood. Review bodywork requirements, Dubai fitting and GCC shipping.',
    intro: 'Explore the 720S Galaxy widebody and optional carbon fibre hood. Check fitment and bodywork requirements before ordering.',
    paragraphs: [
      'The ZACOE Galaxy widebody for the McLaren 720S combines wider front and rear arches with a front lip, side skirts, rear diffuser and rear wing. The carbon fibre hood is a separate option.',
      'Fitting the widebody requires cutting the original front and rear fenders. The quad-exit conversion developed with Fi Exhaust also needs a change to the upper rear bumper. Decide on the exhaust layout before scheduling bodywork.',
      'Share your 720S body style and a photo of the current rear bumper with Luxury Performance. Our Dubai team can confirm the parts list and quote fitting or freight to your destination in the UAE or GCC.',
    ],
    hero: { file: 'media-mclaren.jpg', alt: 'Yellow ZACOE McLaren 720S Galaxy widebody on the road', focus: '50% 45%' },
    photos: [
      { file: 'media-720s.webp', model: '720s', alt: 'Yellow McLaren 720S with the ZACOE Galaxy front lip and widebody fenders', focus: '50% 59%' },
      { file: 'guide-720s-overhead.webp', model: '720s', alt: 'Overhead view of the Galaxy rear wing and arches on the McLaren 720S' },
      { file: 'media-mclaren.jpg', model: '720s', alt: 'McLaren 720S Galaxy rear bumper and diffuser on the road', focus: '50% 49%' },
      { file: 'products/mclaren-720s-quad-exhaust-official-4.webp', model: '720s', alt: 'Exhaust tips for the optional ZACOE and Fi Exhaust 720S quad-exit conversion' },
    ],
  },
};

export const zacoeModelContent: Record<string, ZacoePageContent> = {
  revuelto: {
    title: 'ZACOE Lamborghini Revuelto Widebody Kit in the UAE & GCC',
    description: 'See the ZACOE Revuelto widebody price in AED. Shop carbon fibre fenders, door blades and the two-level rear wing with fitting support in Dubai and GCC delivery.',
    intro: 'Explore the carbon fibre widebody kit or choose individual parts, from the front lip to the two-level rear wing.',
    hero: { file: 'media-revuelto.webp', alt: 'ZACOE Lamborghini Revuelto widebody front three-quarter view', focus: '50% 44%' },
  },
  temerario: {
    title: 'ZACOE Lamborghini Temerario Body Kits in the UAE & GCC',
    description: 'Compare ZACOE Temerario soft kit and widebody prices in AED. See how the fenders and rear wing differ, with fitting advice in Dubai and GCC delivery.',
    intro: 'Keep the original arches with the carbon fibre soft kit or compare the wider replacement panels on the widebody.',
    hero: { file: 'official-temerario-hero.webp', alt: 'ZACOE Lamborghini Temerario widebody on track', focus: '100% 54%' },
  },
  sf90: {
    title: 'ZACOE Ferrari SF90 Stradale Carbon Body Kit in the UAE & GCC',
    description: 'Shop the ZACOE SF90 Stradale soft kit, front lip, side skirts and diffuser extensions. Check AED prices, reversible fitment and delivery across the GCC.',
    intro: 'Choose the complete carbon fibre soft kit or individual bolt-on parts for the SF90 Stradale.',
    hero: { file: 'media-sf90.webp', alt: 'ZACOE Ferrari SF90 Stradale rear three-quarter view', focus: '50% 65%' },
  },
  '296-gtb': {
    title: 'ZACOE Ferrari 296 GTB Carbon Fibre Body Kit in the UAE & GCC',
    description: 'See AED prices for the ZACOE 296 GTB soft kit, front lip, side skirts and rear wing. Check mounting options, Dubai fitting and GCC delivery.',
    intro: 'Shop the carbon fibre soft kit for the standard-width 296 GTB, from the front splitter to the rear wing.',
    hero: { file: 'media-296-gtb.webp', alt: 'Red Ferrari 296 GTB with the ZACOE carbon fibre soft kit on the road', focus: '30% 62%', split: true },
    share: { file: '296-gtb-softkit-front.webp', alt: 'Ferrari 296 GTB with ZACOE carbon fibre soft kit' },
  },
  'm2-g87': {
    title: 'ZACOE BMW M2 G87 Meister Widebody Kit in the UAE & GCC',
    description: 'Compare AED prices for all four ZACOE M2 G87 Meister configurations. Choose carbon fibre or FRP fenders, with or without the front scoop, for GCC delivery.',
    intro: 'Configure the Meister widebody with carbon fibre or FRP fenders and an optional carbon fibre front scoop.',
    hero: { file: 'media-m2-g87.webp', alt: 'ZACOE BMW M2 G87 with widened front and rear arches', focus: '50% 52%' },
  },
  '720s': {
    title: 'ZACOE McLaren 720S Galaxy Widebody Kit in the UAE & GCC',
    description: 'Check the ZACOE 720S Galaxy widebody price in AED, fender cutting requirements and separate carbon fibre hood. Get fitting advice in Dubai and GCC delivery.',
    intro: 'Explore the Galaxy widebody kit, check the panel work involved and price the carbon fibre hood separately.',
    hero: { file: 'media-720s.webp', alt: 'ZACOE McLaren 720S Galaxy widebody front three-quarter view', focus: '50% 57%' },
  },
};

export const zacoeKitGuide: Record<string, [string, string]> = {
  'revuelto-widebody': [
    'Follow the line from the front fender through the door blades to the rear arches. The wider panels change how the wheels sit under the body, so start with your wheel widths and offsets before choosing a new set.',
    'At the rear, a carbon fibre spoiler replaces the factory piece and a second wing sits above it. Our Dubai team can check which parts you need if you want just the rear assembly.',
  ],
  'temerario-softkit': [
    'The soft kit keeps the factory fenders. The front lip, skirts and rear diffuser sit along the lower edge of the car, while the ducktail follows the line of the engine cover.',
    'Compare the rear view with the widebody below before choosing a wing. We list separate versions for the two kits.',
  ],
  'temerario-widebody': [
    'Look at the arches in the front and rear views. ZACOE replaces both sets of fenders with wider carbon fibre panels, keeping the original panels intact.',
    'If you already have wheels for your Temerario, send our Dubai team the widths, offsets and tyre sizes. We can check how they will sit under the wider arches.',
  ],
  'sf90-softkit': [
    'The three-piece front lip follows the bumper, with two skirt sections on each side of the Stradale. At the rear, carbon extensions sit on either side of the diffuser and a two-piece lip follows the tail.',
    'The soft kit uses the original mounting points. If your SF90 already has carbon trim, send our Dubai team close-ups of the edges and mounting points before ordering individual pieces.',
  ],
  '296-gtb-softkit': [
    'The 296 GTB soft kit keeps the factory arches. The front lip sits below the bumper, while the smaller air splitter fits the opening in the front luggage compartment lid.',
    'The most important fitting choice is at the rear. A fixed swan-neck wing needs drilled mounts. If you prefer to keep the factory wing, ask our Dubai team about the extension before ordering.',
  ],
  'bmw-g87-widebody': [
    'The Meister kit widens the G87 at both axles. Choose carbon fibre fenders for a visible weave, or consider fibre-reinforced plastic (FRP) if you plan to paint the panels to match your M2.',
    'The front scoop is a separate choice with either material. For a fitted price in Dubai, tell us which panels you want painted and whether you plan to keep your current wheels.',
  ],
  '720s-widebody': [
    'The Galaxy kit changes the front and rear arches of the 720S. The side blades follow the doors as they open upwards. At the back, the wing sits above a new diffuser.',
    'The wider panels require cuts to the original fenders. Before booking the work in Dubai, decide whether you also want the replacement hood or a different exhaust layout, as each changes the scope of the job.',
  ],
};
