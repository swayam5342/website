/** The rules of Canary: ten buffers, one held button. */
export const ROUNDS = 10;
export interface Round { size: number; speed: number; pull: number }

/** `speed` is bytes a second at the start of a write, `pull` how much faster it gets each second. */
export const round = (n: number, random: () => number): Round => ({
  size: 24 + Math.floor(random() * 9) * 8,
  speed: 13 + n * 3.2,
  pull: n < 2 ? 0 : 6 + random() * n * 5,
});
export const written = (r: Round, seconds: number) => Math.floor(r.speed * seconds + (r.pull * seconds * seconds) / 2);
/** A full buffer is worth 150. Anything less is worth the share that was filled, out of 100. */
export const score = (r: Round, bytes: number) => (bytes > r.size ? 0 : bytes === r.size ? 150 : Math.round((bytes / r.size) * 100));
