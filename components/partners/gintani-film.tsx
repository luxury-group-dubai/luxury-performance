'use client';

import { openDialog } from '@/lib/open-dialog';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { ActionArrow } from '@/components/action-arrow';
import { Play, X } from '@/components/icons';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import type { Money } from '@/lib/shop/types';
import poster from '@/public/images/partners/gintani-svj-flames-cinematic.webp';
import exhaust from '@/public/images/partners/gintani/gintani-aventador-svj-ultimae.webp';
import s from './gintani-film.module.css';

const videoId = 'vrvnBDH0YI0';

export function GintaniFilm({ system }: { system?: { handle: string; price: Money } }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);

  return <section className={s.section} id="gintani-film" aria-labelledby="gintani-film-title">
    <div className={s.cover}>
      <div className={s.still}>
        <Image src={poster} fill alt="" sizes="94vw" quality={90} />
      </div>
      <div className={s.copy}>
        <h2 id="gintani-film-title">The sound of Gintani</h2>
        <p>Lamborghini Aventador SVJ</p>
        <button type="button" className={s.play} aria-haspopup="dialog"
          aria-label="Play Gintani’s Aventador SVJ clip, 18 seconds"
          onClick={() => {
            openDialog(dialog.current);
            setPlaying(true);
          }}>
          <span className={s.disc}><Play size={22} aria-hidden /></span>
          Watch clip <span className={s.duration}>00:18</span>
        </button>
      </div>
      {system && <ShopProductLink handle={system.handle} className={s.product} prefetch={false}>
        <Image src={exhaust} alt="" sizes="80px" />
        <span>SVJ / Ultimae exhaust<small>From <MoneyAmount price={system.price} /></small></span>
        <ActionArrow size={18} />
      </ShopProductLink>}
    </div>
    <dialog className={s.player} ref={dialog} aria-label="Aventador SVJ by Gintani"
      onClose={() => setPlaying(false)}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className={s.bar}>
        <a className="action-secondary" href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank" rel="noopener noreferrer">Gintani on YouTube <ActionArrow size={14} /></a>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close film"><X size={23} /></button>
      </div>
      {playing && <iframe title="Gintani’s Lamborghini Aventador SVJ V12 exhaust"
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
    </dialog>
  </section>;
}
