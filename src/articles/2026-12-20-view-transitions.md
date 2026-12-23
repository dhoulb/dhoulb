---
id: view-transitions
title: obsessed with view transitions
tag: Thoughts
date: 2026-12-20
summary: tried them on Moneymatch, then bedded them deep into Trajectory. loving the performance and the clean-ness.
---

recent obsession: view transitions! experimented on the Moneymatch platform, then bedded them _really_ deeply into Trajectory, which is built on Shelving.

loving the performance, and the clean-ness of it 🔥

![Trajectory's site on a phone. Each page slides in from the right, and slides back from the left when you go back.](images/view-transitions-trajectory.mp4)

this site too. click a card and it grows into the article.

![On this site, an article card grows into the full article, and the header shrinks into a strip at the top.](images/view-transitions-site.mp4)

tabs were the hardest bit, so they got their own article: [nativelike app tabs in a browser](/article/app-tabs).

## Safari bug

iOS Safari 26 has a bug, and [we filed it with WebKit](https://bugs.webkit.org/show_bug.cgi?id=332310).

three panels, one class for both directions. 1 to 2 is fine. 2 to 3, panel 2 just vanishes. 3 to 1 doesn't slide at all. Chrome is fine throughout.

looks like Safari runs the animation on the empty "old" image when something only enters, then won't run it again on that name. so when it leaves for real, nothing :'(

avoiding it:

- most sites: separate enter and exit classes. fixes _everything_.
- a library with one class per slide (like Shelving): keep the plain rules, plus `:only-child` rules using copies of the keyframes under new names. `:only-child` rules alone aren't enough, content updates then crossfade.
