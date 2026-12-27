# swayam.li portfolio

Astro 7, MDX and TypeScript, built to static files. `README.md` says where everything is and how to add articles, demos and games. This file covers what the code doesn't show.

## State (26 Dec 2026)

- This site replaced the old Next.js one in commit `a72bbb0`. The old site is at `87997fb`.
- It was built in `Downloads/portfolio`, which is retired. Work here.
- Pushing to `main` deploys to production on Vercel straight away. Other branches get a preview that needs a Vercel login.
- `swayam.li` forwards to `www.swayam.li`, but `site` in `astro.config.mjs`, the sitemap and previews use `https://swayam.li`.
- `vercel.json` sets the framework, the security headers and the redirects from the old site's addresses. The Content Security Policy is in `astro.config.mjs` instead, and only applies to a build, not `npm run dev`. The theme script that runs first is `src/first.js`, allowed by its hash.
- The blog, blog.swayam.li, is a separate repo in `../swayam-blog`.

## Checks

`npm test` for the rules and 6502 programs, `npm run build` for types and the build.

## Choices to keep

- Addresses have no slash at the end. `trailingSlash` in `astro.config.mjs` and `vercel.json` must agree; Vercel forwards old addresses that have one.
- Pages use the full width. Articles have a wide reading column.
- Tributary is second in both the projects and the résumé.
- Projects has no filter bar. Clicking a label on a project card (Go, for example) filters the list. The home page cards link to `/projects#show=<label>`.
- Cobalt is the default colour scheme: `BASE` in `src/schemes.ts`, with the same values in `src/styles/site.css`. The first design's pink is the Magenta scheme.
- Colour schemes live inside the light/dark menu in the header (`src/schemes.ts`). Every scheme needs light and dark colours, and a test checks their contrast. `data-theme` holds light or dark and `data-scheme` the scheme.
- Only `.colours [data-pick]` buttons change the scheme. Other pages use `data-pick` for their own filters.
- The hero shader samples `public/media/ink.webp` and prints dots about one CSS pixel wide.
- `Sky.astro` is the moving strip on About (ink), Projects and the 404 page (clouds). Demos and Arcade have their own moving picture, Writing's stays still, and articles and the résumé have none.
- `public/media/sky.webp` is a grey map for the shader: cloud is dark, sky is light, and it repeats sideways.
- `SITE.email` is empty on purpose. The two résumé PDFs do show contact details, which was agreed.
- Résumé downloads are two hand-made PDFs, `-cyber.pdf` and `-sde.pdf`. Each certificate opens its PDF in `public/pdf/`, with the issuer's Verify link beside it.
- Keep robots.txt, sitemap.xml, llms.txt and the 404 page up to date when pages change. The first three are generated in `src/pages/`.

## Arcade

- Hot Path, Tunnel and Fragment share `src/games/stage.ts` (loop, keys, touch, dot size, scores) and `src/components/BigGame.astro` (frame and score line).
- Every game has a full screen button from `src/elements/full.ts`, also on the F key. Phones without the Fullscreen API get the `.filled` class instead.
- Card pictures are in `public/play/`, a light and a dark one each, made by `npm run pictures`. They stay cobalt in every scheme.
- Don't name a component `Fragment`: Astro uses that name for `<>`.

## 6502 demo

- Code is in `src/demos/cpu/`, markup in `src/components/Machine.astro`, text in `src/content/demos/cpu.mdx`.
- The WebAssembly emulator comes from the `6502` repo and has no screen. The page draws one by reading RAM: 256 by 256 pixels, `$4000` to `$7FFF`, 2 bits a pixel, 64 bytes a row, leftmost pixel in the top bits (`screen.ts`).
- Screen programs: triangle, weave, draw and snake. Snake is steered with W, A, S and D, at 1 MHz.
- The blog has its own copy of `screen.ts`, the assembler and the `.asm` files. Copy changes across by hand.

## Open

- The résumé PDFs still link an old LinkedIn address. The right one is `linkedin.com/in/swayam5342`. They need exporting again, perhaps with Tributary added.
- `public/swayam-prakash-yadav-resume.pdf` and `-cv.pdf` are not linked from anywhere. Ask before deleting them.
- The AWS certificate shows only "2026", because `10/08/2026` could be October or August.
- The old `/speed` page has no redirect.
- Snake has no touch buttons, and phones haven't been tried.
