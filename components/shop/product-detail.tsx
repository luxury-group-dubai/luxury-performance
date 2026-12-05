'use client';
import { ActionLabel } from '@/components/action-label';
import type { ProductCrumb } from '@/lib/shop/product-breadcrumbs';
import { ActionArrow } from '@/components/action-arrow';
import '@/app/shop-product.css';
import { galleryImageSources } from '@/lib/shop/gallery-images';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BadgeCheck, LockKeyhole, Minus, Plus, Wrench } from 'lucide-react';
import type { Product, InstallationService, ProductDetailsContent } from '@/lib/shop/types';
import { MoneyAmount } from '@/components/shop/money-amount';
import { productOptionFields, productOptionChoices, selectProductOption, productOptionLabel } from '@/lib/shop/product-options';
import { supplierOf, categoryOf, tagsFor, fitLabel } from '@/lib/shop/taxonomy';
import { partnerForSupplier } from '@/lib/partners';
import { ProductImagePlaceholder } from './product-image-placeholder';
import { ProductThumbnails } from './product-thumbnails';
import { ProductSelect } from './product-select';
import { ProductDetails } from './product-details';
import stockStyles from './stock-status.module.css';
import detailsStyles from './product-details.module.css';
import { ProductVideos } from './product-videos';
import { ProductOffer } from './product-offer';
import { isUsedPart, wheelGroupSize } from '@/lib/shop/used-parts';
import offerStyles from './product-offer.module.css';
import { useShopCart } from './cart-provider';
const galleryImageWidths = [320, 400, 480, 640, 750, 960, 1200, 1440, 1920, 2560, 3200, 3840];

const mobileGalleryWidths = [320, 400, 480, 576, 640, 750, 960, 1200, 1440, 1920];
const mobileGallerySize = 'calc(100vw - 72px)';

// Match the gallery column and its 12px image padding on each side.
const galleryImageSizes = [
  `(max-width: 700px) ${mobileGallerySize}`,
  '(max-width: 1150px) calc(48vw - 43px)',
  '(max-width: 1760px) calc(45vw - 24px)',
  'calc(50vw - 118px)',
].join(', ');

