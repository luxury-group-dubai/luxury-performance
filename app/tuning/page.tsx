import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import { defaultSocialImage } from '@/lib/social-images';
import obdKillerPhoto from './obd-killer-overview-cutout.webp';
import styles from './tuning.module.css';

const title = 'LXP Tuning | Dubai, UAE';
const description = 'Explore LXP Tuning in Dubai. Check fitment for the OBD-Killer PRO exhaust fault module for compatible performance cars.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/tuning' },
  openGraph: { title, description, url: '/tuning', type: 'website', images: [defaultSocialImage] },
};

export default function TuningPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hubIntro}>
        <h1>LXP Tuning</h1>
        <p>Exhaust electronics and fitment advice for performance cars in Dubai.</p>
      </header>
      <section className={styles.feature} aria-labelledby="obd-killer">
        <div className={styles.featureCopy}>
          <h2 id="obd-killer">OBD-Killer PRO</h2>
          <p>A plug-in module for known, recurring catalyst and OPF/GPF fault codes on compatible track and motorsport cars.</p>
          <Link href="/tuning/obd-killer" className={`${styles.primary} button-squircle`}>
            <ActionLabel>Explore OBD Killer</ActionLabel>
            <ActionArrow size={17} />
          </Link>
        </div>
        <div className={styles.productImage}>
          <Image src={obdKillerPhoto} alt="OBD-Killer PRO circuit board in its clear housing" sizes="(max-width: 740px) 83vw, (max-width: 1040px) 38vw, 430px" quality={90} fetchPriority="high" />
        </div>
      </section>
    </div>
  );
}
