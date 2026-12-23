---
id: shelving-cc
title: shelving.cc is live
tag: Work
date: 2026-11-11
summary: After completing and formalising my UI library, finally it was time to put that live. The docs site is built with the library itself.
---

After completing and formalising my UI library, finally it was time to put that live! [shelving.cc](https://shelving.cc/)

![The shelving.cc home page: a sidebar of every module and token, and the intro page.](images/shelving-cc-home.webp)

It's built with Shelving itself. It extracts the docs from the source, and it organises them.

I built something like this with Gatsby years ago, when that was good, but then Gatsby went away. I considered Astro, but honestly it's faster now to just do your own.

## What it does

- Server side rendering. Every page is rendered to static HTML at build time.
- Extracts docblocks from the source, and merges in a `.md` page for any token that needs more. A page for every module, component, function, class, type and constant.
- Organises it all by package, then by kind. A name in backticks links to its page by itself.
- Preview sites on every PR.
- A [playground](https://shelving.cc/playground/).
- [Instant search](https://shelving.cc/search/) for any component, function or constant.
- Guides.
- Gets packaged into the project, so the docs ship with the code.

![Typing "Stack" in the search box. Every matching component, type and guide shows up as you type.](images/shelving-cc-search.webp)

## Agent butter

- `llms.txt`, so an agent can find its way around, and `llms-full.txt` with every page in one file.
- An `.md` version of every page is hosted. Just add `.md` to the address.
- And the `.md` files are distributed with the package too (2,000 odd of them in `node_modules/shelving/docs`), so an agent in your project reads the docs for the exact version you've installed.

![shelving.cc/llms.txt: a short intro, then a list of every guide and module with a link to its Markdown.](images/shelving-cc-llms.webp)
