import { cookies } from 'next/headers';
import { isOfferedVariant } from '@/lib/shop/novitec-paused-variants';
import { storefront, getProduct } from '@/lib/shop/storefront';
import { CART_QUERY, CART_CREATE, CART_ADD, CART_UPDATE } from '@/lib/shop/queries';
import { getVariantStock } from '@/lib/shop/inventory';
import { wheelColours } from '@/lib/shop/novitec-wheel-colours';
import { lineColour, planAddition, orderLines, checkoutLines, checkoutIssue } from '@/lib/shop/order-policy';
import { installationFor, installationGroup, installationHandles, parentQuantity, linkedInstallationUpdates } from '@/lib/shop/installation';
import { getInstallation, cartWithInstallations } from '@/lib/shop/installation-server';
import { cartThumbnailUrl } from '@/lib/shop/cart-thumbnail';
import { validMcLarenSpofecBuild } from '@/lib/shop/novitec-mclaren-spofec-system';
import { validLamborghiniBuild } from '@/lib/shop/novitec-lamborghini-system';
import { validFerrariBuild } from '@/lib/shop/novitec-ferrari-system';
import { validNovitecSystem } from '@/lib/shop/novitec-system';
import { validSystem, systemVariant } from '@/lib/shop/capristo-system';
import { capristoCartUpdates, currentCapristoPart } from '@/lib/shop/capristo-retired';
import type { Cart } from '@/lib/shop/types';
const cookieName='lxp_shop_cart';
const locks = new Map<string, Promise<void>>();
async function exclusive<T>(key:string,work:()=>Promise<T>) { const previous=locks.get(key)||Promise.resolve(); let release!:()=>void;const next=new Promise<void>(r=>{release=r;});locks.set(key,next);await previous;try{return await work();}finally{release();if(locks.get(key)===next)locks.delete(key);} }
async function visible(cart: Cart | null, checked = false) {
  if (!cart) return null;
  const decorated = await cartWithInstallations(cart).catch(() => cart);
  if (!decorated) return null;
  const { totalQuantity, cost, lines } = decorated;
  const nodes = lines.nodes.map(line => ({ ...line, thumbnailUrl: cartThumbnailUrl(line.merchandise) }));
  return { totalQuantity, cost, lines: { ...lines, nodes }, checkoutUrl: checked ? cart.checkoutUrl : undefined };
}
async function readCart(){const id=(await cookies()).get(cookieName)?.value;if(!id)return null;return (await storefront<{cart:Cart|null}>(CART_QUERY,{id},true)).cart;}
export async function GET() {
  try {
    const cart = await readCart();
    const restore = cart && !cart.lines.pageInfo.hasNextPage && capristoCartUpdates(cart.lines.nodes).length > 0;
    return Response.json({ cart: await visible(cart), restore: restore || undefined }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ message: 'Your cart could not load. Please try again.' }, { status: 503 });
  }
}
type MutationResult={cart:Cart|null;userErrors:{message:string}[];warnings:{message:string}[]};
async function mutate(query:string,variables:Record<string,unknown>){const data=await storefront<Record<string,MutationResult>>(query,variables,true);const result=Object.values(data)[0];if(result.userErrors.length)throw new Error(result.userErrors.map(e=>e.message).join(' '));if(!result.cart)throw new Error('Could not update your cart. Please try again.');return result;}
export async function POST(request:Request){
  const origin=request.headers.get('origin');if(!origin||origin!==new URL(request.url).origin)return Response.json({message:'Please reload the page and try again.'},{status:403});
  let body:Record<string,unknown>;try{body=await request.json();}catch{return Response.json({message:'Invalid request.'},{status:400});}
  const cookieStore=await cookies();const key=cookieStore.get(cookieName)?.value||crypto.randomUUID();
  return exclusive(key,async()=>{
    try {
      let cart=await readCart();
      if(cart?.lines.pageInfo.hasNextPage)return Response.json({message:'Please complete your current order before adding more items.'},{status:400});
      // Shopify can change line IDs when merchandise changes. Restore on a
      // same-origin POST, and let the customer review changes before checkout.
      if (cart && (body.action === 'restore' || body.action === 'checkout')) {
        const updates = capristoCartUpdates(cart.lines.nodes);
        if (updates.length) {
          const result = await mutate(CART_UPDATE, { cartId: cart.id, lines: updates });
          const restored = await visible(result.cart);
          if (body.action === 'checkout' || result.warnings?.length || restored?.totalQuantity !== cart.totalQuantity)
            return Response.json({ cart: restored, message: 'Please review your updated CAPRISTO parts before checkout.' }, { status: 409 });
          return Response.json({ cart: restored });
        }
      }
      if (body.action === 'restore') return Response.json({ cart: await visible(cart) });
      if(body.action==='checkout'){
        if(cart?.lines.nodes.some(l=>installationFor(l) && l.quantity!==parentQuantity(cart!.lines.nodes,installationFor(l)!))) return Response.json({message:'Please remove and re-add installation so it matches your exhaust quantity.'},{status:409});
        if (!cart?.totalQuantity) return Response.json({cart: null});
        const paused = cart.lines.nodes.find(line => !isOfferedVariant(line.merchandise));
        if (paused) return Response.json({
          cart: await visible(cart),
          message: `${paused.merchandise.product.title} (${paused.merchandise.sku}) is temporarily unavailable. Remove it to continue.`,
        }, { status: 409 });
        const nodes = await checkoutLines(cart.lines.nodes, async line => {
          const product = await getProduct(line.merchandise.product.handle, true);
          const variant = product?.variants.nodes.find(item => item.id === line.merchandise.id);
          if (!product || !variant?.availableForSale || variant.currentlyNotInStock) return 0;
          const stock = await getVariantStock(product, variant);
          if (!stock) throw new Error('Could not verify stock. Please try again.');
          return stock.tracked ? stock.quantity : 0;
        });
        const checkedCart = { ...cart, lines: { ...cart.lines, nodes } };
        const issue = checkoutIssue(nodes);
        if (issue) return Response.json({cart: await visible(checkedCart), message: issue}, {status: 409});
        return Response.json({cart:await visible(checkedCart, true)});
      }
      if(body.action==='installation'){
        const parent=cart?.lines.nodes.find(l=>l.id===body.lineId);
        if(!parent || installationFor(parent) || typeof body.enabled!=='boolean')return Response.json({message:'Choose an exhaust in your bag first.'},{status:400});
        const group=installationGroup(parent), existing=cart!.lines.nodes.filter(l=>installationFor(l)===group);
        if(!body.enabled){
          if(!existing.length)return Response.json({cart:await visible(cart)});
          const result=await mutate(CART_UPDATE,{cartId:cart!.id,lines:existing.map(l=>({id:l.id,quantity:0}))});
          return Response.json({cart:await visible(result.cart),warnings:result.warnings});
        }
        if(existing.length)return Response.json({cart:await visible(cart)});
        const product=await getProduct(parent.merchandise.product.handle,true), variant=product?.variants.nodes.find(v=>v.id===parent.merchandise.id);
        const service=product&&variant?await getInstallation(product,variant,true):null;
        if(!service)return Response.json({message:'Installation is not currently available for this configuration.'},{status:409});
        const result=await mutate(CART_ADD,{cartId:cart!.id,lines:[{merchandiseId:service.variantId,quantity:parentQuantity(cart!.lines.nodes,group),attributes:[{key:'_installation_for',value:group},{key:'Installation for',value:`${product!.title} — ${variant!.title}`.slice(0,255)}]}]});
        return Response.json({cart:await visible(result.cart),warnings:result.warnings});
      }
      if(body.action==='update'){
        const line=cart?.lines.nodes.find(l=>l.id===body.lineId), quantity=Number(body.quantity);
        if(!line||!Number.isInteger(quantity)||quantity<0||quantity>line.quantity)return Response.json({message:'Invalid quantity change.'},{status:400});
        const result=await mutate(CART_UPDATE,{cartId:cart!.id,lines:[{id:line.id,quantity},...linkedInstallationUpdates(cart!.lines.nodes,line,quantity)]});
        return Response.json({cart:await visible(result.cart),warnings:result.warnings});
      }
      const append = async (lines: ReturnType<typeof orderLines>) => {
        const result = cart ? await mutate(CART_ADD, { cartId: cart.id, lines })
          : await mutate(CART_CREATE, { input: { lines, buyerIdentity: { countryCode: 'AE' } } });
        cookieStore.set(cookieName, result.cart!.id!, { httpOnly: true, secure: new URL(request.url).protocol === 'https:',
          sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 14 });
        return result;
      };
      if (body.action === 'add-system') {
        const system = body.system;
        if (!validSystem(system) && !validNovitecSystem(system) && !validFerrariBuild(system) &&
            !validLamborghiniBuild(system) && !validMcLarenSpofecBuild(system)) {
          return Response.json({ message: 'Review your selected parts and try again.' }, { status: 400 });
        }
        const lines = cart?.lines.nodes ?? [];
        if (lines.length + system.parts.length > 100)
          return Response.json({ message: 'Please complete your current order first.' }, { status: 409 });

        // Check the entire build before issuing a single Shopify mutation.
        const checked = await Promise.all(system.parts.map(async part => {
          const current = currentCapristoPart(part.handle, part.variantId);
          if (!current) return null;
          const product = await getProduct(current.handle, true);
          const variant = product && systemVariant(product, { ...part, ...current });
          if (!product || !variant || installationHandles.includes(product.handle)) return null;
          const stock = await getVariantStock(product, variant);
          if (!stock) throw new Error('Stock could not be checked. Please try again.');
          const allocation = planAddition(lines, variant, stock, 1, product.tags.includes('condition_used'));
          return allocation.exceedsStock ? null : { variant, allocation, sku: part.sku };
        }));
        const items = checked.filter(item => item !== null);
        if (items.length !== checked.length) {
          const sku = system.parts[checked.indexOf(null)].sku;
          return Response.json({ message: sku + ' has changed in price or availability. Refresh the page or enquire on WhatsApp.' }, { status: 409 });
        }
        const special = items.filter(item => item.allocation.needsNotice).map(item => item.sku);
        const confirmed = body.confirmedSkus;
        if (special.length && (!Array.isArray(confirmed) || special.some(sku => !confirmed.includes(sku))))
          return Response.json({ systemConfirmation: special }, { status: 409 });

        const additions = items.flatMap(({ variant, allocation }) =>
          orderLines(variant.id, 1, crypto.randomUUID(), allocation, system.configuration));
        const result = await append(additions);
        const addedVariantIds = items.filter(({ variant, allocation }) =>
          result.cart!.lines.nodes.filter(line => line.merchandise.id === variant.id).reduce((n, line) => n + line.quantity, 0) >
          allocation.matching.reduce((n, line) => n + line.quantity, 0)).map(item => item.variant.id);
        const warnings = result.warnings ?? [];
        if (addedVariantIds.length < items.length) warnings.push({ message: 'Some system parts could not be added. Please check your cart.' });
        return Response.json({ cart: await visible(result.cart), warnings, addedVariantIds });
      }
      if(body.action!=='add'||typeof body.handle!=='string'||typeof body.variantId!=='string'||!Number.isInteger(body.quantity)||Number(body.quantity)<1||Number(body.quantity)>99)return Response.json({message:'Choose a valid product and quantity.'},{status:400});
      const current = currentCapristoPart(body.handle, body.variantId);
      if (!current) return Response.json({ message: 'Please reselect this configuration.' }, { status: 409 });
      const product=await getProduct(current.handle,true), variant=product?.variants.nodes.find(v=>v.id===current.variantId);
      if(!product||!variant||!variant.availableForSale)return Response.json({message:'This option is no longer available.'},{status:409});
      if(installationHandles.includes(product.handle))return Response.json({message:'Add installation through its matching exhaust.'},{status:400});
      const stock=await getVariantStock(product,variant);
      if(!stock)throw new Error('Stock could not be checked. Please try again.');
      const lines=cart?.lines.nodes||[];
      const allocation = planAddition(lines, variant, stock, Number(body.quantity), product.tags.includes('condition_used'));
      const { matching, plan, needsNotice, exceedsStock } = allocation;
      if(exceedsStock)return Response.json({message:`Only ${Math.max(0,stock.quantity)} ${stock.quantity===1?'unit is':'units are'} available. This item cannot be ordered beyond its stock.`},{status:409});
      if(needsNotice&&(!Number.isInteger(body.confirmSpecial)||Number(body.confirmSpecial)<plan.special))return Response.json({confirmation:plan},{status:409});
      const requestedParent=typeof body.parentLineId==='string'?lines.find(l=>l.id===body.parentLineId && l.merchandise.id===variant.id && !installationFor(l)):undefined;
      if(body.parentLineId && !requestedParent)return Response.json({message:'This item changed. Please reopen your bag.'},{status:409});
      const palette = wheelColours(product, variant);
      const choice = requestedParent ? lineColour(requestedParent) : body.colour;
      const colour = palette?.find(item => item.name === choice)?.name;
      if (palette ? !colour : choice !== undefined)
        return Response.json({message:'Choose a valid colour for this finish.'},{status:400});
      const existingParent=requestedParent || matching.find(l=>lineColour(l)===colour && !installationFor(l) && !l.attributes.some(a=>a.key==='_lxp_system') && lines.some(s=>installationFor(s)===installationGroup(l))===(body.installation===true));
      const group=existingParent?installationGroup(existingParent):crypto.randomUUID();
      const existingService=lines.find(l=>installationFor(l)===group);
      const needsInstallation=body.installation===true || !!existingService;
      const service=needsInstallation?await getInstallation(product,variant,true):null;
      if(needsInstallation&&!service)return Response.json({message:'Installation is no longer available for this configuration. Please remove installation and try again.'},{status:409});
      const configuration = requestedParent?.attributes.find(a => a.key === '_lxp_system')?.value;
      const additions = orderLines(variant.id, Number(body.quantity), group, allocation, configuration, colour);
      if(service)additions.push({merchandiseId:service.variantId,quantity:Number(body.quantity),attributes:existingService?.attributes || [{key:'_installation_for',value:group},{key:'Installation for',value:`${product.title} — ${variant.title}`.slice(0,255)}]});
      const result = await append(additions);
      cart=result.cart!;
      const previousQuantity = matching.reduce((sum, line) => sum + line.quantity, 0);
      const updatedQuantity = cart.lines.nodes
        .filter(line => line.merchandise.id === variant.id)
        .reduce((sum, line) => sum + line.quantity, 0);
      const addedQuantity = Math.max(0, Math.min(Number(body.quantity), updatedQuantity - previousQuantity));
      return Response.json({cart:await visible(cart),warnings:result.warnings,addedQuantity});
    }catch(error){return Response.json({message:error instanceof Error?error.message:'Could not update your cart. Please try again.'},{status:503});}
  });
}
