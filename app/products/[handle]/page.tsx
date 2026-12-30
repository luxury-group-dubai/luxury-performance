import { defaultSocialImage } from '@/lib/social-images';
import { ProductRelated } from '@/components/shop/product-related';
import { ProductModelLinks } from '@/components/shop/product-model-links';
import { productFitmentNavigation } from '@/app/preview/shop/vehicle-data';
import { competizioneName, display812Title, spacer812 } from '@/lib/shop/novitec-ferrari-fitment';
import { huracanProductSkus, huracanVersion, matchesHuracanSku } from '@/lib/shop/novitec-huracan-fitment';
import { matchingContext, productBackLink, sameSiteShopReferrer } from '@/lib/shop/product-breadcrumbs';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { r8DraftHandles, r8ReplacementPipesHandle, r8ReplacementPipesTitle } from '@/lib/shop/capristo-r8';
import { capristoFitment } from '@/lib/shop/capristo-fitment';
import { capristoProductGroups } from '@/lib/shop/capristo-product-groups';
import { audiC8ExhaustHandle } from '@/lib/shop/capristo-audi-exhaust';
import { jaguarExhaustHandles } from '@/lib/shop/jaguar-exhausts';
import { getCapristoDraftExhausts, getFiDraft } from '@/lib/shop/capristo-exhausts-preview';
import { getProduct } from '@/lib/shop/storefront';
import { productSeo } from '@/lib/shop/product-seo';
import { getZacoeDraft } from '@/lib/shop/zacoe-draft-preview';
import { zacoeProductPhotos } from '@/lib/shop/zacoe-artwork';
import { productInstallations } from '@/lib/shop/installation-server';
import { getProductVideos } from '@/lib/shop/videos-server';
import { ProductDetail } from '@/components/shop/product-detail';
import { getProductDetailsContent, getVariantConfigurations, scopeCompetizioneSpacers, scopeHuracanProductDetails } from '@/lib/shop/product-details-server';
const configurableCapristoHandles = [...jaguarExhaustHandles, audiC8ExhaustHandle, ...r8DraftHandles, ...capristoProductGroups.map(group => group.handle)];
type Props={params:Promise<{handle:string}>;searchParams:Promise<{variant?:string;colour?:string;from?:string;fit?:string;fitment?:string}>};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const live = await getProduct(handle);
  const product = live ?? (configurableCapristoHandles.includes(handle)
    ? (await getCapristoDraftExhausts(handle)).find(item => item.handle === handle)
    : handle.startsWith('zacoe-') ? await getZacoeDraft(handle) : await getFiDraft(handle));
  const seo = product && productSeo({ ...product, title: display812Title(product) });
  return {
    title: seo ? { absolute: seo.title } : 'Product',
    description: seo?.description,
    alternates: { canonical: `/products/${handle}` },
    openGraph: seo ? { ...seo, images: [defaultSocialImage] } : undefined,
    robots: { index: !!live && process.env.SHOP_SEO_LIVE === 'true', follow: true },
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { handle } = await params;
  const live = await getProduct(handle);
  const groupedCapristo = configurableCapristoHandles.includes(handle);
  const draft = live ? undefined : groupedCapristo ? (await getCapristoDraftExhausts(handle)).find(item => item.handle === handle) : handle.startsWith('zacoe-') ? await getZacoeDraft(handle) : await getFiDraft(handle);
  const found = live ? (live.vendor.toUpperCase() === 'ZACOE' ? zacoeProductPhotos(live) : live) : draft;
  if (!found) notFound();
  // Shopify may fall back to the X-pipe photo when the straight pipes have no media.
  const listing = handle === 'capristo-ferrari-12cilindri-midpipes' ? {
    ...found, variants: { ...found.variants, nodes: found.variants.nodes.map(item =>
      item.sku === '02FE14903005' && (!item.image || item.image.url === found.featuredImage?.url)
        ? { ...item, image: { url: '/images/capristo-stories/12cilindri-straight-render.webp',
          altText: 'CAPRISTO Ferrari 12Cilindri straight pipes · illustrative render' } } : item) },
  } : found;
  const p = process.env.NODE_ENV === 'development' && handle === r8ReplacementPipesHandle
    ? { ...listing, title: r8ReplacementPipesTitle } : listing;
  const { variant, colour, from, fit, fitment } = await searchParams;
  const context = matchingContext(p, fitment ?? from);
  const selectedHuracan = context && huracanVersion(context);
  const allowedSkus = selectedHuracan && huracanProductSkus(context, handle);
  const edition = competizioneName(context);
  const limitedSpacers = edition && handle === spacer812;
  const scopedVariants = limitedSpacers
    ? p.variants.nodes.filter(item => item.sku === 'F5 812 10' || item.sku === 'F5 812 11')
    : allowedSkus ? p.variants.nodes.filter(item => matchesHuracanSku(allowedSkus, item.sku)) : p.variants.nodes;
  if (!scopedVariants.length) notFound();
  const product = {
    ...p, title: display812Title(p, edition),
    variants: allowedSkus || limitedSpacers ? { nodes: scopedVariants, pageInfo: { hasNextPage: false } } : p.variants,
  };
  const [detailsContent, installations, videos, configurations] = await Promise.all([
    getProductDetailsContent(p.id),
    draft ? {} : productInstallations(product),
    p.tags.includes('brand_valvetronic') ? getProductVideos(p.id) : [],
    groupedCapristo ? getVariantConfigurations(scopedVariants.map(item => item.id)) : undefined,
  ]);
  const origin=process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3002';const schema={'@context':'https://schema.org','@type':'Product',name:product.title,description:p.description,image:p.images.nodes.map(i=>i.url),brand:{'@type':'Brand',name:p.vendor},offers:product.variants.nodes.map(v=>({'@type':'Offer',url:`${origin}/products/${handle}?variant=${v.id.split('/').pop()}`,price:v.price.amount,priceCurrency:v.price.currencyCode,sku:v.sku||undefined,availability:`https://schema.org/${!v.availableForSale?'OutOfStock':v.currentlyNotInStock?'BackOrder':'InStock'}`,itemCondition:p.tags.includes('condition_used')?'https://schema.org/UsedCondition':undefined}))};
  const scopedDetails = limitedSpacers && detailsContent ? scopeCompetizioneSpacers(detailsContent)
    : selectedHuracan && detailsContent ? scopeHuracanProductDetails(detailsContent, selectedHuracan, scopedVariants) : detailsContent;
  let backFrom = edition ? fitment ?? from : from;
  if (!backFrom) {
    const request = await headers();
    if (request.get('sec-fetch-mode') === 'navigate') {
      backFrom = sameSiteShopReferrer(request.get('referer'), request.get('host'));
    }
  }
  const groupedR8 = r8DraftHandles.includes(handle);
  const newGroup = capristoProductGroups.find(group => group.handle === handle);
  const preferredVariant = (groupedR8 || newGroup) && context?.make && context.model && (context.fit || context.generation)
    ? scopedVariants.find(item => configurations?.[item.id]?.fitment.some(key =>
      context.fit ? key === context.fit : capristoFitment(key, context.make!, context.model!)?.generation === context.generation))
    : undefined;
  const previewPath = draft ? (draft.vendor === 'FI Exhaust' ? '/brands/fi-exhaust' : draft.vendor === 'ZACOE' ? '/brands/zacoe' : '/brands/capristo') : undefined;
  const { makes, models } = live ? productFitmentNavigation(p, detailsContent?.fitment?.primaryHtml) : { makes: [], models: [] };
  return <>
    {!draft && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />}
    <ProductDetail key={edition ? p.id + edition : selectedHuracan ? `${p.id}-${selectedHuracan.name}` : p.id} product={product}
      fitmentLinks={models.length ? <ProductModelLinks models={models} /> : undefined}
      vehicleFitment={selectedHuracan?.name} backLink={productBackLink(p, backFrom, models)} initialColour={colour} initialVariant={variant ?? preferredVariant?.id.split('/').pop()}
      detailsContent={scopedDetails} installations={installations} videos={videos}
      configurations={configurations} initialFit={fit ?? context?.fit} preview={!!draft} previewPath={previewPath}
      previewLabel={draft ? 'Catalogue preview' : undefined}>
      {live && <ProductRelated product={p} makes={makes} />}
    </ProductDetail>
  </>;
}
