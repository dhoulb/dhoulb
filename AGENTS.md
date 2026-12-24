# dhoulb.com

Personal site for Dave Houlbrooke. No framework: React pages rendered to static HTML by a small Bun script, the same way as the Trajectory marketing site (`trajectory-fit/trajectory`, `site/`). Uses [Shelving](https://github.com/dhoulb/shelving) for `<App>`, `<Navigation>`, `<Router>`, `<Page>` and `<Markup>`. Hosted on Cloudflare Workers (static assets).

## Commands

| Command          | Action                                                   |
| ---------------- | -------------------------------------------------------- |
| `bun install`    | Install dependencies                                     |
| `bun run dev`    | Build, serve at `localhost:4321`, rebuild on change      |
| `bun run build`  | Build the site to `./dist/`                              |
| `bun run check`  | Type check                                               |
| `bun run deploy` | Build and deploy to Cloudflare                           |

## How it's built

- `build.ts` reads `src/articles/*.md`, bundles `client.tsx` for the browser, bundles `render.tsx` for Bun, and renders every page.
- `/` is `dist/index.html`. `/article/{id}` is `dist/article/{id}.html`, `/articles` lists every article and `/articles/{tag}` each tag, all served with no trailing slash. Anything else gets `dist/404.html`.
- `/feed.xml` is a full-text RSS feed (`renderFeed()` in `render.tsx`), with absolute links. Every page links to it.
- Each article heading links to itself (`#slug`), so every section has its own address.
- Every page has all the articles as JSON in `<script id="site-articles">`. `client.tsx` hydrates with it, then shelving's `<Navigation>` swaps pages with no reload.
- `public/` is copied to `dist/` as it is.

## Articles

One Markdown file each in `src/articles/`. Front matter:

```
---
id: first-7a          # URL: /article/first-7a
title: Sent my first 7a
tag: Work             # Work, Wins, Thoughts, Experiments or Life
date: 2026-11-30
summary: One or two sentences for the card and under the title.
---
```

Images go in `src/articles/images/`, on a line of their own: `![Alt text](images/name.webp)`. The build copies them into `/_site/` with a hash in the name. An X post URL in the same syntax (`![Post text](https://x.com/name/status/123)`) shows the post and its video in a plain iframe, with no X script (`<PostEmbed>`); the feed gets a link instead.

Write every article with the `write-like-dave` skill (`.claude/skills/write-like-dave/SKILL.md`). Agreed wording rules go in that file.

## Design

- Background: orange dots on springs (`src/components/Dots.tsx`). They dodge the pointer, rock in a slow swell, and soft yellow ripples roll across by themselves. Hovering a link sends a ripple from the pointer.
- Home: a white receipt with torn top and bottom (`<Receipt>`, a seeded `clip-path`), then the latest articles on dot grid card (`.cardstock`).
- Article: a strip of receipt (`<Masthead>`), then the article on a big sheet of plain cotton paper (fine grain and a soft mottle, no dots, so the text stays calm), then more articles.
- Fonts: Bowlby One SC (all-caps headings), Space Mono (receipt print), Inter for body text. Inlined in the CSS.
- View transitions: React `<ViewTransition>` with shared names. The receipt, photo, name, and each article's card and title morph into place on the next page. See "View transitions" in `src/site.css`.

## Deploy

Cloudflare Workers Builds deploys on every push to `main`. Build command: `bun run build`. Deploy command: `bunx wrangler deploy`. Cloudflare uses bun because `bun.lock` is present.

## Workflow

Push straight to `main`. Do not open pull requests. Fast development matters more than review on this project. Every push to `main` deploys to dhoulb.com, so run `bun run build` before you push.
