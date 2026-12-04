import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { addedFerrariFamilies } from '@/lib/shop/novitec-ferrari-range';
import { novitecModelCover, novitecModelName, novitecModelPath, novitecProductsForMake } from '@/lib/shop/novitec-models';
import { novitecListedVariants } from '@/lib/shop/novitec-variants';
import { shopBrandHref } from '@/lib/shop/routes';
import { getCatalog } from '@/lib/shop/storefront';
import { tagsFor } from '@/lib/shop/taxonomy';
import { FerrariVersionPicker } from '../../ferrari/version-picker';

type Props = { params: Promise<{ make: string; family: string }> };
const ferrariVariants = (make: string, family: string) =>
  make === 'ferrari' && Object.hasOwn(addedFerrariFamilies, family) ? novitecListedVariants(make, family) : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { make, family } = await params;
  if (!ferrariVariants(make, family)) return {};
  const name = novitecModelName(family);
  return {
    title: `NOVITEC Ferrari ${name} Versions`,
    description: `Choose your Ferrari ${name} version and explore the NOVITEC parts for your car.`,
    alternates: { canonical: novitecModelPath(make, family) },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
  };
}

export default async function FerrariVersions({ params }: Props) {
  const { make, family } = await params;
  const versions = ferrariVariants(make, family);
  if (!versions) notFound();
  const products = novitecProductsForMake(await getCatalog(), make);
  const models = new Set(products.flatMap(product => tagsFor(product, 'model')));
  const available = versions.filter(version => models.has(version.tag));
  if (!available.length) notFound();
  const name = novitecModelName(family);

  return <FerrariVersionPicker model={name} introduction="Select your version to explore NOVITEC parts for your car." versions={available.map(version => ({
    name: version.name,
    isNew: version.isNew,
    image: novitecModelCover(version.model),
    href: shopBrandHref('novitec', { make, model: family, body: version.key }),
    action: 'Shop parts',
  }))} />;
}
