import novitecPlaceholders from '@/lib/generated/novitec-selector-placeholders.json';
import { ModelGroundShadow } from './model-ground-shadow';
import { SelectorCarImage } from './selector-car-image';
import styles from './selector-car-image.module.css';

const placeholders: Record<string, string> = novitecPlaceholders;

export function SelectorCarCutout({ src, sizes, loading }: { src: string; sizes: string; loading?: 'lazy' | 'eager' }) {
  return <span className={styles.cutout} aria-hidden="true">
    <span className={styles.cutoutCanvas}>
      <ModelGroundShadow cover={src} separate softContact />
      <SelectorCarImage loading={loading} src={src} placeholder={placeholders[src]} width={1116} height={598} sizes={sizes} />
    </span>
  </span>;
}
