'use client';

import Link from 'next/link';
import styles from './policy.module.css';

export default function PolicyError({ retry }: { retry: () => void }) {
  return (
    <section className={styles.page}>
      <header className={styles.header}><h1>Policy unavailable</h1></header>
      <div className={styles.error}>
        <p>We couldn’t load this policy. Try again, or contact our team for a copy.</p>
        <div>
          <button type="button" className={styles.action} onClick={retry}>Try again</button>
          <Link className={styles.action} href="/contact">Contact our team</Link>
        </div>
      </div>
    </section>
  );
}
