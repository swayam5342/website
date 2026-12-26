/** The line at the top of the window that shows how far into the article you are. */
class ReadingProgress extends HTMLElement {
  connectedCallback() {
    const bar = this.querySelector('i')!, text = this.parentElement!.querySelector('article')!;
    const move = () => {
      const box = text.getBoundingClientRect(), far = -box.top / Math.max(1, box.height - innerHeight);
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, far))})`;
    };
    addEventListener('scroll', move, { passive: true });
    move();
  }
}
customElements.define('reading-progress', ReadingProgress);

/** Opens the device's share sheet where there is one, and copies the link everywhere else. */
class ShareButton extends HTMLElement {
  connectedCallback() {
    const button = this.querySelector('button')!;
    button.addEventListener('click', async () => {
      const say = (t: string) => { button.textContent = t; setTimeout(() => { button.textContent = 'Share'; }, 2000); };
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        try { await navigator.share({ title: document.title, url: location.href }); } catch { /* closed without sharing */ }
        return;
      }
      try { await navigator.clipboard.writeText(location.href); say('Link copied'); } catch { say('Copy it from the address bar'); }
    });
  }
}
customElements.define('share-button', ShareButton);
