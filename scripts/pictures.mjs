// Takes the pictures on the arcade and demo cards: plays each one for a moment in Chrome, in light and dark, and saves public/play/.
// Usage: start the site (npm run dev), then `npm run pictures`, or `npm run pictures -- tunnel cpu` for only those.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const SITE = process.env.SITE ?? 'http://localhost:4321';
/** For each card: its page, the part to photograph, what to do first, and the width of the window and which end to keep if the part is too tall. */
const CARDS = {
  'hot-path': ['arcade', '.screen', `start(); await wait(400); el.game.z = 700; el.game.x = 0.3; el.game.speed = 70; el.game.heading = 0.05; el.game.cars = [{ z: 716, x: -0.62, speed: 30, kind: 0 }, { z: 742, x: 0.62, speed: 30, kind: 1 }, { z: 790, x: 0, speed: 30, kind: 0 }]; el.step = () => {}; await wait(200);`],
  tunnel: ['arcade', '.screen', `start(); await wait(400); Object.assign(el.game, { z: 100, angle: 0.4, passed: 12, gates: [{ z: 107, open: 0.3, width: 2, lit: false }, { z: 128, open: 2, width: 1.9, lit: false }, { z: 150, open: 4, width: 1.8, lit: false }] }); el.step = () => {}; await wait(200);`],
  fragment: ['arcade', '.screen', `start(); hold(' '); hold('ArrowRight'); for (let i = 0; i < 200 && el.game.points < 40; i++) { el.game.safe = 9; await wait(60); } el.game.safe = 0; el.burning = true; el.step = () => {}; await wait(200);`],
  'core-sample': ['arcade', 'canvas', `start(); await wait(2600);`, 760, 0],
  canary: ['arcade', '.screen', `start(); hold(' '); await wait(1300);`, 1300],
  'least-privilege': ['arcade', '.screen', `start(); await wait(300);`, 1300],
  // The same "random" number every time puts each host just ahead, so the worm grows.
  worm: ['arcade', 'canvas', `Math.random = () => 0.5295; start(); for (let i = 0; i < 400 && document.querySelector('[data-hosts]').textContent < 3; i++) await wait(20); for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowUp']) { tap(k); await wait(330); }`],
  'port-knock': ['arcade', '.screen', `start(); await wait(900);`, 1300],
  parity: ['arcade', '.screen', `start(); await wait(300);`, 1300],
  cpu: ['demos', '.desk', `await until('#pg-run:not(:disabled)'); pick('#pg-example', 'triangle'); document.querySelector('#pg-speed').value = '0'; document.querySelector('#pg-run').click(); await wait(1500);`, 1100],
  subleq: ['demos', '#sq-stage canvas', `await until('#sq-memory span'); pick('#sq-program', 'rainbow'); document.querySelector('#sq-screen').style.maxWidth = 'none'; document.querySelector('#sq-run').click(); await wait(900); document.querySelector('#sq-run').click(); document.activeElement.blur(); await wait(200);`, 760, 0.5],
  regex: ['demos', '#tn-graph-wrap', `await until('#tn-graph *'); await wait(500); document.querySelector('#tn-b-play').click(); await wait(2200);`],
  grain: ['demos', '#gr-stage', `await until('#gr-tools button'); document.querySelector('#gr-hint')?.remove();
    Element.prototype.setPointerCapture = () => {};
    const stage = document.querySelector('#gr-stage'), box = stage.getBoundingClientRect();
    const pour = (name, x0, y0, x1, y1) => {
      [...document.querySelectorAll('#gr-tools button')].find((b) => b.textContent.trim().startsWith(name)).click();
      const send = (type, k) => stage.dispatchEvent(new PointerEvent(type, { pointerId: 1, buttons: 1, bubbles: true, clientX: box.x + box.width * (x0 + (x1 - x0) * k), clientY: box.y + box.height * (y0 + (y1 - y0) * k) }));
      send('pointerdown', 0); for (let k = 0; k <= 1; k += 0.05) send('pointermove', k); send('pointerup', 1);
    };
    await wait(500); pour('Stone', 0.05, 0.62, 0.42, 0.7); pour('Stone', 0.05, 0.4, 0.05, 0.62); await wait(200);
    for (let i = 0; i < 14; i++) { pour('Water', 0.1, 0.3, 0.36, 0.3); pour('Sand', 0.55, 0.1, 0.62, 0.1); await wait(130); }
    pour('Wood', 0.7, 0.6, 0.95, 0.6); await wait(100); pour('Fire', 0.72, 0.55, 0.93, 0.55); await wait(450);`],
  cover: ['demos', '.bench canvas', `await wait(600);`, 1000],
  dots: ['demos', '.bench .stage', `await wait(900);`],
  keys: ['demos', '.bench .grids', `await wait(600);`],
  turns: ['demos', '.bench', `await wait(600);`, 760, 1],
  rounds: ['demos', '.stage', `pick('[name=cipher]', 'des'); document.querySelector('[data-round="3"]').click(); document.querySelector('button[data-box="5"]').click(); document.querySelectorAll('.halves, .inside h4, .inside > p').forEach((e) => e.remove()); document.querySelector('.inside').style = 'margin: 0; padding: 0; border: 0'; document.activeElement.blur(); await wait(800);`],
  walk: ['demos', '.two', `pick('[name=way]', 'rows'); const n = document.querySelector('[name=done]'); n.value = 150; n.dispatchEvent(new Event('input', { bubbles: true })); await wait(300);`, 1000],
};
const HELPERS = `
  const el = document.querySelector('.game'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (q) => { for (let i = 0; i < 100 && !document.querySelector(q); i++) await wait(100); };
  const start = () => [...el.querySelectorAll('button')].find((b) => /^(Start|Play|Begin)/.test(b.textContent) || b.matches('.main')).click();
  const send = (type, key) => (el.contains(document.activeElement) ? document.activeElement : el).dispatchEvent(new KeyboardEvent(type, { key, code: key === ' ' ? 'Space' : key, bubbles: true }));
  const hold = (key) => send('keydown', key), tap = (key) => { hold(key); send('keyup', key); };
  const pick = (q, v) => { const s = document.querySelector(q); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); };
  const tidy = document.createElement('style');
  tidy.textContent = 'astro-dev-toolbar, .big dl, .full, .game .cover { display: none !important; } .big .screen { height: auto; min-height: 0; aspect-ratio: 16 / 9; }';
  document.head.append(tidy);
`;

