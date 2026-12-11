'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import type { TechartRangeOption } from '@/lib/techart-range';
import cta from './upgrade-quote-card.module.css';
import styles from './techart-range-picker.module.css';

export function TechartRangePicker({ options }: { options: TechartRangeOption[] }) {
  const [selected, setSelected] = useState(options[0]?.id);
  const swatches = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = Math.max(0, options.findIndex(option => option.id === selected));
  const active = options[activeIndex];
  if (!active) return null;

  function adjacentIndex(direction: number) {
    return (activeIndex + direction + options.length) % options.length;
  }

  function moveSelection(event: KeyboardEvent<HTMLDivElement>) {
    let next: number;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = adjacentIndex(1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = adjacentIndex(-1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else return;
    event.preventDefault();
    setSelected(options[next].id);
    swatches.current[next]?.focus({ preventScroll: true });
  }

  return <section id="departments" className={styles.section} aria-labelledby="techart-range-title">
    <header className={styles.heading}>
      <h2 id="techart-range-title">The product range</h2>
    </header>

    <div className={styles.presentation}>
      <div className={styles.fan} role="radiogroup" aria-label="TECHART product swatches" onKeyDown={moveSelection}>
        {options.map((option, index) => {
          const rank = (index - activeIndex + options.length) % options.length;
          return <button
            key={option.id} ref={element => { swatches.current[index] = element; }}
            type="button" role="radio" className={styles.swatch}
            data-selected={rank === 0} style={{ '--rank': rank, zIndex: options.length - rank } as CSSProperties}
            tabIndex={rank === 0 ? 0 : -1} aria-label={option.title} aria-checked={rank === 0} aria-controls="techart-range-detail"
            onClick={() => setSelected(option.id)}
          >
            <span className={styles.photo}><Image data-range-photo src={`/images/techart-range/${option.image}.webp`} alt={option.alt} fill quality={75} sizes="(max-width: 700px) 56vw, (max-width: 1280px) 34vw, 405px" /></span>
            <span className={styles.swatchLabel}>
              <Image className={styles.wordmark} src="/brand/techart.svg" alt="TECHART" width={487} height={35} />
              <span className={styles.swatchTitle}>{option.title}</span>
            </span>
          </button>;
        })}
        <span className={styles.pivot} aria-hidden="true" />
      </div>

      <div id="techart-range-detail" className={styles.detail}>
        <span className={styles.count}>{active.count} {active.count === 1 ? 'part' : 'parts'} in the collection</span>
        <div className={styles.categoryHeading}>
          {options.length > 1 && <button type="button" aria-label="Previous category" aria-controls="techart-range-detail" onClick={() => setSelected(options[adjacentIndex(-1)].id)}><ChevronLeft size={20} aria-hidden="true" /></button>}
          <h3 aria-live="polite" aria-atomic="true">{active.title}</h3>
          {options.length > 1 && <button type="button" aria-label="Next category" aria-controls="techart-range-detail" onClick={() => setSelected(options[adjacentIndex(1)].id)}><ChevronRight size={20} aria-hidden="true" /></button>}
        </div>
        <p>{active.description}</p>
        <div className={`${cta.quoteActions} ${styles.actions}`}>
          <Link href={active.href} className={`button-squircle ${cta.enquiryCta}`}>
            <ActionLabel>{`Explore ${active.label.toLowerCase()}`}</ActionLabel>
            <ActionArrow size={18} />
          </Link>
          <Link href="/shop/techart" className={cta.shopCta}>
            <ActionLabel>All TECHART parts</ActionLabel>
            <ActionArrow size={18} />
          </Link>
        </div>
      </div>
    </div>
  </section>;
}
