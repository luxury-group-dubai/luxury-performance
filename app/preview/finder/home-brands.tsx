import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ChevronRight } from '@/components/icons';
import { BrandArtwork } from '@/components/brand-artwork';
import { LogoOnPaperFilter } from '@/components/logo-on-paper-filter';
import { PartnerMarquee } from '@/components/home/partner-marquee';
import { partners } from '@/lib/partners';
import { BrandRail } from './brand-rail';
import rail from '@/components/home/home-rail.module.css';
import s from './home-brands.module.css';

const cardSizes = '(max-width: 760px) 74vw, (max-width: 1050px) 40vw, (min-width: 1800px) 480px, 27vw';
const photos: Record<string, { product: string; detail: string }> = {
  novitec: { product: 'novitec-12cilindri-gold-exhaust.webp', detail: 'novitec-12cilindri-gold-enhanced.webp' },
  techart: { product: 'techart-formula-ix-front.jpg', detail: 'techart-formula-ix-detail.webp' },
  valvetronic: { product: 'valvetronic-huracan-titanium.webp', detail: 'valvetronic-huracan-shield.webp' },
  capristo: { product: 'capristo-720s-exhaust.webp', detail: 'capristo-720s-carbon-tips.webp' },
  'fi-exhaust': { product: 'fi-exhaust-revuelto.webp', detail: 'fi-revuelto-plaque.webp' },
  gintani: { product: 'gintani/gintani-aventador-svj-ultimae.webp', detail: 'gintani-svj-badge.jpg' },
  zacoe: { product: 'zacoe/revuelto-widebody-front.webp', detail: 'zacoe/revuelto-widebody-rear.webp' },
};

export function HomeBrands() {
  return <section className={s.section} id="shop-by-brand" aria-labelledby="home-brands-title">
    <LogoOnPaperFilter id="home-brand-logo-on-paper" />
    <BrandRail directoryLink={<Link href="/brands" prefetch={false}>All brands <ArrowUpRight size={18} aria-hidden /></Link>}>
      {partners.filter(({ slug }) => photos[slug]).map(({ slug, name }) =>
        <div className={rail.slot} key={slug}>
          <Link className={s.card} href={'/brands/' + slug} prefetch={false}
            data-brand={slug} aria-label={'Shop ' + name}>
            <Image className={s.detail} src={'/images/partners/' + photos[slug].detail} alt="" fill quality={90} sizes={cardSizes} loading="lazy" />
            <BrandArtwork brand={slug} labelled={false} className={s.logo} loading="lazy" sizes="160px" />
            <span className={s.product}>
              <Image src={'/images/partners/' + photos[slug].product} alt="" fill sizes={cardSizes} />
            </span>
            <span className={rail.action} aria-hidden="true"><ChevronRight size={20} strokeWidth={2.5} /></span>
          </Link>
        </div>)}
    </BrandRail>
    <PartnerMarquee />
  </section>;
}
