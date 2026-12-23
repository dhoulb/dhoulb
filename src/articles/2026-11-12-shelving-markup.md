---
id: shelving-markup
title: A Markdown parser that fits in my head
kind: made
date: 2026-11-12
summary: Shelving's markup parser now renders straight to React elements, with rules you can add one at a time.
---

_Demo article. Real words coming soon._

I wanted Markdown in my apps without pulling in a big library, so Shelving has its own small parser.

## Why bother

- Each rule is a regular expression and a render function.
- It renders to React elements, not HTML strings, so there's nothing to sanitise.
- You can add a rule for anything: mentions, images, little badges.

```
const rules = [IMAGE_RULE, ...MARKUP_RULES];
```

This article is rendered with it.
