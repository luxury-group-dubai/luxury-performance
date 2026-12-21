import { withStealth } from './stealth';
import { paintRenderer } from './finish';

// These profiles have saturated red or green paint and neutral trim. Separate
// the paint from the lighting once per vehicle, then reuse it for every swatch.
export const cars = [
  { id: '12cilindri', name: 'Ferrari 12Cilindri N-LARGO', file: '12cilindri-n-largo', channel: 0, tailLight: [1026, 231, 244, .62] },
  { id: 'aventador', name: 'Lamborghini Aventador SVJ', file: 'aventador-svj', channel: 1 },
  { id: 'purosangue', name: 'Ferrari Purosangue', file: 'purosangue', channel: 0, tailLight: [992, 199, 218, .12] },
] as const;
export type Car = typeof cars[number];

export function paintLayer(source: ImageData, car: Car) {
  const { data, width, height } = source;
  const result = new ImageData(width, height);
  result.data.set(data);
  const paint = new Float32Array(width * height);
  const light = new Float32Array(width * height);
  const green = car.channel === 1;
  for (let i = 0; i < paint.length; i++) {
    const offset = i * 4;
    if (!data[offset + 3]) continue;
    if ('tailLight' in car) {
      // The lamps slope up towards the outer edge of each studio profile.
      const [start, top, bottom, slope] = car.tailLight;
      const dx = i % width - start;
      const y = Math.floor(i / width) + dx * slope;
      if (dx >= 0 && y >= top && y <= bottom) continue;
    }
    const peak = data[offset + car.channel];
    const other = data[offset + (green ? 0 : 1)];
    const blue = data[offset + 2];
    const chroma = peak - Math.max(other, blue);
    if (chroma < 4) continue;
    const coverage = Math.min(1, (chroma - 4) / Math.max(12, peak * .25));
    const highlight = (other + blue) * .5;
    paint[i] = coverage * (peak - highlight) / (green ? 206 : 182);
    light[i] = highlight * coverage;
    for (let c = 0; c < 3; c++) result.data[offset + c] = data[offset + c] * (1 - coverage);
  }

  const layer = Object.assign(paintRenderer(result, result.data.slice(), paint, light), { coverage: paint, width, height });
  return withStealth(layer, source, car.id);
}
