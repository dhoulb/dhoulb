---
id: shelving-markup
title: Why I wrote my own Markdown parser
tag: Thoughts
date: 2026-11-12
summary: Writing your own Markdown parser is basically a rite of passage. Mine also fixes the bits of Markdown I disagree with.
---

Shelving has its own Markdown parser (this page is rendered with it!). Four reasons why.

## 1. It's a rite of passage

Every developer writes a Markdown parser at some point. This is mine.

## 2. Strong isn't "double emphasis"

In Markdown, `*one star*` and `_underscores_` both mean italic, and bold is just _more_ italic. I fundamentally disagree with that.

![In Markdown, stars and underscores both mean italic, and bold is double emphasis. In Shelving, stars are always bold and underscores are always italic.](images/markup-emphasis.webp)

Stars for bold, underscores for italic. Obvious. It's how WhatsApp and Slack already work, so people type it without thinking.

## 3. Fewer dependencies

Markdown parsers tend to be weirdly big, and lots of them bring dependencies of their own. Shelving's is a few small rules with none at all.

## 4. Custom syntax!

Each rule is a regular expression and a function that returns React elements, so adding new syntax is easy. In my projects a `#tag` becomes a link, or a card when it's on a line of its own.

![A #tag in a sentence becomes a link. A #tag on its own line becomes a card.](images/markup-tags.webp)
