/** The rules of Parity: flipping a bit also flips the bits above, below and beside it. */
export interface Board { side: number; bits: number[]; answer: number[]; flips: number }

export const flip = (bits: number[], side: number, i: number) =>
  bits.map((b, j) => (Math.abs((i % side) - (j % side)) + Math.abs(Math.floor(i / side) - Math.floor(j / side)) <= 1 ? 1 - b : b));

/** Made by flipping a clear board, so flipping the same bits again always clears it, with four flips to spare. */
export function board(level: number, random: () => number): Board {
  const side = level < 3 ? 3 : level < 8 ? 4 : 5, count = Math.min(2 + Math.floor(level * 0.75), 10);
  for (;;) {
    const cells = Array.from({ length: side * side }, (_, i) => i), answer: number[] = [];
    while (answer.length < count) answer.push(...cells.splice(Math.floor(random() * cells.length), 1));
    const bits = answer.reduce((b, i) => flip(b, side, i), Array<number>(side * side).fill(0));
    // Some sets of flips cancel out completely.
    if (bits.includes(1)) return { side, bits, answer, flips: count + 4 };
  }
}
