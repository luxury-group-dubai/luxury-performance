import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { defaultSocialImage } from '@/lib/social-images';
import { getCatalog } from '@/lib/shop/storefront';
import { novitecMake, novitecMakes } from '@/lib/shop/novitec-models';
import { novitecMarqueContent } from '@/lib/novitec-marques';
import { MarqueCatalogue } from '../marque-catalogue';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>>; params: Promise<{ make: string }> };
export function generateStaticParams() { return Object.keys(novitecMakes).map(make => ({ make })); }
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { make } = await params;
  const brand = novitecMake(make);
  if (!brand) return {};
  const copy = novitecMarqueContent[make];
  const title = copy?.title || `NOVITEC for ${brand.name}`;
  const description = copy?.description || `Explore NOVITEC parts for your ${brand.name}. Choose your model to find the available upgrades.`;
  const { filtered, suffix, titleSuffix } = catalogueMetadata(await searchParams);
  return { title: title + titleSuffix, description, ...(copy ? { openGraph: { title, description, url: `/brands/novitec/${make}`, images: [defaultSocialImage] } } : {}), alternates: { canonical: `/brands/novitec/${make}` + suffix }, robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true } };
}

export default async function NovitecModelsForMake({ params }: Props) {
  const { make } = await params;
  const brand = novitecMake(make);
  if (!brand) notFound();
  return <MarqueCatalogue make={brand.tag} catalog={await getCatalog()} />;
}
