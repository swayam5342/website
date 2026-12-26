// Prints /resume/ and its CV view to the two PDF files in public/. Needs Chrome or Chromium; set CHROME if it isn't found.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { once } from 'node:events';
import { preview } from 'astro';

const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME to its path.');

const server = await preview({ logLevel: 'error' });
let failed = false;
for (const [name, hash] of [['resume', ''], ['cv', '#cv']]) {
  const out = `public/swayam-prakash-yadav-${name}.pdf`;
  const run = spawn(chrome, ['--headless', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), '--no-pdf-header-footer', '--virtual-time-budget=4000', `--print-to-pdf=${out}`, `http://localhost:${server.port}/resume/${hash}`], { stdio: 'ignore' });
  const [code] = await once(run, 'exit');
  if (code === 0) console.log(out); else { failed = true; console.error(`Could not print ${out}`); }
}
await server.stop();
process.exit(failed ? 1 : 0);
