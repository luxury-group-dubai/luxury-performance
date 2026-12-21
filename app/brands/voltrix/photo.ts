import type { PhotoBox } from './photo-validation';
import { getImageProps } from 'next/image';
import { carContours, detectCar } from './processing-dots';
import { revueltoPaint } from './revuelto';
import { withStealth } from './stealth';
import { uploadedPaint } from './finish';
import { generatedMask, generatedTrim, type WrapColour } from './photo-mask';

export type Photo = { original: ImageData; blob: Blob };
export type Paint = ReturnType<typeof withStealth> & { hasChrome?: boolean };

async function decode(blob: Blob, maxSide = 2048) {
  const image = new Image();
  image.src = URL.createObjectURL(blob);
  try {
    await image.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const { width, height } = canvas;
    if (Math.min(width, height) < 128 || Math.max(width,height) > Math.min(width,height)*3) {
      throw new Error('Choose a larger photo without a panoramic crop.');
    }
    const context = canvas.getContext('2d')!;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, width, height);
    return { canvas, data: context.getImageData(0, 0, width, height) };
  } finally { URL.revokeObjectURL(image.src); }
}

export async function loadPhoto(file: Blob, onDecoded?: (original: ImageData) => void): Promise<Photo> {
  const { canvas, data } = await decode(file);
  onDecoded?.(data);
  return encodePhoto(canvas, data);
}

// Multi-car selections use the same crop for the upload, the comparison,
// the local contour detector and the saved session.
export async function focusPhoto(original: ImageData, crop: PhotoBox): Promise<Photo> {
  const { width, height, x, y } = crop;
  if (Math.max(width,height) > 3*Math.min(width,height)) {
    throw new Error('This car needs more space around it. Choose a different car or photo.');
  }
  const source = document.createElement('canvas');
  source.width = width;
  source.height = height;
  source.getContext('2d')!.putImageData(original, -x, -y);
  const scale = Math.max(1, 600 / Math.max(width,height), 320 / Math.min(width,height));
  if (scale === 1) return encodePhoto(source, source.getContext('2d')!.getImageData(0,0,width,height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width*scale);
  canvas.height = Math.ceil(height*scale);
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return encodePhoto(canvas, ctx.getImageData(0,0,canvas.width,canvas.height));
}

async function encodePhoto(canvas: HTMLCanvasElement, data: ImageData): Promise<Photo> {
  // Re-encode to drop EXIF and GPS data before leaving the browser.
  const encode = (quality: number) => new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(value => value ? resolve(value) : reject(new Error()), 'image/jpeg', quality));
  let blob = await encode(.92);
  // Bound the transfer and the pending photo stored for retries.
  if (blob.size > 2_400_000) blob = await encode(.82);
  return { original: data, blob };
}

export async function prepare(photo: Photo, signal: AbortSignal, verification?: string) {
  signal.throwIfAborted();
  const response = await fetch('/api/voltrix', {
    method: 'POST', body: photo.blob, signal,
    headers: { 'X-Voltrix-Preview': 'prepare', ...(verification && { 'X-Voltrix-Verification': verification }) },
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new Error(problem?.error || 'Couldn’t prepare your car. Try again.');
  }
  return restoreWrap(await response.blob(), 'dual', photo.original);
}

// Keep the keyed image inside the renderer. Only the upload is a comparison source.
export async function restoreWrap(blob: Blob, colour: WrapColour | 'dual', reference?: ImageData) {
  const [{ data: generated }, mask] = await Promise.all([
    decode(blob, 3840),
    colour === 'dual' ? detectCar(reference ?? (await decode(blob, 512)).data) : null,
  ]);
  const distance = mask && carContours(mask, mask.width, mask.height);
  const shape = mask && distance ? { distance, width: mask.width, height: mask.height } : null;
  const body = generatedMask(generated, colour === 'dual' ? 'green' : colour);
  const trim = colour === 'dual' ? generatedTrim(generated, body, reference, shape) : undefined;
  const layer = uploadedPaint(generated, body, trim, !!reference);
  return { blob, layer };
}

export async function restoreReference(blob: Blob) {
  const { data: original } = await decode(blob);
  return { original, blob };
}

export async function demoPaint(signal: AbortSignal) {
  const src = '/images/voltrix/revuelto-desert.jpg';
  const mobile = window.innerWidth <= 800;
  const target = window.innerWidth * window.devicePixelRatio * (mobile ? 1.5 : 1);
  const width = mobile && target <= 1920 ? 960 : 1280;
  const { props } = getImageProps({ src, alt: '', width, height: width * 9 / 16, quality: 95 });
  const response = await fetch(target > 2560 ? src : props.src, { signal, headers: { Accept: 'image/webp,image/*' } });
  if (!response.ok) throw new Error('Preview unavailable.');
  const blob = await response.blob();
  const { data: original } = await decode(blob, 2720);
  signal.throwIfAborted();
  // Use the photographed carbon and reflections in both modes. Only the
  // machined faces of the example's wheels are eligible for chrome delete.
  const layer = withStealth(revueltoPaint(original), original, 'revuelto');
  return { sample: { original, blob }, layer: Object.assign(layer, { hasChrome: true }) };
}

export function savePhoto(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(value => value ? resolve(value) : reject(new Error()), 'image/png');
  });
}
