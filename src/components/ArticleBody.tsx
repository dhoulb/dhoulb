import type { ReactElement } from "react";
import { createBlockRegExp, createMarkupRule, MARKUP_RULES, type MarkupRules } from "shelving/markup";
import { Markup } from "shelving/ui/misc/Markup.js";

/** The Markdown body of an article, with images. */
export function ArticleBody({ children }: { readonly children: string }): ReactElement {
	return (
		<div className="prose">
			<Markup rules={ARTICLE_RULES}>{children}</Markup>
		</div>
	);
}

/**
 * An image or video on a line of its own: `![Alt text](images/name.webp)`, shown as a photo stuck onto the card.
 * - A `.mp4` plays muted on a loop, with the `.webp` of the same name as its poster.
 * - `build.ts` copies each image into `/_site/` and points the body at the copy.
 * - The alt text is also the caption. It runs before the link rule, so `[alt](src)` is not read as a link.
 */
const IMAGE_RULE = createMarkupRule(
	createBlockRegExp<{ alt: string; src: string }>(/!\[(?<alt>[^\]\n]*)\]\((?<src>[^)\s]+)\)/),
	(key, { alt, src }) => {
		const [path = "", query = ""] = src.split("?");
		const poster = new URLSearchParams(query).get("poster") ?? undefined;
		return (
			<figure key={key} className="photo">
				{path.endsWith(".mp4") ? (
					<video src={path} poster={poster} aria-label={alt} autoPlay muted loop playsInline preload="metadata" />
				) : (
					<img src={src} alt={alt} loading="lazy" />
				)}
			</figure>
		);
	},
	["block"],
	1,
);

const ARTICLE_RULES: MarkupRules = [IMAGE_RULE, ...MARKUP_RULES];
