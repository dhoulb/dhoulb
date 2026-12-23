---
id: shelving-cc
title: shelving.cc is live
tag: Work
date: 2026-11-11
summary: UI library done and formalised, so finally time to put it live. built with itself.
---

UI library completed and formalised, so finally time to put that live! [shelving.cc](https://shelving.cc/)

![The shelving.cc home page: a sidebar of every module and token, and the intro page.](images/shelving-cc-home.webp)

built with Shelving _itself_. it extracts, it organises.

built something like this with Gatsby years ago, when that was good, then Gatsby went away 🥲 considered Astro, but honestly it's faster atm to just do your own.

## does

- server side rendering, every page to static HTML.
- extracts docblocks, plus a `.md` page for anything that needs more. a page for every module, component, function, class, type and constant.
- organises by package, then kind. names in backticks link themselves.
- preview sites on every PR.
- a [playground](https://shelving.cc/playground/).
- [instant search](https://shelving.cc/search/) for any component, function or constant.
- guides.
- gets packaged into the project.

![Typing "Stack" in the search box. Every matching component, type and guide shows up as you type.](images/shelving-cc-search.webp)

## agent butter

- `llms.txt`, plus `llms-full.txt` with every page in one file.
- an `.md` version of _every_ page. just add `.md` to the address.
- the `.md` files ship in the package too (2,000 odd in `node_modules/shelving/docs`), so agents read docs for the exact version installed.

![shelving.cc/llms.txt: a short intro, then a list of every guide and module with a link to its Markdown.](images/shelving-cc-llms.webp)
