'use client';
import { ActionLabel } from '@/components/action-label';
import type { ProductCrumb } from '@/lib/shop/product-breadcrumbs';
import { ActionArrow } from '@/components/action-arrow';
import '@/app/shop-product.css';
import { galleryImageSources } from '@/lib/shop/gallery-images';
import { WheelColours } from './wheel-colours';
import { wheelColours } from '@/lib/shop/novitec-wheel-colours';
import { useEffect, useState, type ReactNode } from 'react';
import { vehicleBackLabel } from '@/lib/shop/routes';
import { enquiryHref, enquiryVehicle } from '@/lib/shop/part-enquiry';
import { collectiblesReturnHref, featuredReturnHref, prepareCatalogueReturn, productReturnForEntry } from './product-navigation';
import Link from 'next/link';
import { ArrowLeft, BadgeCheck, LockKeyhole, Minus, Plus, Toolbox } from '@/components/icons';
import type { Product, InstallationService, ProductDetailsContent, VariantConfiguration } from '@/lib/shop/types';
import { MoneyAmount } from '@/components/shop/money-amount';
import { jaguarDrivetrainLabels, jaguarExhaustApplications, jaguarExhaustHandles, jaguarValvedExhaustHandle } from '@/lib/shop/jaguar-exhausts';
import { capristoProductGroups, ferrari296EcuNote } from '@/lib/shop/capristo-product-groups';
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

