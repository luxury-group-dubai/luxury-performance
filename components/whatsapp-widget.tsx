import { ArrowUp } from 'lucide-react';
import { WhatsAppIcon } from './whatsapp-icon';
import { contact } from '@/lib/content';
import styles from './whatsapp-widget.module.css';

export function WhatsAppWidget({ aboveLuper = false }: { aboveLuper?: boolean }) {
  return (
    <>
      <a
        className={`${styles.widget} ${styles.back}`}
        data-above-luper={aboveLuper || undefined}
        href="#top"
        aria-label="Back to top"
      >
        <ArrowUp size={26} strokeWidth={1.7} aria-hidden="true" />
        <span className={styles.label} aria-hidden="true">Back to top</span>
      </a>
      <a
        className={styles.widget}
        data-above-luper={aboveLuper || undefined}
        data-enquiry-source="floating_whatsapp"
        href={contact.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Luxury Performance on WhatsApp (opens in a new tab)"
      >
        <WhatsAppIcon size={28} />
        <span className={styles.label} aria-hidden="true">Chat on WhatsApp</span>
      </a>
    </>
  );
}
