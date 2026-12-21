import type { NextConfig } from "next";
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
