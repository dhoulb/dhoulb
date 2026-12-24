import type { ReactElement } from "react";
import {
	createBlockRegExp,
	createLineRegExp,
	createMarkupRule,
	LINE_CONTENT_REGEXP,
	LINE_SPACE_REGEXP,
	MARKUP_RULES,
	type MarkupRules,
} from "shelving/markup";
import { getSlug } from "shelving/util/string";
import { getPostID, PostEmbed } from "./PostEmbed.js";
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
 * - An X post URL (`https://x.com/name/status/123`) shows the post, with its video, in a plain iframe (`<PostEmbed>`).
 * - `build.ts` copies each image into `/_site/` and points the body at the copy.
 * - The alt text is also the caption. It runs before the link rule, so `[alt](src)` is not read as a link.
 */
const IMAGE_RULE = createMarkupRule(
	createBlockRegExp<{ alt: string; src: string }>(/!\[(?<alt>[^\]\n]*)\]\((?<src>[^)\s]+)\)/),
	(key, { alt, src }) => {
		const post = getPostID(src);
		if (post) return <PostEmbed key={key} id={post} url={src} title={alt} />;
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

/**
 * A heading, like shelving's own, with its text as a link to itself (`#slug`), so every section has an address to share.
 * - Runs before shelving's heading rule, so it wins.
 */
const ANCHOR_HEADING_RULE = createMarkupRule(
	createLineRegExp<{ prefix: string; heading?: string }>(`(?<prefix>#{1,6})(?:${LINE_SPACE_REGEXP}+(?<heading>${LINE_CONTENT_REGEXP}))?`),
	(key, { prefix, heading = "" }, parser) => {
		const Heading = `h${prefix.length}` as "h2";
		const title = heading.trim();
		const id = getSlug(title);
		const children = parser.parse(title, "inline");
		return (
			<Heading key={key} id={id}>
				{id ? (
					<a href={`#${id}`} className="anchor">
						{children}
					</a>
				) : (
					children
				)}
			</Heading>
		);
	},
	["block"],
	1,
);

const ARTICLE_RULES: MarkupRules = [IMAGE_RULE, ANCHOR_HEADING_RULE, ...MARKUP_RULES];
