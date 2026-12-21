'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { MenuDotsIcon } from '@solar-icons/react/linear/menu-dots';
import { TrashBinTrashIcon } from '@solar-icons/react/linear/trash-bin-trash';
import { GalleryAddIcon } from '@solar-icons/react/linear/gallery-add';
import { DownloadIcon } from '@solar-icons/react/linear/download';
import { clearStoredPhoto, rememberPhoto, storedPhoto } from './photo-session';
import { PhotoCheckUnavailable, validatePhoto, type CarChoice } from './photo-validation';
import { focusPhoto, loadPhoto, restoreReference, prepare, restoreWrap, demoPaint, savePhoto, type Photo, type Paint } from './photo';
import { LinkMinimalisticIcon } from '@solar-icons/react/linear/link-minimalistic';
import { Check, ChevronLeft, ChevronRight, MoveHorizontal, Search, X } from '@/components/icons';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { ActionLabel } from '@/components/action-label';
import { contact } from '@/lib/content';
import { cars, paintLayer, type Car } from './paint';
import { filmFinish } from './finish';
import { ripplePreview } from './ripple-preview';
import { bindPhotoZoom } from './photo-zoom';
import { bindSheetGestures } from './sheet-gestures';
import { VerifyPhoto, type Verification } from './verification';
import s from './studio.module.css';
// RUI https://ruippf.store/collections/all — median sRGB from the film area
// of each roll photo. TPU-0467 appeared twice with the same colour.
// TPU-0169 uses the lower band (248, 138, 40) with the neutral reflection
// removed and the peak normalized, since the renderer adds gloss itself.
// Shift stops are visual estimates from the films, ordered from shade to light.
import films from './films.json';

const finishes = ['All', 'Gloss', 'Satin', 'Matte', 'Metallic', 'Shift'];
const normalize = (text: string) => text.toLowerCase().replace(/gray/g, 'grey').replace(/[^a-z0-9]/g, '');
const catalogue = films.map(film => ({ film, search: normalize(film.code + film.name) }));
type Film = typeof films[number];

function filmSample(film: Film) {
  return film.shift ? 'linear-gradient(145deg, #' + film.shift.join(', #') + ')' : '#' + film.hex;
}

function luminance(hex: string) {
  const [r, g, b] = [0, 2, 4].map(start => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

function FilmHeading({ film }: { film: Film }) {
  const copy = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const content = copy.current;
    const heading = content?.parentElement;
    if (!content || !heading) return;
    // Measure the natural copy, never the animated surface. CSS can then
    // reverse mid-transition when the next colour is selected quickly.
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize?.[0]?.blockSize ?? content.offsetHeight;
      heading.style.height = height + 'px';
    });
    observer.observe(content, { box: 'border-box' });
    return () => observer.disconnect();
  }, []);
  const colours = film.shift ?? [film.hex];
  const levels = colours.map(luminance);
  const light = Math.min(...levels) >= .18;
  // Keep four animatable stops even as we switch between solids and gradients.
  const [start, mid = start, end = mid, last] = colours;
  const style = {
    '--voltrix-start': '#' + start,
    '--voltrix-mid': '#' + mid,
    '--voltrix-next': '#' + (last ? end : mid),
    '--voltrix-end': '#' + (last ?? end),
    '--voltrix-split': last ? '33.33%' : '50%',
    color: light ? '#060708' : '#fff',
  } as CSSProperties;
  const { sheen: finish } = filmFinish(film.name);
  return <div className={s.filmHeading} data-sheet-handle="" data-light={light} data-finish={finish} aria-live="polite"
    data-shade={!light && Math.max(...levels) > .18} style={style}>
    <div ref={copy} className={s.filmCopy}>
      <p className={s.label}>Coloured PPF · {film.code}</p>
      <h2 key={film.code}>{film.name}</h2>
    </div>
  </div>;
}

