// Generate CSS alpha masks only. The source gallery photos stay untouched.
// Run with node scripts/generate-zacoe-card-masks.mjs when kit views change.
import { mkdir, readdir } from 'node:fs/promises';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const source = 'public/images/partners/zacoe';
const output = 'public/images/home/zacoe-masks';
const views = (await readdir(source, { recursive: true })).filter(path =>
  /^(?:gallery\/.+|.+-(?:widebody|softkit)-(?:front|rear))\.webp$/.test(path)
);

await mkdir(output, { recursive: true });
for (const view of views) {
  const { data, info: { width, height } } = await sharp(join(source, view))
    .resize(960).greyscale().raw().toBuffer({ resolveWithObject: true });
  if (width * 5 !== height * 8) throw Error('Expected an 8:5 kit view: ' + view);

  // Sample the studio light at each height. A single threshold also keys out
  // the silver body reflections. Only soften the contact shadow near the floor.
  const light = Array.from({ length: height }, (_, y) =>
    Math.min(data[y * width], data[(y + 1) * width - 1]) - 8);
  const pixels = width * height;
  const alpha = Buffer.alloc(pixels, 255);
  const queue = new Uint32Array(pixels);
  let end = 0;
  function visit(i) {
    if (alpha[i] !== 255) return;
    const row = Math.floor(i / width);
    const floor = row > height * .6;
    const backdrop = floor ? Math.min(light[row], 218) : light[row];
    const coverage = Math.max(0, (backdrop - data[i]) / (floor ? 80 : 12));
    if (coverage >= 1) return;
    alpha[i] = Math.min(254, Math.round(255 * coverage * coverage * (3 - 2 * coverage)));
    queue[end++] = i;
  }
  visit(0);
  // Two enclosed gaps below the wing, in the 960px Revuelto front view.
  if (view === 'revuelto-widebody-front.webp') {
    visit(155 * width + 770);
    visit(160 * width + 845);
  }
  for (let n = 0; n < end; n++) {
    const i = queue[n];
    if (i >= width) visit(i - width);
    if (i < pixels - width) visit(i + width);
    if (i % width) visit(i - 1);
    if ((i + 1) % width) visit(i + 1);
  }
  if (end < pixels * .35 || end > pixels * .9) throw Error('Check kit silhouette: ' + view);
  for (let i = 0; i < pixels; i++) {
    if ((i < width || i >= pixels - width || i % width === 0 || i % width === width - 1) && alpha[i]) {
      throw Error('Mask touches the edge: ' + view);
    }
  }
  await sharp({ create: { width, height, channels: 3, background: 'black' } })
    .joinChannel(alpha, { raw: { width, height, channels: 1 } })
    .webp({ lossless: true }).toFile(join(output, parse(view).name + '.webp'));
}
console.log('Generated CSS masks for ' + views.length + ' kit views');
