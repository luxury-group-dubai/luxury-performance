export type WrapColour = 'green' | 'magenta';

// The generated frame is both the lighting reference and the colour key.
// Grow from vivid pixels into connected low-light and JPEG edge pixels,
// never from the hue of the uploaded vehicle or a second generated outline.
function keyMask(base: ImageData, colour: WrapColour, trim = false) {
  const { width, height, data } = base;
  const amount = new Uint8Array(width*height);
  const queue = new Int32Array(amount.length);
  const coverage = new Float32Array(amount.length);
  let count = 0;
  for (let i=0; i<amount.length; i++) {
    const j = i*4, r = data[j], g = data[j+1], b = data[j+2];
    const strength = colour === 'green' ? g-Math.max(r,b) : Math.min(r,b)-g;
    if (strength < 5) continue;
    const peak = Math.max(r,g,b);
    amount[i] = Math.round(255 * Math.min(1,(strength-4) / Math.max(12,peak*.13)));
    // Isolated reds, purple reflections and blue shadows must not seed the trim mask.
    if (strength > Math.max(38,peak*.32) && (!trim || Math.abs(r-b) < .48 * peak)) {
      coverage[i] = 1;
      queue[count++] = i;
    }
  }
  if (!trim && (count < amount.length*.004 || count > amount.length*.92)) {
    throw new Error('Couldn’t identify the wrapped panels. Try a clearer photo of one car.');
  }
  function include(n: number) {
    if (!amount[n] || coverage[n]) return;
    coverage[n] = amount[n]/255;
    if (amount[n] > 100) queue[count++] = n;
  }
  for (let cursor=0; cursor<count; cursor++) {
    const i = queue[cursor];
    if (i%width) include(i-1);
    if ((i+1)%width) include(i+1);
    if (i>=width) include(i-width);
    if (i+width<amount.length) include(i+width);
  }
  return coverage;
}

export function generatedMask(base: ImageData, colour: WrapColour) {
  return keyMask(base, colour);
}

type Silhouette = { distance: Float32Array; width: number; height: number };

// Only the main car can contribute colour keys. Keep a narrow allowance
// for the low-resolution detector at mirrors and bumper edges. An unchanged
// green hedge or purple sign in this allowance is still background.
function protectScene(frame: ImageData, reference: ImageData | undefined, body: Float32Array,
  trim: Float32Array, shape: Silhouette | null) {
  const { width, height, data } = frame;
  const pad = shape ? Math.max(1, Math.max(shape.width, shape.height) * .016) : 0;
  const projections: number[] = [];
  const src = reference?.data;
  const sx = (reference?.width ?? width) / width, sy = (reference?.height ?? height) / height;
  for (let y = 0; y < height; y++) {
    const row = shape ? Math.floor((y+.5)*shape.height/height)*shape.width : 0;
    const offset = Math.floor((y+.5)*sy)*(reference?.width ?? width);
    for (let x = 0; x < width; x++) {
      const i = y*width+x;
      if (!body[i] && !trim[i]) continue;
      const d = shape ? shape.distance[row+Math.floor((x+.5)*shape.width/width)] : 0;
      if (d < 0) continue;
      const p = 4*(offset+Math.floor((x+.5)*sx)), j = 4*i;
      const unchanged = src && Math.max(Math.abs(data[j]-src[p]), Math.abs(data[j+1]-src[p+1]),
        Math.abs(data[j+2]-src[p+2])) < 35;
      if (d <= pad && !unchanged) continue;
      // Long-stalk mirrors can sit clear of the main silhouette. Hold changed
      // key pixels for a paint-match check only, never for chrome delete.
      if (shape && src && !unchanged && d > pad && d < pad*5) {
        projections.push(i);
        body[i] = trim[i] = 0;
        continue;
      }
      body[i] = trim[i] = 0;
      // A generated key on scenery must not remain a neon patch.
      if (src && !unchanged) {
        data[j] = src[p];
        data[j+1] = src[p+1];
        data[j+2] = src[p+2];
      }
    }
  }
  return projections;
}

