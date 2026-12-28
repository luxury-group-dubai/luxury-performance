import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { zacoeModelContent } from '@/lib/shop/zacoe-make-content';
import { zacoeBrandPath, zacoeModel, zacoeModels } from '@/lib/shop/zacoe-range';
import { ZacoeModelPage } from '../../vehicle-pages';
import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
type Props = {params:Promise<{make:string;model:string}>; searchParams:Promise<Record<string,string|string[]|undefined>>};
export function generateStaticParams() { return zacoeModels.map(model => ({make:model.make,model:model.model})); }
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata> {
  const {make,model} = await params; const vehicle = zacoeModel(make, model);
  if (!vehicle) return {};
  const {filtered,suffix,titleSuffix}=catalogueMetadata(await searchParams);
  const name=vehicle.makeName + ' ' + vehicle.modelName;
  const copy = zacoeModelContent[vehicle.model];
  return {title:(copy?.title ?? 'ZACOE ' + name + ' Carbon Fibre Kits in Dubai') + titleSuffix,
    description:copy?.description ?? 'Explore official ZACOE galleries, body kits and individual compatible parts for the ' + name + ' in the UAE and GCC.',
    alternates:{canonical:zacoeBrandPath(make,vehicle.model) + suffix},robots:{index:process.env.SHOP_SEO_LIVE === 'true' && !filtered,follow:true}};
}
export default async function Page({params,searchParams}:Props) {
  const {make,model}=await params; const vehicle=zacoeModel(make,model);
  if(!vehicle)notFound();
  if(model !== vehicle.model) {
    const query=new URLSearchParams();
    for (const [key,value] of Object.entries(await searchParams)) for(const entry of Array.isArray(value)?value:value?[value]:[]) query.append(key,entry);
    permanentRedirect(zacoeBrandPath(make,vehicle.model) + (query.size?'?'+query:''));
  }
  return <ZacoeModelPage vehicle={vehicle} />;
}
