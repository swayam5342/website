import { whenNear } from './later';

const box = document.querySelector<HTMLElement>('.giscus')!, root = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)');
const theme = () => root.dataset.theme ?? (dark.matches ? 'dark' : 'light');
const follow = () => box.querySelector('iframe')?.contentWindow?.postMessage({ giscus: { setConfig: { theme: theme() } } }, 'https://giscus.app');

function load() {
  const script = document.createElement('script');
  script.src = 'https://giscus.app/client.js';
  script.crossOrigin = 'anonymous';
  // The ids come from https://giscus.app. Only the site's owner and giscus can start a thread in Announcements.
  Object.assign(script.dataset, {
    repo: 'swayam5342/website', repoId: 'R_kgDORJl8YA', category: 'Announcements', categoryId: 'DIC_kwDORJl8YM4DOrlx',
    mapping: 'pathname', strict: '1', reactionsEnabled: '1', inputPosition: 'top', theme: theme(), lang: 'en',
  });
  box.after(script);
}
// Signing in comes back with ?giscus= in the address, which giscus has to read straight away.
if (new URLSearchParams(location.search).has('giscus')) load(); else whenNear(box, load);
new MutationObserver(follow).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
dark.addEventListener('change', follow);
