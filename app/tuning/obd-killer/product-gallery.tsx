'use client';

import Image from 'next/image';
import { useState } from 'react';
import overview from '../obd-killer-overview-cutout.webp';
import connector from '../obd-killer-connectors-cutout.webp';
import wordmark from '../obd-killer-wordmark.webp';
import styles from '../tuning.module.css';

const photos = [
  { image: overview, label: 'Overview', alt: 'OBD-Killer PRO circuit board in its clear housing' },
  { image: connector, label: 'Connector views', alt: 'Two angles showing the OBD-Killer PRO housing and diagnostic connector pins' },
];

export function ObdProductGallery() {
  const [selected, setSelected] = useState(0);
  const photo = photos[selected];

  return (
    <div className={styles.productGallery} data-angle={selected === 0 ? "overview" : "connectors"}>
      <div className={styles.productImage}>
        <Image
          src={photo.image}
          alt={photo.alt}
          sizes="(max-width: 650px) calc(88vw - 42px), (max-width: 740px) 80vw, (max-width: 1040px) 38vw, 430px"
          quality={90}
          fetchPriority={selected === 0 ? 'high' : 'auto'}
        />
      </div>
      <div className={styles.productThumbnails} role="group" aria-label="Product photos">
        {photos.map(({ image, label }, index) => (
          <button
            type="button"
            key={image.src}
            aria-label={label}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            <Image src={image} alt="" width={64} height={64} />
          </button>
        ))}
      </div>
      <svg width="0" height="0" className={styles.galleryFilters} aria-hidden="true">
        <filter id="obd-killer-white-smile" colorInterpolationFilters="sRGB">
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -2 0 0 1 0"
            result="whiteSmile"
          />
          <feComponentTransfer in="whiteSmile" result="brightSmile">
            <feFuncA type="linear" slope="1.9" />
          </feComponentTransfer>
          <feComposite in="brightSmile" in2="SourceGraphic" operator="over" />
        </filter>
      </svg>
      <Image
        src={wordmark}
        className={styles.galleryLogo}
        alt=""
        sizes="(max-width: 980px) 88px, (max-width: 1420px) 9vw, 128px"
        loading="eager"
      />
    </div>
  );
}
