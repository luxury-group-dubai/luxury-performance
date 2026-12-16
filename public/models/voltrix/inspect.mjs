import { ObjectDetector } from './wasm/vision.mjs';
import createModule from './wasm/vision_wasm_module_internal.js';
import { subject, sharpEnough, framingError, focusBox } from './quality.mjs';

function makeCanvas(width, height) {
  if (typeof document === 'undefined') return new OffscreenCanvas(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// The same check runs against an ImageBitmap in the worker or an ordinary
// canvas on phones without worker WebGL / transferable images.
export async function inspectPhoto(image) {
  const { width, height } = image;
  const canvas = makeCanvas(1, 1);
  let detector;
  try {
    if (!canvas.getContext('webgl2')) throw new Error('WebGL unavailable');
    // Load the bundled ES module statically. The default loader uses
    // importScripts / dynamic import in workers and a classic script on pages.
    // MediaPipe 0.10.35 consumes and clears ModuleFactory on every creation.
    globalThis.ModuleFactory = createModule;
    detector = await ObjectDetector.createFromOptions({
      wasmBinaryPath: '/models/voltrix/wasm/vision_wasm_module_internal.wasm',
    }, {
      // Without an explicit canvas some mobile user agents fall back to
      // document.createElement even in a worker, which has no document.
      canvas,
      baseOptions: { modelAssetPath: '/models/voltrix/efficientdet_lite0.tflite' },
      runningMode: 'IMAGE', categoryAllowlist: ['car', 'truck'], scoreThreshold: .35,
    });
    const boxes = detector.detect(image).detections.map(({boundingBox: b, categories}) => ({
      x: b.originX, y: b.originY, width: b.width, height: b.height, score: categories[0].score,
    }));
    const { box, choices, error } = subject(boxes, width, height);
    if (error) return { error };
    function check(car, picking = false) {
      const framing = framingError(car, width, height, picking);
      if (framing) return framing;
      const scale = Math.min(1, 384 / Math.max(car.width, car.height));
      const crop = makeCanvas(Math.round(car.width*scale), Math.round(car.height*scale));
      const ctx = crop.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, car.x, car.y, car.width, car.height, 0, 0, crop.width, crop.height);
      if (!sharpEnough(ctx.getImageData(0, 0, crop.width, crop.height))) {
        return 'The car looks blurry. Choose a sharper photo with the car in focus.';
      }
    }
    if (choices) {
      return { choices: choices.map(car => ({
        box: car, crop: focusBox(car, choices, width, height), error: check(car, true),
      })) };
    }
    const problem = check(box);
    return problem ? { error: problem } : { ok: true };
  } finally {
    detector?.close();
    canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
