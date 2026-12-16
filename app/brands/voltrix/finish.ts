export function filmFinish(name: string) {
  const sheen = /matte/i.test(name) ? 'matte' : /satin/i.test(name) ? 'satin' : 'gloss';
  return { sheen, metallic: /metallic/i.test(name) };
}

// Average the lighting only within the paint mask. Bilinear sampling of a
// coarse grid keeps the cost linear even for high-resolution camera photos.
function diffuse(width: number, pixels: Uint32Array, coverage: Float32Array,
  intensity: (i: number) => number, step: number) {
  const stride = Math.ceil(width / step) + 2;
  const sum = new Float32Array(stride * (Math.ceil(coverage.length / width / step) + 2));
  const weights = new Float32Array(sum.length);
  for (const i of pixels) {
    const x = Math.floor(i % width / step), y = Math.floor(i / width / step);
    const cell = (y + 1) * stride + x + 1;
    sum[cell] += intensity(i) * coverage[i];
    weights[cell] += coverage[i];
  }
  const result = new Uint8ClampedArray(pixels.length);
  for (let p = 0; p < pixels.length; p++) {
    const i = pixels[p];
    const x = (i % width + .5) / step + .5, y = (Math.floor(i / width) + .5) / step + .5;
    const cell = Math.floor(y) * stride + Math.floor(x);
    const dx = x % 1, dy = y % 1;
    const a = (1-dx)*(1-dy), b = dx*(1-dy), c = (1-dx)*dy, d = dx*dy;
    const bottom = cell + stride;
    const total = sum[cell]*a + sum[cell+1]*b + sum[bottom]*c + sum[bottom+1]*d;
    const weight = weights[cell]*a + weights[cell+1]*b + weights[bottom]*c + weights[bottom+1]*d;
    result[p] = total / weight;
  }
  return result;
}

// A still image has no viewing-angle data. Estimate colour shift from the
// panel's illumination, adapting to exposure without amplifying flat light.
function panelLight(width: number, pixels: Uint32Array, coverage: Float32Array, reflection: (i: number) => number) {
  const shade = diffuse(width, pixels, coverage,
    i => Math.min(255, coverage[i] * 175 + reflection(i) * 1.25), Math.max(1, Math.round(width / 400)));
  const histogram = new Uint32Array(256);
  let count = 0;
  for (let p = 0; p < pixels.length; p++) {
    if (coverage[pixels[p]] > .15) {
      histogram[shade[p]]++;
      count++;
    }
  }
  function percentile(fraction: number) {
    let target = count * fraction;
    for (let j = 0; j < histogram.length; j++) {
      target -= histogram[j];
      if (target <= 0) return j;
    }
    return 255;
  }
  const low = percentile(.16), high = percentile(.88);
  const mid = (low + high) / 2;
  const scale = 255 / Math.max(48, high - low);
  return shade.map(value => 127.5 + (value - mid) * scale);
}

function colourTable(stops: string[]) {
  const colours = stops.map(hex => [0, 2, 4].map(i => parseInt(hex.slice(i, i+2), 16)));
  const table = new Uint8ClampedArray(256 * 3);
  for (let n = 0; n < 256; n++) {
    const pos = n / 255 * (colours.length - 1);
    const left = Math.floor(pos), right = Math.ceil(pos);
    for (let c = 0; c < 3; c++) {
      table[n*3+c] = colours[left][c] + (colours[right][c] - colours[left][c]) * (pos - left);
    }
  }
  return table;
}

// Use the camera's shade and detail even on white film. Map the middle of
// the painted panels to a repeatable exposure for dark and light source cars.
function cameraLight(data: Uint8ClampedArray, j: number) {
  return (data[j] + 2 * data[j+1] + data[j+2] + Math.max(data[j], data[j+1], data[j+2])) / 5;
}

