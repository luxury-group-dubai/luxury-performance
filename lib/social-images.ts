export const defaultSocialImage = {
  url: '/images/social/lxp-performance-parts.jpg',
  width: 1200,
  height: 630,
  alt: 'White LXP lettering on a deep red floor, framed by a Capristo exhaust, NOVITEC Revuelto wheel and carbon-fibre diffuser',
};

// The fragment identifies the WebPage relative to each document that renders it.
export const searchPreviewSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': '#webpage',
  primaryImageOfPage: {
    '@type': 'ImageObject',
    contentUrl: 'https://www.luxuryperformance.com/images/social/luxury-performance-square.png',
    width: 1200,
    height: 1200,
    caption: 'Luxury Performance winged logo in black on white',
  },
};
