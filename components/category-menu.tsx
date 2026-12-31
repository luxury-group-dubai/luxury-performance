import Image from 'next/image';
import Link from 'next/link';
import { categoryHref } from '@/lib/shop/category-pages';
import { lxpCategories } from '@/lib/shop/lxp-categories';
import { MenuArtwork } from './menu-artwork';
import s from './navigation.module.css';

const artwork: Record<string, string> = {
  'performance-and-exhausts': '/images/brand-upgrade-categories/porsche/performance-and-exhausts.webp',
  'body-kits-and-aero': '/images/brand-upgrade-categories/lamborghini/body-kits-and-aero.webp',
  wheels: '/images/brand-upgrade-categories/mclaren/wheels.webp',
  suspension: '/images/brand-upgrade-categories/mclaren/suspension.webp',
  interior: '/images/brand-upgrade-categories/porsche/interior.webp',
  accessories: '/images/ferrari-upgrade-categories/458-fog-lights.webp',
};

export function CategoryMenu() {
  return <ul className={s.categoryMenu}>
    {lxpCategories.map(({ slug, name }) => (
      <li key={slug}>
        <Link href={categoryHref(slug)} prefetch={false} data-category={slug}>
          <MenuArtwork className={s.categoryArt}>
            <Image src={artwork[slug]} alt="" fill loading="eager"
              sizes="(max-width: 520px) 41vw, (max-width: 1050px) 210px, (max-width: 1600px) 14vw, 225px" />
          </MenuArtwork>
          <span>{slug === 'accessories' ? 'Accessories' : name}</span>
        </Link>
      </li>
    ))}
  </ul>;
}
