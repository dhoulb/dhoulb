---
id: shelving-markup
title: Shelving Markdown parser
tag: Work
date: 2026-11-12
summary: Writing your own Markdown parser by hand is basically a rite of passage for developers. Here's why I wrote mine.
---

Shelving has its own Markdown parser (this page is rendered with it!). Why?

## 1. It's a rite of passage

Writing your own Markdown parser by hand is basically a rite of passage for developers.

## 2. Strong isn't "double emphasis"

There are things I fundamentally disagree with in Markdown. Strong isn't "double emphasis".

![In Markdown, stars and underscores both mean italic, and bold is double emphasis. In Shelving, stars are always bold and underscores are always italic.](images/markup-emphasis.webp)

Reserve stars for bold and underscores for italics. Which is obvious, and how Markdown-ish inspired systems like WhatsApp work.

## 3. Fewer dependencies

It's nice to reduce external dependencies in a project, and Markdown parsers tend to be weirdly big and include deps of their own.

## 4. Custom syntax!

It's nice to be able to implement custom syntax! I use this on projects to enhance #tags into links, or even cards when they appear on a line on their own.

![A #tag in a sentence becomes a link. A #tag on its own line becomes a card.](images/markup-tags.webp)
