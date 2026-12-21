export type PhotoBox = { x: number; y: number; width: number; height: number };
export type CarChoice = { box: PhotoBox; crop: PhotoBox; error?: string };
type CheckResult = { ok?: boolean; choices?: CarChoice[]; error?: string };

export class PhotoCheckUnavailable extends Error {
  constructor() {
    super('We couldn’t check the photo on this device. Check your connection and retry.');
  }
}

async function workerCheck(image: ImageData, signal: AbortSignal) {
  const bitmap = await createImageBitmap(image);
  let worker: Worker | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancel: (() => void) | undefined;
  try {
    signal.throwIfAborted();
    worker = new Worker('/models/voltrix/check.mjs', { type: 'module' });
    const checker = worker;
    return await new Promise<CheckResult>((resolve, reject) => {
      const fail = () => reject(new PhotoCheckUnavailable());
      cancel = () => reject(signal.reason);
      signal.addEventListener('abort', cancel, { once: true });
      timer = setTimeout(fail, 45000);
      checker.onerror = checker.onmessageerror = fail;
      checker.onmessage = ({ data }) => {
        if (data?.ok === true || data?.error || data?.choices?.length > 1) resolve(data);
        else fail();
      };
      checker.postMessage(bitmap, [bitmap]);
    });
  } finally {
    clearTimeout(timer);
    if (cancel) signal.removeEventListener('abort', cancel);
    worker?.terminate();
    bitmap.close();
  }
}

async function checkLocally(image: ImageData, signal: AbortSignal): Promise<CheckResult> {
  if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined') {
    try {
      return await workerCheck(image, signal);
    } catch {
      signal.throwIfAborted();
    }
  }
  if (typeof document === 'undefined') throw new PhotoCheckUnavailable();
  // Only load the detector on the page when the worker itself fails.
  // Never retry a genuine quality rejection or submit an unchecked photo.
  try {
    const path = '/models/voltrix/inspect.mjs';
    const { inspectPhoto } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ path);
    signal.throwIfAborted();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')!.putImageData(image, 0, 0);
    return await inspectPhoto(canvas);
  } catch (error) {
    signal.throwIfAborted();
    console.warn('Voltrix on-device photo check failed', error);
    throw new PhotoCheckUnavailable();
  }
}

// Check on-device before saving the upload or asking for a paid preview.
export async function validatePhoto(image: ImageData, signal: AbortSignal) {
  signal.throwIfAborted();
  if (Math.min(image.width, image.height) < 320 || Math.max(image.width, image.height) < 600) {
    throw new Error('Choose a larger photo, at least 600 × 320 pixels in either orientation.');
  }
  const result = await checkLocally(image, signal);
  signal.throwIfAborted();
  if (result?.error) throw new Error(result.error);
  if (result?.ok === true) return null;
  if (Array.isArray(result?.choices) && result.choices.length > 1) return result.choices;
  throw new PhotoCheckUnavailable();
}
