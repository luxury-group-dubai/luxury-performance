'use client';

import { openDialog } from '@/lib/open-dialog';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ProductImagePlaceholder } from '@/components/shop/product-image-placeholder';
import Image from 'next/image';
import { ActionLabel } from '@/components/action-label';
import { ActionArrow } from '@/components/action-arrow';
import { ChevronDown, X } from '@/components/icons';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { useShopCart } from '@/components/shop/cart-provider';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { contact } from '@/lib/content';
import { systemRequest, systemEnquiry, type ReviewPart, type Part } from '@/lib/shop/capristo-system';
import cta from './upgrade-quote-card.module.css';
import s from './capristo-system.module.css';

// Measure only on option changes. Accordion toggles have their own grid transition.
export function BuildControls({ children, className }: { children: ReactNode; className?: string }) {
  const controls = useRef<HTMLDivElement>(null);
  const previous = useRef<Map<Element, number> | null>(null);
  const motions = useRef<Animation[]>([]);

  function measure(root: HTMLElement) {
    return new Map([root, ...root.children].map(el => [el, el.getBoundingClientRect().height]));
  }

  function beforeChange() {
    if (!controls.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Capture the visible positions even when another choice is still animating.
    previous.current = measure(controls.current);
    for (const motion of motions.current) motion.cancel();
    motions.current = [];
  }

  useLayoutEffect(() => {
    const root = controls.current;
    const before = previous.current;
    previous.current = null;
    if (!root || !before) return;
    const after = measure(root);
    const timing = { duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' };
    for (const [el, height] of after) {
      const old = before.get(el);
      if (old === undefined) {
        motions.current.push(el.animate({ opacity: [0, 1] }, timing));
      } else if (old !== height) {
        motions.current.push(el.animate({ height: [old + 'px', height + 'px'] }, timing));
      }
    }
  });

  return <div ref={controls} className={className ? s.controls + ' ' + className : s.controls} onChangeCapture={beforeChange}>{children}</div>;
}

export function BuildSection({ title, selection, children, initiallyOpen = false, className }: {
  title: string; selection: string; children: ReactNode; initiallyOpen?: boolean; className?: string;
}) {
  const [expanded, setExpanded] = useState(initiallyOpen);
  const id = useId();
  return <div className={className ? s.buildSection + ' ' + className : s.buildSection}>
    <button className={s.sectionToggle} type="button" aria-controls={id} aria-expanded={expanded}
      onClick={() => setExpanded(open => !open)}>
      <strong>{title}</strong><span>{selection}</span><ChevronDown size={16} aria-hidden />
    </button>
    <div id={id} className={s.sectionBody}>
      <div>
        <fieldset>
          <legend>{title}</legend>
          {children}
        </fieldset>
      </div>
    </div>
  </div>;
}

export function PartPrice({ part }: { part?: Part }) {
  return <small>{part ? <>+<MoneyAmount price={part.price} /></> : 'No charge'}</small>;
}

export function Summary({ brand = 'CAPRISTO', model, selected, total, rememberSelection, stock }: {
  brand?: 'CAPRISTO' | 'NOVITEC';
  model: string;
  selected: ReviewPart[];
  stock: string[];
  total: Part['price'];
  rememberSelection: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cart = useShopCart();
  const [special, setSpecial] = useState<string[]>([]);
  const [error, setError] = useState('');
  const system = systemRequest(brand === 'NOVITEC' ? brand + ' ' + model : model, selected, stock);
  const previewOnly = selected.some(part => part.previewOnly);
  const enquiry = systemEnquiry(system.configuration, selected, brand);

  async function addSystem() {
    setError('');
    try {
      const confirmation = await cart.addSystem(system, special);
      if (confirmation) {
        if (dialog.current?.open) setSpecial(confirmation);
        return;
      }
      dialog.current?.close();
      cart.open();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Please try again.');
    }
  }
  return <>
      <div className={s.summary}>
        <div aria-live="polite" aria-atomic="true">
          <span>System total</span>
          <strong>{selected.length ? <MoneyAmount price={total} /> : 'No parts selected'}</strong>
        </div>
        <button type="button" className={'button-primary ' + cta.enquiryCta} disabled={!selected.length}
          aria-haspopup="dialog" onClick={() => openDialog(dialog.current)}>
          <ActionLabel>Review system</ActionLabel><ActionArrow direction="right" />
        </button>
      </div>
    <dialog ref={dialog} aria-labelledby="selection-title" className={s.review} data-lenis-prevent
      onClose={() => { setError(''); setSpecial([]); }}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div>
        <button type="button" aria-label="Close selected parts" onClick={() => dialog.current?.close()}><X size={20} /></button>
        <h3 id="selection-title">Selected parts</h3>
        <p>{brand} · {model}</p>
        {selected.map(part => <ShopProductLink key={part.sku} handle={part.handle} href={part.href}
          onClick={rememberSelection} prefetch={false}>
          <span className={s.thumb}>
            {part.image ? <Image src={part.image} width={84} height={84} alt="" /> : <ProductImagePlaceholder vendor={brand} />}
          </span>
          <span>{part.title}{part.detail && <small>{part.detail}</small>}<small>{part.sku}</small></span>
          <MoneyAmount price={part.price} /><ActionArrow />
        </ShopProductLink>)}
        <div className={s.total}>System total <MoneyAmount price={total} /></div>
        <p>{stock.length > 0 && <>Keeping stock: {stock.join(', ')}. </>}Installation is separate.</p>
        {special.length > 0 && <p role="status" className={s.notice}>
          <strong>Quantity exceeds stock</strong>
          Your cart already includes all available stock for {selected.filter(part => special.includes(part.sku)).map(part => part.title).join(', ')}.
          {' '}Additional units will be special ordered and take longer to arrive.
        </p>}
        {error && <p role="alert" className={s.notice}>{error}</p>}
        <div className={s.reviewActions}>
          <button type="button" className={'button-primary ' + cta.enquiryCta} disabled={previewOnly || cart.busy || !selected.length}
            onClick={addSystem}>
            <ActionLabel>{previewOnly ? 'Preview only' : cart.busy ? 'Updating…' : special.length ? 'Confirm & Add System' : 'Add System to Cart'}</ActionLabel>
          </button>
          <a className={cta.shopCta} href={contact.whatsapp + '?text=' + encodeURIComponent(enquiry)}
            target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={17} />Enquire on WhatsApp
          </a>
        </div>
      </div>
    </dialog>
  </>;
}
