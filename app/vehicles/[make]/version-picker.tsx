'use client';

import { openDialog } from '@/lib/open-dialog';
import Link from 'next/link';
import { useId, useRef, useState, type ReactNode } from 'react';
import { X } from '@/components/icons';
import { VersionCards, type VersionOption } from './version-cards';
import s from './model-finder.module.css';

type Props = {
  make: string;
  makeName: string;
  model: string;
  modelName: string;
  href: string;
  versions: VersionOption[];
  children: ReactNode;
};

export function VersionPicker({ make, makeName, model, modelName, href, versions, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed');

  function dismiss() {
    if (!dialog.current?.open || phase === 'closing') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) dialog.current.close();
    else setPhase('closing');
  }

  return <>
    <Link className={s.car} href={href} prefetch={false} aria-haspopup="dialog"
      onNavigate={event => {
        if (!dialog.current?.showModal) return;
        event.preventDefault();
        openDialog(dialog.current);
        setPhase('open');
      }}>{children}</Link>
    <dialog ref={dialog} className={s.chooser} aria-labelledby={title} aria-describedby={title + '-hint'}
      data-lenis-prevent data-closing={phase === 'closing' || undefined}
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onAnimationEnd={event => {
        if (phase === 'closing' && event.target === event.currentTarget && !event.pseudoElement) event.currentTarget.close();
      }}
      onClose={() => setPhase('closed')}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className={s.sheet}>
        <button type="button" aria-label="Close version picker" onClick={dismiss}>
          <X size={22} aria-hidden />
        </button>
        <h3 id={title}>{makeName} {modelName}</h3>
        <p id={title + '-hint'}>Choose your version</p>
        <VersionCards make={make} makeName={makeName} model={model} versions={versions}
          showImages={phase !== 'closed'} onNavigate={dismiss} />
      </div>
    </dialog>
  </>;
}
