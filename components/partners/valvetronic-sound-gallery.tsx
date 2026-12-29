'use client';

import { ActionArrow } from '@/components/action-arrow';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { RailControls } from '@/components/home/rail-controls';
import rail from '@/components/home/home-rail.module.css';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { ChevronRight, Play } from '@/components/icons';
import { Suspense, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import styles from './valvetronic-sound-gallery.module.css';

const clips = [
  {
    id: 'revuelto',
    name: 'Lamborghini Revuelto',
    make: 'lamborghini',
    model: 'revuelto',
    caption: 'Full F1 Exhaust Package',
    handle: 'lamborghini-revuelto-f1-exhaust-package',
    video: '118fc60699b64503bcea8b9ca24e3fc3/118fc60699b64503bcea8b9ca24e3fc3.HD-1080p-2.5Mbps-95046285.mp4',
    youtube: 'XchPymVzTx4',
  },
  {
    id: 'm5',
    name: 'BMW F90 M5',
    make: 'bmw',
    model: 'm5',
    version: 'f90_m5',
    caption: 'Valved Sport Exhaust',
    handle: 'bmw-f90-m5-valved-exhaust',
    video: 'cfd59ba306e640f3bf5ff3b1e5f0d36c/cfd59ba306e640f3bf5ff3b1e5f0d36c.HD-1080p-2.5Mbps-95046399.mp4',
    youtube: 'P44YUqYommI',
  },
  {
    id: 'r8-rear',
    name: 'Audi R8',
    make: 'audi',
    model: 'r8',
    caption: 'True F1 Exhaust',
    handle: 'audi-r8-true-f1-exhaust-system',
    video: '5bf234628f5740acadc98fc9867edb0c/5bf234628f5740acadc98fc9867edb0c.HD-1080p-2.5Mbps-95046317.mp4',
    youtube: 'U3BDHvmVfJw',
  },
  {
    id: '812-rear',
    name: 'Ferrari 812 Superfast',
    make: 'ferrari',
    model: '812',
    version: 'superfast',
    caption: 'Valved Sport Exhaust',
    handle: 'ferrari-f12-berlinetta-valved-exhaust',
    video: '0962955aab4e41bfa01cf4493d669c22/0962955aab4e41bfa01cf4493d669c22.HD-1080p-2.5Mbps-95045883.mp4',
    youtube: 'g_CofLAZsvg',
  },
];

export function ValvetronicSoundGallery() {
  return (
    <Suspense fallback={<SoundRail recordings={clips} />}>
      <VehicleSoundRail />
    </Suspense>
  );
}

function VehicleSoundRail() {
  const params = useSearchParams();
  const make = params.get('make');
  const model = params.get('model');
  const versions = params.getAll('version').map(value => value.split(':').at(-1));
  const match = clips.find(clip =>
    clip.make === make &&
    (!model || model === clip.model || model === `${clip.make}-${clip.model}`) &&
    (!versions.length || !clip.version || versions.includes(clip.version))
  );

  // A new match starts at the first card, even if the old gallery was swiped to the end.
  return <SoundRail key={match?.id ?? 'all'} recordings={match ? [match, ...clips.filter(clip => clip !== match)] : clips} />;
}

function SoundRail({ recordings }: { recordings: typeof clips }) {
  const row = useRef<HTMLDivElement>(null);
  const [activeClip, setActiveClip] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const player = useRef<HTMLVideoElement>(null);

  function playClip(id: string) {
    player.current?.pause();
    // Mount and start the player within the click so mobile browsers allow audio.
    flushSync(() => {
      setActiveClip(id);
      setFailed(false);
    });
    player.current?.focus({ preventScroll: true });
    void player.current?.play().catch(() => {
      // Native controls remain available if the browser requires another gesture.
    });
  }

  return (
    <section id="hear-the-difference" className={styles.section} aria-labelledby="valvetronic-sound-title">
      <h2 id="valvetronic-sound-title" className={styles.heading}>Hear the difference</h2>
      <div ref={row} id="valvetronic-clips" className={styles.gallery} role="region" aria-label="Valvetronic exhaust clips" tabIndex={0}>
        {recordings.map(clip => {
          const poster = `/images/partners/valvetronic-sound/${clip.id}.webp`;
          const isActive = activeClip === clip.id;

          return (
            <div className={rail.slot} key={clip.id}>
              <article className={styles.media}>
                {isActive && failed ? (
                  <div className={styles.fallback}>
                    <p>This clip couldn’t load.</p>
                    <a className="action-secondary" href={`https://www.youtube.com/watch?v=${clip.youtube}`} target="_blank" rel="noopener noreferrer">
                      Watch {clip.name} on YouTube <ActionArrow size={15} />
                    </a>
                  </div>
                ) : isActive ? (
                  <video
                    ref={player}
                    src={`https://cdn.shopify.com/videos/c/vp/${clip.video}`}
                    poster={poster}
                    controls
                    playsInline
                    preload="none"
                    aria-label={`${clip.name} exhaust video`}
                    onError={() => setFailed(true)}
                    onEnded={() => setActiveClip(null)}
                  />
                ) : (
                  <button type="button" className={styles.poster} onClick={() => playClip(clip.id)} aria-label={`Play ${clip.name} exhaust video`}>
                    <picture>
                      <source media="(max-width: 760px)" type="image/avif" srcSet={`/images/partners/valvetronic-mobile/${clip.id}.avif`} />
                      <source type="image/avif" srcSet={`/images/partners/valvetronic-mobile/${clip.id}.avif 320w, /images/partners/valvetronic-desktop/${clip.id}-640.avif 640w`} sizes="min(24vw, 400px)" />
                      <Image src={poster} alt="" fill quality={60} sizes="(max-width: 760px) min(72vw, 260px), min(24vw, 400px)" />
                    </picture>
                    <span className={styles.play} aria-hidden="true"><Play size={18} /></span>
                  </button>
                )}
                <div className={styles.caption}>
                  <div className={styles.emblem}>
                    <ManufacturerLogo make={clip.make} name={clip.name} preferEmblem emblemSizes="40px" />
                  </div>
                  <h3>{clip.name}</h3>
                  <p>{clip.caption}</p>
                </div>
                <ShopProductLink
                  handle={clip.handle}
                  prefetch={false}
                  className={`${rail.action} ${styles.shop}`}
                  aria-label={`Shop ${clip.name} ${clip.caption}`}
                >
                  <ChevronRight size={20} strokeWidth={2.5} aria-hidden />
                </ShopProductLink>
              </article>
            </div>
          );
        })}
      </div>
      <RailControls row={row} id="valvetronic-clips" label="exhaust clips" />
    </section>
  );
}
