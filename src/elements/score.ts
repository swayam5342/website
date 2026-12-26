/** Best scores, kept in this browser only. */
export function best(game: string): number {
  try { return Number(localStorage.getItem(`best:${game}`)) || 0; } catch { return 0; }
}
/** Saves the score if it beats the old one, and says whether it did. */
export function keep(game: string, score: number): boolean {
  if (score <= best(game)) return false;
  try { localStorage.setItem(`best:${game}`, String(score)); } catch { /* it still counts for this visit */ }
  return true;
}
