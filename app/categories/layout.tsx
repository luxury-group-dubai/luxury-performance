import type { ReactNode } from 'react';
import styles from '../preview/preview-shell.module.css';

export default function CategoriesLayout({ children }: { children: ReactNode }) {
  return <div className={styles.shell}>{children}</div>;
}
