---
id: shelving-markup
title: Shelving Markdown parser
tag: Work
date: 2026-11-12
summary: writing your own Markdown parser is basically a rite of passage. here's why i did mine.
---

Shelving has its own Markdown parser (this page uses it!). why?

## 1. rite of passage

writing your own Markdown parser by hand is basically a rite of passage for developers.

## 2. strong isn't "double emphasis"

some things in Markdown i _fundamentally_ disagree with.

![In Markdown, stars and underscores both mean italic, and bold is double emphasis. In Shelving, stars are always bold and underscores are always italic.](images/markup-emphasis.webp)

stars for bold, underscores for italics. obvious, and how Markdown-ish things like WhatsApp work.

## 3. fewer deps

Markdown parsers tend to be weirdly big, and bring deps of their own. Shelving's needs nothing but React :o

## 4. custom syntax!

#tags become links, or even cards when they're on a line on their own.

![A #tag in a sentence becomes a link. A #tag on its own line becomes a card.](images/markup-tags.webp)
