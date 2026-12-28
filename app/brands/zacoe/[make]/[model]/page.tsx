import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { ZacoeBreadcrumbs, zacoeMetadata } from '../../seo';
import { zacoeBrandPath, zacoeModel, zacoeModels } from '@/lib/shop/zacoe-range';
import { ZacoeModelPage } from '../../vehicle-pages';
type Props = {params:Promise<{make:string;model:string}>; searchParams:Promise<Record<string,string|string[]|undefined>>};
export function generateStaticParams() { return zacoeModels.map(model => ({make:model.make,model:model.model})); }
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata> {
  const {make,model} = await params; const vehicle = zacoeModel(make, model);
  if (!vehicle) return {};
  return zacoeMetadata(make, await searchParams, vehicle.model);
}
export default async function Page({params,searchParams}:Props) {
  const {make,model}=await params; const vehicle=zacoeModel(make,model);
  if(!vehicle)notFound();
  if(model !== vehicle.model) {
    const query=new URLSearchParams();
    for (const [key,value] of Object.entries(await searchParams)) for(const entry of Array.isArray(value)?value:value?[value]:[]) query.append(key,entry);
    permanentRedirect(zacoeBrandPath(make,vehicle.model) + (query.size?'?'+query:''));
  }
  return <>
    <ZacoeBreadcrumbs make={make} name={vehicle.makeName} model={vehicle} />
    <ZacoeModelPage vehicle={vehicle} />
  </>;
}
