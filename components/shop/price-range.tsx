'use client';

import { useState } from 'react';
import { CurrencyMark } from './money-amount';
import { money } from '@/lib/shop/types';
import styles from './price-range.module.css';

function PriceRangeField({ label, value, min, max, onCommit, onSubmit }: {
  label: string;
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
  onSubmit: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  return <label>
    <CurrencyMark code="AED" />
    <input type="text" inputMode="numeric" aria-label={label}
      value={draft ?? value.toLocaleString('en-AE')}
      onFocus={() => setDraft(String(value))}
      onChange={event => {
        const next = event.target.value.replace(/[^0-9]/g, '');
        setDraft(next);
        // Enable Apply while the field is still focused, before the popover can close.
        if (next) onCommit(Math.min(max, Math.max(min, Number(next))));
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          onSubmit();
          event.currentTarget.blur();
        }
      }} />
  </label>;
}

export function PriceRangeControls({ floor, ceiling, min, max, onApply }: {
  floor: number;
  ceiling: number;
  min: number;
  max: number;
  onApply: (min: number, max: number) => void;
}) {
  const [low, setLow] = useState(min);
  const [high, setHigh] = useState(max);

  const changed = low !== min || high !== max;
  const apply = () => { if (changed) onApply(low, high); };
  return <div className={styles.priceRange}>
    <RangeInputs floor={floor} ceiling={ceiling} low={low} high={high} setLow={setLow} setHigh={setHigh} apply={apply} />
    <button type="button" onMouseDown={event => event.preventDefault()} onClick={apply} disabled={!changed}>Apply price range</button>
  </div>;
}

type RangeProps = {
  floor: number;
  ceiling: number;
  low: number;
  high: number;
  setLow: (value: number) => void;
  setHigh: (value: number) => void;
  apply: () => void;
};

export function PriceRangeInputs(props: RangeProps) {
  return <div className={styles.priceRange}><RangeInputs {...props} /></div>;
}

function RangeInputs({ floor, ceiling, low, high, setLow, setHigh, apply }: RangeProps) {
  const price = (amount: number) => ({ amount: String(amount), currencyCode: 'AED' });
  const lowPercent = 100 * (low - floor) / (ceiling - floor);
  const highPercent = 100 * (high - floor) / (ceiling - floor);

  return <>
    <div className={styles.rangeSlider} role="group" aria-label="Price range">
      <div className={styles.rangeTrack} aria-hidden="true" onMouseDown={event => event.preventDefault()} onClick={event => {
        const track = event.currentTarget.getBoundingClientRect();
        const position = Math.max(0, Math.min(1, (event.clientX - track.left) / track.width));
        const price = Math.round(floor + position * (ceiling - floor));
        if (low === high ? price < low : price <= (low + high) / 2) setLow(price);
        else setHigh(price);
      }}>
        <span className={styles.rangeFill} style={{ insetInlineStart: `calc(${lowPercent}% - 5px)`, insetInlineEnd: `calc(${100 - highPercent}% - 5px)` }} />
        <div className={styles.rangeTicks}>{Array.from({ length: 8 }, (_, index) => <span key={index} />)}</div>
      </div>
      <input type="range" min={floor} max={ceiling} value={low} aria-label="Minimum price" aria-valuetext={money(price(low))}
        onChange={event => setLow(Math.min(Number(event.target.value), high))} />
      <input type="range" min={floor} max={ceiling} value={high} aria-label="Maximum price" aria-valuetext={money(price(high))}
        onChange={event => setHigh(Math.max(Number(event.target.value), low))} />
    </div>
    <div className={styles.priceLabels}>
      <PriceRangeField label="Enter minimum price in dirhams" value={low} min={floor} max={high} onCommit={setLow} onSubmit={apply} />
      <PriceRangeField label="Enter maximum price in dirhams" value={high} min={low} max={ceiling} onCommit={setHigh} onSubmit={apply} />
    </div>
  </>;
}
