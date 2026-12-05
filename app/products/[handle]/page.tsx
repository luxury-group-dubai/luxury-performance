import { defaultSocialImage } from '@/lib/social-images';
import { huracanProductSkus, huracanVersion, matchesHuracanSku } from '@/lib/shop/novitec-huracan-fitment';
import { matchingContext, productBackLink } from '@/lib/shop/product-breadcrumbs';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProduct } from '@/lib/shop/storefront';
import { productInstallations } from '@/lib/shop/installation-server';
import { getProductVideos } from '@/lib/shop/videos-server';
import { ProductDetail } from '@/components/shop/product-detail';
import { getProductDetailsContent, scopeHuracanProductDetails } from '@/lib/shop/product-details-server';
type Props={params:Promise<{handle:string}>;searchParams:Promise<{variant?:string;from?:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {handle}=await params;const p=await getProduct(handle);return {title:p?.seo.title||p?.title||'Product',description:p?.seo.description||p?.description.slice(0,160),alternates:{canonical:`/products/${handle}`},openGraph:p?{title:p.title,description:p.seo.description||p.description.slice(0,160),images:[defaultSocialImage]}:undefined,robots:{index:process.env.SHOP_SEO_LIVE==='true',follow:true}};}
export default async function ProductPage({ params, searchParams }: Props) {
  const { handle } = await params;
  const p = await getProduct(handle);
  if (!p) notFound();
  const { variant, from } = await searchParams;
  const context = matchingContext(p, from);
  const selectedHuracan = context && huracanVersion(context);
  const allowedSkus = selectedHuracan && huracanProductSkus(context, handle);
  const scopedVariants = allowedSkus ? p.variants.nodes.filter(item => matchesHuracanSku(allowedSkus, item.sku)) : p.variants.nodes;
  if (!scopedVariants.length) notFound();
  const product = allowedSkus ? { ...p, variants: { nodes: scopedVariants, pageInfo: { hasNextPage: false } } } : p;
  const [detailsContent, installations, videos] = await Promise.all([
    getProductDetailsContent(p.id),
    productInstallations(product),
    p.tags.includes('brand_valvetronic') ? getProductVideos(p.id) : [],
  ]);
  const origin=process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3002';const schema={'@context':'https://schema.org','@type':'Product',name:p.title,description:p.description,image:p.images.nodes.map(i=>i.url),brand:{'@type':'Brand',name:p.vendor},offers:p.variants.nodes.map(v=>({'@type':'Offer',url:`${origin}/products/${handle}?variant=${v.id.split('/').pop()}`,price:v.price.amount,priceCurrency:v.price.currencyCode,sku:v.sku||undefined,availability:`https://schema.org/${!v.availableForSale?'OutOfStock':v.currentlyNotInStock?'BackOrder':'InStock'}`,itemCondition:p.tags.includes('condition_used')?'https://schema.org/UsedCondition':undefined}))};
  const scopedDetails = selectedHuracan && detailsContent ? scopeHuracanProductDetails(detailsContent, selectedHuracan, scopedVariants) : detailsContent;
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/><ProductDetail key={selectedHuracan ? `${p.id}-${selectedHuracan.name}` : p.id} product={product} vehicleFitment={selectedHuracan?.name} backLink={productBackLink(p,from)} initialVariant={variant} detailsContent={scopedDetails} installations={installations} videos={videos}/></>;
}
