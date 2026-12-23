---
id: shelving-cc
title: shelving.cc is live
tag: Work
date: 2026-11-11
summary: UI library done and formalised, so finally time to put it live. Built with itself.
---

UI library completed and formalised, so finally time to put that live! [shelving.cc](https://shelving.cc/)

![The shelving.cc home page: a sidebar of every module and token, and the intro page.](images/shelving-cc-home.webp)

Built with Shelving _itself_. It extracts, it organises.

Built something like this with Gatsby years ago, when that was good, then Gatsby went away :') Considered Astro, but honestly it's faster now to just do your own.

## Does

- Server side rendering, every page to static HTML.
- Extracts docblocks, plus a `.md` page for anything that needs more. A page for every module, component, function, class, type and constant.
- Organises by package, then kind. Names in backticks link themselves.
- Preview sites on every PR.
- A [playground](https://shelving.cc/playground/).
- [Instant search](https://shelving.cc/search/) for any component, function or constant.
- Guides.
- Gets packaged into the project.

![Typing "Stack" in the search box. Every matching component, type and guide shows up as you type.](images/shelving-cc-search.webp)

## Agent butter

- `llms.txt`, plus `llms-full.txt` with every page in one file.
- An `.md` version of _every_ page. Just add `.md` to the address.
- The `.md` files ship in the package too (2,000 odd in `node_modules/shelving/docs`), so agents read docs for the exact version installed.

![shelving.cc/llms.txt: a short intro, then a list of every guide and module with a link to its Markdown.](images/shelving-cc-llms.webp)
