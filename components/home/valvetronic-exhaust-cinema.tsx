'use client';
// @refresh reset

import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { ExhaustScene, ExhaustFinish } from './valvetronic-exhaust-scene';
import type { ExhaustParts } from './valvetronic-exhaust-parts';
import { exhaustScrollPose, shouldPrepareExhaust } from './valvetronic-exhaust-motion';
import heroStyles from './brand-hero.module.css';
import styles from './valvetronic-exhaust-cinema.module.css';

const scrollQuietTime = 120;
type CreateExhaustScene = typeof import('./valvetronic-exhaust-scene')['createExhaustScene'];

export function ValvetronicExhaustCinema() {
  const revision='broll-mobile-smooth-17';
  const section=useRef<HTMLElement>(null);
  const pin=useRef<HTMLDivElement>(null);
  const referenceFrame = useRef<HTMLDivElement>(null);
  const mount=useRef<HTMLDivElement>(null);
  const scene=useRef<ExhaustScene|null>(null);
  const selectedFinish=useRef<ExhaustFinish>('titanium');
  const [finish,setFinish]=useState<ExhaustFinish>('titanium');
  const [status,setStatus]=useState<'loading'|'ready'|'unavailable'>('loading');

  useEffect(() => {
    let disposed=false,started=false,failed=false,frame=0,generation=0;
    const mobile=matchMedia('(max-width: 1024px), (pointer: coarse)').matches;
    let preparing = false;
    let lastScrollAt = performance.now();
    let preparationTimer = 0;
    const video = document.getElementById('novitec-film');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const saveData = connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '');
    let pending: AbortController | undefined;
    let parts: ExhaustParts | undefined;
    let createScene: CreateExhaustScene | undefined;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    function update() {
      frame=0;
      if(disposed) return;
      if(!section.current || !pin.current) return;
      // The final hold and the cover each have their own scroll space.
      const bounds=section.current.getBoundingClientRect();
      // A cold shader compile can finish seconds later. Drop its pending upload
      // if the visitor has already gone back to Purosangue or skipped the film.
      if (preparing && !inWindow(bounds)) release();
      if (mobile && started && (bounds.bottom < -window.innerHeight * 2 || bounds.top > window.innerHeight + 3200)) release();
      if (!started && !failed) schedulePreparation(bounds);
      if (bounds.top >= window.innerHeight && !started) return;
      const hold=Number(getComputedStyle(section.current).getPropertyValue('--cinema-final-hold'));
      const length=section.current.offsetHeight-pin.current.offsetHeight*(2+hold);
      const progress=motion.matches ? 1 : Math.max(0,Math.min(1,-bounds.top/Math.max(1,length)));
      const pose=exhaustScrollPose(progress);
      pin.current.style.setProperty('--type-opacity',String(pose.typeOpacity));
      section.current.dataset.progress=progress.toFixed(3);
      scene.current?.progress(progress);
    }
    function queue() { if(!disposed && !frame) frame=requestAnimationFrame(update); }
    function onScroll() {
      lastScrollAt = performance.now();
      queue();
    }
    function inWindow(bounds: DOMRect) {
      return !document.hidden && shouldPrepareExhaust(
        bounds, window.innerHeight, saveData ? undefined : video?.getBoundingClientRect().top,
      );
    }
    function cancelLoading() {
      pending?.abort();
      pending = undefined;
      parts = undefined;
      createScene = undefined;
      window.clearTimeout(preparationTimer);
      preparationTimer = 0;
    }
    async function loadParts(signal: AbortSignal) {
      if (saveData || typeof DecompressionStream === 'undefined') return;
      try {
        const asset = mobile ? '/models/huracan-v1-mobile.bin' : '/models/huracan-v1-desktop.bin';
        const download = typeof AbortSignal.any === 'function'
          ? AbortSignal.any([signal, AbortSignal.timeout(4500)]) : signal;
        const [response, loader] = await Promise.all([
          fetch(asset, { signal: download, priority: 'low' }),
          import('./valvetronic-exhaust-loader'),
        ]);
        return await loader.decodeExhaust(response, mobile, signal);
      } catch {
        // On older devices or a missing asset, use the studio generator once still.
        return undefined;
      }
    }
    function schedulePreparation(bounds: DOMRect) {
      if (!inWindow(bounds)) {
        if (pending || createScene) cancelLoading();
        return;
      }
      if (pending || preparationTimer) return;
      if (!createScene) {
        const controller = new AbortController();
        pending = controller;
        Promise.all([import('./valvetronic-exhaust-scene'), loadParts(controller.signal)]).then(([module, buffers]) => {
          if (disposed || controller.signal.aborted) return;
          pending = undefined;
          createScene = module.createExhaustScene;
          parts = buffers;
          queue();
        }).catch(() => {
          if (disposed || controller.signal.aborted) return;
          cancelLoading();
          failed = true;
          setStatus('unavailable');
        });
        return;
      }
      // Only GPU setup needs a pause. Recheck after imports, scrolls and reversals.
      const wait = Math.max(0, lastScrollAt + scrollQuietTime - performance.now());
      preparationTimer = window.setTimeout(() => {
        preparationTimer = 0;
        const current = section.current?.getBoundingClientRect();
        if (disposed || started || failed || !createScene || !current) return;
        if (!inWindow(current) || performance.now() - lastScrollAt < scrollQuietTime) {
          schedulePreparation(current);
          return;
        }
        void start(createScene);
        parts = undefined;
        createScene = undefined;
      }, wait);
    }
    function release() {
      if(!started) return;
      generation++;started=false;preparing=false;failed=false;
      scene.current?.dispose();scene.current=null;setStatus('loading');
      if(section.current) observer.observe(section.current);
      if(video) observer.observe(video);
    }
    async function start(createExhaustScene: CreateExhaustScene) {
      if (!mount.current || !referenceFrame.current) return;
      const run=++generation;
      started=true; preparing=true; observer.disconnect();setStatus('loading');
      try {
        const next=createExhaustScene(mount.current,{
          parts,cinematic:true,riseFromBelow:true,reducedMotion:motion.matches,
          referenceFrame: referenceFrame.current,
          onInteract:()=>{}, onError:()=>{if(disposed || run!==generation) return;failed=true;setStatus('unavailable');},
        });
        scene.current=next;
        next.finish(selectedFinish.current);
        update();
        if (disposed || run !== generation) return;
        await next.prepare();
        if(disposed || run!==generation || failed || scene.current!==next) return;
        update();
        if(!disposed && run===generation && !failed && scene.current===next) setStatus('ready');
      } catch {
        if(disposed || run!==generation) return;
        failed=true;scene.current?.dispose();scene.current=null;setStatus('unavailable');
      } finally {
        if (run === generation) preparing = false;
      }
    }
    const observer=new IntersectionObserver(entries => {
      if(entries.some(entry=>entry.isIntersecting)) queue();
    });
    const resize=new ResizeObserver(queue);
    if(section.current) {observer.observe(section.current);resize.observe(section.current);}
    if(video) observer.observe(video);
    if(pin.current) resize.observe(pin.current);
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',queue);
    motion.addEventListener('change',queue);
    const pageVisibility = () => {
      if (document.hidden) {
        cancelLoading();
        if (mobile || preparing) release();
      } else queue();
    };
    document.addEventListener('visibilitychange',pageVisibility);
    update();
    return () => {
      disposed=true;generation++; observer.disconnect(); resize.disconnect();cancelAnimationFrame(frame);
      cancelLoading();
      window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',queue);
      motion.removeEventListener('change',queue);
      document.removeEventListener('visibilitychange',pageVisibility);
      scene.current?.dispose();scene.current=null;
    };
  },[revision]);

  function chooseFinish(value: ExhaustFinish) { selectedFinish.current=value;setFinish(value);scene.current?.finish(value); }

  return <section ref={section} id="valvetronic-exhaust" className={styles.section} aria-labelledby="exhaust-cinema-title" data-cinema-revision={revision} data-scene-status={status}>
    <div ref={pin} className={styles.pin} data-film-stage>
      <h3 id="exhaust-cinema-title" className="sr-only">Valvetronic Designs — Huracán valved exhaust system</h3>
      <Image className={styles.wordmark} src="/brand/valvetronic-wordmark.svg" alt="" aria-hidden="true" width={893} height={208} loading="lazy" unoptimized />
      <div ref={referenceFrame} className={styles.referenceFrame} aria-hidden="true"/>
      <div ref={mount} className={`${styles.canvas} ${status==='ready'?styles.ready:''}`} aria-hidden={status!=='ready'}/>
      <div className={styles.controls}>
        {status === 'ready' ? (
          <fieldset className={styles.finishes}>
            <legend className="sr-only">Exhaust finish</legend>
            <button type="button" aria-label="Titanium" aria-pressed={finish === 'titanium'} onClick={() => chooseFinish('titanium')}>
              <i className={styles.titanium} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Stainless steel" aria-pressed={finish === 'stainless'} onClick={() => chooseFinish('stainless')}>
              <i className={styles.stainless} aria-hidden="true" />
            </button>
          </fieldset>
        ) : (
          <p role="status" className={styles.status}>
            {status === 'loading' ? 'Loading the details' : 'Explore the Huracán system below.'}
          </p>
        )}
        <Link className={`${heroStyles.cta} ${heroStyles.filmCta} button-primary`} href="/upgrades/valvetronic">
          <ActionLabel>Explore Valvetronic Designs</ActionLabel>
          <ActionArrow size={18} strokeWidth={1.4} />
        </Link>
      </div>
    </div>
  </section>;
}
