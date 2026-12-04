import type { Metadata } from 'next';
import { shopBrandHref } from '@/lib/shop/routes';
import { nlargoPath } from '@/lib/nlargo-allocation';
import { NovitecVersionPicker } from '../../version-picker';

export const metadata: Metadata = {
  title: 'NOVITEC Ferrari 12Cilindri, Spider and N-LARGO',
  description: 'Choose the Ferrari 12Cilindri, 12Cilindri Spider or N-LARGO to explore NOVITEC parts and private projects with Luxury Performance.',
  alternates: { canonical: '/partners/novitec/ferrari/12cilindri' },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
};

const versions = [
  {
    name: '12Cilindri N-LARGO', image: '/images/novitec-models/12cilindri-nlargo-side.jpg',
    href: nlargoPath, action: 'Explore N-LARGO', isNew: true,
    description: 'Discover the widebody project and discuss a conversion allocation or complete vehicle.',
  },
  {
    name: '12Cilindri Spider', image: '/images/novitec-models/12cilindri-spider-side.jpg',
    href: shopBrandHref('novitec', { make: 'ferrari', model: '12cilindri', body: 'spider' }),
    action: 'Explore Spider parts',
    description: 'Browse the NOVITEC parts catalogue for the Ferrari 12Cilindri Spider.',
  },
  {
    name: '12Cilindri Coupé', image: '/images/novitec-models/12cilindri-coupe-side.jpg',
    href: shopBrandHref('novitec', { make: 'ferrari', model: '12cilindri', body: 'coupe' }),
    action: 'Explore Coupé parts',
    description: 'Browse the NOVITEC parts catalogue for the Ferrari 12Cilindri Coupé.',
  },
];

export default function Novitec12CilindriVersions() {
  return <NovitecVersionPicker marque="Ferrari" model="12Cilindri" introduction="Explore the Coupé, Spider or N-LARGO." versions={versions} />;
}
