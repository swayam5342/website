/** Starts a demo the first time it comes near the screen, so pages stay light until then. */
export function whenNear(el: Element, start: () => void) {
  const watch = new IntersectionObserver((seen) => {
    if (!seen.some((s) => s.isIntersecting)) return;
    watch.disconnect();
    start();
  }, { rootMargin: '300px' });
  watch.observe(el);
}
