import s from './category-icon.module.css';

export function CategoryIcon({ slug }: { slug: string }) {
  return <span className={s.icon} data-part={slug} aria-hidden="true" />;
}
