import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CookieSettingsButton } from '@/components/cookie-preferences';
import { defaultSocialImage } from '@/lib/social-images';
import { getPolicyBody, policyDefinitions } from '@/lib/shop/policies';
import styles from './policy.module.css';

type Props = { params: Promise<{ slug: string }> };

function findPolicy(slug: string) {
  const policy = policyDefinitions.find(item => item.slug === slug);
  if (!policy) notFound();
  return policy;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const policy = findPolicy((await params).slug);
  const url = `/policies/${policy.slug}`;
  return {
    metadataBase: new URL('https://www.luxuryperformance.com'),
    title: policy.title,
    description: policy.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title: `${policy.title} | Luxury Performance`,
      description: policy.description,
      url,
      images: [defaultSocialImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${policy.title} | Luxury Performance`,
      description: policy.description,
      images: [defaultSocialImage.url],
    },
  };
}

export default async function PolicyPage({ params }: Props) {
  const policy = findPolicy((await params).slug);
  const body = await getPolicyBody(policy.slug);
  if (!body) notFound();

  return (
    <article className={styles.page} aria-labelledby="policy-title">
      <header className={styles.header}>
        <h1 id="policy-title">{policy.title}</h1>
      </header>
      <div className={styles.layout}>
        <nav className={styles.navigation} aria-label="Store policies">
          {policyDefinitions.map(item => (
            <Link key={item.slug} href={`/policies/${item.slug}`} aria-current={item.slug === policy.slug ? 'page' : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.reading}>
          <div className={styles.prose} dangerouslySetInnerHTML={{ __html: body }} />
          {policy.slug === 'privacy' && (
            <section className={styles.note} aria-labelledby="storefront-privacy">
              <h2 id="storefront-privacy">Privacy on this storefront</h2>
              <p>Luxury Performance Auto Spare Parts Trading LLC operates luxuryperformance.com and lxpforged.com. Both stores use the same Shopify checkout. On luxuryperformance.com, an essential cookie remembers your cart for 14 days after you add a part. Our enquiry forms open WhatsApp with the details you enter.</p>
              <p>Optional analytics help us understand which pages people visit and how they use the shop. You can change your preference at any time.</p>
              <CookieSettingsButton className={styles.action} />
            </section>
          )}
          {policy.slug === 'returns' && (
            <section className={styles.note} aria-labelledby="parts-help">
              <h2 id="parts-help">Damaged, defective or incorrect parts</h2>
              <p>Contact our team with your order number, part number and photos. We’ll review the issue with you and explain the next steps, including any applicable warranty.</p>
              <Link className={styles.action} href="/contact">Contact our team</Link>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
