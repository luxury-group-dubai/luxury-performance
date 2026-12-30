import { useId, type ReactNode, type RefObject } from 'react';
import { X } from '@/components/icons';
import s from './vehicle-results.module.css';

export function CatalogueFilterPanel({ panel, title, dismiss, onClose, children }: {
  panel: RefObject<HTMLDialogElement | null>;
  title: string;
  dismiss: () => void;
  onClose?: () => void;
  children: ReactNode;
}) {
  const heading = useId();
  return <dialog ref={panel} className={s.panel} aria-labelledby={heading} onClose={event => {
    if (event.target === event.currentTarget) onClose?.();
  }} onCancel={event => {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    dismiss();
  }} onClick={event => {
    if (event.target === event.currentTarget) dismiss();
  }}>
    <div className={s.panelHead}>
      <h2 id={heading}>{title}</h2>
      <button type="button" aria-label="Close filters" onClick={dismiss}><X size={20} /></button>
    </div>
    {children}
  </dialog>;
}
