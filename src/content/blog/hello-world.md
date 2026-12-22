---
title: Rebuilding this site
description: Why the old fake terminal went away, and what replaced it.
date: 2026-12-17
tags: [astro, meta]
---

The first version of this site was a terminal you had to type into. It printed a few hundred lines of a real WSL kernel log, then dropped you at a prompt. It looked fun, but it hid everything behind commands. If you didn't know to type `display`, you saw nothing.

This version keeps the keyboard and drops the act. Every page is a normal page with normal links, and the shortcuts are there if you want them. The old terminal still boots at [/v1](/v1/), and its spirit lives on behind the <kbd>`</kbd> key.

## What changed

- **Real pages.** Home, blog, projects and about each have their own URL, so you can link to them and search engines can read them.
- **A blog.** Posts are Markdown files in the repo. Astro turns them into static pages, tag pages and an RSS feed.
- **Search.** Press <kbd>/</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd> anywhere to search posts, projects and pages.

## Keys

| key           | does                                   |
| ------------- | -------------------------------------- |
| `H B P A`     | go to home, blog, projects, about      |
| `J` / `K`     | move down or up a list, `Enter` opens  |
| `/` or `S`    | search                                 |
| `[` / `]`     | older or newer post                    |
| `1` to `4`    | open a link from the home page sidebar |

## How the shortcuts stay out of the way

Single-letter shortcuts are a problem the moment someone types into a text field. The handler ignores keys while an input has focus, and it ignores anything pressed with a modifier, so browser shortcuts keep working:

```ts
const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement &&
  (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (isTyping(e.target)) return;
  // ...
});
```

Links that have a shortcut carry a `data-hotkey` attribute. The handler finds the match and clicks it, so a shortcut does exactly what a click would.

## What's next

More posts, mostly about the things I build at work and on the side.
