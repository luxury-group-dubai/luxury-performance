import { inspectPhoto } from './inspect.mjs';

self.onmessage = async ({ data: bitmap }) => {
  try {
    self.postMessage(await inspectPhoto(bitmap));
  } catch (error) {
    console.warn('Voltrix worker check unavailable', error);
    self.postMessage(null);
  } finally {
    bitmap.close();
  }
};
