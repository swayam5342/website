/** Puts a full screen button in the corner of the game on this page. Phones that don't allow it get the game stretched over the page instead. */
const game = document.querySelector<HTMLElement>('.game')!, button = document.createElement('button');
button.type = 'button';
button.className = 'full';
button.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5" /></svg>';
game.querySelector('.screen')!.append(button);

const filled = () => document.fullscreenElement === game || game.classList.contains('filled');
const show = () => { const name = filled() ? 'Leave full screen' : 'Full screen'; button.setAttribute('aria-label', name); button.title = `${name} (F)`; };
const stretch = (on: boolean) => { game.classList.toggle('filled', on); document.documentElement.style.overflow = on ? 'hidden' : ''; show(); };
async function toggle() {
  if (game.classList.contains('filled')) stretch(false);
  else if (document.fullscreenElement) await document.exitFullscreen();
  else try { await game.requestFullscreen(); } catch { stretch(true); }
  if (game.querySelector<HTMLElement>('.cover')?.hidden) game.focus({ preventScroll: true });
}
button.addEventListener('click', toggle);
document.addEventListener('fullscreenchange', show);
game.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) void toggle();
  else if (e.key === 'Escape' && game.classList.contains('filled')) stretch(false);
});
show();
