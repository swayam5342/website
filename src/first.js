/** Runs in the head of every page, before anything is drawn, so the saved colours never flash. astro.config.mjs allows it by its hash. */
export const FIRST = "try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t; const s = localStorage.getItem('scheme'); if (s) document.documentElement.dataset.scheme = s; } catch {}";
