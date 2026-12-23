---
id: view-transitions
title: Obsessed with view transitions
tag: Thoughts
date: 2026-12-20
summary: Tried them on Moneymatch, then bedded them deep into Trajectory. Loving the performance and the clean-ness.
---

Recent obsession: view transitions! Experimented on the Moneymatch platform, then bedded them _really_ deeply into Trajectory, which is built on Shelving.

Loving the performance, and the clean-ness of it.

![Trajectory's site on a phone. Each page slides in from the right, and slides back from the left when you go back.](images/view-transitions-trajectory.mp4)

This site too. Click a card and it grows into the article.

![On this site, an article card grows into the full article, and the header shrinks into a strip at the top.](images/view-transitions-site.mp4)

Tabs were the hardest bit, so they got their own article: [Nativelike app tabs in a browser](/article/app-tabs).

## Safari bug

iOS Safari 26 has a bug, and [we filed it with WebKit](https://bugs.webkit.org/show_bug.cgi?id=332310).

Three panels, one class for both directions. 1 to 2 is fine. 2 to 3, panel 2 just vanishes. 3 to 1 doesn't slide at all. Chrome is fine throughout.

Looks like Safari runs the animation on the empty "old" image when something only enters, then won't run it again on that name. So when it leaves for real, nothing :'(

Avoiding it:

- Most sites: separate enter and exit classes. Fixes _everything_.
- A library with one class per slide (like Shelving): keep the plain rules, plus `:only-child` rules using copies of the keyframes under new names. `:only-child` rules alone aren't enough, content updates then crossfade.