function paintExposure(original: ImageData, mask: Float32Array) {
  const histogram = new Uint32Array(256);
  let count = 0;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] < .7) continue;
    histogram[Math.round(cameraLight(original.data, i * 4))]++;
    count++;
  }
  let median = 0;
  while (count > 0 && median < 255) count -= 2 * histogram[median++];
  return Math.min(190, Math.max(45, median * .83 + 20));
}

function flakeAt(i: number) {
  const seed = Math.imul(i ^ (i >>> 16), 0x7feb352d);
  const hash = Math.imul(seed ^ (seed >>> 15), 0x846ca68b);
  return ((hash >>> 24) / 255) ** 5 - 1/6;
}

// One tonal curve per swatch. Keep dark panel gaps and open highlights
// instead of adding a constant white pigment to already bright reflections.
function filmCurve(hex: string, shift: string[] | undefined, name: string, exposure: number) {
  const { sheen, metallic } = filmFinish(name);
  const roughness = sheen === 'matte' ? 1 : sheen === 'satin' ? .55 : 0;
  const colours = colourTable(shift ?? [hex]);
  const curve = new Float32Array(256 * 4);
  for (let l = 0; l < 256; l++) {
    const value = l * (255 - exposure);
    const t = value / (value + (255 - l) * exposure);
    const index = Math.round(255 * Math.min(1, Math.max(0, (t - .24) / .52))) * 3;
    const gloss = .06 * t + .94 * t ** 3.7;
    const matte = .14 * t ** 1.8 + .14 * t ** 5;
    const specular = gloss + (matte - gloss) * roughness;
    const ink = (1 - (1 - t) ** 2.65) * (1 - specular);
    const metal = metallic ? t * (1 - .55 * roughness) : 0;
    for (let c = 0; c < 3; c++) {
      curve[4*l+c] = colours[index+c] * ink + 255 * specular + metal * (30 * t - 12);
    }
    curve[4*l+3] = metal * 6;
  }
  return curve;
}

function colourPixel(out: Uint8ClampedArray, src: Uint8ClampedArray, j: number, alpha: number,
  curve: Float32Array, index: number) {
  const k = Math.round(cameraLight(src, j)) * 4;
  const flake = curve[k+3] ? curve[k+3] * flakeAt(index) : 0;
  for (let c = 0; c < 3; c++) {
    out[j+c] = src[j+c] * (1 - alpha) + (curve[k+c] + flake) * alpha;
  }
}

// Both looks use the same camera exposure. Decode the magenta key once,
// retaining only the trim pixels and the two tones needed for instant toggles.
function trimTones(original: ImageData, trim: Float32Array, restored: boolean) {
  const { data } = original;
  let count = 0;
  for (const amount of trim) if (amount) count++;
  const offsets = new Uint32Array(count);
  const silver = new Uint8ClampedArray(count);
  const black = new Uint8ClampedArray(count);
  for (let i = 0, p = 0; i < trim.length; i++) {
    if (!trim[i]) continue;
    const j = i * 4;
    // The red and blue channels carry reflected light. Green also rises
    // near white glints, which must stay bright even on gloss black.
    const light = restored ? (data[j] + 2*data[j+1] + data[j+2]) / 4
      : .4 * (data[j] + data[j+2]) + .2 * data[j+1];
    const t = light / 255;
    const graphite = 255 * (.18 * t + .19 * t ** 2 + .63 * t ** 7);
    const weight = trim[i];
    offsets[p] = j;
    silver[p] = light;
    black[p] = light + weight * (graphite - light);
    p++;
  }
  return { offsets, silver, black };
}

