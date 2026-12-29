# Portfolio

The personal site of Swayam Prakash Yadav: articles, projects, a résumé, working demos and a small arcade. Built with Astro 7, MDX and TypeScript. The output is plain static files.

## Run it

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm test         # the rules behind the demos and games
npm run build    # type-checks, then writes the site to dist/
```

## Before it goes live

- `astro.config.mjs`: set `site` to the real address.
- `src/site.ts`: add your email if you want it shown. It is left off for now.
- `src/pages/about.astro`: the text is a draft. Put it in your own words.
- `src/assets/profile.jpeg`: your photo. The build makes the dotted and colour versions from it. If you change it, adjust the crop in `src/pages/covers/portrait.png.ts` and `portrait-colour.jpg.ts`.
- `src/schemes.ts`: the site's colours (`BASE`, cobalt) and the extra colour schemes in the header. If you change `BASE`, change `src/styles/site.css` to match and run `npm run pictures`.
- `src/resume.ts`: check the grades, dates and project list. Lines marked `cv` or under `more` show only in the CV. The two downloads on the page are `public/swayam-prakash-yadav-cyber.pdf` and `public/swayam-prakash-yadav-sde.pdf`; replace those files to update them. `npm run pdf` prints the page itself to two other PDF files, which nothing links to. It uses the Chrome on your computer.
- Old links such as `/blog/plugit/` are now `/writing/plugit`. Add redirects at your host if the old address moves here.

## Where things are

| To change | Edit |
|---|---|
| Articles | `src/content/writing/`, one file each |
| Projects | `src/projects.ts` |
| Résumé and CV | `src/resume.ts` |
| Subjects and their cover patterns | `src/site.ts` |
| Menu | `src/layouts/Page.astro` |
| Colours | `src/styles/site.css` and `src/press/png.ts`, kept the same |
| Home page headlines | `src/pages/index.astro` |
| The moving picture | `src/elements/field.frag.ts` |
| Project screenshots and videos | `public/media/`, named in `src/projects.ts` |

## Write an article

Add a `.md` or `.mdx` file to `src/content/writing/`. Its name becomes the address.

```mdx
---
title: What a lease really promises
opening: One or two sentences. They appear on cards and in shared links.
published: 2027-01-15
subject: systems
topics: ["dhcp", "networking"]
---
```

`subject` is `ai`, `backend`, `security` or `systems`. Add `hidden: true` to keep a draft out of the build. In `.mdx` files, `<Aside>` puts a note beside the text and `<Maths tex="a^2" />` sets maths.

## Demos and games

- `src/content/demos/` holds the page for each demo. `src/components/` has its markup, and `src/elements/` or `src/demos/` its code.
- The 6502, regex and Grain code comes from your own repos: `6502`, `thompson` and `grain`.
- `src/games.ts` lists the games. Their rules are in `src/logic/`, without any drawing code, so they can be tested. Best scores stay in the player's browser.
- `npm run pictures` plays each demo and game in the Chrome on your computer and saves the pictures for their cards in `public/play/`. Add ids to redo only some: `npm run pictures -- worm parity`. Start the site with `npm run dev` first. A card with no picture shows a printed pattern.

## Comments

Articles have comments from [giscus](https://giscus.app), which is free and keeps them in this repo's GitHub Discussions, one thread per article. It needs the [giscus app](https://github.com/apps/giscus) installed on this repo. The ids are in `src/elements/comments.ts`. Renaming an article's file starts a new thread.

## The moving picture

The home page picture is drawn by a WebGL shader, so there is no video file behind it. It runs at about 30 frames a second, only while it is on screen, and prints bigger dots if a device struggles. People who ask their system for less motion get a still. Without WebGL the page prints a simpler picture instead.
