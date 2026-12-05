import novitecPlaceholders from '@/lib/generated/novitec-selector-placeholders.json';
import { ModelGroundShadow } from './model-ground-shadow';
import { SelectorCarImage } from './selector-car-image';
import styles from './selector-car-image.module.css';

const placeholders: Record<string, string> = novitecPlaceholders;

export function SelectorCarCutout({ src, sizes }: { src: string; sizes: string }) {
  return <span className={styles.cutout} aria-hidden="true">
    <span className={styles.cutoutCanvas}>
      <ModelGroundShadow cover={src} separate softContact />
      <SelectorCarImage src={src} placeholder={placeholders[src]} width={1116} height={598} sizes={sizes} />
    </span>
  </span>;
}