export function uploadedPaint(original: ImageData, coverage: Float32Array, trim?: Float32Array, restored = false) {
  const { width, height, data } = original;
  const output = new ImageData(width, height);
  output.data.set(data);
  const exposure = paintExposure(original, coverage);
  const tones = trim && trimTones(original, trim, restored);
  let applied: boolean | undefined;
  const render = (hex: string, shift?: string[], name = '', stealth = false) => {
    if (tones && stealth !== applied) {
      const values = stealth ? tones.black : tones.silver;
      for (let p = 0; p < values.length; p++) {
        const j = tones.offsets[p];
        if (!stealth && restored) {
          output.data[j] = data[j];
          output.data[j+1] = data[j+1];
          output.data[j+2] = data[j+2];
        } else output.data[j] = output.data[j+1] = output.data[j+2] = values[p];
      }
      applied = stealth;
    }
    const curve = filmCurve(hex, shift, name, exposure);
    for (let i = 0; i < coverage.length; i++) {
      if (coverage[i]) colourPixel(output.data, data, i * 4, coverage[i], curve, i);
    }
    return output;
  };

  return Object.assign(render, { coverage, width, height, hasChrome: tones && !!tones.offsets.length });
}

export function paintRenderer(output: ImageData, trim: Uint8ClampedArray, coverage: Float32Array, light?: Float32Array) {
  // Only visit painted pixels when changing swatches. Studio profiles keep
  // their highlights separate, whereas photos include them in the base.
  let count = 0;
  for (const ink of coverage) if (ink) count++;
  const pixels = new Uint32Array(count);
  for (let i = 0, p = 0; i < coverage.length; i++) if (coverage[i]) pixels[p++] = i;
  const reflection = (i: number) => light ? light[i] : trim[i * 4 + 1];
  const spread = Math.max(3, Math.round(output.width / 100));
  let angles: Uint8ClampedArray | undefined;
  let softLight: Uint8ClampedArray | undefined;
  let softInk: Uint8ClampedArray | undefined;
  return (hex: string, shift?: string[], name = '') => {
    const { sheen, metallic } = filmFinish(name);
    const roughness = sheen === 'matte' ? 1 : sheen === 'satin' ? .56 : 0;
    if (roughness) {
      softLight ??= diffuse(output.width, pixels, coverage, reflection, spread);
      softInk ??= diffuse(output.width, pixels, coverage, i => coverage[i] * 175, spread);
    }
    if (shift) angles ??= panelLight(output.width, pixels, coverage, reflection);
    const map = shift ? angles : undefined;
    const colours = colourTable(shift ?? [hex]);
    const out = output.data;
    for (let p = 0; p < pixels.length; p++) {
      const i = pixels[p], j = i * 4;
      const k = map ? map[p] * 3 : 0;
      let ink = coverage[i];
      let shine = light ? light[i] : 0;
      const specular = reflection(i);
      if (roughness && softLight && softInk) {
        // Broaden and attenuate reflections, returning part of their energy
        // to the pigment. Preserve panel seams and antialiased edges.
        const mix = roughness * Math.min(1, ink * 4);
        if (sheen === 'matte') {
          // A matte finish spreads specular light, but panel lines stay sharp.
          shine += mix * (.20 * softLight[p] - .67 * specular + 3);
          ink += mix * (.10 * (softInk[p] / 175 - ink) + .50 * specular / 255);
        } else {
          shine += mix * (.31 * softLight[p] - .92 * specular + 5);
          ink += mix * (.56 * (softInk[p] / 175 - ink) + .3 * specular / 255);
        }
      }
      if (metallic) {
        const exposure = Math.min(1, ink * .68 + specular / 140);
        shine += Math.min(1, ink * 4) * exposure * (1 - .55 * roughness)
          * (exposure * 28 - 10 + 6 * exposure * flakeAt(i));
        ink *= .93;
      }
      // Suppress the warm reflected colour on the matte demo bodywork.
      const tint = !light && sheen === 'matte' ? Math.min(.78, ink * 3) : 0;
      out[j] = trim[j] + tint * (specular - trim[j]) + shine + colours[k] * ink;
      out[j+1] = trim[j+1] + shine + colours[k+1] * ink;
      out[j+2] = trim[j+2] + tint * (specular - trim[j+2]) + shine + colours[k+2] * ink;
    }
    return output;
  };
}
