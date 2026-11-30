import { WhatsAppIcon } from './whatsapp-icon';
import { contact } from '@/lib/content';
import styles from './whatsapp-widget.module.css';

export function WhatsAppWidget({ aboveLuper = false }: { aboveLuper?: boolean }) {
  return <a className={styles.widget} data-above-luper={aboveLuper || undefined} data-enquiry-source="floating_whatsapp" href={contact.whatsapp} target="_blank" rel="noopener noreferrer"
    aria-label="Chat with Luxury Performance on WhatsApp (opens in a new tab)">
    <WhatsAppIcon size={28}/>
    <span className={styles.label} aria-hidden="true">Chat on WhatsApp</span>
  </a>;
}
