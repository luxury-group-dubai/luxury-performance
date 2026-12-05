import Image from 'next/image';
import { ModelGroundShadow } from './model-ground-shadow';
import styles from './selector-car-image.module.css';

export function SelectorCarCutout({ src, sizes }: { src: string; sizes: string }) {
  return <span className={styles.cutout} aria-hidden="true">
    <span className={styles.cutoutCanvas}>
      <ModelGroundShadow cover={src} separate softContact />
      <Image src={src} alt="" fill sizes={sizes} style={{ objectFit: 'contain', mixBlendMode: 'normal' }} />
    </span>
  </span>;
}
