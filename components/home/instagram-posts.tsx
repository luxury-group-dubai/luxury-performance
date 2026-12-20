'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, Play, VolumeX, X } from '@/components/icons';
import { SocialIcon } from '@/components/social-links';
import { instagram } from '@/lib/content';
import { RailControls } from './rail-controls';
import rail from './home-rail.module.css';
import photos from './novitec-models.module.css';
import styles from './instagram-posts.module.css';

// Newest first, including collaborations. Each local cover uses its Instagram shortcode.
const reels = [
  { account: 'lxp.official', id: 'DgrruFSsFrj', title: 'NOVITEC Ferrari Purosangue transformation', focus: '50% 34%' },
  { account: 'luxuryautocaredubai', id: 'DghOaRvRn9W', title: 'McLaren 750S with Hexovate downpipes and a Stage 2 tune' },
  { account: 'luxuryautocaredubai', id: 'DgRs407Ikjb', title: 'CAPRISTO exhaust installation on a Range Rover SV' },
  { account: 'luxuryautocaredubai', id: 'DfjVhozo0ch', title: 'Lamborghini Urus with a Valvetronic exhaust', focus: '50% 56%' },
  { account: 'lxp.official', id: 'DfKHECDOgiy', title: 'Range Rover with a LUMMA Design body kit' },
  { account: 'lxp.official', id: 'De_-yWKOkR2', title: 'Ferrari with a NOVITEC exhaust' },
];

export function InstagramPosts() {
  const row = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState<{ id: string; preview: boolean } | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const close = () => {
    setHovered(null);
    setActive(null);
  };

  // Ignore passing pointers and never interrupt a Reel the visitor started.
  useEffect(() => {
    if (!hovered || active) return;
    const timer = window.setTimeout(() => setActive({ id: hovered, preview: true }), 120);
    return () => window.clearTimeout(timer);
  }, [hovered, active]);

  function play(id: string) {
    setHovered(null);
    if (active?.id === id && player.current) {
      // Keep the preview's position and resume if autoplay was blocked.
      player.current.muted = false;
      void player.current.play().catch(() => {});
    }
    setActive({ id, preview: false });
  }

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !document.fullscreenElement) close();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [active]);

  return <section id="instagram" aria-labelledby="instagram-title" className={styles.section}>
    <div className={photos.heading}>
      <div className={styles.title}>
        <h2 id="instagram-title">Find us on social</h2>
        <a href={instagram.href} target="_blank" rel="noopener noreferrer">
          <SocialIcon type="instagram" />{instagram.handle}
        </a>
      </div>
      <RailControls row={row} id="instagram-posts" label="Instagram reels" />
    </div>
    <div className={rail.cards} ref={row} id="instagram-posts">
      {reels.map(({ account, id, title, focus }) => (
        <div className={rail.slot + ' ' + styles.reel} key={id}>
          <article className={photos.card}
            onPointerEnter={event => {
              if (event.pointerType === 'mouse' && (!active || active.preview) && failed !== id &&
                  !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setHovered(id);
            }}
            onPointerLeave={() => {
              setHovered(null);
              setActive(current => current?.id === id && current.preview ? null : current);
            }}
            onKeyDown={event => { if (event.key === 'Escape') close(); }}>
            <Image src={`/images/home/instagram/${id}.jpg`} alt="" fill className={styles.cover} style={{ objectPosition: focus }}
              sizes="(max-width: 760px) 74vw, (max-width: 1050px) 40vw, (min-width: 1800px) 480px, 27vw" />
            {active?.id === id &&
              <video ref={player} className={styles.player} src={`/videos/instagram/${id}.mp4`}
                aria-label={title} playsInline autoPlay muted={active.preview} loop={active.preview}
                poster={`/images/home/instagram/${id}.jpg`} controls={!active.preview} onEnded={close} onError={() => {
                  close();
                  setFailed(id);
                }} />}
            {active?.id === id && !active.preview ?
              <button type="button" className={styles.close} aria-label="Close reel" onClick={close}>
                <X size={20} aria-hidden />
              </button>
            : <>
              {failed === id ? <span className={styles.failure} role="status">Watch on Instagram</span> :
                <button type="button" className={styles.play} data-preview={active?.id === id}
                  aria-label={active?.id === id ? `Unmute ${title}` : `Play ${title}`} onClick={() => play(id)}>
                  {active?.id === id ? <VolumeX size={20} aria-hidden /> : <Play size={24} aria-hidden />}
                </button>}
              <a className={rail.action} href={`https://www.instagram.com/${account}/reel/${id}/`} target="_blank" rel="noopener noreferrer"
                aria-label={`View ${title} on Instagram (opens in a new tab)`}>
                <ChevronRight size={20} strokeWidth={2.5} aria-hidden />
              </a>
            </>}
          </article>
        </div>
      ))}
    </div>
    <div className={rail.footer}>
      <a href={instagram.href} target="_blank" rel="noopener noreferrer">Follow us on Instagram <ArrowUpRight size={18} aria-hidden /></a>
    </div>
  </section>;
}
