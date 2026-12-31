type HeroImage = { image: string; mobile: { src: string; width: number; height: number }; alt: string };

/** Homepage artwork; partner landing pages can override it below. */
export const brandHeroImages: Partial<Record<string, HeroImage>> = {
  novitec: {
    image: '/images/home/novitec-purosangue-esteso.jpg',
    mobile: { src: '/images/home/novitec-purosangue-esteso.jpg', width: 2560, height: 1717 },
    alt: 'Black and red Ferrari Purosangue ESTESO builds with NOVITEC widebody styling, carbon fibre and forged wheels',
  },
  valvetronic: {
    image: '/images/home/valvetronic-porsche.webp',
    mobile: { src: '/images/home/valvetronic-mobile.jpg', width: 1320, height: 1639 },
    alt: 'Porsche GT3 RS with a Valvetronic Designs exhaust in a specialist installation bay',
  },
  techart: {
    image: '/images/home/techart-gtstreet-r-wheel.webp',
    mobile: { src: '/images/home/techart-gtstreet-r-wheel.webp', width: 2400, height: 1600 },
    alt: 'Red TECHART wheel, yellow brake caliper and carbon fibre front arch on a white GTstreet R',
  },
};

/** Partner cards and landing pages share each brand's selected artwork. */
export const partnerHeroImages: Partial<Record<string, HeroImage>> = {
  ...brandHeroImages,
  techart: {
    image: '/images/partners/techart-gtstreet-r-rear-detail.webp',
    mobile: { src: '/images/partners/techart-gtstreet-r-rear-detail.webp', width: 2400, height: 1744 },
    alt: 'Carbon fibre rear wing, red light bar and exhaust details on a white TECHART GTstreet R',
  },
  gintani: {
    image: '/images/partners/gintani/hero-cinematic.webp',
    mobile: { src: '/images/partners/gintani/hero-cinematic.webp', width: 1672, height: 941 },
    alt: 'Red Ferrari on the road with a motion-blurred background',
  },
  capristo: {
    image: '/images/partners/capristo-f40-enhanced.png',
    mobile: { src: '/images/partners/capristo-f40-enhanced.png', width: 1672, height: 941 },
    alt: 'Ferrari F40 fitted with a Capristo exhaust',
  },
  novitec: {
    image: '/images/novitec-models/novitec-partner-hero-wide.jpg',
    mobile: { src: '/images/novitec-models/novitec-partner-hero-mobile.jpg', width: 687, height: 1024 },
    alt: 'NOVITEC Ferrari Purosangue lineup in a dark studio',
  },
};

export function hasPartnerHeroOverlay(slug: string) {
  return slug !== 'novitec' && slug !== 'techart' && slug !== 'valvetronic' && slug !== 'capristo' && slug !== 'gintani' && Object.hasOwn(partnerHeroImages, slug);
}

export function hasHeaderOverlay(pathname: string) {
  // Vercel can render the same homepage as /index during background regeneration.
  if (['/', '/index', '/preview/finder', '/about', '/novitec-12cilindri-n-largo'].includes(pathname)) return true;
  const partner = /^\/brands\/([^/]+)$/.exec(pathname)?.[1];
  return Boolean(partner && hasPartnerHeroOverlay(partner));
}

/** Shared brand-card artwork for the partner directory and Luper suggestions. */
export const partnerCardImages: Partial<Record<string, Pick<HeroImage, 'image' | 'alt'>>> = {
  ...partnerHeroImages,
  novitec: { image: '/images/nlargo/gallery-low-front-red.webp', alt: 'Ferrari 12Cilindri N-LARGO in red studio lighting' },
  valvetronic: { image: partnerHeroImages.valvetronic!.mobile.src, alt: 'Rear wing and exposed Valvetronic exhaust on a Porsche GT3 RS' },
  techart: { image: '/images/partners/techart-gt3-touring-rear.webp', alt: 'Rear view of a grey TECHART Porsche 992.2 GT3 Touring in an amber-lit garage' },
  gintani: { image: '/images/partners/gintani-svj-flames-cinematic.webp', alt: 'Red Lamborghini Aventador SVJ with Gintani exhaust shooting blue flames at night' },
  zacoe: { image: '/images/partners/zacoe/official-temerario-hero.webp', alt: 'ZACOE Lamborghini Temerario widebody, rear three-quarter view' },
};
