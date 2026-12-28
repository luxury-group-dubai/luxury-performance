import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { zacoeMakes, zacoeBrandPath, zacoeModels } from '@/lib/shop/zacoe-range';
import { ZacoeMakePage } from '../vehicle-pages';
import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import { zacoeMakeContent } from '@/lib/shop/zacoe-make-content';
type Props = { params: Promise<{make: string}>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export function generateStaticParams() { return zacoeMakes.map(make => ({make: make.slug})); }
export async function generateMetadata({params, searchParams}: Props): Promise<Metadata> {
  const {make} = await params; const brand = zacoeMakes.find(item => item.slug === make);
  if (!brand) return {};
  const {filtered, suffix, titleSuffix} = catalogueMetadata(await searchParams);
  const copy = zacoeMakeContent[make];
  return {title:(copy?.title ?? 'ZACOE ' + brand.name + ' Body Kits in Dubai') + titleSuffix,
    description:copy?.description ?? 'Explore ZACOE carbon fibre upgrades for your ' + brand.name + '. Choose your model, compare kits and find available parts.',
    alternates:{canonical:zacoeBrandPath(make) + suffix}, robots:{index:process.env.SHOP_SEO_LIVE === 'true' && !filtered,follow:true}};
}
export default async function Page({params}: Props) {
  const {make} = await params; const brand = zacoeMakes.find(item => item.slug === make);
  if (!brand) notFound();
  return <ZacoeMakePage make={brand} models={zacoeModels.filter(model => model.make === make)} />;
}
