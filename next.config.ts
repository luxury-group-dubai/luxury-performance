import type { NextConfig } from "next";
import novitecPhotos from "./app/share/novitec-photos.json";
const previewOrigin = process.env.LUPER_PREVIEW_ORIGIN;
const legacyImagePaths = [
  '/images/divisions/chauffeur-at-the-wheel.webp',
  '/images/divisions/sourcing-purosangue-transporter.webp',
  '/images/divisions/sourcing-gt3-rs-flatbed.webp',
  '/images/divisions/2022.webp',
  '/images/divisions/sourcing-ferrari-unloading.webp',
  '/images/home/techart-gtstreet-r-wheel.webp',
];

const config: NextConfig = {
  // The social image route composites local assets with Sharp on the server.
  outputFileTracingIncludes: {
    '/share/**': [
      ...Object.values(novitecPhotos).map(({ image }) => './public' + image),
      './app/Montserrat-Medium.ttf', './public/brand/**/*', './public/images/brand-models/**/*',
      './public/images/novitec-models/shop-profiles/*', './public/images/novitec-stories/**/*',
      './public/images/{capristo-stories,valvetronic-stories,nlargo,ferrari-upgrade-categories}/*',
      './public/images/voltrix/glossy-films.svg',
      './public/images/home/zacoe-masks/*', './public/images/partners/zacoe/gallery/*',
      './public/images/partners/zacoe/*-front.webp',
      './public/images/brand-upgrade-categories/porsche/interior.webp', './public/images/headquarters-forecourt.webp',
      './public/images/home/featured/{novitec-nf10-angle,amg-22,urus-bumper}.webp',
      './public/images/in-stock/valvetronic-720s.webp', './public/images/home/techart-gtstreet-r.webp',
      './public/images/home/techart/{911-gtstreet-studio,cayenne-alpine}.jpg',
      './public/images/partners/{capristo-720s-carbon-tips,techart-formula-ix-race,novitec-12cilindri-gold-exhaust,valvetronic-huracan-titanium,lxp-collectibles-jesko,gintani-svj-flames-cinematic,techart-gtstreet-r-rear-detail}.webp',
    ],
  },
  redirects: async () => [
    { source: '/products', destination: '/shop', permanent: true },
    ...legacyImagePaths.map(destination => ({
      source: `${destination}-center`,
      destination,
      permanent: true,
    })),
  ],
  allowedDevOrigins: previewOrigin ? [new URL(previewOrigin).hostname] : [], experimental: {
    // Local phone preview uses a read-only tunnel without a React debug stream.
    ...(process.env.NODE_ENV === 'development' ? { reactDebugChannel: false } : {}),
    inlineCss: true, cssChunking: { type: 'graph', requestCost: 0 }, agentUpgrade: "security" }, images: { deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1600, 1920, 2048, 2560, 3840], imageSizes: [32, 48, 64, 96, 128, 256, 384, 480], qualities: [60, 75, 90, 95], remotePatterns: [{ protocol: 'https', hostname: 'cdn.shopify.com', pathname: '/s/files/**' }] }, poweredByHeader: false, reactStrictMode: true, devIndicators: false,
};
export default config;
