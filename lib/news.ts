import { novitecStories } from './novitec-stories';

export type NewsArticle = {
  slug: string;
  brand: string;
  marque?: string;
  title: string;
  summary: string;
  description: string;
  image: string;
  cardImage: string;
  imageAlt: string;
  heroParallax?: boolean;
  detail: string;
  detailHeading?: string;
  detailImages?: readonly { src: string; alt: string }[];
  sections: readonly { heading: string; text: string; link?: { href: string; label: string } }[];
  gallery: readonly string[];
  galleryFrames?: readonly { alt: string; caption: string; wide?: boolean }[];
  link: string;
  linkLabel: string;
  source?: string;
  allocation?: boolean;
};

const techartIntroduction: NewsArticle = {
  slug: 'techart-at-luxury-performance',
  brand: 'TECHART',
  marque: 'Porsche',
  title: 'How TECHART Reworks the Porsche 911 and Cayenne',
  summary: 'From 911 aerodynamics to Cayenne wheels and styling, here’s where to start with TECHART in Dubai.',
  description: 'Explore how TECHART approaches the Porsche 911 and Cayenne, from aerodynamics and wheels to exhaust, with fitment support from Luxury Performance in Dubai.',
  image: '/images/home/techart-gtstreet-r.webp',
  cardImage: '/images/home/techart-gtstreet-r.webp',
  imageAlt: 'TECHART GTstreet R based on the Porsche 911',
  detailHeading: 'Start with the Porsche you drive',
  detail: 'Porsche owners in Dubai can explore TECHART through Luxury Performance in Al Quoz. If the GTstreet R’s rear wing caught your eye, our team can show you what’s available for the Porsche you actually drive and check which parts fit. On a 911, you might start with the exhaust note or the way a set of wheels sits in the arches. On a Cayenne, you might start with how the wheels and bodywork look together. Those are two different briefs, even when the parts come from the same company.',
  sections: [
    {
      heading: 'The 911 starts with the variant',
      text: 'An exhaust changes what you hear from the driver’s seat. A front spoiler or rear wing changes how the car reads from across the street. If one of those is what you’re after, start there. The next question is fitment. A 992 Carrera, Targa and Turbo can share a generation and still call for different parts.',
      link: { href: '/shop/techart/porsche/911', label: 'Explore TECHART Porsche 911 parts' },
    },
    {
      heading: 'On the Cayenne, look at the whole car',
      text: 'Start with a side profile. Wheel design, ride height and the shape of the lower body all change how that view comes together. If you’re pairing wheels with a styling package, choose them together. Then check the Cayenne’s generation, powertrain and SUV or Coupé body before settling on a parts list.',
      link: { href: '/shop/techart/porsche/cayenne', label: 'Explore TECHART Porsche Cayenne parts' },
    },
    {
      heading: 'From a shortlist to the right parts',
      text: 'Bring the model year, trim and the details you want to change to our team in Dubai. We can confirm which parts fit, check availability and discuss installation support before you order.',
    },
    { heading: "What the GTstreet R tells you", text: "Look at the GTstreet R from the side before looking at it from the back. The rear wing draws the eye, but in profile you can see how much of the effect comes from the relationship between the nose, the wheels and the tail. The car is an illustration of what a coordinated programme looks like. It can also help you decide how far you want to take your own. If the only part that still catches your eye after looking at the whole car is the wheel, that is a useful answer. You can begin with a wheel and judge it against the lines and finish of your Porsche." },
    { heading: "A 911 brief you can actually use", text: "Start with a photograph of your own car from the angle that bothers you. A low front view will tell a different story from the rear three-quarter view you see walking up to it. A front spoiler changes the first of those views. A rear wing plays a much larger role in the second. A change you notice every time you approach the car can be worth more to you than a lengthy list of parts. Put a preferred finish alongside that photograph, especially if you already have carbon or gloss-black trim. That gives you a better way to compare a part than a catalogue thumbnail against a blank background." },
    { heading: "Where wheels and chassis meet", text: "Wheel design is only one part of how a Porsche sits. Look at the space above the tyre and the way the face of the wheel relates to the edge of the arch. If you are considering suspension work, weigh the two decisions together. This matters for a Cayenne that sees multi-storey parking ramps every day, where a change in height can affect how you use the car. Think through the finish in daylight as well. A bright wheel separates clearly from dark paint, while a darker finish puts more visual emphasis on the shape of the body. The photographs that sold you on a wheel often show only one of those conditions." },
    { heading: "What to bring to a fitment conversation", text: "The model year is a good start. The generation, body style and trim are what make that information useful when comparing parts. On a 911, include whether it is a coupé, cabriolet or Targa, and flag any special equipment or previous body changes. For a Cayenne, tell us whether it is an SUV or Coupé and which powertrain it has. A photograph of the area you intend to change can save a round of questions. It helps the team see what is on the car today, especially if a previous owner has already fitted parts. We can then look at the catalogue with those details in hand." },
    { heading: "Decide what comes first", text: "A build can happen in stages. A customer who wants a different exhaust note can start by listening to examples and deciding how the car needs to sound on an ordinary drive. Someone who wants a different stance can start with wheels and discuss ride height at the same time. Bodywork decisions benefit from looking at the whole car first, since changes at the front and rear can affect how each end reads. Bring that priority to Luxury Performance in Al Quoz. From there we can discuss the relevant TECHART parts, what is available and which choices need to be settled together before you order." },
  ],
  gallery: [],
  link: '/upgrades/techart',
  linkLabel: 'Explore TECHART at Luxury Performance',
};

