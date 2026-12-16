import { FilesetResolver, ImageSegmenter } from './wasm/vision.mjs';

// One downscaled photo per worker. The ripple and the wrap share this local mask.
self.onmessage = async ({data: bitmap}) => {
  let model;
  try {
    const files = await FilesetResolver.forVisionTasks('/models/voltrix/wasm', true);
    model = await ImageSegmenter.createFromOptions(files, {
      baseOptions: { modelAssetPath: '/models/voltrix/deeplab_v3.tflite' },
      runningMode: 'IMAGE', outputCategoryMask: false, outputConfidenceMasks: true,
    });
    const car = model.getLabels().indexOf('car');
    function segment(image) {
      let prediction;
      model.segment(image, result => {
        const mask = result.confidenceMasks[car];
        const pixels = Uint8Array.from(mask.getAsFloat32Array(), value => Math.round(value * 255));
        prediction = { pixels, width: mask.width, height: mask.height };
      });
      return prediction;
    }
    const initial = segment(bitmap);
    // Give a distant car more pixels if the whole scene was inconclusive.
    const area = values => values.reduce((sum, p) => sum + Number(p >= 100), 0);
    const detected = area(initial.pixels);
    if (detected < initial.pixels.length*.04) {
      const {width, height, pixels} = initial;
      const x = Math.round(width*.16), y = Math.round(height*.16);
      const zoom = new OffscreenCanvas(width, height);
      zoom.getContext('2d').drawImage(bitmap, x, y, width-2*x, height-2*y, 0, 0, width, height);
      const close = segment(zoom);
      const mapped = new Uint8Array(pixels.length);
      for (let row = y; row < height-y; row++) {
        const offset = Math.floor((row-y)*height/(height-2*y))*width;
        for (let col = x; col < width-x; col++) {
          mapped[row*width+col] = close.pixels[offset + Math.floor((col-x)*width/(width-2*x))];
        }
      }
      if (area(mapped) > detected) pixels.set(mapped);
    }
    self.postMessage(initial, [initial.pixels.buffer]);
  } catch (error) {
    console.warn('Voltrix using photo edges for the preview', error);
    self.postMessage(null);
  } finally {
    bitmap.close();
    model?.close();
  }
};
