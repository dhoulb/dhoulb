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

iOS Safari 26 has a bug, and [we filed it with WebKit](https://bugs.webkit.org/show_bug.cgi?id=332310).

Three panels sliding with one class for both directions. 1 to 2 is fine. 2 to 3, panel 2 just vanishes with no slide. 3 to 1 doesn't slide at all. Chrome is right the whole way.

It looks like Safari runs the animation on the empty "old" image when something only enters, then won't run the same animation on that name again. So later, when it leaves for real, nothing happens.

How to avoid it:

- Simplest, for most sites: use separate enter and exit classes. That fixes everything.
- If you're a library with one class per slide (like Shelving): keep the plain rules, and add `:only-child` rules that use copies of the keyframes under new names. Only the `:only-child` rules isn't enough, as content updates then crossfade.