const valvetronicHuracan: NewsArticle = {
  slug: 'valvetronic-huracan-valved-exhaust',
  brand: 'Valvetronic Designs',
  marque: 'Lamborghini',
  title: 'Valves Closed or Open? Valvetronic Huracán STO',
  summary: 'Hear how the Huracán STO’s V10 changes with the valves open and closed in Valvetronic’s titanium exhaust demo.',
  description: 'Hear the Lamborghini Huracán STO with a Valvetronic titanium valved exhaust and explore fitment for the Performante, EVO, STO and Tecnica in Dubai.',
  image: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_13.jpg?v=1774631569',
  cardImage: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_13.jpg?v=1774631569',
  imageAlt: 'Valvetronic Designs Huracán titanium exhaust with mirrored pipe routing and a Special Ops centre plate',
  heroParallax: true,
  detailHeading: 'One V10, two settings',
  detailImages: [
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_15.jpg?v=1774631569',
      alt: 'Rear angle of the titanium exhaust showing the paired crossover pipes',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_11.jpg?v=1774631569',
      alt: 'Angled close-up of the titanium exhaust tubing and clamps',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_1.jpg?v=1774631569',
      alt: 'Valvetronic Huracán STO titanium exhaust, view 3',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_5.jpg?v=1774631569',
      alt: 'Valvetronic Huracán STO titanium exhaust, view 4',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_8.jpg?v=1774631568',
      alt: 'Valvetronic Huracán STO titanium exhaust, view 5',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_17.jpg?v=1774631568',
      alt: 'Valvetronic Huracán STO titanium exhaust, view 6',
    },
  ],
  detail: 'A launch clip tells you how a Huracán sounds for a few seconds. If you drive the car regularly, the quieter moments matter just as much. Valvetronic’s titanium valved exhaust gives the 5.2-litre V10 two settings to work with. The manufacturer demonstrates the system on an STO, with a valve controller fitted.',
  sections: [
    {
      heading: 'Listen to the STO',
      text: 'Listen for the subdued note with the valves closed and the sharper, higher-pitched tone when they open. The footage is Valvetronic’s own demonstration. Changes in engine speed, microphone position and recording level can all affect what you hear in a video.',
      link: { href: 'https://www.youtube.com/watch?v=wUURRKXgLYY', label: 'Watch Valvetronic’s Huracán STO demonstration' },
    },
    {
      heading: 'Check which system you’re hearing',
      text: 'Valvetronic lists the titanium valved system alongside its non-valved True F1 configuration. If being able to switch modes matters to you, look for the valved option when you configure the system. The listing covers the Performante, EVO, STO and Tecnica. Earlier LP 580 and LP 610 cars use a separate listing.',
    },
    {
      heading: 'Choosing an exhaust in Dubai',
      text: 'Tell our Al Quoz team which Huracán you drive and whether the car already has exhaust modifications. We can help confirm the fitment and valve setup, then check availability and discuss installation support.',
    },
    { heading: "How to listen to the demonstration", text: "Start with the parts of the video that sound most like how you drive. The first few seconds of a cold start, a brief rev while parked and a car accelerating past the camera are three different things. A microphone near the tailpipe can make a clip feel louder than a camera across the road, and a phone speaker tends to lose some of the low notes. If you are comparing two clips, play them on the same device at the same volume. Pay attention to the character of the sound as the revs rise. Leave judgments about absolute loudness for footage recorded under comparable conditions." },
    { heading: "What the valve changes", text: "Think about the difference you want to hear in ordinary use. With the valves closed, Valvetronic describes a quieter tone. That is useful if your baseline is a departure from home early in the morning or a drive with a passenger you want to talk to. Opening the valves makes the higher frequencies much more apparent in the manufacturer’s description of the system. Whether that sounds right to you depends on how much time you spend at those engine speeds. A short pull makes a good demonstration. Low-speed driving and the way the engine sounds as you lift off are worth listening to as well." },
    { heading: "Read the variant name carefully", text: "The product title puts True F1 and Valved on the same line. Look at the configuration before you use either phrase to describe the exhaust you want. If your priority is switching between modes, ask us to confirm the valved system and the correct way to control it for your car. If the sound you like comes from a video with additional parts such as headers, mention that clip when you enquire. The rest of the exhaust matters to the result. Knowing what the filmed car was running helps you decide whether its sound is a useful reference for your own setup." },
    { heading: "Which Huracán models are listed", text: "The manufacturer demonstrates the system on a Huracán STO. The listing also names the Performante, EVO and Tecnica. Earlier LP models are listed separately. Use that distinction when looking for a clip or sending through a quote request. If you are unsure what is currently fitted, tell us what you know about the car’s history and send a photo of the exhaust outlets or a part number if you have one. That gives us a more reliable starting point than assuming everything under the car is still factory. It also helps put sound comparisons between different Huracáns in context." },
    { heading: "A sound you can live with", text: "Before committing, think of two real drives you make. One might be a slow trip through town and the other a longer run where you have room to enjoy the engine. Which part of the sound would you change on each drive? If your answers differ, a valved system is worth discussing. Ask about the car at idle, through the rev range and at a steady speed, and take a moment to hear the car from inside if you have the chance. Our team in Al Quoz can help turn those preferences into a shortlist and confirm which system fits before you order." },
  ],
  gallery: [],
  link: '/products/lamborghini-huracan-performante-evo-sto-tecnica-true-f1-valved-exhaust-system',
  linkLabel: 'View the Valvetronic Huracán exhaust',
  source: 'https://valvetronic.com/products/lamborghini-huracan-performante-evo-sto-tecnica-true-f1-valved-exhaust-system',
};

