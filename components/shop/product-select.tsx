'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import styles from './product-select.module.css';

type Choice = { value: string; label: string };
type Props = {
  label: string;
  value: string;
  choices: Choice[];
  disabled?: boolean;
  onChange: (value: string) => void;
};

export function ProductSelect({ label, value, choices, disabled, onChange }: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const search = useRef({ text: '', at: 0 });
  const [active, setActive] = useState<number | null>(null);
  const selected = Math.max(0, choices.findIndex(choice => choice.value === value));
  const highlighted = active === null || disabled ? null : Math.min(active, choices.length - 1);
  const open = highlighted !== null && highlighted >= 0;

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setActive(null);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  useEffect(() => {
    if (highlighted === null) return;
    const popup = list.current;
    const option = popup?.children[highlighted];
    if (!popup || !option) return;
    const bounds = popup.getBoundingClientRect();
    const row = option.getBoundingClientRect();
    if (row.top < bounds.top) popup.scrollTop += row.top - bounds.top;
    if (row.bottom > bounds.bottom) popup.scrollTop += row.bottom - bounds.bottom;
  }, [highlighted]);

  function choose(index: number) {
    const choice = choices[index];
    if (choice && choice.value !== value) onChange(choice.value);
    setActive(null);
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    if (key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setActive(null);
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      const step = key === 'ArrowDown' ? 1 : -1;
      setActive(highlighted === null ? selected : Math.min(choices.length - 1, Math.max(0, highlighted + step)));
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault();
      setActive(key === 'Home' ? 0 : choices.length - 1);
    } else if ((key === 'Enter' || key === ' ') && highlighted !== null) {
      event.preventDefault();
      choose(highlighted);
    } else if (key.length === 1 && key !== ' ' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const now = Date.now();
      const letter = key.toLocaleLowerCase();
      const previous = now - search.current.at < 600 ? search.current.text : '';
      const text = previous === letter ? letter : previous + letter;
      search.current = { text, at: now };
      const start = (highlighted ?? selected) + (text.length === 1 ? 1 : 0);
      const order = [...choices.slice(start), ...choices.slice(0, start)];
      const match = order.find(choice => choice.label.toLocaleLowerCase().startsWith(text));
      if (match) {
        event.preventDefault();
        setActive(choices.indexOf(match));
      }
    }
  }

  return <div ref={root} className={`shop-field ${styles.field}`}>
    <span id={`${id}-label`}>{label}</span>
    <button
      className={styles.trigger}
      type="button"
      role="combobox"
      aria-labelledby={`${id}-label ${id}-value`}
      aria-expanded={open}
      aria-controls={open ? `${id}-list` : undefined}
      aria-activedescendant={open ? `${id}-option-${highlighted}` : undefined}
      disabled={disabled}
      onClick={event => {
        event.currentTarget.focus({ preventScroll: true });
        setActive(open ? null : selected);
      }}
      onKeyDown={handleKey}
      onBlur={() => setActive(null)}
    >
      <span id={`${id}-value`}>{choices[selected]?.label}</span>
      <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
    </button>
    {open && <ul
      ref={list}
      className={styles.popup}
      id={`${id}-list`}
      role="listbox"
      aria-labelledby={`${id}-label`}
      onMouseDown={event => event.preventDefault()}
    >
      {choices.map((choice, index) => <li
        className={styles.option}
        key={choice.value}
        id={`${id}-option-${index}`}
        role="option"
        aria-selected={index === selected}
        data-highlighted={index === highlighted || undefined}
        onPointerMove={event => {
          if (event.pointerType === 'mouse') setActive(index);
        }}
        onClick={() => choose(index)}
      >
        <span>{choice.label}</span>
        {index === selected && <Check size={15} strokeWidth={1.6} aria-hidden="true" />}
      </li>)}
    </ul>}
  </div>;
}