function Swatches({ selected, onSelect }: { selected: Film; onSelect: (film: Film) => void }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const searchId = useId();
  function closeSearch() {
    setSearch('');
    setSearchOpen(false);
    toggle.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    if (searchOpen) searchInput.current?.focus({ preventScroll: true });
  }, [searchOpen]);
  const words = search.trim().split(/\s+/).map(normalize);
  const matches = catalogue.filter(item =>
    (filter === 'Shift' ? item.film.shift : filter === 'All' || item.search.includes(filter.toLowerCase())) &&
    words.every(word => item.search.includes(word)));
  return <>
    <label id={searchId} className={s.search} data-open={searchOpen || !!search}>
      <Search size={16} aria-hidden />
      <input ref={searchInput} type="search" onKeyDown={event => {
        if (event.key === 'Escape' && searchOpen) closeSearch();
      }} aria-label="Find a film by colour, finish or code" placeholder="Colour, finish or code"
        value={search} onChange={event => setSearch(event.target.value)} />
      <span aria-live="polite">{matches.length}</span>
    </label>
    <div className={s.finishBar} data-sheet-handle="">
      <div className={s.finishes} role="group" aria-label="Filter films">
        {finishes.map(item => <button type="button" key={item} aria-pressed={item === filter}
          onClick={() => setFilter(item)}>{item}</button>)}
      </div>
      <button type="button" className={s.searchToggle} ref={toggle}
        aria-label={searchOpen || search ? 'Close colour search' : 'Search colours'}
        aria-expanded={searchOpen || !!search} aria-controls={searchId}
        onClick={() => searchOpen || search ? closeSearch() : setSearchOpen(true)}>
        {searchOpen || search ? <X size={19} /> : <Search size={19} />}
      </button>
    </div>
    <div className={s.swatchWindow}>
      <div key={filter + ':' + search} className={s.swatches} data-film-scroll="" role="group" aria-label="Film colours">
        {matches.map(({film}) => <button key={film.code} type="button"
          title={film.name + ' · ' + film.code} aria-label={film.name + ' ' + film.code}
          style={{ '--sample': filmSample(film) } as CSSProperties}
          aria-pressed={selected === film} onClick={() => onSelect(film)} />)}
        {!matches.length && <p>No matching films. Try a different colour or finish.</p>}
      </div>
    </div>
  </>;
}

function Comparison({ split, onSplit }: { split: number; onSplit: (value: number) => void }) {
  const seam = useRef<SVGSVGElement>(null);
  const motion = useRef({ last: split, lag: 0, time: 0 });

  useLayoutEffect(() => {
    const svg = seam.current;
    const panel = svg?.parentElement;
    const line = svg?.querySelector('polyline');
    if (!line || !panel) return;
    const state = motion.current;
    const delta = split - state.last;
    state.last = split;
    if (!delta || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Drag distance drives a single broad wave. The centre follows the
    // handle while the outer parts of the split take longer to catch up.
    const start = performance.now();
    state.lag = Math.max(-4.5, Math.min(4.5, state.lag*Math.exp(-(start-state.time)/125) + delta*.55));
    state.time = start;
    const lag = state.lag;
    let frame = 0;
    const draw = (now: number) => {
      const age = (now-start)/620;
      const vertices = [], points = [];
      for (let y=0; y<=100; y+=2) {
        const distance = Math.abs(y-50)/50;
        const travel = Math.min(1, distance*1.6);
        const bend = travel*travel*(3-2*travel);
        const t = Math.min(1, age/(.48+.52*distance));
        const settle = (1-t)**2 * Math.cos(t*Math.PI);
        const x = Math.max(0, Math.min(100, split-lag*bend*settle)).toFixed(2);
        vertices.push(x+'% '+y+'%');
        points.push(x+','+y);
      }
      panel.style.setProperty('--seam', vertices.join(','));
      line.setAttribute('points', points.join(' '));
      if (age < 1) frame = requestAnimationFrame(draw);
    };
    draw(start);
    return () => {
      cancelAnimationFrame(frame);
      panel.style.removeProperty('--seam');
    };
  }, [split]);

  const line = split+',0 '+split+',100';
  return <>
    <svg className={s.seam} ref={seam} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={line} vectorEffect="non-scaling-stroke" />
    </svg>
    <div className={s.handle}><span><MoveHorizontal size={20} aria-hidden /></span></div>
    <input type="range" min="0" max="100" step="0.1" value={split} className={s.range}
      aria-label="Compare original and selected colours" aria-valuetext={Math.round(split) + '% original'}
      onChange={event => onSplit(Number(event.target.value))} />
  </>;
}

// Run before the swatch redraw so the ripple can capture the outgoing frame.
function useWrapRipple(paint: Paint | null, film: Film, result: React.RefObject<HTMLCanvasElement | null>) {
  const overlay = useRef<HTMLCanvasElement>(null);
  const effect = useRef<ReturnType<typeof ripplePreview>>(undefined);
  const prior = useRef({ paint, film });

  useLayoutEffect(() => {
    const last = prior.current;
    prior.current = { paint, film };
    if (!paint || paint !== last.paint || last.film.code === film.code || !overlay.current || !result.current) return;
    effect.current ??= ripplePreview(overlay.current, result.current, paint);
    effect.current?.change(result.current);
  }, [paint, film, result]);

  useLayoutEffect(() => () => {
    effect.current?.stop();
    effect.current = undefined;
  }, [paint]);
  return overlay;
}

function Vehicle({ car, film, compare, stealth }: { stealth: boolean; car: Car; film: Film; compare: boolean }) {
  const [paint, setPaint] = useState<Paint | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [split, setSplit] = useState(50);
  const ready = !!paint;
  const overlay = useWrapRipple(paint, film, canvas);
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    if (!paint) return;
    canvas.current?.getContext('2d')?.putImageData(paint(film.hex, film.shift, film.name, stealth), 0, 0);
  }, [film, paint, stealth]);

  return <div className={s.vehicle} data-car={car.id} style={{ '--split': split + '%' } as CSSProperties}>
    {ready && <div className={s.shadow} />}
    {failed ? <p role="alert">Preview unavailable. Try another car.</p> :
      <Image unoptimized priority src={'/images/novitec-models/shop-profiles/' + car.file + '-profile-v3.webp'}
        width={1116} height={598} alt={car.name + ' in its original colour'} className={s.original}
        hidden={!compare || !ready} onError={() => setFailed(true)}
        onLoad={event => {
          const context = canvas.current?.getContext('2d');
          if (!context) return setFailed(true);
          context.drawImage(event.currentTarget, 0, 0);
          const layer = paintLayer(context.getImageData(0, 0, 1116, 598), car);
          setPaint(() => layer);
        }} />}
    <canvas ref={canvas} width={1116} height={598} role="img" aria-label={car.name + ' colour preview'}
      className={s.paint} data-compare={compare} data-ready={ready} />
    <canvas ref={overlay} data-compare={compare} data-film={film.code} data-tone={film.hex} data-rim={film.shift?.at(-1)}
      className={s.ripple} aria-hidden="true" />
    {compare && ready && <Comparison split={split} onSplit={setSplit} />}
  </div>;
}

