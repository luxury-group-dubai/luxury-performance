import styles from './newsletter-card.module.css';

export function NewsletterCard({ className }: { className?: string }) {
  return (
    <section className={[styles.newsletter, className].filter(Boolean).join(' ')} aria-labelledby="newsletter-title">
      <div className={styles.newsletterMark} aria-hidden="true">
        <div className={styles.newsletterMasthead}>
          <span className={styles.newsletterLettering} />
          <span>NEWS &amp; UPDATES</span>
        </div>
      </div>
      <div>
        <h2 id="newsletter-title">Subscribe to our newsletter</h2>
        <p>Get the latest builds, parts launches and LXP updates in your inbox.</p>
        <div className={styles.newsletterSignup}>
          <input type="email" autoComplete="email" placeholder="Your email address" aria-label="Email address" />
          <button type="button" className={styles.newsletterButton} disabled>SUBSCRIBE</button>
        </div>
      </div>
    </section>
  );
}