export function ProductDetail({product,backLink,initialVariant,installations,videos,preview=false,previewPath,previewLabel='Used parts preview',detailsContent,vehicleFitment}:{product:Product;backLink?:ProductCrumb;initialVariant?:string;installations:Record<string,InstallationService>;videos:string[];preview?:boolean;previewPath?:string;previewLabel?:string;detailsContent?:ProductDetailsContent;vehicleFitment?:string}){
 const previewHome = previewPath ?? '/shop/in-stock';
 const initial=product.variants.nodes.find(v=>v.id.split('/').pop()===initialVariant)||product.variants.nodes.find(v=>v.availableForSale)||product.variants.nodes[0];
 const images = [...new Map([...product.images.nodes, ...product.variants.nodes.flatMap(v => v.image ? [v.image] : [])].map(image => [image.url, image])).values()];
 const [withInstallation,setWithInstallation]=useState(false);
 const [variantId,setVariantId]=useState(initial.id),[photo,setPhoto]=useState(initial.image?.url || product.images.nodes[0]?.url || product.featuredImage?.url),[quantity,setQuantity]=useState(1);
 const variant=product.variants.nodes.find(v=>v.id===variantId)!, cart=useShopCart();
 const used=isUsedPart(product), groupSize=wheelGroupSize(product), setOnly=!!groupSize;
 function select(id:string){setVariantId(id);setQuantity(1);const v=product.variants.nodes.find(v=>v.id===id)!;setPhoto(v.image?.url || product.featuredImage?.url || images[0]?.url);setWithInstallation(false);const url=new URL(location.href);url.searchParams.set('variant',id.split('/').pop()!);history.replaceState(null,'',url);}
 const installation=installations[variantId];
 const optionFields=productOptionFields(product.variants.nodes);
 const category = categoryOf(product);
 const exhaust = /exhaust/i.test(`${category} ${product.productType}`);
 const fits=tagsFor(product,'fit');
 const mobileGallery = photo ? galleryImageSources(photo, mobileGalleryWidths, 576, 65).srcSet : undefined;
 const stockStatus = previewPath ? 'draft' : !variant.availableForSale ? 'unavailable' : variant.currentlyNotInStock ? 'special' : 'in-stock';
 const stockLabels = { draft: 'Draft', unavailable: 'Out of stock', special: 'Special Order', 'in-stock': 'In stock' };
 const variantNotes = (detailsContent || vehicleFitment) && (variant.sku || detailsContent?.fitmentNote) ? (
  <div className={detailsStyles.variantNotes}>
   {variant.sku && <p className={detailsStyles.partNumber} role="status">Part number <strong>{variant.sku}</strong></p>}
   {detailsContent?.fitmentNote && <p className={detailsStyles.fitment}>{detailsContent.fitmentNote}</p>}
  </div>
 ) : null;
 return <div className="shop-page shop-product-page">
  <div className="shop-product-layout">
   <div className="shop-topline shop-product-navigation">
    {!preview && backLink ? (backLink.href && <Link className="shop-product-back" href={backLink.href}><ArrowLeft size={14} aria-hidden="true" />{backLink.label}</Link>) : <>
     <Link href={preview ? previewHome : '/shop'}>{preview ? previewLabel : 'The collection'}</Link><span>/</span>
     <Link href={preview ? previewHome : partnerForSupplier(supplierOf(product)) ? `/partners/${supplierOf(product)}` : `/shop?brand=${supplierOf(product)}`}>{product.vendor}</Link><span>/</span><span>{category}</span>
    </>}
   </div>
   <div className="shop-product-meta">
    <span className="tiny-label">{product.vendor} / {category}</span>
    <span className={stockStyles.label} data-status={stockStatus}>{stockLabels[stockStatus]}</span>
   </div>
   <section className="shop-gallery" aria-label="Product images"><div className="shop-main-image">{photo?<picture>
   {mobileGallery && <source media="(max-width: 700px)" sizes={mobileGallerySize} srcSet={mobileGallery} />}
   <img
   {...galleryImageSources(photo, galleryImageWidths, 960)}
   alt={images.find(image => image.url === photo)?.altText || product.title}
   sizes={galleryImageSizes}
   loading="eager"
   fetchPriority="high"
   />
  </picture>:<ProductImagePlaceholder vendor={product.vendor} />}</div>{images.length>1&&<ProductThumbnails images={images} selected={photo} onSelect={setPhoto}/>}</section><section className="shop-product-information">
  <h1>{product.title.replace(/^TECHART\s*[-–]\s*/i, '')}</h1>
  <div className="shop-product-price">{preview && Number(variant.price.amount) === 0 ? 'Price pending' : <MoneyAmount price={variant.price} />}</div>
  {vehicleFitment && <p className={detailsStyles.fitment}>Selected vehicle: Lamborghini {vehicleFitment}</p>}
  {used && <p className="shop-condition">Used · limited to available stock</p>}
  {setOnly && <p className={offerStyles.setUnit}>{groupSize === 4 ? 'Complete set' : groupSize === 3 ? 'Three-wheel lot' : 'Wheel pair'} · {groupSize} wheels · Sold together</p>}
  {product.variants.nodes.length > 1 && <div className="shop-product-options">
   {optionFields.length ? optionFields.map((name, index) => <ProductSelect
    key={name}
    label={productOptionLabel(name, exhaust)}
    value={variant.selectedOptions.find(option => option.name === name)!.value}
    disabled={cart.busy}
    choices={productOptionChoices(product.variants.nodes, variant, optionFields, index).map(option => ({
     value: option.value,
     label: option.value + (!preview && !option.available ? ' — Out of stock' : ''),
    }))}
    onChange={value => {
     const next = selectProductOption(product.variants.nodes, variant, optionFields, index, value);
     if (next) select(next.id);
    }}
   />) : <ProductSelect
    label="Configuration"
    value={variantId}
    disabled={cart.busy}
    choices={product.variants.nodes.map(option => ({
     value: option.id,
     label: option.title + (!preview && !option.availableForSale ? ' — Out of stock' : ''),
    }))}
    onChange={select}
   />}
   {variantNotes}
  </div>}
  {product.variants.nodes.length === 1 && variantNotes && <div className="shop-product-options">{variantNotes}</div>}
  {installation && <label className="shop-installation-option"><input type="checkbox" checked={withInstallation} disabled={cart.busy || !variant.availableForSale} onChange={e=>setWithInstallation(e.target.checked)}/><span><strong>Add installation in Dubai <span>+ <MoneyAmount price={{ ...installation.price, amount: String(Number(installation.price.amount) * quantity) }} /></span></strong><small>{installation.title}{quantity>1?` · ${quantity} units`:''}</small><small>We’ll contact you to arrange the appointment.</small></span></label>}
  {product.variants.pageInfo.hasNextPage?<p>Please <a href={`https://lxpforged.com/products/${product.handle}`}>view all configurations in our existing store</a>.</p>:<div className="shop-purchase-row">{!setOnly && !previewPath && <div className="shop-quantity"><button disabled={quantity<=1||cart.busy} aria-label="Decrease quantity" onClick={()=>setQuantity(q=>q-1)}><Minus size={16}/></button><input aria-label="Quantity" type="number" min={1} max={99} value={quantity} onChange={e=>setQuantity(Math.max(1,Math.min(99,Number(e.target.value)||1)))}/><button disabled={quantity>=99||cart.busy} aria-label="Increase quantity" onClick={()=>setQuantity(q=>q+1)}><Plus size={16}/></button></div>}<button className="shop-button" disabled={preview||!variant.availableForSale||cart.busy} onClick={()=>!preview&&cart.add({handle:product.handle,variantId:variant.id,quantity,title:product.title,variantTitle:variant.title,installation:withInstallation && !!installation})}><ActionLabel>{preview?'Preview only':cart.busy?'Adding…':variant.availableForSale?'Add to cart':'Out of stock'}</ActionLabel><ActionArrow direction="right" size={18} /></button></div>}
  {used && <ProductOffer key={variant.id + ':' + quantity} product={product} variant={variant} quantity={setOnly ? 1 : quantity} setSize={groupSize} />}
  <p className="shop-delivery-note">{preview?'Review only. Purchasing is disabled in this preview.':variant.currentlyNotInStock?'Supplier order. Additional delivery time applies; we’ll confirm the estimate after your order.':'Availability is checked again when you add to your cart.'}</p>
  {!previewPath && <div className="shop-product-assurance">
   <span><BadgeCheck size={14} strokeWidth={1.5} aria-hidden="true" />Selected by Luxury Performance</span>
   <span><Wrench size={14} strokeWidth={1.5} aria-hidden="true" />Installation support in Dubai</span>
   <span><LockKeyhole size={14} strokeWidth={1.5} aria-hidden="true" />Secure Shopify checkout</span>
  </div>}
  {!!videos.length&&<a className="shop-video-jump action-secondary" href="#product-videos">Hear it in action <ActionArrow direction="right" size={16} /></a>}
  {!detailsContent && <>
   <details open className="shop-detail"><summary>The details <Plus size={16}/></summary><div className="shop-description shop-description-rich" dangerouslySetInnerHTML={{__html:product.descriptionHtml}}/>{variant.sku&&<p className="shop-sku">Part number: {variant.sku}</p>}</details>
   {!!fits.length&&<details className="shop-detail"><summary>Vehicle fitment <Plus size={16}/></summary><div className="shop-fit-tags">{fits.map(f=><span key={f}>{fitLabel(f)}</span>)}</div><p>Check your exact model and year before ordering.</p></details>}
   <div className="shop-product-help"><p>Every specification starts with a conversation.</p><Link className="action-secondary" href="/contact">Ask our team about this part <ActionArrow size={16} /></Link></div>
  </>}
  </section>
  </div>
  {detailsContent && <ProductDetails content={detailsContent} />}
  <ProductVideos ids={videos} title={product.title}/>
 </div>;
}
