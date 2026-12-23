---
id: view-transitions
title: I'm a bit obsessed with view transitions
tag: Thoughts
date: 2026-12-20
summary: Smooth, fast page changes with almost no code. I tried them on Squared Money, then built them deep into Trajectory.
---

View transitions let the browser animate from one page to the next. You change the page, and the browser does the in-between. It's fast, and the code stays clean.

I first tried them on the Squared Money form, so each step slides into the next. Then I bedded them deep into Trajectory, which is built on my own library, Shelving.

![Trajectory's site on a phone. Each page slides in from the right, and slides back from the left when you go back.](images/view-transitions-trajectory.mp4)

This site uses them too. Click a card and it grows into the article.

![On this site, an article card grows into the full article, and the header shrinks into a strip at the top.](images/view-transitions-site.mp4)

## Tabs, like a real app

The hard part wasn't the animation. It was tabs.

On a phone, every tab keeps its own stack of pages. Go deep in one tab, switch away, come back, and you're where you left it. Back goes back within that tab.

On the web you also need the browser's back and forward buttons to just work. Those two ideas fight each other.

So I rewrote Shelving's navigation around the new _Navigation API_. Each tab gets its own stack. Back and forward slide the right way. And it still feels like a web page, not a trap.