// Keep the original NOVITEC stories in their existing editorial order.
const novitecNews: readonly NewsArticle[] = novitecStories.map(story => ({
  slug: `novitec-${story.marque.toLowerCase()}-${story.slug}`,
  brand: 'NOVITEC',
  marque: story.marque,
  title: `NOVITEC ${story.marque} ${story.model}`,
  summary: story.summary,
  description: story.description,
  image: story.image,
  cardImage: 'cardImage' in story ? story.cardImage : `/images/novitec-stories/${story.slug === 'urus-se' ? 'urus-se-card-angle' : `${story.slug}-card`}.jpg`,
  imageAlt: `${story.marque} ${story.model} by NOVITEC`,
  detailHeading: story.detailHeading,
  detail: story.detail,
  sections: story.sections,
  gallery: 'gallery' in story ? story.gallery : Array.from({ length: 8 }, (_, i) => `/images/novitec-stories/${story.slug}-original-${i + 1}.jpg`),
  galleryFrames: 'galleryFrames' in story ? story.galleryFrames : undefined,
  link: story.link,
  linkLabel: 'linkLabel' in story ? story.linkLabel : story.slug === 'urus-se' ? 'Enquire about the Urus SE' : `Explore ${story.model} parts`,
  source: story.source,
  allocation: story.slug === '12cilindri' || story.slug === '12cilindri-n-largo',
}));

export const newsArticles: readonly NewsArticle[] = [valvetronicHuracan, techartIntroduction, ...novitecNews];

export function legacyNovitecNewsSlug(slug: string) {
  const story = novitecStories.find(item => item.slug === slug);
  return story ? `novitec-${story.marque.toLowerCase()}-${story.slug}` : undefined;
}
