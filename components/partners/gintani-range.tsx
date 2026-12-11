import Image from 'next/image';
import Link from 'next/link';
import { ActionLabel } from '@/components/action-label';
import newsprint from '@/components/hero-newsprint.module.css';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { contact } from '@/lib/content';
import styles from '@/app/upgrades/partners.module.css';
import { CapristoChapterNav } from './capristo-chapter-nav';
import { PartnerFaq } from './partner-faq';
import type { Partner } from '@/lib/partners';
import { gintaniRange, gintaniProductHandle } from '@/lib/shop/gintani-range';
import { UpgradeNews } from './upgrade-news';
import { UpgradeQuoteCard } from './upgrade-quote-card';

const chapters = gintaniRange.map(({ make, title }) => ({ id: `gintani-${make}`, title }));

export function GintaniRange({ shopHref, partner }: { shopHref: string; partner: Partner }) {
  return <>
    <div id="gintani-range" className={styles.capristoBrowsing} data-partner-browsing>
      <section className={`${styles.capristoCategories} ${styles.gintaniCategories}`} aria-labelledby="gintani-range-title">
        <div className={styles.capristoCategorySidebar}>
          <div className={styles.capristoCategoryBackdrop}>
            <Image src="/images/partners/gintani/hero.webp" alt="" fill sizes="100vw" />
          </div>
          <div className={styles.capristoCategoryNav}>
            <h2 id="gintani-range-title">Gintani exhausts</h2>
            <CapristoChapterNav chapters={chapters} label="Gintani vehicle makes" />
          </div>
        </div>
        <div className={styles.capristoCategoryStory}>
          {gintaniRange.map(({ make, title, systems }) => (
            <article key={make} id={`gintani-${make}`} className={`${styles.capristoCategory} ${styles.gintaniChapter}`}>
              <h3>{title}</h3>
              <ul className={styles.gintaniSystems}>
                {systems.map(([photo, model, system]) => (
                  <li key={photo} className={styles.gintaniSystem}>
                    <div className={`${styles.gintaniSystemPhoto} ${newsprint.photo}`}>
                      <Image src={`/images/partners/gintani/gintani-${photo}.webp`} alt="" fill
                        sizes="(max-width: 700px) 90vw, 44vw" quality={75} />
                    </div>
                    <div className={styles.gintaniSystemDetails}>
                      <Link href={`/products/${gintaniProductHandle(photo)}`} prefetch={false} className={styles.gintaniProductLink}>
                        <h4>{model}</h4>
                        <p>{system}</p>
                      </Link>
                      <a className={styles.gintaniFitment}
                        href={`${contact.whatsapp}?text=${encodeURIComponent(`Hi Luxury Performance, could you confirm fitment and availability of the Gintani ${system} for the ${title} ${model}?`)}`}
                        target="_blank" rel="noopener noreferrer"
                        aria-label={`Enquire about fitment for the ${title} ${model} on WhatsApp (opens in a new tab)`}>
                        <ActionLabel>Enquire about fitment</ActionLabel>
                        <WhatsAppIcon size={16} />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
    <UpgradeNews partner={partner} />
    <PartnerFaq brand="gintani" brandName={partner.name} />
    <UpgradeQuoteCard
      brandName="Gintani"
      heading="Choose your Gintani exhaust"
      description="Tell our Dubai team what you drive and the sound you’re after. We’ll check which Gintani system fits and confirm pricing and availability."
      shopHref={shopHref}
      titleId="gintani-support-title"
    />
  </>;
}