// Chrome can cover much less than one percent of a frame, or be absent.
// Keep the optional second key near the vehicle, away from unrelated scenery.
export function generatedTrim(base: ImageData, body: Float32Array, reference?: ImageData, shape: Silhouette | null = null) {
  const { width, height } = base;
  const trim = keyMask(base, 'magenta', true);
  const projections = reference || shape ? protectScene(base, reference, body, trim, shape) : [];
  let left = width, top = height, right = 0, bottom = 0;
  for (let i = 0; i < body.length; i++) {
    if (body[i] < .5) continue;
    const x = i % width, y = Math.floor(i / width);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  const margin = Math.max(2, (right - left) * .08);
  const wheels = Math.max(margin, (bottom - top) * .34);
  for (let i = 0; i < trim.length; i++) {
    if (!trim[i]) continue;
    const x = i % width, y = Math.floor(i / width);
    if (body[i] || x < left - margin || x > right + margin || y < top - margin || y > bottom + wheels) trim[i] = 0;
  }
  if (reference) checkMaterials(base, reference, body, trim, left, top, right, bottom, projections);
  return trim;
}

// A material key is a proposal. Check entire connected pieces against the
// upload once, so glints on a black spoke cannot turn it into silver trim.
// The generated frame remains the source of body detail and geometry.
function checkMaterials(frame: ImageData, reference: ImageData, body: Float32Array,
  trim: Float32Array, left: number, top: number, right: number, bottom: number, projections: number[]) {
  const { width, height, data } = frame;
  const src = reference.data;
  const sx = reference.width / width, sy = reference.height / height;
  const at = (i: number) => 4 * (Math.floor((i % width + .5) * sx)
    + reference.width * Math.floor((Math.floor(i / width) + .5) * sy));
  const span = right - left, rise = bottom - top;
  if (span < 1 || rise < 1) return;

  // Mean hue of confidently painted pixels. Ignore neutral paint and glare.
  let u = 0, v = 0, samples = 0;
  const step = Math.max(1, Math.floor(Math.sqrt(body.length / 90000)));
  for (let y = top; y <= bottom; y += step) for (let x = left; x <= right; x += step) {
    const i = y * width + x;
    if (body[i] < .8) continue;
    samples++;
    const j = at(i), a = 2*src[j] - src[j+1] - src[j+2], b = Math.sqrt(3)*(src[j+1] - src[j+2]);
    const length = Math.hypot(a,b);
    if (length < 58) continue;
    u += a / length;
    v += b / length;
  }
  const magnitude = Math.hypot(u,v);
  const hasHue = magnitude > .32 * samples;
  function matchesPaint(pixels: Uint8ClampedArray, j: number) {
    if (!hasHue) return false;
    const a = 2*pixels[j] - pixels[j+1] - pixels[j+2], b = Math.sqrt(3)*(pixels[j+1] - pixels[j+2]);
    const chroma = Math.hypot(a,b);
    return chroma > 48 && a*u + b*v > .91*magnitude*chroma;
  }
  // Only look across a small registration error. Do not let newly corrected
  // pixels propagate the wrap across a lamp, grille or brake caliper.
  const radius = Math.max(1, Math.round(span * .009));
  const nearPanel = (i: number) => {
    const x = i % width;
    for (let r = 1; r <= radius; r++) {
      if (body[i-r*width] >= .7 || body[i+r*width] >= .7 ||
        (x >= r && body[i-r] >= .7) || (x+r < width && body[i+r] >= .7)) return true;
    }
    return false;
  };
  const edges: number[] = [];
  const remaining = new Uint8Array(body.length);
  for (let i = 0; i < remaining.length; i++) {
    if (trim[i]) { remaining[i] = 1; continue; }
    if (body[i]) continue;
    if (i % width < left || i % width > right || i < top*width || i >= (bottom+1)*width) continue;
    const j = 4*i, r = data[j], g = data[j+1], b = data[j+2];
    // Some renders also brighten the unkeyed faces of black wheels. Limit
    // corrections to neutral highlights underneath a painted panel.
    if (i < (top + .4*rise)*width || Math.max(r,g,b)-Math.min(r,g,b) > 44) continue;
    const p = at(i), light = (r+2*g+b)/4, before = (src[p]+2*src[p+1]+src[p+2])/4;
    if (before > 102 || light < before + 24 || Math.max(src[p],src[p+1],src[p+2])-Math.min(src[p],src[p+1],src[p+2]) > 38) continue;
    const stride = width * Math.max(1,Math.round(.035*rise));
    for (let k = 1; k <= 12; k++) {
      if (!body[i-k*stride]) continue;
      const amount = Math.min(1,(light-before-24)/32);
      for (let c = 0; c < 3; c++) data[j+c] += (src[p+c]-data[j+c])*amount;
      break;
    }
  }

  for (const i of projections) remaining[i] = 1;
  const piece: number[] = [];
  for (let start = 0; start < remaining.length; start++) {
    if (!remaining[start]) continue;
    piece.length = 0;
    const add = (i: number) => {
      if (!remaining[i]) return;
      remaining[i] = 0;
      piece.push(i);
    };
    add(start);
    let x0 = width, x1 = 0, y1 = 0;
    const y0 = Math.floor(start / width);
    let painted = 0, silver = 0, light = 0, coloured = 0;
    for (let k = 0; k < piece.length; k++) {
      const i = piece[k], x = i % width;
      x0 = Math.min(x0,x);
      x1 = Math.max(x1,x);
      y1 = Math.max(y1,Math.floor(i / width));
      if (x) add(i-1);
      if (x+1 < width) add(i+1);
      if (i >= width) add(i-width);
      if (i+width < remaining.length) add(i+width);
      const j = at(i), r = src[j], g = src[j+1], b = src[j+2];
      const l = (r+2*g+b)/4;
      light += l;
      if (l > 105 && Math.max(r,g,b)-Math.min(r,g,b) < l*.32) silver++;
      if (Math.max(r,g,b)-Math.min(r,g,b) > Math.max(34,l*.36)) coloured++;
      if (matchesPaint(src,j)) painted++;
    }
    const w = x1-x0+1, h = y1-y0+1, n = piece.length;
    const cy = (y0+y1)/2;
    const cap = painted > n*.38 && cy >= top && cy < top + rise*.6 && x0 >= left-.08*span && x1 <= right+.08*span &&
      w >= span*.009 && w < span*.21 && h < rise*.29 && n > w*h*.23;
    // Enamel shields and wheel-centre logos keep their factory colours.
    const chrome = silver >= n*.32 && light/n > 95 && coloured < n*.16;
    for (const i of piece) {
      const j = 4*i;
      // Copying the uploaded trim verbatim can put a sliver of the old
      // body colour back along the edge of a slightly shifted panel.
      if (cap || (trim[i] && matchesPaint(src, at(i)) && nearPanel(i))) {
        edges.push(i);
        trim[i] = 0;
        continue;
      }
      // Replace the temporary magenta key with the actual finish. Rejected
      // pieces are never processed by the Stealth toggle, even in highlights.
      const p = at(i);
      data[j] = src[p];
      data[j+1] = src[p+1];
      data[j+2] = src[p+2];
      if (!chrome) trim[i] = 0;
    }
  }
  for (const i of edges) body[i] = 1;
}
