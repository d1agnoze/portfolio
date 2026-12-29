# vdac

Personal site and blog with a keyboard-friendly, terminal-flavoured design. Built with [Astro](https://astro.build) and shipped as a Docker image (`ghcr.io/d1agnoze/portfolio`), built from the `prod` branch.

## Develop

Needs Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev       # http://localhost:4321/
npm run build     # type-checks, then builds to dist/
npm run preview   # serves dist/
```

## Write a post

Add a Markdown (`.md`) or MDX (`.mdx`) file to `src/content/blog/`. The file name becomes the URL: `my-post.md` is served at `/blog/my-post/`.

```md
---
title: My post
description: One sentence for the post list, RSS and search results.
date: 2026-12-17
tags: [astro, go]
draft: true # optional: drafts show in dev only
---

Text goes here.
```

## Where things live

| path | what |
| --- | --- |
| `src/data/profile.ts` | name, bio, experience, skills, contact; the fetch card, `/now`, `/uses`, Last.fm and guestbook settings |
| `src/data/projects.ts` | projects |
| `src/data/reviews.ts` | AI-written reviews on the home page (logos: `src/lib/llm-logos.ts`) |
| `src/lib/sprites.ts` | the pixel drawing of each project on the home page (key = the slug in `projects.ts`) |
| `src/lib/tool-logos.ts` | the tool logos on the home page (files: `src/assets/tools/`) |
| `src/styles/global.css` | palette, type and every component style |
| `src/scripts/app.ts` | keyboard shortcuts, the search palette, code-block copy buttons |
| `src/scripts/console.ts` | the hidden console (press `` ` ``): commands live in the `commands` table |
| `src/scripts/machine/`, `src/components/Machine.astro` | the 3D computer behind the page (press `M`): Three.js, loaded on demand; the live page shows on its monitor |
| `src/scripts/fault.ts`, `src/components/Fault.astro` | the home page breaking off after Reviews until the loose parts are reseated or it is forced; once per browser session (to see it again, open a new tab) |
| `src/scripts/life.ts`, `sound.ts` | local clock, status and uptime in the sidebar, Last.fm, keyboard clicks |
| `src/components/Boot.astro` | the boot sequence on the home page (CRT mode only); any key or click skips it |
| `src/scripts/boot-log.ts` | plays the kernel log, for the boot sequence and for the 3D computer when it starts up |
| `src/lib/github.ts` | the GitHub activity graph: read from github.com at build time, then refreshed in the browser through github-contributions-api.jogruber.de (drawn by `src/lib/activity.ts`) |
| `src/pages/og/[...key].png.ts` | share images, drawn as SVG and rendered to PNG with sharp |
| `astro.config.mjs` | `site`: the domain used for canonical URLs, RSS and the sitemap |
