import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { zacoeMakes, zacoeModels, zacoePickerRedirect } from '@/lib/shop/zacoe-range';
import { ZacoeMakePage } from '../vehicle-pages';
import { ZacoeBreadcrumbs, zacoeMetadata } from '../seo';
type Props = { params: Promise<{make: string}>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export function generateStaticParams() { return zacoeMakes.map(make => ({make: make.slug})); }
export async function generateMetadata({params, searchParams}: Props): Promise<Metadata> {
  const {make} = await params; const brand = zacoeMakes.find(item => item.slug === make);
  if (!brand) return {};
  return zacoeMetadata(make, await searchParams);
}
export default async function Page({params, searchParams}: Props) {
  const {make} = await params; const brand = zacoeMakes.find(item => item.slug === make);
  if (!brand) notFound();
  const destination = zacoePickerRedirect(await searchParams, make);
  if (destination) permanentRedirect(destination);
  return <>
    <ZacoeBreadcrumbs make={make} name={brand.name} />
    <ZacoeMakePage make={brand} models={zacoeModels.filter(model => model.make === make)} />
  </>;
}
