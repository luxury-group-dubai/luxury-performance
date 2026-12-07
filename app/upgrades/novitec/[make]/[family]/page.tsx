import { huracanVersions } from '@/lib/shop/novitec-huracan-fitment';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { addedFerrariFamilies } from '@/lib/shop/novitec-ferrari-range';
import { lamborghiniVariantFamilies } from '@/lib/shop/novitec-lamborghini-range';
import { novitecMake, novitecModelName, novitecModelPath, novitecProductsForMake, novitecShopProfile } from '@/lib/shop/novitec-models';
import { novitecListedVariants } from '@/lib/shop/novitec-variants';
import { shopBrandHref } from '@/lib/shop/routes';
import { getCatalog } from '@/lib/shop/storefront';
import { tagsFor } from '@/lib/shop/taxonomy';
import { NovitecVersionPicker } from '../../version-picker';

type Props = { params: Promise<{ make: string; family: string }> };
function familyVariants(make: string, family: string) {
  const families = make === 'ferrari' ? addedFerrariFamilies : make === 'lamborghini' ? lamborghiniVariantFamilies : undefined;
  return families && Object.hasOwn(families, family) ? novitecListedVariants(make, family) : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { make, family } = await params;
  const marque = novitecMake(make)?.name;
  if (!marque || !familyVariants(make, family)) return {};
  const name = novitecModelName(family);
  return {
    title: `NOVITEC ${marque} ${name} Versions`,
    description: `Choose your ${marque} ${name} version and explore the NOVITEC parts for your car.`,
    alternates: { canonical: novitecModelPath(make, family) },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
  };
}

export default async function NovitecFamilyVersions({ params }: Props) {
  const { make, family } = await params;
  const versions = familyVariants(make, family);
  const marque = novitecMake(make)?.name;
  if (!versions || !marque) notFound();
  const products = novitecProductsForMake(await getCatalog(), make);
  const models = new Set(products.flatMap(product => tagsFor(product, 'model')));
  const available = make === 'lamborghini' && family === 'huracan' ? versions : versions.filter(version => models.has(version.tag));
  if (!available.length) notFound();
  const name = novitecModelName(family);

  return <NovitecVersionPicker marque={marque} model={name} introduction="Select your version to explore NOVITEC parts for your car." versions={available.map(version => ({
    name: version.name,
    isNew: version.isNew,
    image: novitecShopProfile(family, version.key)?.src,
    href: shopBrandHref('novitec', { make, model: family, body: version.key }),
    action: huracanVersions({ brand: 'novitec', make, model: family, body: version.key }).length ? 'Choose version' : 'Shop parts',
  }))} />;
}
