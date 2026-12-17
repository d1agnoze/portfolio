# vdac

Personal site and blog with a keyboard-friendly, terminal-flavoured design. Built with [Astro](https://astro.build) and deployed to GitHub Pages from the `prod` branch.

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
| `src/data/profile.ts` | name, experience, education, skills, contact |
| `src/data/projects.ts` | projects |
| `src/data/reviews.ts` | AI-written reviews on the home page (logos: `src/lib/llm-logos.ts`) |
| `src/styles/global.css` | palette, type and every component style |
| `src/scripts/app.ts` | keyboard shortcuts, the search palette, code-block copy buttons |
| `astro.config.mjs` | `site`: the domain used for canonical URLs, RSS and the sitemap |
