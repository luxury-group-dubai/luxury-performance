import Image from 'next/image';
import { useId, useState } from 'react';
import type { WheelColour } from '@/lib/shop/novitec-wheel-colours';
import styles from './wheel-colours.module.css';

function label(colour: WheelColour) {
  return colour.name.startsWith(colour.sheen + ' ') ? colour.name : colour.name + ' · ' + colour.sheen;
}

export function WheelColours({ options, solidOnly, selected, disabled, onChange }: {
  options: WheelColour[];
  solidOnly: boolean;
  selected?: WheelColour;
  disabled: boolean;
  onChange: (colour: WheelColour) => void;
}) {
  const name = useId();
  const [hover, setHover] = useState<WheelColour>();
  const display = hover && options.includes(hover) ? hover : selected;
  return (
    <fieldset className={styles.field} disabled={disabled}>
      <legend>
        {solidOnly ? 'Solid colour' : 'Colour'}
        <span className={styles.value} aria-hidden="true">{display ? label(display) : 'Select a colour'}</span>
      </legend>
      <div className={styles.grid}>
        {options.map(colour => (
          <label className={styles.option} key={colour.slug} title={label(colour)}
            onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(colour); }}
            onPointerLeave={() => setHover(undefined)}>
            <input type="radio" name={name} value={colour.name} aria-label={label(colour)}
              checked={selected === colour} onChange={() => onChange(colour)} />
            <span>
              <Image src={'/images/novitec-wheel-colours/' + colour.slug + '.jpg'}
                alt="" width={48} height={48} quality={90} />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
