// The metadata-stripped upload and the generated wrap stay together in this tab.
// A reference without a wrap is a pending upload. A wrap alone is still usable.
const wrapKey = 'voltrix.wrap.v1';
// Read existing paid second images from older previews. New ones use a single dual key.
const stealthKey = 'voltrix.stealth.v1';
const originalKey = 'voltrix.original.v1';
const legacy = ['voltrix.prepared.v1','voltrix.matte.v1'];

export function clearStoredPhoto() {
  try {
    for (const key of [wrapKey,originalKey,stealthKey,...legacy]) sessionStorage.removeItem(key);
  } catch {
    // Browsers that block storage can still run the visualizer in memory.
  }
}

function readJpeg(encoded: string) {
  const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
  return new Blob([bytes], { type: 'image/jpeg' });
}

type Stored = { blob: Blob; reference?: Blob; stealth?: Blob; colour: 'dual' | 'green' | 'magenta' | null };
export function storedPhoto(): Stored | null {
  try {
    const saved = sessionStorage.getItem(wrapKey);
    if (saved) {
      const colour = saved.split(':',1)[0];
      if (colour === 'dual' || colour === 'green' || colour === 'magenta') {
        const blob = readJpeg(saved.slice(colour.length+1));
        const result: Stored = { blob, colour };
        for (const [key, field] of [[originalKey, 'reference'], [stealthKey, 'stealth']] as const) {
          if (colour === 'dual' && field === 'stealth') continue;
          const encoded = sessionStorage.getItem(key);
          if (!encoded) continue;
          try { result[field] = readJpeg(encoded); }
          catch { sessionStorage.removeItem(key); }
        }
        return result;
      }
    }
    const pending = sessionStorage.getItem(originalKey);
    return pending ? { blob: readJpeg(pending), colour: null } : null;
  } catch { return null; }
}

export async function rememberPhoto(blob: Blob, signal: AbortSignal, kind?: Stored['colour'] | 'comparison') {
  if (signal.aborted) return false;
  if (!kind) clearStoredPhoto();
  try {
    const image = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    if (signal.aborted) return false;
    if (!kind || kind === 'comparison') {
      if (kind && !sessionStorage.getItem(wrapKey)) return false;
      sessionStorage.setItem(originalKey, image);
      return true;
    }
    sessionStorage.removeItem(stealthKey);
    const wrap = kind + ':' + image;
    try {
      sessionStorage.setItem(wrapKey, wrap);
    } catch (error) {
      // Prioritize the paid result if the pair exceeds the tab's quota.
      const reference = sessionStorage.getItem(originalKey);
      if (!reference || !(error instanceof DOMException) || error.name !== 'QuotaExceededError') return false;
      sessionStorage.removeItem(originalKey);
      try { sessionStorage.setItem(wrapKey, wrap); }
      catch { sessionStorage.setItem(originalKey, reference); }
      return false;
    }
    return true;
  } catch { return false; }
}