const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME to its path.');
const wanted = process.argv.slice(2), ids = wanted.length ? wanted : Object.keys(CARDS), odd = ids.find((id) => !CARDS[id]);
if (odd) throw new Error(`There is no card called "${odd}" in scripts/pictures.mjs.`);
mkdirSync('public/play', { recursive: true });

const profile = mkdtempSync(join(tmpdir(), 'pictures-'));
const run = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--hide-scrollbars', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const address = await new Promise((done, fail) => {
  let said = '';
  run.stderr.on('data', (d) => { said += d; const m = said.match(/ws:\/\/\S+/); if (m) done(m[0]); });
  run.on('exit', () => fail(new Error(`Chrome stopped: ${said}`)));
});
const socket = new WebSocket(address), waiting = new Map();
await new Promise((done) => socket.addEventListener('open', done));
let count = 0;
socket.addEventListener('message', ({ data }) => { const m = JSON.parse(data); waiting.get(m.id)?.(m); waiting.delete(m.id); });
const ask = (method, params = {}, sessionId) => new Promise((done, fail) => {
  waiting.set(++count, (m) => (m.error ? fail(new Error(`${method}: ${m.error.message}`)) : done(m.result)));
  socket.send(JSON.stringify({ id: count, method, params, sessionId }));
});

let failed = 0;
async function photograph(id, mode) {
  const [folder, part, before, width = 760, end = folder === 'arcade' ? 0.5 : 0] = CARDS[id];
  const { targetId } = await ask('Target.createTarget', { url: 'about:blank', newWindow: true }), { sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true });
  const page = (method, params) => ask(method, params, sessionId);
  try {
    await page('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1.5, mobile: false });
    await page('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: mode }] });
    await page('Emulation.setFocusEmulationEnabled', { enabled: true });
    await page('Page.navigate', { url: `${SITE}/${folder}/${id}` });
    const { result, exceptionDetails } = await page('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
      while (document.readyState !== 'complete' || !location.href.startsWith('http')) await new Promise((r) => setTimeout(r, 50));
      ${HELPERS}
      document.querySelector('${part}').scrollIntoView({ block: 'center' });
      await wait(700);
      ${before}
      const b = document.querySelector('${part}').getBoundingClientRect(), high = Math.min(b.height, b.width * 9 / 16);
      return { x: b.x + scrollX, y: b.y + scrollY + (b.height - high) * ${end}, width: b.width, height: high, scale: 1 };
    })()` });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    const { data } = await page('Page.captureScreenshot', { clip: result.value, captureBeyondViewport: true });
    const paper = mode === 'dark' ? '#080c16' : '#f3f5f8';
    await sharp(Buffer.from(data, 'base64')).resize(800, 450, { fit: 'contain', background: paper }).webp({ quality: 82 }).toFile(`public/play/${id}-${mode}.webp`);
  } catch (e) { failed++; console.error(`${id}, ${mode}: ${e.message}`); }
  await ask('Target.closeTarget', { targetId });
}
// Four at a time, so the games still run at full speed.
const jobs = ids.flatMap((id) => [[id, 'light'], [id, 'dark']]);
await Promise.all([1, 2, 3, 4].map(async () => { for (let j; (j = jobs.shift()); ) await photograph(...j); }));
console.log(`${ids.length * 2 - failed} pictures saved in public/play/`);
const gone = new Promise((done) => run.once('exit', done));
await ask('Browser.close');
await gone;
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
process.exit(failed ? 1 : 0);
