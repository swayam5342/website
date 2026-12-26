import { redrawWith } from '../press/paint';

/** Draws about 20 times a second while the element is on screen, or one still picture for people who ask for less motion. */
export function whileSeen(el: HTMLElement, draw: (time: number) => void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { redrawWith(el, () => draw(900)); return; }
  let seen = false, frame = 0, last = 0;
  const tick = (now: number) => {
    if (!seen) { frame = 0; return; }
    if (now - last > 45) { last = now; draw(now); }
    frame = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !frame) frame = requestAnimationFrame(tick);
  }).observe(el);
}

/** Starts a demo the first time it comes near the screen, so pages stay light until then. */
export function whenNear(el: Element, start: () => void) {
  const watch = new IntersectionObserver((seen) => {
    if (!seen.some((s) => s.isIntersecting)) return;
    watch.disconnect();
    start();
  }, { rootMargin: '300px' });
  watch.observe(el);
}
