import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { createHash } from 'node:crypto';
import { FIRST } from './src/first.js';

export default defineConfig({
  // Change this if the site moves to another address. Feeds, the sitemap and link previews use it.
  site: 'https://swayam.li',
  trailingSlash: 'never',
  integrations: [mdx()],
  // The content security policy, written into every built page. Astro adds the hash of each script it puts in a page.
  // It isn't applied in `npm run dev`, so try anything new with `npm run build` and `npm run preview`.
  security: {
    csp: {
      directives: ["default-src 'self'", "img-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self' https://cloudflareinsights.com", "frame-src 'self' https://giscus.app", "object-src 'none'", "base-uri 'self'", "form-action 'self'"],
      scriptDirective: {
        // The 6502 and regex demos are WebAssembly. Cloudflare adds its visitor-counting script to the live site. Comments come from giscus.
        resources: ["'self'", "'wasm-unsafe-eval'", 'https://static.cloudflareinsights.com', 'https://giscus.app'],
        hashes: [`sha256-${createHash('sha256').update(FIRST).digest('base64')}`],
      },
      styleDirective: { resources: ["'self'", "'unsafe-inline'", 'https://giscus.app'] }, // code colours and maths are inline styles
    },
  },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
      defaultColor: 'light-dark()',
    },
  },
});
