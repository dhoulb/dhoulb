---
id: shelving-markup
title: Why I wrote my own Markdown parser
tag: Thoughts
date: 2026-11-12
summary: Writing a Markdown parser is a rite of passage. Mine also fixes the bits of Markdown I think are wrong.
---

Shelving has its own Markdown parser. This page is rendered with it. Four reasons why.

## 1. It's a rite of passage

Every developer writes a Markdown parser at some point. This is mine.

## 2. Strong isn't "double emphasis"

In Markdown, `*one star*` and `_underscores_` both mean italic, and bold is just _more_ italic. That never made sense to me.

![In Markdown, stars and underscores both mean italic, and bold is double emphasis. In Shelving, stars are always bold and underscores are always italic.](images/markup-emphasis.webp)

Stars are bold. Underscores are italic. That's it. It's how WhatsApp and Slack already work, so people type it without thinking.

## 3. Fewer dependencies

Markdown parsers are weirdly big, and lots of them bring dependencies of their own. Shelving's is a few small rules with no dependencies at all.

## 4. My own syntax

Each rule is a regular expression and a function that returns React elements. So adding new syntax is easy. In my projects a `#tag` becomes a link, and a tag on a line of its own becomes a card.

![A #tag in a sentence becomes a link. A #tag on its own line becomes a card.](images/markup-tags.webp)
