---
id: view-transitions
title: I'm a bit obsessed with view transitions
tag: Thoughts
date: 2026-12-20
summary: Recently been obsessed with view transitions. Loving the performance and the clean-ness of it.
---

My recent obsession is view transitions! I experimented with them on the Moneymatch platform, then bedded them really deeply into Trajectory's platform, which is built on Shelving.

Loving the performance, and the clean-ness of it.

![Trajectory's site on a phone. Each page slides in from the right, and slides back from the left when you go back.](images/view-transitions-trajectory.mp4)

This site uses them too. Click a card and it grows into the article.

![On this site, an article card grows into the full article, and the header shrinks into a strip at the top.](images/view-transitions-site.mp4)

The tabs in Trajectory were the hardest bit, so they got their own article: [Nativelike app tabs in a browser](/article/app-tabs).

## The Safari bug

iOS Safari has a bug: content that slid in doesn't slide out later.

When an element is only on one side of a transition (it enters, or it leaves), Safari also starts the animation on the missing image. Then it won't start an animation with the same name on that image again. So when the element later leaves for real, it doesn't slide out, it just disappears.

How to avoid it:

- Make a copy of each keyframe with its own name (we add `-only`), and use it with `:only-child` when the element is on one side only. A new name means Safari runs it.
- Put one `<ViewTransition>` around all your pages, not one inside each page. With one per page Safari loses the exit animation.
- If old content "echoes" on iOS, look for margins that change between pages (a `:first-child` rule is the usual one). `contain: paint` can fix it.
- Write `animation-name` and friends as longhands. Some build tools rename the name in a shorthand with a `var()` in it, and some don't.
