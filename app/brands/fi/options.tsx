'use client';

import Image from 'next/image';
import { useState } from 'react';

import { ActionLabel } from '@/components/action-label';
import { ActionArrow } from '@/components/action-arrow';
import { MoneyAmount } from '@/components/shop/money-amount';
import cta from '@/components/partners/upgrade-quote-card.module.css';
import s from './fi.module.css';

type Option = { finish: string; amount: number; href: string };
const finishes = [
  ['Silver', 'silver', 'S', '#d4d6da'],
  ['Titanium blue', 'titanium-blue', 'TB', '#146ed1'],
  ['Diamond black', 'diamond-black', 'B', '#38393b'],
  ['Gold', 'gold', 'G', '#c89444'],
  ['Carbon fibre', 'carbon-fiber-classic', 'C', '#55565b'],
];

export function FinishSelector({ options }: { options: Option[] }) {
  const [index, choose] = useState(0);
  const [name, photo, suffix] = finishes[index];
  const system = options.find(option => option.finish === 'S');
  const selected = options.find(option => option.finish === suffix);
  if (!system || !selected) return null;
  const extra = selected.amount - system.amount;
  return <section className={s.finish} id="finishes" aria-labelledby="finish-title">
    <div className={s.studio}>
      <Image key={photo} src={'/images/partners/fi-tips/' + photo + '.webp'} width={1024} height={683}
        sizes="(max-width:760px) 100vw, 54vw" alt={'FI Exhaust tip finish sample in ' + name} />
    </div>
    <div className={s.spec}>
      <h2 id="finish-title">Choose your finish</h2>
      <p>BMW M3 G80 &amp; M4 G82 · M Performance</p>
      <p>Front pipe, mid X-pipe, valved muffler and four 101 mm tips. The system retains the factory valve controls.</p>
      <div className={s.swatches} role="group" aria-label="Tip finish">
        {finishes.map(([label, image, finish, colour], i) => options.some(o => o.finish === finish) &&
          <button key={image} aria-label={label} title={label} aria-pressed={i === index} onClick={() => choose(i)}>
            <span style={{ backgroundColor: colour, backgroundImage: i === 4
              ? 'repeating-linear-gradient(45deg, #363636 0 2px, #555 2px 4px)'
              : 'linear-gradient(130deg,#fff9,transparent 43%,#0005 80%,#fff4)' }} />
          </button>)}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={s.chosen}>{name} <span>{extra ? <>+ <MoneyAmount price={{ amount: String(extra), currencyCode: 'AED' }} /></> : 'Included'}</span></div>
        <div className={s.total}><span>System total</span><strong><MoneyAmount price={{ amount: String(selected.amount), currencyCode: 'AED' }} /></strong></div>
      </div>
      <a className={'button-primary ' + cta.enquiryCta} href={selected.href}>
        <ActionLabel>View product</ActionLabel><ActionArrow direction="right" />
      </a>
    </div>
  </section>;
}
