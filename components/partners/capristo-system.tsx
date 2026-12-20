'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ActionLabel } from '@/components/action-label';
import { ActionArrow } from '@/components/action-arrow';
import { X } from '@/components/icons';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { systemSelection, type Midpipe, type SystemParts } from '@/lib/shop/capristo-system';
import straightRender from '@/public/images/capristo-stories/12cilindri-straight-render.webp';
import muffler from '@/public/images/capristo-stories/12cilindri-muffler.webp';
import cta from './upgrade-quote-card.module.css';
import s from './capristo-system.module.css';

const storageKey = 'lxp:capristo-12cilindri';
const midpipes = [
  { key: 'stock', name: 'Stock' },
  { key: 'cross', name: 'X-pipe' },
  { key: 'straight', name: 'Straight pipes' },
] as const;

function Assembly({ parts, rear, centre }: { parts: SystemParts; rear: boolean; centre: Midpipe }) {
  return <div className={s.stage} aria-hidden="true">
    <div className={s.assembly} data-mid={centre} data-rear={rear}>
      <Image className={s.rear} src={muffler} sizes="(max-width: 840px) 95vw, 52vw" alt="" />
      {parts.cross.image && <Image src={parts.cross.image} className={s.cross} alt=""
        width={960} height={540} sizes="(max-width: 840px) 74vw, 38vw" />}
      <Image className={s.pipes} src={straightRender} sizes="(max-width: 840px) 74vw, 38vw" alt="" />
      <span className={s.annotation}>{midpipes.find(pipe => pipe.key === centre)?.name}
        {centre === 'stock' && ' centre'}{centre === 'straight' && <small>Render</small>}</span>
      <span className={s.rearLabel}>{rear ? 'Valved exhaust' : 'Stock rear'}</span>
    </div>
  </div>;
}

export function CapristoSystem({ parts }: { parts: SystemParts }) {
  const [rear, setRear] = useState(true);
  const [centre, setCentre] = useState<Midpipe>('cross');
  const dialog = useRef<HTMLDialogElement>(null);
  const { selected, total } = systemSelection(parts, rear, centre);

  // Keep a shopper's choices when they return from inspecting either product.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (!saved) return;
      const [back, mid] = saved.split('/');
      if (mid === 'stock' || mid === 'cross' || mid === 'straight') {
        const frame = requestAnimationFrame(() => {
          setRear(back === 'valved');
          setCentre(mid);
          try { sessionStorage.removeItem(storageKey); } catch { /* Storage may be disabled. */ }
        });
        return () => cancelAnimationFrame(frame);
      }
    } catch { /* Storage may be disabled. */ }
  }, []);

  function rememberSelection() {
    try { sessionStorage.setItem(storageKey, (rear ? 'valved' : 'stock') + '/' + centre); }
    catch { /* Navigation still works without storage. */ }
  }

  return <section id="build-your-system" className={s.builder} aria-labelledby="system-title">
    <div className={s.heading}>
      <h2 id="system-title">Build your system</h2>
      <p>Ferrari 12Cilindri</p>
    </div>
    <Assembly parts={parts} rear={rear} centre={centre} />
    <div className={s.controls}>
      <fieldset>
        <legend>Rear exhaust</legend>
        <div className={s.choices}>
          <label><input type="radio" name="rear" checked={!rear} onChange={() => setRear(false)} />Stock</label>
          <label><input type="radio" name="rear" checked={rear} onChange={() => setRear(true)} />Valved exhaust</label>
        </div>
        <p>{rear ? 'Uses the original Ferrari valve actuators and adds a carbon fibre frame.' : 'Keep the original Ferrari rear exhaust and valve controls.'}</p>
      </fieldset>
      <fieldset>
        <legend>Centre section</legend>
        <div className={s.choices}>
          {midpipes.map(({ key, name }) => <label key={key}>
            <input type="radio" name="centre" checked={centre === key} onChange={() => setCentre(key)} />{name}
          </label>)}
        </div>
        <p>{centre === 'cross' ? 'A heat-shielded crossover connects the two banks of the V12.'
          : centre === 'straight' ? 'Two heat-shielded pipes keep the exhaust banks separate.'
          : 'Keep the original Ferrari centre section.'}</p>
      </fieldset>
      <div className={s.summary}>
        <div aria-live="polite" aria-atomic="true">
          <span>{selected.length ? 'Parts from' : 'Stock system'}</span>
          <strong>{selected.length ? <MoneyAmount price={total} /> : 'No parts selected'}</strong>
        </div>
        <button type="button" className={'button-primary ' + cta.enquiryCta} disabled={!selected.length}
          aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
          <ActionLabel>View selected parts</ActionLabel><ActionArrow direction="right" />
        </button>
      </div>
    </div>
    <dialog ref={dialog} aria-labelledby="selection-title" className={s.review}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div>
        <button type="button" aria-label="Close selected parts" onClick={() => dialog.current?.close()}><X size={20} /></button>
        <h3 id="selection-title">Selected parts</h3>
        <p>CAPRISTO · Ferrari 12Cilindri</p>
        {selected.map(part => <ShopProductLink key={part.handle} handle={part.handle}
          onClick={rememberSelection} prefetch={false}>
          <Image src={part.handle === parts.rear.handle ? muffler :
            part.handle === parts.straight.handle ? straightRender : parts.cross.image!}
            width={84} height={84} alt="" className={s.thumb} />
          <span>{part.title}<small>{part.handle.slice('capristo-'.length).toUpperCase()}{part.handle === parts.straight.handle && ' · Render'}</small></span>
          <MoneyAmount price={part.price} /><ActionArrow />
        </ShopProductLink>)}
        <div className={s.total}>Parts from <MoneyAmount price={total} /></div>
        <p>Installation is separate. Confirm fitment and final options on each product page.</p>
      </div>
    </dialog>
  </section>;
}