export function ProductDetail({children,fitmentLinks,product,backLink,initialVariant,initialColour,installations,videos,preview=false,previewPath,previewLabel='Used parts preview',detailsContent,vehicleFitment,configurations,initialFit}:{children?:ReactNode;fitmentLinks?:ReactNode;product:Product;backLink?:ProductCrumb;initialVariant?:string;initialColour?:string;installations:Record<string,InstallationService>;videos:string[];preview?:boolean;previewPath?:string;previewLabel?:string;detailsContent?:ProductDetailsContent;vehicleFitment?:string;configurations?:Record<string,VariantConfiguration>;initialFit?:string}){
 const [returnHref, setReturnHref] = useState<string>();
 useEffect(() => {
  // Read the destination after navigation has committed the new history entry.
  const frame = requestAnimationFrame(() => setReturnHref(productReturnForEntry(product.handle)));
  return () => cancelAnimationFrame(frame);
 }, [product.handle]);
 const backLabel = returnHref === featuredReturnHref || returnHref === collectiblesReturnHref ? 'Back to home' : returnHref?.startsWith('/brands/fi-exhaust') ? 'Back to FI Exhaust' : returnHref?.startsWith('/brands/gintani') ? 'Back to Gintani' : returnHref?.startsWith('/brands/zacoe') ? 'Back to ZACOE' : returnHref?.startsWith('/brands/capristo') ? 'Back to CAPRISTO' : returnHref?.startsWith('/brands/valvetronic') ? 'Back to Valvetronic' : returnHref?.startsWith('/brands/techart') ? 'Back to TECHART' : returnHref?.startsWith('/brands/novitec/lamborghini') ? 'Back to NOVITEC Lamborghini' : returnHref?.startsWith('/brands/novitec/ferrari') ? 'Back to NOVITEC Ferrari' : returnHref?.startsWith('/brands/novitec') ? 'Back to NOVITEC' : returnHref?.split(/[?#]/)[0] === '/shop' ? 'Back to shop' : returnHref?.startsWith('/in-stock') ? 'Back to in stock' : (returnHref?.startsWith('/categories/') || returnHref?.startsWith('/search?')) ? 'Back to results' : vehicleBackLabel(returnHref) ?? backLink?.label;
 const previewHome = previewPath ?? '/in-stock';
 const productVariants = product.variants.nodes;
 const requiresVehicleSelection = !!configurations && jaguarExhaustHandles.includes(product.handle);
 const applications = requiresVehicleSelection ? jaguarExhaustApplications.filter(([key]) =>
  productVariants.some(variant => configurations[variant.id]?.fitment.includes(key))) : [];
 const [fitment, setFitment] = useState(initialFit && applications.some(([key]) => key === initialFit) ? initialFit : '');
 const hideFixedOptions = capristoProductGroups.some(group => group.handle === product.handle);
 const combinedJaguar = product.handle === jaguarValvedExhaustHandle;
 const [jaguarVersion, setJaguarVersion] = useState(fitment.split('_')[2] || '');
 const jaguarDrivetrains = Object.entries(jaguarDrivetrainLabels).filter(([drive]) =>
  applications.some(([key]) => key === `f_type_${jaguarVersion}_${drive}`));
 const fitmentRequired = requiresVehicleSelection && !fitment;
 const variants = configurations && fitment
  ? productVariants.filter(variant => configurations[variant.id]?.fitment.includes(fitment))
  : productVariants;
 const initial = variants.find(variant => variant.id.split('/').pop() === initialVariant)
  || variants.find(variant => variant.availableForSale) || variants[0];
 const allImages = [...new Map([...product.images.nodes, ...productVariants.flatMap(v => v.image ? [v.image] : [])].map(image => [image.url, image])).values()];
 const [withInstallation,setWithInstallation]=useState(false);
 const [variantId,setVariantId]=useState(initial.id),[photo,setPhoto]=useState(initial.image?.url || product.images.nodes[0]?.url || product.featuredImage?.url),[quantity,setQuantity]=useState(1);
 const variant=variants.find(v=>v.id===variantId) ?? initial, cart=useShopCart();
 const palette = wheelColours(product, variant);
 const [colourName, setColourName] = useState(initialColour);
 const colour = palette?.find(item => item.name === colourName);
 const needsColour = !!palette && !colour;
 const selectedConfiguration = fitmentRequired ? undefined : configurations?.[variant.id];
 const matchingImages = selectedConfiguration ? allImages.filter(image => image.url === variant.image?.url || selectedConfiguration.photos.includes(image.url)) : [];
 const images = selectedConfiguration ? matchingImages : configurations && variant.image ? [variant.image] : allImages;
 const displayedPhoto = selectedConfiguration ? (images.find(image => image.url === photo) ?? images[0])?.url : photo;
 const visibleDetails = selectedConfiguration?.details ?? detailsContent;
 const used=isUsedPart(product), groupSize=wheelGroupSize(product), setOnly=!!groupSize;
 function select(id: string, nextFit = fitment) {
  const next = productVariants.find(item => item.id === id);
  if (!next) return;
  setVariantId(id);
  setQuantity(1);
  setPhoto(next.image?.url || product.featuredImage?.url || allImages[0]?.url);
  setWithInstallation(false);
  const url = new URL(location.href);
  if (palette && (!colour || !wheelColours(product, next)?.includes(colour))) {
   setColourName(undefined);
   url.searchParams.delete('colour');
  }
  if (requiresVehicleSelection) {
   if (nextFit) url.searchParams.set('fit', nextFit);
   else url.searchParams.delete('fit');
  }
  if (!requiresVehicleSelection || nextFit) url.searchParams.set('variant', id.split('/').pop()!);
  else url.searchParams.delete('variant');
  history.replaceState(history.state, '', url);
 }
 function chooseFitment(value: string) {
  const eligible = value ? productVariants.filter(item => configurations?.[item.id]?.fitment.includes(value)) : productVariants;
  const next = eligible.find(item => item.id === variant.id) || eligible.find(item => item.availableForSale) || eligible[0];
  if (!next) return;
  setFitment(value);
  select(next.id, value);
 }
 const installation=installations[variant.id];
 const askHref = enquiryHref(product, fitmentRequired ? undefined : variant,
  enquiryVehicle(product, returnHref ?? backLink?.href, fitment, vehicleFitment),
  withInstallation && !!installation, quantity, fitment, colour?.name);
 const optionFields=productOptionFields(variants, hideFixedOptions).filter(name => !combinedJaguar || name !== 'Drivetrain');
 const category = categoryOf(product);
 const exhaust = /exhaust/i.test(`${category} ${product.productType}`);
 const fits=tagsFor(product,'fit');
 const mobileGallery = displayedPhoto ? galleryImageSources(displayedPhoto, mobileGalleryWidths, 576, 65).srcSet : undefined;
 const stockStatus = previewPath ? 'draft' : !variant.availableForSale ? 'unavailable' : variant.currentlyNotInStock ? 'special' : 'in-stock';
 const stockLabels = { draft: 'Draft', unavailable: 'Out of stock', special: 'Special Order', 'in-stock': 'In stock' };
 const fitmentNote = visibleDetails?.fitmentNote || (selectedConfiguration && variant.sku ? ferrari296EcuNote(variant.sku) : undefined);
 const variantNotes = !fitmentRequired && (visibleDetails || vehicleFitment) && (variant.sku || fitmentNote) ? (
  <div className={detailsStyles.variantNotes}>
   {variant.sku && <p className={detailsStyles.partNumber} role="status">Part number <strong>{variant.sku}</strong></p>}
   {fitmentNote && <p className={detailsStyles.fitment}>{fitmentNote}</p>}
   {selectedConfiguration?.motorsport && <p className={detailsStyles.fitment}>CAPRISTO lists this configuration for motorsport use only.</p>}
  </div>
 ) : null;
 return <div className="shop-page shop-product-page">
  <div className="shop-product-layout">
   <div className="shop-topline shop-product-navigation">
    {(!preview || configurations || previewPath === '/brands/zacoe' || (previewPath === '/brands/fi-exhaust' && returnHref)) && backLink ? (backLink.href && <Link className="shop-product-back" href={returnHref ?? backLink.href} prefetch={false} onNavigate={() => { if (returnHref) prepareCatalogueReturn(returnHref); }}><ArrowLeft size={14} aria-hidden="true" />{backLabel}</Link>) : <>
     <Link href={preview ? previewHome : '/shop'}>{preview ? previewLabel : 'The collection'}</Link><span>/</span>
     <Link href={preview ? previewHome : partnerForSupplier(supplierOf(product)) ? `/brands/${supplierOf(product)}` : `/shop?brand=${supplierOf(product)}`}>{product.vendor}</Link><span>/</span><span>{category}</span>
    </>}
   </div>
   <div className="shop-product-meta">
    <span className="tiny-label">{product.vendor} / {category}</span>
    <span className={stockStyles.label} data-status={stockStatus}>{stockLabels[stockStatus]}</span>
   </div>
   <section className="shop-gallery" aria-label="Product images"><div className="shop-main-image">{displayedPhoto?<picture>
   {mobileGallery && <source media="(max-width: 700px)" sizes={mobileGallerySize} srcSet={mobileGallery} />}
   <img
   {...galleryImageSources(displayedPhoto, galleryImageWidths, 960)}
   alt={images.find(image => image.url === displayedPhoto)?.altText || product.title}
   sizes={galleryImageSizes}
   loading="eager"
   fetchPriority="high"
   />
  </picture>:<ProductImagePlaceholder vendor={product.vendor} />}</div>{images.length>1&&<ProductThumbnails images={images} selected={displayedPhoto} onSelect={setPhoto}/>}</section><section className="shop-product-information">
  <h1>{product.title.replace(/^TECHART\s*[-–]\s*/i, '')}</h1>
  <div className="shop-product-price">{fitmentRequired && "From "}{preview && Number(variant.price.amount) === 0 ? 'Price pending' : <MoneyAmount price={fitmentRequired ? product.priceRange.minVariantPrice : variant.price} />}</div>
  {vehicleFitment && <p className={detailsStyles.fitment}>Selected vehicle: Lamborghini {vehicleFitment}</p>}
  {used && <p className="shop-condition">Used · limited to available stock</p>}
  {setOnly && <p className={offerStyles.setUnit}>{groupSize === 4 ? 'Complete set' : groupSize === 3 ? 'Three-wheel lot' : 'Wheel pair'} · {groupSize} wheels · Sold together</p>}
  {requiresVehicleSelection && <div className="shop-product-options">
   {combinedJaguar && applications.length ? <>
    <ProductSelect label="Version" value={jaguarVersion} disabled={cart.busy}
     choices={[{ value: '', label: 'Select your F-Type version' }, ...['r', 's'].filter(value => applications.some(([key]) => key.startsWith(`f_type_${value}_`)))
      .map(value => ({ value, label: `F-Type V8 ${value.toUpperCase()}` }))]}
     onChange={value => { setJaguarVersion(value); chooseFitment(''); }} />
    {jaguarVersion && <ProductSelect label="Drivetrain" value={fitment} disabled={cart.busy}
     choices={[{ value: '', label: 'Select your drivetrain' }, ...jaguarDrivetrains.map(([value, label]) => ({ value: `f_type_${jaguarVersion}_${value}`, label }))]}
     onChange={chooseFitment} />}
   </> : applications.length ? <ProductSelect label="Vehicle fitment" value={fitment} disabled={cart.busy}
    choices={[{ value: '', label: 'Select your F-Type version' }, ...applications.map(([value, label]) => ({ value, label }))]}
    onChange={chooseFitment} /> : <p className={detailsStyles.fitment}>Fitment is unavailable. Contact our team to check your F-Type.</p>}
  </div>}
  {!fitmentRequired && variants.length > 1 && <div className="shop-product-options">
   {optionFields.length ? optionFields.map((name, index) => {
    const choices = productOptionChoices(variants, variant, optionFields, index);
    if ((combinedJaguar || hideFixedOptions) && choices.length <= 1) return null;
    return <ProductSelect
     key={name}
     label={palette && name === 'Variant' ? 'Tyres' : productOptionLabel(name, exhaust)}
     value={variant.selectedOptions.find(option => option.name === name)!.value}
     disabled={cart.busy}
     choices={choices.map(option => ({
      value: option.value,
      label: option.value + (!preview && !option.available ? ' — Out of stock' : ''),
     }))}
     onChange={value => {
      const next = selectProductOption(variants, variant, optionFields, index, value);
      if (next) select(next.id);
     }}
    />;
   }) : <ProductSelect
    label="Configuration"
    value={variantId}
    disabled={cart.busy}
    choices={variants.map(option => ({
     value: option.id,
     label: option.title + (!preview && !option.availableForSale ? ' — Out of stock' : ''),
    }))}
    onChange={select}
   />}
   {palette && <WheelColours options={palette} solidOnly={!optionFields.includes('Finish')} selected={colour} disabled={cart.busy} onChange={choice => {
    setColourName(choice.name);
    const url = new URL(location.href);
    url.searchParams.set('variant', variant.id.split('/').pop()!);
    url.searchParams.set('colour', choice.name);
    history.replaceState(history.state, '', url);
   }} />}
   {variantNotes}
  </div>}
  {variants.length === 1 && variantNotes && <div className="shop-product-options">{variantNotes}</div>}
  {installation && <label className="shop-installation-option"><input type="checkbox" checked={withInstallation} disabled={cart.busy || !variant.availableForSale} onChange={e=>setWithInstallation(e.target.checked)}/><span><strong>Add installation in Dubai <span>+ <MoneyAmount price={{ ...installation.price, amount: String(Number(installation.price.amount) * quantity) }} /></span></strong><small>{installation.title}{quantity>1?` · ${quantity} units`:''}</small><small>We’ll contact you to arrange the appointment.</small></span></label>}
  {product.variants.pageInfo.hasNextPage?<p>Please <a href={`https://lxpforged.com/products/${product.handle}`}>view all configurations in our existing store</a>.</p>:<div className="shop-purchase-row">{!setOnly && !previewPath && <div className="shop-quantity"><button disabled={quantity<=1||cart.busy} aria-label="Decrease quantity" onClick={()=>setQuantity(q=>q-1)}><Minus size={16}/></button><input aria-label="Quantity" type="number" min={1} max={99} value={quantity} onChange={e=>setQuantity(Math.max(1,Math.min(99,Number(e.target.value)||1)))}/><button disabled={quantity>=99||cart.busy} aria-label="Increase quantity" onClick={()=>setQuantity(q=>q+1)}><Plus size={16}/></button></div>}<button className="shop-button" disabled={preview||fitmentRequired||needsColour||!variant.availableForSale||cart.busy} onClick={()=>!preview&&!fitmentRequired&&cart.add({handle:product.handle,variantId:variant.id,colour:colour?.name,quantity,title:product.title,variantTitle:variant.title,installation:withInstallation && !!installation})}><ActionLabel>{preview?'Preview only':fitmentRequired?'Select your vehicle':cart.busy?'Adding…':!variant.availableForSale?'Out of stock':needsColour?'Select a colour':'Add to cart'}</ActionLabel><ActionArrow direction="right" size={18} /></button></div>}
  {used && <ProductOffer key={variant.id + ':' + quantity} product={product} variant={variant} quantity={setOnly ? 1 : quantity} setSize={groupSize} />}
  <p className="shop-delivery-note">{preview?'Review only. Purchasing is disabled in this preview.':variant.currentlyNotInStock?
   <>Allow extra time for supplier delivery and preparation in Dubai. <Link href={askHref} prefetch={false}>Check availability</Link></>
   :'Availability is checked again when you add to your cart.'}</p>
  {!previewPath && <div className="shop-product-assurance">
   <span><BadgeCheck size={14} aria-hidden="true" />Selected by Luxury Performance</span>
   <span><Toolbox size={14} aria-hidden="true" />Installation support in Dubai</span>
   <span><LockKeyhole size={14} aria-hidden="true" />Secure Shopify checkout</span>
  </div>}
  {!!videos.length&&<a className="shop-video-jump action-secondary" href="#product-videos">Hear it in action <ActionArrow direction="right" size={16} /></a>}
  {!visibleDetails && <>
   <details open className="shop-detail"><summary>The details <Plus size={16}/></summary><div className="shop-description shop-description-rich" dangerouslySetInnerHTML={{__html:product.descriptionHtml}}/>{variant.sku&&<p className="shop-sku">Part number: {variant.sku}</p>}</details>
   {(fits.length > 0 || fitmentLinks) && <details className="shop-detail"><summary>Vehicle fitment <Plus size={16}/></summary><div className="shop-fit-tags">{fits.map(f=><span key={f}>{fitLabel(f)}</span>)}</div><p>Check your exact model and year before ordering.</p>{fitmentLinks}</details>}
   <div className="shop-product-help"><p>Every specification starts with a conversation.</p><Link className="action-secondary" href={askHref} prefetch={false}>Ask our team about this part <ActionArrow size={16} /></Link></div>
  </>}
  </section>
  </div>
  {visibleDetails && <ProductDetails content={visibleDetails} fitmentLinks={fitmentLinks} enquiryHref={askHref} />}
  <ProductVideos ids={videos} title={product.title}/>
  {children}
 </div>;
}
