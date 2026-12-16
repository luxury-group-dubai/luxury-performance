import type { Paint } from './photo';

// Start immediately on local edges. Only bridge gaps in the actual paint mask:
// joining distant background edges makes a rectangle around the whole frame.
export function contours(photo: HTMLCanvasElement, cols: number, rows: number, paint?: Paint) {
  const n = cols * rows;
  const inside = new Uint32Array(n);
  if (paint) {
    const { coverage, width, height } = paint;
    for (let y = 0; y < height; y++) {
      const row = Math.floor(y * rows / height) * cols;
      for (let x = 0; x < width; x++) {
        if (coverage[y * width + x] > .09) inside[row + Math.floor(x * cols / width)]++;
      }
    }
    const limit = Math.max(1, width * height / n * .08);
    for (let i = 0; i < n; i++) inside[i] = Number(inside[i] >= limit);
  } else {
    const sample = document.createElement('canvas');
    sample.width = cols;
    sample.height = rows;
    const ctx = sample.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(photo, 0, 0, cols, rows);
    const {data} = ctx.getImageData(0, 0, cols, rows);
    for (let i = cols; i < n; i++) {
      const x = i % cols / cols - .5, y = Math.floor(i / cols) / rows - .5;
      if (x === -.5) continue;
      let contrast = 0;
      for (let c = 0; c < 3; c++) {
        const j = i * 4 + c;
        contrast = Math.max(contrast, Math.abs(data[j] - data[j-4]), Math.abs(data[j] - data[j-cols*4]));
      }
      // De-emphasise distant scenery, road textures and the edges of the frame.
      inside[i] = Number(contrast > 20 + 100*x*x + 210*y*y);
    }
  }

  if (paint) {
    // Bridge windows, grilles and wheel wells without tracing every reflection.
    const fill = (start: number, stride: number, length: number) => {
      let first = 0, last = length - 1;
      while (first < last && !inside[start + first * stride]) first++;
      while (last > first && !inside[start + last * stride]) last--;
      for (let j = first + 1; j < last; j++) inside[start + j * stride] = 1;
    };
    for (let y = 0; y < rows; y++) fill(y * cols, 1, cols);
    for (let x = 0; x < cols; x++) fill(x, cols, rows);
  }
  return distances(inside, cols, rows);
}

type CarMask = { pixels: Uint8Array; width: number; height: number };

// Keep the dominant car, excluding smaller vehicles in the background.
export function carContours({ pixels, width, height }: CarMask, cols: number, rows: number) {
  const labels = new Uint32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    const row = Math.floor((y + .5) * height / rows) * width;
    for (let x = 0; x < cols; x++) {
      labels[y*cols+x] = Number(pixels[row + Math.floor((x + .5) * width / cols)] >= 100);
    }
  }
  const queue = new Uint32Array(labels.length);
  let largest = 0, winner = 0, label = 1;
  for (let i = 0; i < labels.length; i++) {
    if (labels[i] !== 1) continue;
    label++;
    let count = 0;
    const visit = (index: number) => {
      if (labels[index] !== 1) return;
      labels[index] = label;
      queue[count++] = index;
    };
    visit(i);
    for (let head = 0; head < count; head++) {
      const p = queue[head];
      if (p % cols) visit(p-1);
      if ((p+1) % cols) visit(p+1);
      visit(p-cols);
      visit(p+cols);
    }
    if (count > largest) {
      largest = count;
      winner = label;
    }
  }
  if (largest < labels.length*.015 || largest > labels.length*.95) return null;
  return distances(labels.map(id => Number(id === winner)), cols, rows);
}

// Share one local segmentation between the animation and the finished wrap.
// The photo object owns the cache entry, including on a restored session.
const detections = new WeakMap<ImageData, Promise<CarMask | null>>();
export function detectCar(source: ImageData) {
  const cached = detections.get(source);
  if (cached) return cached;
  const job = new Promise<CarMask | null>(resolve => {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' ||
      typeof createImageBitmap === 'undefined') return resolve(null);
    const scale = Math.min(1, 512 / Math.max(source.width, source.height));
    let worker: Worker | undefined;
    let stopped = false;
    const timer = setTimeout(() => finish(null), 8000);
    function finish(result: CarMask | null) {
      stopped = true;
      clearTimeout(timer);
      worker?.terminate();
      resolve(result);
    }
    createImageBitmap(source, {
      resizeWidth: Math.round(source.width*scale), resizeHeight: Math.round(source.height*scale),
    }).then(bitmap => {
      if (stopped) return bitmap.close();
      worker = new Worker('/models/voltrix/detect.mjs', { type: 'module' });
      worker.onmessage = ({data}: MessageEvent<CarMask | null>) => finish(data);
      worker.onerror = worker.onmessageerror = () => finish(null);
      worker.postMessage(bitmap, [bitmap]);
    }).catch(() => finish(null));
  });
  detections.set(source, job);
  return job;
}

function distances(inside: Uint32Array, cols: number, rows: number) {
  const n = inside.length;
  // Two passes approximate the shortest distance to the silhouette.
  const distance = new Float32Array(n).fill(cols + rows);
  for (const step of [1, -1]) {
    for (let i = step > 0 ? 0 : n - 1; i >= 0 && i < n; i += step) {
      const left = i - step, up = i - cols * step;
      const hasLeft = left >= 0 && left < n && Math.floor(i/cols) === Math.floor(left/cols);
      if (hasLeft) distance[i] = Math.min(distance[i], inside[left] !== inside[i] ? .5 : distance[left] + 1);
      if (up < 0 || up >= n) continue;
      distance[i] = Math.min(distance[i], inside[up] !== inside[i] ? .5 : distance[up] + 1);
      if (hasLeft) distance[i] = Math.min(distance[i], distance[up-step] + Math.SQRT2);
      if (i % cols !== (step > 0 ? cols-1 : 0)) distance[i] = Math.min(distance[i], distance[up+step] + Math.SQRT2);
    }
  }
  for (let i = 0; i < n; i++) if (inside[i]) distance[i] *= -1;
  // Smooth stair steps so the light bends continuously around the body.
  const soft = distance.slice();
  for (let i = cols; i < n - cols; i++) {
    if (i % cols === 0 || i % cols === cols - 1) continue;
    soft[i] = (distance[i]*2 + distance[i-1] + distance[i+1] + distance[i-cols] + distance[i+cols]) / 6;
  }
  return soft;
}
