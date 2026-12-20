'use client';

import { Plus } from '@/components/icons';
import { useId, useState, type ReactNode } from 'react';
import styles from './footer.module.css';

export function FooterGroup({ title, children, className }: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <nav aria-label={title} className={className}>
      <span className={styles.label}>{title}</span>
      <button
        className={styles.toggle}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(value => !value)}
      >
        {title} <Plus size={18} aria-hidden="true" />
      </button>
      <div id={id} className={styles.links}>{children}</div>
    </nav>
  );
}
