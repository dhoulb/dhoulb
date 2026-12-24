---
id: multi-semantic-release
title: multi-semantic-release
tag: Experiments
date: 2026-12-23
summary: an experiment in coordinated release of monorepos. proved it could be done. but should it?
---

i've always been a semantic-release fan, and for a while i was really into monorepos too.

multi-semantic-release was an experiment in coordinated release of monorepos.

the hard part: correctly bumping a maze of interconnected, interdependent releases, while sticking within the semantic-release plugin system.

proved it _could_ be done! but should it?... no.

after maintaining the project for a few years and dealing with weird edge case problems for a bunch of harebrained builders releasing their monorepos with my experimental package (labelled as such, mind), i conclude the entire mission is misguided. multiple packages that depend on each other _should not_ be released independently. instead my strong recommendation is: *release the lot together as a single named package!*

there are fundamental conceptual flaws in trying to coordinate the release of multiple packages that cannot be solved, and will inevitably result in a spiral of debugging and increasingly complex workarounds.

with everything as a single package:

- using named exports in `package.json` you can import just the bits you need.
- trust tree shaking. your package will always be efficiently sized anyway (even if you import from a single root barrel!)

in 2026 there's no downside to this approach. drop the complexity and keep your release pipeline _conceptually_ simple. this is also a good rule for life!

![Boris Cherny: the stupid thing wins](https://x.com/andrewmichaelio/status/2135803757414007091)

> Our life is frittered away by detail… Simplicity, simplicity, simplicity! I say, let your affairs be as two or three, and not a hundred or a thousand.
> — Henry David Thoreau, _Walden_ (1854)
