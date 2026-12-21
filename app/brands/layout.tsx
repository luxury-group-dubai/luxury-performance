import type { ReactNode } from 'react';
import styles from './theme.module.css';

export default function UpgradesLayout({ children }: { children: ReactNode }) {
  return <div className={styles.theme} data-upgrades-theme>{children}</div>;
}
