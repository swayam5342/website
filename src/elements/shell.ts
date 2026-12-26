/** Search, the light and dark switch, and cover pictures that follow it. */
interface Entry { title: string; kind: string; href: string; text: string }

const root = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : dark.matches);

function matchCovers() {
  const t = root.dataset.theme;
  document.querySelectorAll<HTMLSourceElement>('source[data-dark]').forEach((s) => {
    s.media = t === 'dark' ? 'all' : t === 'light' ? 'not all' : '(prefers-color-scheme: dark)';
  });
}
const modes = document.querySelectorAll<HTMLElement>('[data-mode]');
function showMode() {
  matchCovers();
  modes.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.mode === 'dark') === isDark())));
}
showMode();
dark.addEventListener('change', showMode);
modes.forEach((b) => b.addEventListener('click', () => {
  root.dataset.theme = b.dataset.mode;
  try { localStorage.setItem('theme', b.dataset.mode!); } catch { /* the choice lasts for this page only */ }
  showMode();
}));

document.querySelectorAll<HTMLDetailsElement>('header details').forEach((menu) => {
  document.addEventListener('click', (e) => { if (!menu.contains(e.target as Node) || (e.target as Element).closest('a')) menu.open = false; });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary')!.focus(); } });
});

const box = document.querySelector<HTMLDialogElement>('dialog.search')!, field = box.querySelector('input')!, list = box.querySelector('ul')!, note = box.querySelector('p')!;
let entries: Entry[] | null = null;

function find() {
  const words = field.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!entries) return;
  const hits = !words.length ? [] : entries
    .map((e) => {
      const title = e.title.toLowerCase();
      let score = 0;
      for (const w of words) {
        const at = title.includes(w) ? 10 : e.text.includes(w) ? 1 : 0;
        if (!at) return { e, score: 0 };
        score += at;
      }
      return { e, score };
    })
    .filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, 8);
  list.replaceChildren(...hits.map(({ e }) => {
    const li = document.createElement('li'), a = document.createElement('a'), kind = document.createElement('small');
    a.href = e.href; kind.textContent = e.kind;
    a.append(e.title, kind); li.append(a);
    return li;
  }));
  note.textContent = !words.length ? 'Type a word, such as “kernel” or “AWS”.' : hits.length ? '' : 'Nothing matches. Try a shorter word.';
}
async function openSearch() {
  if (!box.open) box.showModal();
  field.select();
  if (!entries) {
    try { entries = await (await fetch('/search.json')).json(); } catch { note.textContent = 'Search couldn’t load. Check your connection and try again.'; return; }
  }
  find();
}
document.querySelector('[data-search]')!.addEventListener('click', openSearch);
document.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); void openSearch(); } });
field.addEventListener('input', find);
field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); list.querySelector('a')?.click(); } });
box.addEventListener('click', (e) => { if (e.target === box || (e.target as Element).closest('a')) box.close(); });
