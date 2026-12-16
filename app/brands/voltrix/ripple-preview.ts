import { carContours, contours, detectCar } from './processing-dots';
import type { Paint } from './photo';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v*v*(3-2*v);

// A separate, bounded canvas keeps all animation out of the exported photo.
export function ripplePreview(overlay: HTMLCanvasElement, source: HTMLCanvasElement, ready?: Paint, original?: ImageData) {
  const ctx = overlay.getContext('2d');
  if (!ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ratio = ready ? ready.width / ready.height : overlay.clientWidth / (overlay.clientHeight || 1);
  const size = Math.min(960, Math.max(overlay.clientWidth, overlay.clientHeight)*1.4);
  const width = overlay.width = Math.max(1, Math.round(size * Math.min(1, ratio)));
  const height = overlay.height = Math.max(1, Math.round(size / Math.max(1, ratio)));
  const step = Math.max(8, Math.max(width, height) / 86);
  const field = document.createElement('canvas');
  const cols = field.width = Math.max(2, Math.round(width / step));
  const rows = field.height = Math.max(2, Math.round(height / step));
  const grid = field.getContext('2d')!;
  const layer = grid.createImageData(cols, rows);
  const edges = contours(source, cols, rows, ready);
  const light = new Float32Array(cols * rows);
  const phases = Array.from({length: 5}, () => Math.random() * 2 * Math.PI);
  // Swatch changes and the final reveal both follow the car silhouette.
  function rippleTimes(distance: Float32Array) {
    return distance.map((dist, i) => {
      const x = (i % cols) / cols, y = Math.floor(i / cols) / rows;
      const offset = .055*Math.sin(7*x + 4*y + phases[0]) + .035*Math.sin(9*y - 3*x + phases[1]);
      const travel = dist < 0 ? -dist / 14 : dist / 23;
      return .25 + offset + .1*(1-light[i]) + .47*(1 - Math.exp(-travel*1.4));
    });
  }
  // Use the car's own centre and proportions to carry waves along its outline.
  // Signed distance bends the waves around the roof, wheels and bumpers.
  const rim = new Float32Array(cols * rows);
  function angles(shape: Float32Array) {
    let cx = 0, cy = 0, count = 0, left = cols, right = 0, top = rows, bottom = 0;
    for (let i = 0; i < shape.length; i++) {
      if (shape[i] >= 0) continue;
      const x = i % cols, y = Math.floor(i / cols);
      cx += x; cy += y; count++;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    cx = count ? cx/count : cols/2;
    cy = count ? cy/count : rows/2;
    const aspect = Math.max(1, right-left) / Math.max(1, bottom-top);
    return shape.map((_, i) => {
      const x = i % cols-cx, y = (Math.floor(i / cols)-cy)*aspect;
      // Fade the angular motion towards the centre so it never forms a pinwheel.
      rim[i] = smooth(clamp(Math.hypot(x,y) / Math.max(1,(right-left)*.38)));
      return Math.atan2(y,x);
    });
  }
  let outline: Float32Array = edges;
  let direction = angles(edges);
  let detectedAt = 0;
  let stopped = false;
  if (original) void detectCar(original).then(mask => {
    if (!mask || stopped) return;
    const car = carContours(mask, cols, rows);
    if (!car) return;
    outline = car;
    direction = angles(car);
    detectedAt = performance.now();
  });
  // Keep the displayed tint at grid resolution so a second selection can
  // continue from a partly completed sweep without jumping to a solid colour.
  const wash = grid.createImageData(cols, rows);
  const washOpacity = .4;
  let selection = '';
  let sweep: { from: Uint8ClampedArray; start: number; rapid: boolean } | undefined;
  // The travelling highlight has its own clock. Rapid taps retarget the
  // colour under it without rewinding the dots or queueing every swatch.
  const waveDuration = 740;
  type Front = { arrival: Float32Array; start: number };
  let front: Front | undefined, tail: Front | undefined;
  function advanceWave(now: number) {
    if (front && now-front.start < waveDuration/2) return;
    tail = front;
    front = { arrival: rippleTimes(outline), start: now };
  }
  function glintAt(offset: number) {
    if (Math.abs(offset) >= .115) return 0;
    const amount = smooth(clamp((offset+.115)/.23));
    return 4*amount*(1-amount);
  }
  let rapid = false;
  let revealTimes: Float32Array | undefined;
  let before: HTMLCanvasElement | undefined;
  const curtain = grid.createImageData(cols, rows);
  const start = performance.now();
  let frame = 0, last = 0, reveal = 0;

  function clear() {
    cancelAnimationFrame(frame);
    before = undefined;
    front = tail = undefined;
    frame = 0;
    ctx!.clearRect(0, 0, width, height);
  }

  // Store clean paint only. Copying the visible overlay here would bake its
  // moving dots and highlight into the next transition as a frozen frame.
  function change(previous: HTMLCanvasElement) {
    if (!ready) return;
    const now = performance.now();
    rapid = !!before;
    if (!before) {
      before = document.createElement('canvas');
      before.width = width;
      before.height = height;
    }
    const copy = before.getContext('2d')!;
    if (rapid) {
      // Reconstruct the visible blend from the last mask and both clean
      // colours in place. Reuse the same bounded buffer throughout a burst.
      grid.putImageData(curtain, 0, 0);
      copy.globalCompositeOperation = 'destination-in';
      copy.drawImage(field, 0, 0, width, height);
      copy.globalCompositeOperation = 'destination-over';
    }
    copy.drawImage(previous, 0, 0, width, height);
    copy.globalCompositeOperation = 'source-over';
    advanceWave(now);
    reveal = now;
    draw(now);
  }

  function finish(paint: Paint) {
    if (reveal) return;
    stopped = true;
    revealTimes = rippleTimes(contours(source, cols, rows, paint));
    // Keep a soft copy of the upload over the finished wrap until the wave
    // reaches it. Downsampling keeps the frame opaque right out to the edges.
    before = document.createElement('canvas');
    before.width = Math.max(1, Math.round(width / 5));
    before.height = Math.max(1, Math.round(height / 5));
    const preview = before.getContext('2d')!;
    preview.imageSmoothingQuality = 'high';
    preview.drawImage(source, 0, 0, before.width, before.height);
    reveal = performance.now();
    draw(reveal);
  }

  const tick = (now: number) => {
    frame = 0;
    draw(now);
  };
  const draw = (now: number) => {
    const progress = reveal ? Math.max(0, now - reveal) / (ready ? waveDuration : 1150) : 0;
    if (progress >= 1) return clear();
    if (!frame) frame = requestAnimationFrame(tick);
    if (!reveal && now - last < 30) return;
    last = now;
    const t = (now-start) / 1000;
    const fade = ready ? 1 : smooth(clamp(progress * 4.8));
    const {data} = layer;
    const confidence = detectedAt ? smooth(clamp((now-detectedAt)/260)) : 0;
    const tone = parseInt(overlay.dataset.tone || 'ffffff', 16);
    const red = tone >> 16, green = (tone >> 8) & 255, blue = tone & 255;
    // The outer reflection catches the flip colour on colour-shift films.
    const outerTone = overlay.dataset.rim ? parseInt(overlay.dataset.rim, 16) : tone;
    const outerRed = outerTone >> 16, outerGreen = (outerTone >> 8) & 255, outerBlue = outerTone & 255;
    // Keep the film hue in the reflection, lifting its brightest channel first.
    // For colour-shifting films the outer stop is the light-facing colour.
    const gain = 255 / Math.max(80, outerRed, outerGreen, outerBlue);
    const specular = (channel: number) => 90 + channel * gain * .65;
    const shineR = specular(outerRed), shineG = specular(outerGreen), shineB = specular(outerBlue);
    const nextSelection = overlay.dataset.film ?? overlay.dataset.tone ?? '';
    if (selection !== nextSelection) {
      if (selection && !reveal) {
        sweep = { from: wash.data.slice(), start: now, rapid: !!sweep };
        advanceWave(now);
      }
      selection = nextSelection;
    }
    const elapsed = sweep ? (now - sweep.start) / waveDuration : 1;
    if (elapsed >= 1) sweep = undefined;
    const phase = front ? (now-front.start)/waveDuration : 1;
    const trailing = tail ? (now-tail.start)/waveDuration : 1;
    if (trailing >= 1) tail = undefined;
    // During a burst respond from the very first frame, even when a tap
    // lands before the crest reaches the painted panels.
    const retarget = 1 - (1-clamp((ready ? progress : elapsed)*waveDuration/175))**2;
    const drift = t*1.45 + .48*Math.sin(t*1.7 + phases[2]);
    const u = phases[0] + t*1.27 + 1.8*Math.sin(t*.83 + phases[3]);
    const v = phases[1] - t*1.1 + 2.4*Math.sin(t*.71 + phases[4]);
    for (let i = 0; i < light.length; i++) {
      const dist = edges[i] + (outline[i]-edges[i])*confidence;
      const offset = front && phase < 1 ? phase - front.arrival[i] + .12 : 1;
      const flash = Math.max(glintAt(offset), tail ? glintAt(trailing-tail.arrival[i]+.12) : 0)*(1-(ready ? 0 : fade));
      if (ready) {
        const blend = rapid ? retarget : smooth(clamp((offset+.115)/.23));
        const shine = .76*flash;
        light[i] = .86*flash;
        curtain.data[i*4+3] = 255*(1-blend);
        data[i*4] = red + (shineR-red)*shine;
        data[i*4+1] = green + (shineG-green)*shine;
        data[i*4+2] = blue + (shineB-blue)*shine;
        data[i*4+3] = 255*.57*flash;
        continue;
      }
      const angle = direction[i];
      // Opposing travelling swells push the crest across the body in patches.
      const along = angle - drift + .43*Math.sin(3*angle + u);
      const cross = 3*angle + 2.1*t + .72*Math.cos(2*angle - v);
      const reach = Math.sin(2*along) + .62*Math.sin(cross);
      const band = dist + 1 + 3.6*reach + 1.35*Math.cos(5*angle - v);
      const intensity = rim[i]*(.25 + .75*smooth(clamp(.54 + .39*Math.cos(2*along) + .29*Math.cos(cross))));
      const pulse = intensity*Math.exp(-band*band/28);
      const outer = intensity*Math.exp(-((band-2.8)**2)/20);
      const pigment = intensity*Math.exp(-((band+1.6)**2)/17);
      const glint = intensity*Math.exp(-band*band/3.8);
      const background = smooth(clamp(.5 + dist/5));
      const strength = (1 - background*.93) * (.38 + .62*confidence);

      // A narrow glint leads the new colour from the contour into the scene.
      const blend = sweep?.rapid ? retarget : smooth(clamp((offset+.115)/.23));
      const j = i*4;
      if (sweep) {
        wash.data[j] = sweep.from[j]*(1-blend) + red*blend;
        wash.data[j+1] = sweep.from[j+1]*(1-blend) + green*blend;
        wash.data[j+2] = sweep.from[j+2]*(1-blend) + blue*blend;
      } else {
        wash.data[j] = red;
        wash.data[j+1] = green;
        wash.data[j+2] = blue;
      }
      wash.data[j+3] = 255*washOpacity;

      const d = progress - (revealTimes?.[i] ?? 0);
      const crest = revealTimes ? Math.exp(-d*d*138) : 0;
      light[i] = Math.max(.86*flash, pulse * (1-fade) + crest * fade);
      const inner = pigment*strength;
      const edge = outer*(1-.65*strength);
      const mix = edge / Math.max(.001, inner + edge);
      const wave = Math.min(1, inner + edge);
      const veil = .5*wave + glint*(.6 - .35*wave);
      const highlight = Math.max(.76*flash, glint*(1-fade) + crest*crest*fade);
      const rimTint = (mix*(1-fade) + crest*fade)*(1-highlight);
      const tint = 1 - highlight - rimTint;
      data[i*4] = red*tint + outerRed*rimTint + shineR*highlight;
      data[i*4+1] = green*tint + outerGreen*rimTint + shineG*highlight;
      data[i*4+2] = blue*tint + outerBlue*rimTint + shineB*highlight;
      const remaining = 1 - smooth(clamp((d+.06)/.12));
      if (before) curtain.data[i*4+3] = 255*remaining;
      data[i*4+3] = 255*Math.max(.57*flash, veil*(1-fade) + .76*crest*fade);
    }
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    if (before) ctx.drawImage(before, 0, 0, width, height);
    if (!ready) {
      grid.putImageData(wash, 0, 0);
      ctx.drawImage(field, 0, 0, width, height);
    }
    if (before) {
      ctx.globalCompositeOperation = 'destination-in';
      grid.putImageData(curtain, 0, 0);
      ctx.drawImage(field, 0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
    }
    grid.putImageData(layer, 0, 0);
    ctx.drawImage(field, 0, 0, width, height);
    const sparkle = (value: number) => Math.round(value*.68 + 255*.32);
    ctx.fillStyle = 'rgb(' + [shineR,shineG,shineB].map(sparkle).join(',') + ')';

    const sx = width / cols, sy = height / rows;
    for (let i = 0; i < light.length; i++) {
      const power = light[i];
      if (power < .07) continue;
      const x = i % cols, y = Math.floor(i / cols);
      const depth = outline[i]*.13;
      const dx = 1.6*Math.sin(y*.14 + x*.05 + u + depth) + Math.cos(x*.08 - y*.1 - t);
      const dy = 1.7*Math.sin(x*.12 + y*.05 + v - depth) + Math.cos(x*.09 + y*.12 + t);
      ctx.globalAlpha = power * (power * .92 * (1-fade) + .96 * fade);
      ctx.beginPath();
      ctx.arc((x+.5+dx*(1-.7*power))*sx, (y+.5+dy*(1-.7*power))*sy,
        step*(.07+.075*power), 0, 2*Math.PI);
      ctx.fill();
    }
    ctx.restore();
  };
  if (!ready) draw(start);
  return { finish, change, clear, stop: () => { stopped = true; clear(); } };
}