// Browser compositors can skip pixels when shrinking a large canvas. Resample
// at display density, keeping the full-resolution drawing for Save image.
function drawPreview(source: HTMLCanvasElement, target: HTMLCanvasElement) {
  // Supersample at 1x so thin highlights and wheel spokes survive the crop.
  const scale = Math.min(1, Math.max(2, window.devicePixelRatio) * Math.max(
    target.clientWidth / source.width, target.clientHeight / source.height));
  if (!scale) return;
  const width = Math.round(source.width * scale), height = Math.round(source.height * scale);
  if (target.width !== width) target.width = width;
  if (target.height !== height) target.height = height;
  const context = target.getContext('2d');
  if (!context) return;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, width, height);
}

// The blurred fill only needs a thumbnail. Keep it separate from the export
// and let CSS handle the comparison split without redrawing on each drag.
function drawBackdrop(source: HTMLCanvasElement, target: HTMLCanvasElement | null) {
  if (!target) return;
  const scale = 128 / Math.max(source.width, source.height);
  target.width = Math.round(source.width * scale);
  target.height = Math.round(source.height * scale);
  target.getContext('2d')?.drawImage(source, 0, 0, target.width, target.height);
}

function CarPhoto({ photo, paint, film, compare, canvas, busy, demo, stealth, children }: {
  children?: React.ReactNode;
  stealth: boolean;
  demo: boolean; busy: boolean; photo: Pick<Photo, 'original'> | null; paint: Paint | null; film: Film; compare: boolean;
  canvas: React.RefObject<HTMLCanvasElement | null>;
}) {
  const [split, setSplit] = useState(50);
  const photoFrame = useRef<HTMLDivElement>(null);
  const zoomable = !!paint && !compare;
  useLayoutEffect(() => {
    if (zoomable && photoFrame.current) return bindPhotoZoom(photoFrame.current);
  }, [zoomable, photo, demo]);
  const result = useRef<HTMLCanvasElement>(null);
  const source = useRef<HTMLCanvasElement>(null);
  const originalFill = useRef<HTMLCanvasElement>(null);
  const wrapFill = useRef<HTMLCanvasElement>(null);
  const ripple = useRef<ReturnType<typeof ripplePreview>>(undefined);
  // Let a new interaction take over the canvas during the initial reveal.
  useLayoutEffect(() => {
    if (!paint) return;
    return () => {
      ripple.current?.stop();
      ripple.current = undefined;
    };
  }, [paint, film, compare, stealth]);
  const overlay = useWrapRipple(paint, film, result);
  const blurId = useId();
  const processing = busy && !!photo && !paint;
  const showOverlay = processing || !!paint;
  const { width, height } = paint ?? photo?.original ?? { width: 1600, height: 900 };
  useLayoutEffect(() => {
    if (!photo || !source.current) return;
    source.current.getContext('2d')?.putImageData(photo.original, 0, 0);
    drawBackdrop(source.current, originalFill.current);
  }, [photo]);
  // Replacing a finished photo reuses the overlay. Start on each new job,
  // and only tear down on failure, removal, replacement or unmount so the
  // same ripple can finish when the generated frame arrives.
  useLayoutEffect(() => () => {
    ripple.current?.stop();
    ripple.current = undefined;
  }, [showOverlay]);
  useLayoutEffect(() => {
    if (!processing || !source.current || !overlay.current) return;
    ripple.current?.stop();
    ripple.current = ripplePreview(overlay.current, source.current, undefined, photo.original);
  }, [processing, overlay, photo]);
  useLayoutEffect(() => {
    if (!paint || !result.current || !canvas.current) return;
    canvas.current.getContext('2d')?.putImageData(paint(film.hex, film.shift, film.name, stealth), 0, 0);
    drawPreview(canvas.current, result.current);
    drawBackdrop(canvas.current, wrapFill.current);
    ripple.current?.finish(paint);
  }, [paint, film, canvas, stealth]);
  useLayoutEffect(() => {
    const target = result.current, full = canvas.current;
    if (!target || !full || !paint) return;
    const resize = new ResizeObserver(() => drawPreview(full, target));
    resize.observe(target);
    return () => resize.disconnect();
  }, [paint, canvas]);

  return <>
    <div className={s.photoFill} aria-hidden="true"
      style={{ '--split': split + '%', '--ratio': width / height } as CSSProperties}>
      {photo && <canvas ref={originalFill} hidden={!!paint && !compare} />}
      {paint && <canvas ref={wrapFill} data-compare={compare} />}
    </div>
    <div ref={photoFrame} className={s.photo} data-demo={demo} data-zoomable={zoomable}
      style={{ '--split': split+'%', '--ratio': width / height } as CSSProperties}>
      {processing && <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <filter id={blurId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="1.8" edgeMode="duplicate" />
          </filter>
        </defs>
      </svg>}
      {photo && <canvas style={processing ? { filter: 'url(#' + blurId + ')' } : undefined}
        ref={source} width={photo.original.width} height={photo.original.height} hidden={!!paint && !compare} aria-label="Original photo" />}
      {processing && <div aria-hidden="true" className={s.processingTint} />}
      <canvas hidden aria-hidden="true" ref={canvas} width={paint?.width ?? 1} height={paint?.height ?? 1} />
      <canvas ref={result} hidden={!paint} data-compare={compare}
        aria-label={!demo ? 'Your car in the selected colour' : 'Lamborghini Revuelto in the selected colour'} />
      {showOverlay && <canvas ref={overlay} data-compare={compare} data-film={film.code} data-tone={film.hex} data-rim={film.shift?.at(-1)} className={s.ripple} aria-hidden="true" />}
      {children}
      {compare && paint && <Comparison split={split} onSplit={setSplit} />}
    </div>
  </>;
}

export function ColourStudio({ siteKey }: { siteKey?: string }) {
  const photoUploads = process.env.NODE_ENV === 'development' || !!siteKey;
  const [challenge, setChallenge] = useState<Verification | null>(null);
  const studioRoot = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = studioRoot.current;
    if (!root) return;
    // Mobile browser controls and keyboards resize the viewport during use.
    // Keep the framing and compact layout until the available width changes.
    let width = 0;
    function measure() {
      if (!root || width === window.innerWidth) return;
      width = window.innerWidth;
      if (width > 800) {
        root.style.removeProperty('--frame-height');
        delete root.dataset.compact;
        return;
      }
      root.style.setProperty('--frame-height', window.innerHeight + 'px');
      root.dataset.compact = String(window.innerHeight <= 730);
    }
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const [index, setIndex] = useState(0);
  const [film, setFilm] = useState(films[0]);
  const { hex } = film;
  const [studio, setStudio] = useState(false);
  const [wantsStealth, setStealth] = useState(false);
  const [compare, setCompare] = useState(false);
  const [share, setShare] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLCanvasElement>(null);
  const [saving, setSaving] = useState(false);
  const request = useRef<AbortController | null>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [paint, setPaint] = useState<Paint | null>(null);
  const [legacyStealth, setLegacyStealth] = useState<Paint | null>(null);
  const hasUpload = !!photo || !!paint;
  const toolsButton = useRef<HTMLButtonElement>(null);
  const toolsId = useId();
  const originalInput = useRef<HTMLInputElement>(null);
  const [demo, setDemo] = useState<Paint | null>();
  const currentPaint = hasUpload ? paint : demo ?? null;
  const canStealth = studio || !!currentPaint?.hasChrome || !!legacyStealth;
  const stealth = wantsStealth && canStealth;
  const [restoring, setRestoring] = useState(true);
  const [storageWarning, setStorageWarning] = useState(false);
  const [review, setReview] = useState<{ original: ImageData; choices?: CarChoice[]; retry?: Photo } | null>(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [panelHidden, setPanelHidden] = useState(false);
  const paletteId = useId();
  const sheet = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (sheet.current && studioRoot.current) return bindSheetGestures(sheet.current, studioRoot.current, setExpanded);
  }, []);
  const [dragging, setDragging] = useState(false);
  const car = cars[index];
  const message = 'Hi LXP, I tried the Voltrix colour visualizer on ' + (studio ? 'the ' + car.name : hasUpload ? 'my car' : 'the Lamborghini Revuelto') +
    '. Could you check availability and pricing for ' + film.name + ' (' + film.code + ')' + (stealth ? ' with Voltrix Stealth chrome delete' : '') + '?';

  useEffect(() => {
    const controller = new AbortController();
    const replay = process.env.NODE_ENV === 'development' &&
      ['#preview-processing', '#preview-ripple', '#preview-edit', '#preview-replace'].includes(location.hash);
    const saved = photoUploads && !replay ? storedPhoto() : null;
    async function restore() {
      try {
        if (saved?.colour) {
          const before = saved.reference ? await restoreReference(saved.reference).catch(() => null) : null;
          if (controller.signal.aborted) return;
          const result = await restoreWrap(saved.blob, saved.colour, before?.original);
          if (controller.signal.aborted) return;
          const variant = saved.stealth ? await restoreWrap(saved.stealth, 'green').catch(() => null) : null;
          if (controller.signal.aborted) return;
          setLegacyStealth(() => variant?.layer ?? null);
          setPhoto(before);
          setPaint(() => result.layer);
        } else if (saved) {
          const pending = await restoreReference(saved.blob);
          if (!controller.signal.aborted) setPhoto(pending);
        }
      } catch {
        if (!controller.signal.aborted) {
          clearStoredPhoto();
          setError('Couldn’t restore the last photo. Please choose it again.');
        }
      } finally {
        if (!controller.signal.aborted) setRestoring(false);
      }
    }
    void restore();
    const example = demoPaint(controller.signal);
    example.then(({ layer }) => {
      if (!controller.signal.aborted) setDemo(() => layer);
    }).catch(() => {
      if (controller.signal.aborted) return;
      setDemo(null);
      if (!saved) setError('Example unavailable. Try a studio car.');
    });

    // Replay the wait and reveal with the saved example, without a billable upload.
    if (replay) {
      request.current = controller;
      example.then(({ layer, sample }) => {
        if (controller.signal.aborted) return;
        setPhoto(sample);
        const replacing = location.hash === '#preview-replace';
        if (replacing) setPaint(() => layer);
        const start = setTimeout(() => {
          setPhoto({ ...sample });
          setPaint(null);
          setBusy(true);
        }, replacing ? 1500 : 0);
        const finish = setTimeout(() => {
          setPhoto({ ...sample });
          setPaint(() => layer);
          setBusy(false);
          request.current = null;
        }, replacing ? 9500 : 8000);
        controller.signal.addEventListener('abort', () => {
          clearTimeout(start);
          clearTimeout(finish);
        }, { once: true });
      }).catch(() => { if (request.current === controller) request.current = null; });
    }
    function readLink() {
      const query = new URLSearchParams(window.location.search);
      const legacyColour = query.get('colour')?.toUpperCase();
      setStealth(query.get('stealth') === '1');
      const model = cars.findIndex(item => item.id === query.get('car'));
      setStudio(model >= 0);
      setIndex(Math.max(0, model));
      setFilm(films.find(item => item.code === query.get('film'))
        ?? films.find(item => item.hex === legacyColour)
        ?? films[0]);
    }
    readLink();
    window.addEventListener('popstate', readLink);
    return () => {
      window.removeEventListener('popstate', readLink);
      controller.abort();
      request.current?.abort();
    };
  }, [photoUploads]);

  function select(next: number, selected = film, showStudio = studio) {
    setFilm(selected);
    setIndex(next);
    setShare('');
    setStudio(showStudio);
    const url = new URL(window.location.href);
    if (showStudio) url.searchParams.set('car', cars[next].id);
    else url.searchParams.delete('car');
    url.searchParams.delete('colour');
    url.searchParams.set('film', selected.code);
    window.history.replaceState(null, '', url);
  }

  function chooseStealth(enabled: boolean) {
    const url = new URL(window.location.href);
    if (enabled) url.searchParams.set('stealth', '1');
    else url.searchParams.delete('stealth');
    window.history.replaceState(null, '', url);
    setShare('');
    setStealth(enabled);
  }

  function resetVariants() {
    setLegacyStealth(null);
    chooseStealth(false);
  }

  function removePhoto() {
    request.current?.abort();
    clearStoredPhoto();
    resetVariants();
    setPhoto(null);
    setPaint(null);
    setCompare(false);
    setError('');
    setStorageWarning(false);
  }

  async function upload(file?: File | null, comparisonOnly = false, choice?: CarChoice) {
    // null is an explicit retry. Cancelling the picker must never start a job.
    if (!photoUploads || file === undefined || restoring || request.current) return;
    if (choice?.error) {
      setError(choice.error);
      return;
    }
    if (file && (!/^image\/(jpeg|png|webp|avif|heic|heif)$/i.test(file.type) || file.size > 20*1024*1024)) {
      setError('Choose a JPG, PNG or WebP photo up to 20 MB.');
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setError('');
    if (!comparisonOnly) {
      if (!choice && file) setReview(null);
      setChecking(true);
    }
    setCompare(false);
    try {
      const next = choice && review ? await focusPhoto(review.original, choice.crop)
        : file ? await loadPhoto(file, original => {
          if (!comparisonOnly && !controller.signal.aborted) setReview({ original });
        }) : review?.retry ?? photo;
      if (!next) return;
      const { signal } = controller;
      signal.throwIfAborted();
      if (comparisonOnly) {
        if (!paint || photo) return;
        const stored = storedPhoto();
        if (stored?.colour === 'dual') {
          const result = await restoreWrap(stored.blob, 'dual', next.original);
          signal.throwIfAborted();
          setPaint(() => result.layer);
        }
        const saved = await rememberPhoto(next.blob, signal, 'comparison');
        signal.throwIfAborted();
        setStorageWarning(!saved);
        setPhoto(next);
        setCompare(true);
        return;
      }
      if (!choice) {
        if (!file) setReview({ original: next.original });
        const choices = await validatePhoto(next.original, signal).catch(cause => {
          if (!signal.aborted && cause instanceof PhotoCheckUnavailable) {
            setReview({ original: next.original, retry: next });
          }
          throw cause;
        });
        signal.throwIfAborted();
        if (choices) {
          setReview({ original: next.original, choices });
          return;
        }
      }
      let verification: string | undefined;
      if (siteKey) {
        setReview({ original: next.original, retry: next });
        verification = await new Promise<string>((resolve, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason), { once: true });
          setChallenge({ accept: resolve, cancel: (reason) => reason ? reject(reason) : resolve('') });
        });
        signal.throwIfAborted();
        setChallenge(null);
        if (!verification) {
          setReview(null);
          return;
        }
      }
      setReview(null);
      setChecking(false);
      setBusy(true);
      if (['#preview-processing', '#preview-edit', '#preview-ripple', '#preview-replace'].includes(location.hash)) {
        history.replaceState(history.state, '', location.pathname + location.search);
      }
      resetVariants();
      setPhoto(next);
      setPaint(null);
      const saved = await rememberPhoto(next.blob, signal);
      signal.throwIfAborted();
      setStorageWarning(!saved);
      const { layer, blob } = await prepare(next, signal, verification);
      signal.throwIfAborted();
      const complete = await rememberPhoto(blob, signal, 'dual');
      signal.throwIfAborted();
      setStorageWarning(!complete || !saved);
      setPaint(() => layer);
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof Error && cause.name === 'Error' && cause.message
        ? cause.message : 'Couldn’t open this photo. Try a clear JPG or PNG.');
    } finally {
      if (request.current === controller) {
        request.current = null;
        setChallenge(null);
        setChecking(false);
        setBusy(false);
      }
    }
  }

  async function download() {
    if (saving || !output.current || !paint) return;
    setSaving(true);
    setError('');
    try {
      const blob = await savePhoto(output.current);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'Voltrix-' + film.code + (stealth ? '-Stealth' : '') + '.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      setError('Couldn’t save this image at full size. Try a smaller photo.');
    } finally {
      setSaving(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShare('Copied');
    } catch {
      setShare('Copy the address bar link');
    }
  }

  const photoTools = paint && <>
    {photo ? <button type="button" aria-label={compare ? 'End comparison' : 'Compare original'} aria-pressed={compare} onClick={() => setCompare(!compare)}>
      <MoveHorizontal size={18} /><span>{compare ? 'End comparison' : 'Compare original'}</span>
    </button> : <button type="button" aria-label="Add original" onClick={() => originalInput.current?.click()}>
      <MoveHorizontal size={18} /><span>Add original</span>
    </button>}
    <button type="button" disabled={saving} aria-label={saving ? 'Saving…' : 'Save image'} onClick={download}><DownloadIcon size={18} /><span>{saving ? 'Saving…' : 'Save image'}</span></button>
  </>;

  return <article ref={studioRoot} data-colour-studio="" data-panel-hidden={panelHidden} data-expanded={expanded} data-photo={!studio} className={s.studio}
    onDragOver={event => { event.preventDefault(); if (photoUploads && !studio && !busy && !checking && !restoring && event.dataTransfer.types.includes('Files')) setDragging(true); }}
    onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false); }}
    onDrop={event => { event.preventDefault(); setDragging(false); if (photoUploads && !studio) void upload(event.dataTransfer.files[0]); }}
    data-dragging={dragging} style={{ '--tone': '#' + hex } as CSSProperties}>
    {challenge && siteKey && <VerifyPhoto siteKey={siteKey} challenge={challenge} />}
    <div className={s.workspace}>
      <div className={s.preview}>
        <div className={s.top}>
          <Link className={s.landBack} href="/brands" aria-label="Back to brands"><ChevronLeft size={21} /></Link>
          <Image unoptimized src="/brand/selectors/voltrix.webp" alt="Voltrix" width={400} height={65} />
          <h1 className="sr-only">Colour visualizer</h1>
          <button type="button" className={s.switch} disabled={busy || checking || !!review} onClick={() => { setCompare(false); select(index, film, !studio); }}>
            {studio ? <>
              <ChevronLeft className={s.returnArrow} size={15} aria-hidden />
              <GalleryAddIcon className={s.returnGallery} size={17} aria-hidden /> {photoUploads ? 'Your car' : 'Revuelto'}
            </> : <>Studio cars <ChevronRight size={16} aria-hidden /></>}
          </button>
          <button type="button" className={s.panelToggle} aria-controls={paletteId}
            aria-expanded={!panelHidden} aria-label={panelHidden ? 'Show colours' : 'Hide colours'}
            onClick={() => setPanelHidden(hidden => !hidden)}>
            Colours
            {panelHidden ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
          </button>
        </div>
        {studio ? <>
          <section className={s.stage} aria-label="Vehicle preview">
            <button className={s.compare} type="button" aria-pressed={compare} onClick={() => setCompare(!compare)}>
              <MoveHorizontal size={18} />{compare ? 'End comparison' : 'Compare original'}
            </button>
            <Vehicle key={car.id} stealth={stealth} car={car} film={film} compare={compare} />
            <div className={s.cars}>
              <button type="button" aria-label="Previous car" onClick={() => select((index + cars.length - 1) % cars.length)}><ChevronLeft size={18} /></button>
              <strong aria-live="polite">{car.name}</strong>
              <button type="button" aria-label="Next car" onClick={() => select((index + 1) % cars.length)}><ChevronRight size={18} /></button>
            </div>
          </section>
          <button className={s.copy} aria-label={share || 'Copy link'} type="button" onClick={copy} aria-live="polite">
            {share === 'Copied' ? <Check size={19} /> : <LinkMinimalisticIcon size={19} />}
            <span>{share || 'Copy link'}</span>
          </button>
        </> : <section className={s.editor} aria-label={photoUploads ? 'Your car' : 'Lamborghini Revuelto'}>
          {photoUploads && <>
            <input hidden ref={input} type="file" aria-label="Upload your car photo"
              accept="image/*"
              onChange={event => { void upload(event.target.files?.[0]); event.target.value = ''; }} />
            <input hidden ref={originalInput} type="file" aria-label="Choose original for comparison"
              accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
              onChange={event => { void upload(event.target.files?.[0], true); event.target.value = ''; }} />
          </>}
          <CarPhoto stealth={stealth} busy={busy} demo={!hasUpload && !review} photo={review ?? photo}
            paint={restoring || review ? null : stealth && legacyStealth ? legacyStealth : currentPaint}
            film={film} canvas={output} compare={!review && compare && !!photo}>
            {(restoring || (!hasUpload && !checking && !review && demo === undefined)) &&
              <span className={s.spinner} role="status" aria-label="Loading preview" />}
            {checking && !review && <span className={s.spinner + ' ' + s.opening} aria-hidden="true" />}
            {checking && review && <div className={s.scan} aria-hidden="true"><span /></div>}
            {!checking && review?.choices && <div className={s.targets} role="group" aria-label="Choose a car to wrap">
              {review.choices.map((choice, i) => {
                const { width, height } = review.original;
                const box = choice.box;
                return <button type="button" key={i} aria-label={'Wrap car ' + (i+1)}
                  aria-describedby="wrap-instructions" onClick={() => void upload(null, false, choice)}
                  style={{ left: box.x/width*100+'%', top: box.y/height*100+'%',
                    width: box.width/width*100+'%', height: box.height/height*100+'%' }}>
                  <span data-inside={box.y/height < .14}>{i+1}</span>
                </button>;
              })}
            </div>}
          </CarPhoto>
          {!photoUploads || restoring ? null : checking || busy ? <div className={s.pending} role="status">
            <strong>{checking ? (review ? 'Checking your photo' : 'Opening your photo') : 'Creating your preview with OpenAI'}</strong>
            <span>{checking ? 'Looking for cars and checking image clarity.' : 'Browse colours now. Your choice will appear when ready.'}</span>
          </div> : review ? <div className={s.review} data-invalid={!!error && !review.choices}>
            {error && <p role="alert">{error}</p>}
            {review.choices && <>
              <strong role="status">Which car would you like to wrap?</strong>
              <p id="wrap-instructions">Tap a car to crop the photo and start its preview.</p>
              <div className={s.numbers}>
                {review.choices.map((choice, i) =>
                  <button type="button" key={i} onClick={() => void upload(null, false, choice)}>Car {i+1}</button>)}
              </div>
            </>}
            <div className={s.actions}>
              <button type="button" className={s.remove} onClick={() => { setReview(null); setError(''); }}>Cancel</button>
              {review.retry && <button type="button" onClick={() => void upload(null)}>Retry check</button>}
              <button type="button" className={s.upload} onClick={() => input.current?.click()}>Change photo</button>
            </div>
          </div> : <div className={s.actions} data-uploaded={hasUpload}>
            <button className={s.upload} aria-label={hasUpload ? 'Change photo' : 'Upload photo'} type="button"
              onClick={() => input.current?.click()}>
              <GalleryAddIcon size={19} /><span>{hasUpload ? 'Change photo' : 'Upload photo'}</span>
            </button>
            {photo && !paint && <button type="button" onClick={() => void upload(null)}>Retry preview</button>}
            {hasUpload && <>
              <div className={s.inlineTools}>{photoTools}</div>
              <button ref={toolsButton} type="button" className={s.moreTools} popoverTarget={toolsId}
                aria-label="Photo actions"><MenuDotsIcon size={22} /></button>
              <div id={toolsId} popover="auto" className={s.photoMenu} role="group" aria-label="Photo actions"
                onBeforeToggle={event => {
                  if (event.newState !== 'open' || !toolsButton.current) return;
                  const bounds = toolsButton.current.getBoundingClientRect();
                  event.currentTarget.style.top = (bounds.bottom + 6) + 'px';
                  event.currentTarget.style.right = (document.documentElement.clientWidth - bounds.right) + 'px';
                }}
                onClick={event => {
                  if ((event.target as Element).closest('button')) event.currentTarget.hidePopover();
                }}>
                {photoTools}
                <button type="button" onClick={removePhoto}><TrashBinTrashIcon size={18} />Remove photo</button>
              </div>
            </>}
          </div>}
          {!review && error && <p role="alert">{error}</p>}
          {photoUploads && !review && !checking && !busy && !restoring && <>
            {photo && !paint && !error && <p>Photo restored. Retry to start a new AI preview.</p>}
            {storageWarning && !error && <p role="alert">This tab couldn’t save everything. Refreshing may lose the photo or preview.</p>}
            {hasUpload ? <>
              {paint && !photo && <p>Choose the original photo to compare locally.</p>}
              <button type="button" className={s.removePhoto} aria-label="Remove photo" onClick={removePhoto}>
                Remove photo
              </button>
            </> : <p className={s.hint}>
              <span className={s.dropHint}>Or drag and drop a photo here. </span>Use a clear exterior photo. If we find several cars, you can pick one. OpenAI generates a preview from your photo. Details may vary. This browser keeps a copy in this tab until you remove it or close the tab.
            </p>}
          </>}
        </section>}
      </div>
      <section ref={sheet} id={paletteId} className={s.palette} aria-label="Colour selection">
        <div className={s.selection}>
          <button type="button" className={s.grip} data-sheet-handle=""
            aria-label={expanded ? 'Collapse colour catalogue' : 'Expand colour catalogue'}
            aria-expanded={expanded} onClick={() => setExpanded(!expanded)} />
          <FilmHeading film={film} />
          <button type="button" role="switch" aria-checked={stealth} className={s.stealth}
            disabled={restoring || checking || busy || !!review || !canStealth}
            aria-label="Voltrix Stealth" aria-describedby="stealth-details" onClick={() => chooseStealth(!stealth)}>
            <span>
              <strong><span>Voltrix </span>Stealth</strong>
              <small id="stealth-details">{!studio && paint && !canStealth
                ? (paint.hasChrome === undefined ? 'Upload again to prepare chrome delete' : 'No chrome detected on this car')
                : 'Chrome delete · Silver trim & wheels'}</small>
            </span>
            <span className={s.track} aria-hidden="true" />
          </button>
        </div>
        <Swatches selected={film} onSelect={item => select(index, item)} />
        <a aria-label="Enquire on WhatsApp" className={'button-primary ' + s.quote} target="_blank" rel="noopener noreferrer"
          href={contact.whatsapp + '?text=' + encodeURIComponent(message)}>
          <ActionLabel>Enquire on WhatsApp</ActionLabel><WhatsAppIcon size={17} />
          <span className={s.mobileQuote}>Enquire</span>
        </a>
      </section>
    </div>
  </article>;
}
