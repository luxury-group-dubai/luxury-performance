import { withSharing } from '@/lib/share-metadata';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { HomeFinder } from './preview/finder/home-finder';
import './home-tokens.css';
import { PurosangueFilm } from '@/components/purosangue/film';
import { NovitecModels } from '@/components/home/novitec-models';
import { NovitecFeatureFilm } from '@/components/home/novitec-feature-film';
import { ValvetronicVehicles } from '@/components/home/valvetronic-vehicles';
import { AdditionalBrandVehicles } from '@/components/home/brand-vehicles';
import { InstagramPosts } from '@/components/home/instagram-posts';
import { HomeFaq } from '@/components/partners/partner-faq';
import upgradeTheme from './brands/theme.module.css';
import { defaultSocialImage } from '@/lib/social-images';
import { contact, showHomeFeatureFilms, showHomeScrollFeatures, socialLinks } from '@/lib/content';

const homeTitle = 'Luxury Performance | Auto Parts & Upgrades in Dubai';
const homeDescription = 'Shop exhausts, body kits, wheels and suspension from leading brands, including NOVITEC. Expert fitment support in Dubai for customers across the UAE & GCC.';

export const metadata: Metadata = withSharing({
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: '/' },
  openGraph: {
    title: homeTitle,
    siteName: 'Luxury Performance',
    description: homeDescription,
  },
});

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Luxury Performance',
  alternateName: ['Luxury Performance Auto Parts', 'LXP'],
  url: 'https://www.luxuryperformance.com/',
  publisher: { '@id': 'https://www.luxuryperformance.com/#business' },
};

const businessSchema = {
  '@context': 'https://schema.org',
  '@type': 'AutoPartsStore',
  '@id': 'https://www.luxuryperformance.com/#business',
  name: 'Luxury Performance',
  url: 'https://www.luxuryperformance.com/',
  logo: 'https://www.luxuryperformance.com/brand/lxp-winged-black.svg',
  image: new URL(defaultSocialImage.url, 'https://www.luxuryperformance.com').href,
  telephone: contact.telephone,
  email: contact.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: '4th Street, Al Quoz Industrial 3',
    addressLocality: 'Dubai',
    addressRegion: 'Dubai',
    addressCountry: 'AE',
  },
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '10:00',
    closes: '20:00',
  }],
  hasMap: contact.maps,
  sameAs: socialLinks.filter((social) => social.icon !== 'whatsapp').map((social) => social.href),
};

export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, '\\u003c') }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema).replace(/</g, '\\u003c') }} />
    <HomeFinder />
    <NovitecModels />
    {showHomeScrollFeatures && <PurosangueFilm />}
    {showHomeFeatureFilms && <NovitecFeatureFilm />}
    <ValvetronicVehicles />
    <Suspense fallback={null}><AdditionalBrandVehicles /></Suspense>
    <InstagramPosts />
    <div className={upgradeTheme.panels} data-home-faq>
      <HomeFaq />
    </div>
  </>;
}
