import { THRESHOLDS } from '../press/tone.ts';

export type Method = 'nearest' | 'random' | 'ordered' | 'passed-on';

/**
 * Turns tones (0 to `inks`) into whole ink numbers.
 * `wanted` and `bar` record how each dot was decided, so the page can explain any one of them.
 */
export function toDots(tones: Float32Array, w: number, h: number, inks: number, method: Method, random: () => number) {
  const out = new Uint8Array(w * h), wanted = Float32Array.from(tones), bar = new Float32Array(w * h);
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      const t = Math.min(inks, Math.max(0, wanted[i])), n = Math.min(inks - 1, Math.floor(t));
      bar[i] = method === 'random' ? random() : method === 'ordered' ? THRESHOLDS[(y & 7) * 8 + (x & 7)] : 0.5;
      out[i] = t - n > bar[i] ? n + 1 : n;
      if (method === 'passed-on') {
        // Floyd and Steinberg's weights: the rounding error goes to dots that are still to come.
        const e = wanted[i] - out[i];
        if (x + 1 < w) wanted[i + 1] += (e * 7) / 16;
        if (y + 1 < h) {
          if (x > 0) wanted[i + w - 1] += (e * 3) / 16;
          wanted[i + w] += (e * 5) / 16;
          if (x + 1 < w) wanted[i + w + 1] += e / 16;
        }
      }
    }
  return { out, wanted, bar };
}
