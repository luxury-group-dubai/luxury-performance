import { defaultSocialImage } from '@/lib/social-images';
import { AllocationBanner } from '@/components/nlargo/allocation-banner';
import { ActionArrow } from '@/components/action-arrow';
import { NewsStoryMeta, NewsThumbnail } from '@/components/news-card';
import { NewsletterCard } from '@/components/newsletter-card';
import { NewsRail } from '@/components/news-rail';
import { SocialIcon } from '@/components/social-links';
import { socialLinks } from '@/lib/content';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from '@/components/icons';
import { newsArticles } from '@/lib/news';
import { nlargoAvailable } from '@/lib/nlargo-allocation';
import styles from './story.module.css';
import newsStyles from '../news.module.css';

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return newsArticles.map(story => ({ slug: story.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const story = newsArticles.find(item => item.slug === slug);
  if (!story) return {};
  return { title: story.title, description: story.description, alternates: { canonical: `/news/${story.slug}` }, robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true }, openGraph: { title: story.title, description: story.description, type: 'article', url: `/news/${story.slug}`, images: [defaultSocialImage] } };
}
export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params; const story = newsArticles.find(item => item.slug === slug);
  if (!story) notFound();
  const storyIndex = newsArticles.indexOf(story);
  const previous = newsArticles[storyIndex - 1];
  const next = newsArticles[storyIndex + 1];
  const gallery: NonNullable<typeof story.detailImages> = story.detailImages ?? story.gallery.map((src, index) => ({
    src,
    alt: story.galleryFrames?.[index]?.alt ?? `${story.imageAlt}, view ${index + 1}`,
  }));
  const novitecMarque = story.brand === 'NOVITEC' && (story.marque === 'Ferrari' || story.marque === 'Lamborghini')
    ? story.marque
    : undefined;
  return <article className={styles.page}>
    <header className={styles.intro}>
      <Link className={styles.back} href="/news"><ArrowLeft size={16} /> All news</Link>
      <h1>{story.title}</h1>
      <p className={styles.subtitle}>{story.summary}</p>
      <NewsStoryMeta article={story} />
    </header>
    <div className={`${styles.hero} ${newsStyles.heroArtwork} ${newsStyles.brandArtwork}`} data-news-logo={story.heroLogo} data-parallax={story.heroParallax ? '' : undefined}>
      <Image src={story.image} alt={story.imageAlt} style={story.heroPosition ? { objectPosition: story.heroPosition } : undefined} fill priority sizes="100vw" quality={90} />
    </div>
    {story.allocation && nlargoAvailable && <AllocationBanner />}
    <div className={styles.articleLayout}>
      <nav className={styles.contents} aria-label="Article contents">
        <h2>Contents</h2>
        <ul>
          {story.detailHeading && <li><a href="#story-intro">{story.detailHeading}</a></li>}
          {story.sections.map((section, index) => (
            <li key={section.heading}><a href={`#story-section-${index + 1}`}>{section.heading}</a></li>
          ))}
          {gallery.length > 0 && <li><a href="#gallery-title">Gallery</a></li>}
        </ul>
        <div className={styles.contentsSocials} role="group" aria-label="Luxury Performance social links">
          {socialLinks.map(({ name, href, icon }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} (opens in a new tab)`}>
              <SocialIcon type={icon} />
            </a>
          ))}
        </div>
      </nav>
      <div className={styles.detail}>
        <div className={styles.prose}>
          <div>
            {story.detailHeading && <h2 id="story-intro">{story.detailHeading}</h2>}
            <p>{story.detail}</p>
          </div>
          {story.sections.map((section, index) => <section key={section.heading}>
            <h2 id={`story-section-${index + 1}`}>{section.heading}</h2>
            <p>
              {section.text}
              {novitecMarque && index === 0 && <> Explore <Link href={`/brands/novitec/${novitecMarque.toLowerCase()}`}>NOVITEC {novitecMarque} upgrades</Link> for other models in the range.</>}
              {novitecMarque && index === story.sections.length - 1 && <> Browse <Link href="/brands/novitec">NOVITEC parts in Dubai</Link> for more upgrade options.</>}
            </p>
            {section.image && <figure className={styles.inlinePhoto}>
              <div className={styles.inlinePhotoFrame}>
                <Image src={section.image.src} alt={section.image.alt} fill sizes="(max-width: 700px) 92vw, 620px" />
              </div>
              <figcaption>{section.image.caption}</figcaption>
            </figure>}
            {section.link && <Link href={section.link.href} className={`${styles.link} action-secondary`}>
              {section.link.label} <ActionArrow size={16} />
            </Link>}
          </section>)}
          <div className={styles.storyLinks}>
            <Link href={story.link} className={`${styles.link} action-secondary`}>{story.linkLabel} <ActionArrow size={18} /></Link>
            {story.fitmentHref && <Link href={story.fitmentHref} className={styles.source}>Ask about fitment</Link>}
            {story.source && <a href={story.source} className={styles.source} target="_blank" rel="noopener noreferrer">
              Source: {story.brand} <ActionArrow size={14} />
            </a>}
          </div>
        </div>
      </div>
      <NewsRail articles={newsArticles.filter(article => article.slug !== story.slug).slice(0, 6)} />
    </div>
    {gallery.length > 0 && <section className={styles.gallery} aria-labelledby="gallery-title">
      <span className={styles.eyebrow}>{story.brand}</span>
      <h2 id="gallery-title">Gallery</h2>
      <div className={styles.galleryGrid} data-count={gallery.length} tabIndex={0} aria-label="Gallery photos">
        {gallery.map(({ src, alt, framing }) => (
          <figure className={styles.galleryFrame} key={src}>
            <div className={styles.galleryImage} data-theme={story.galleryTheme} data-framing={framing}>
              <Image src={src} alt={alt} fill sizes="(max-width: 700px) 66vw, 40vw" quality={90} />
            </div>
          </figure>
        ))}
      </div>
    </section>}
    {(previous || next) && <nav className={styles.storyPagination} aria-label="Adjacent stories">
      {([['prev', previous], ['next', next]] as const).map(([direction, article]) => article && (
        <Link key={direction} href={`/news/${article.slug}`} rel={direction}>
          <span className={styles.eyebrow}>
            {direction === 'prev' ? <><ArrowLeft size={16} aria-hidden /> Previous story</> : <>Next story <ArrowRight size={16} aria-hidden /></>}
          </span>
          <div className={styles.paginationCard}>
            <NewsThumbnail article={article} compact sizes="(max-width: 700px) 24vw, 16vw" />
            <div>
              <h2>{article.title}</h2>
              <p>{article.summary}</p>
              <NewsStoryMeta article={article} />
            </div>
          </div>
        </Link>
      ))}
    </nav>}
    <NewsletterCard className={styles.newsletter} />
  </article>;
}
