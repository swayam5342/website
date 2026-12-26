import { SCHEMES, type Scheme } from '../schemes';

/** The colour picker in the header. CSS recolours the page; this also recolours pictures pressed at build time. */
const root = document.documentElement, picks = document.querySelectorAll<HTMLElement>('.colours [data-pick]');
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** The colours src/press/png.ts prints with, light then dark, each followed by the paper. */
const PRESSED = [['#a8dfe2', '#ff0884', '#22042e', '#f4f5f0'], ['#a8dfe2', '#ff2b95', '#4a1163', '#f4f5f0']].map((c) => c.map(rgb));
const current = () => SCHEMES.find((s) => s.id === root.dataset.scheme);

async function recolour(url: string, s: Scheme): Promise<string> {
  const mode = url.includes('-dark.') ? 1 : 0, from = PRESSED[mode], to = [s.i1, s.i2[mode], s.i3[mode], s.paper[0]].map(rgb);
  const picture = await createImageBitmap(await (await fetch(url)).blob()), canvas = document.createElement('canvas');
  canvas.width = picture.width; canvas.height = picture.height;
  const g = canvas.getContext('2d')!;
  g.drawImage(picture, 0, 0);
  const image = g.getImageData(0, 0, canvas.width, canvas.height), px = image.data;
  for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue;
    let near = 0, least = Infinity;
    for (let n = 0; n < from.length; n++) { const c = from[n], away = (c[0] - px[i]) ** 2 + (c[1] - px[i + 1]) ** 2 + (c[2] - px[i + 2]) ** 2; if (away < least) { least = away; near = n; } }
    px[i] = to[near][0]; px[i + 1] = to[near][1]; px[i + 2] = to[near][2];
  }
  g.putImageData(image, 0, 0);
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(URL.createObjectURL(b)) : fail(new Error('No picture'))), 'image/png'));
}
const made = new Map<string, Promise<string>>();
function inScheme(url: string, s: Scheme) {
  const key = `${s.id} ${url}`;
  if (!made.has(key)) made.set(key, recolour(url, s));
  return made.get(key)!;
}

/** Each picture's own address is kept in data-pressed, so any scheme can start from it. */
async function dress(el: HTMLElement) {
  const name = el instanceof HTMLSourceElement ? 'srcset' : el instanceof HTMLLinkElement ? 'href' : 'src';
  const first = (el.dataset.pressed ??= el.getAttribute(name)!), s = current();
  try {
    const url = s ? await inScheme(first, s) : first;
    if (current() === s) el.setAttribute(name, url);
  } catch { el.setAttribute(name, first); el.dataset.asIs = ''; /* the original colours beat no picture */ }
}

const near = new IntersectionObserver((seen) => seen.forEach((e) => {
  if (!e.isIntersecting) return;
  near.unobserve(e.target);
  const box = e.target.closest('picture');
  (box ? [...box.querySelectorAll<HTMLElement>('source, img')] : [e.target as HTMLElement]).forEach(dress);
}), { rootMargin: '600px' });

function show() {
  const s = current();
  if (!s) delete root.dataset.scheme;
  picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === (s?.id ?? ''))));
  const changed = [...document.querySelectorAll<HTMLElement>('picture img:not([data-as-is]), .me img, link[rel=icon]')].filter((el) => s || el.dataset.pressed);
  for (const el of changed) {
    if (el instanceof HTMLLinkElement) { void dress(el); continue; }
    near.unobserve(el);
    near.observe(el);
  }
}

picks.forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.pick) root.dataset.scheme = b.dataset.pick; else delete root.dataset.scheme;
  try { if (b.dataset.pick) localStorage.setItem('scheme', b.dataset.pick); else localStorage.removeItem('scheme'); } catch { /* the choice lasts for this page only */ }
  show();
}));
show();
