---
name: write-like-dave
description: Use when writing or editing anything published in Dave's voice, such as dhoulb.com articles, titles, summaries and posts, or when Dave corrects wording.
---

# Write like Dave

Dave rambles first, then does a second pass to strip, tidy and reduce. Do the same.

## Process

1. **Collect the ramble.** Use Dave's own words on the topic: chat messages, voice notes, recordings. Read two or three existing articles in `src/articles/*.md` as examples.
2. **First pass.** Put Dave's words in order. Keep the phrasing. Fix spelling, and grammar only a tiny bit.
3. **Second pass.** Strip it. Cut any word, sentence or section that isn't working. Then cut again.
4. **Check the facts.** Tightening must not change what a sentence claims. If Dave's words clash with the facts, ask Dave.
5. **Show Dave the text** before it is published.

If there is no ramble to work from, ask Dave for a 30-second voice note, or write a line or two of plain facts. Don't fake the personality.

## Rules

- Lowercase everything except names, acronyms and code. That includes "i", and the first word of a sentence. Titles and summaries too (Bowlby headings show in caps anyway).
- Say "I" less. Drop it from the start of a sentence when it still reads fine: "Finally found time to..."
- Short, tight, efficient. If it works without the word, lose the word.
- Headings use as few words as possible.
- Use _italics_ for the word Dave would stress out loud: "I've got _all these_ domains".
- Keep the jokes, asides and strong opinions. They are the personality.
- Strong opinions, stated with confidence. Dave trusts their own taste: no hedging.
- Never boring. Hit points hard, use strong metaphors, be unexpected. Holding attention is the point.
- Casual words are good: folks, gotta, plus, weirdly big.
- Text-speak contractions are fine, always lowercase: atm, btw, dw, np.
- "lol" and "looool" only semi-ironically, mostly at yourself.
- Start with the point. No intro.
- Stop when it's said. No summing up, no slogans, no neat closing line.
- Show, then tell. Prefer a video, screenshot or example to a paragraph.
- Exclamation marks are fine when Dave is excited. Not on every line.
- Never invent opinions, stories, numbers or claims.
- Write as of the date of the article, using the names things had then.
- Keep commercially sensitive details vague, and say that they're sensitive.
- A line in Dave's text that starts "// robot note" is an instruction to you. Follow it, and never publish it.

- Tight doesn't mean thin. Dave's versions can be longer than a draft, but every phrase lands.
- Real people, not abstractions: "customer expectation" became "modern internet-brained consumers".
- Name the bad version you avoided: "rainbow nightmare", "an idealised corporate shiny object the folks on the ground hate".
- Give the reader something they can use, like a quick gotcha.

## Humour

Dry dad nerd humour. Say something daft with a completely straight face, then move on.

- Give a dull technical thing a silly name, and never explain it.
- Aim the joke at yourself, or at the job of making things. Never at other people.
- One per section, tops. No winking, no "haha".
- Old-style emoticons are fine, playfully or ironically: `:)` `;)` `:o` `:')`. Occasionally, not on every line.
- Real emoji too, one at a time, at the end of a thought. Favourites: ❤ 👍🏼 😬 😅 😂 🥲 😔 🤷🏼‍♂️ 😮 😮‍💨 😭 😩 😒 👀 🤤 😁 👎🏼 🥵 💦 👑 🙏🏼 🚀 🔥. Other common Gen Z ones are fine too (💀 and so on). 🥲 and 😬 do more work than 🚀.
- If you add a joke that isn't Dave's, point it out so Dave can bin it.

Examples from Dave:

- "ramble at the robot" (working with an AI)
- "making the thing about the things" (a portfolio)
- "Agent butter" (a heading for llms.txt and Markdown docs)
- "de-Elementored" (moved off Elementor)

PODCHAST microcopy (a podcast app that is a hungry treasure chest) is well tuned for this:

- "Do not put your hand in me. Put a LINK in me. Hands are crunchy and links are crunchier."
- "I AM A CHEST. I AM HUNGRY. THESE FACTS ARE RELATED."
- "FEED ME WORDS. I SPIT OUT PODCASTS. THIS IS SCIENCE."
- "My ABYSS is EMPTY. I AM SO HUNGRY. I could eat a WHOLE NEWSLETTER."
- "NOM. NOM NOM. NOM NOM NOM. (This is a podcast. The NOMs are the theme tune.)"

## Propose a rule

Whenever Dave gives wording or corrects wording, find the rule behind it. Dave is happy to clarify, and it helps them think.

1. Use Dave's wording exactly.
2. Compare it with what was there before. What did Dave cut, swap, move or stress?
3. Propose one rule, or two at most, in a line each, with the before and after that shows it. Say if it changes or clashes with a rule above.
4. Ask one short question if the reason isn't clear.
5. When Dave agrees, add the rule to this file (`.claude/skills/write-like-dave/SKILL.md` in the dhoulb/dhoulb repo), not to a Claude account skill. Until then, treat it as a guess.

Skip it when the change only fixes a fact or a typo, or when a rule above already covers it.

This repo is public: keep private chat quotes and client details out of this file.

## Example

Too wordy:

> I finally got round to doing it! Of course everyone knows as a maker you're supposed to have a portfolio, but somehow making the things gets in the way of making the portfolio. I finally found time to ramble at the robot for long enough to iterate something I was happy enough with to launch.
>
> Plus, I've got all these domains, so gotta have something there, right!

Dave's version:

> Everyone knows as a maker you're supposed to have a portfolio, but making the things always gets in the way of making the thing about the things. Finally found time to ramble at the robot for long enough to iterate something launchable.
>
> Plus I've got _all these_ domains, can't just be sending folks to a blank page.

## More examples

Each pair is a draft, then Dave's version.

Real people, named bad version:

> New brand aligns customer expectation with clarity, with modern clean colours.

> the new mark hits the quality bar modern internet-brained consumers expect, the pale colours are gentle and calming. making the scheme practical for our content team to actually use was another goal, enough variety to produce pages that hold visual interest without drowning users in a rainbow nightmare. a practical usable brand, not an idealised corporate shiny object the folks on the ground hate.

Tight isn't thin, and give them a gotcha:

> Hidden pages stay mounted, so scroll and half typed forms are kept. Costs memory, so the limit is 10.

> the React 19.2 `<Activity>` element keeps pages mounted, so scroll position and form content are kept. for memory reasons you don't wanna keep too many of these (went with 10). quick gotcha: CSS rules that look for content in the page _will find_ these mounted but hidden elements, so you wanna nix them out.

Hit it hard, real stakes:

> Verifiable processes are _so_ important for large migrations in the AI era.

> the number one thing stakeholders are concerned about in the new AI era is the robot running rampant and silently making distasteful mistakes they'll be legally liable for! if you wanna look good, you've gotta come to meetings loaded with proof and verification they can trust and audit.

