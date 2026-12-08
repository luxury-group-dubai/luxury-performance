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
  summary: 'The GTstreet R shows how far TECHART can take a 911. For most owners, the more interesting question is where to start.',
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
  ],
  gallery: [],
  link: '/upgrades/techart',
  linkLabel: 'Explore TECHART at Luxury Performance',
};

const valvetronicHuracan: NewsArticle = {
  slug: 'valvetronic-huracan-valved-exhaust',
  brand: 'Valvetronic Designs',
  marque: 'Lamborghini',
  title: 'What Changes When the Valves Open? A Valvetronic Huracán STO',
  summary: 'One V10, two settings. Valvetronic’s Huracán STO demonstration is a starting point for hearing what a titanium valved exhaust changes.',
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
  detail: story.detail,
  sections: story.sections,
  gallery: 'gallery' in story ? story.gallery : Array.from({ length: 8 }, (_, i) => `/images/novitec-stories/${story.slug}-original-${i + 1}.jpg`),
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
