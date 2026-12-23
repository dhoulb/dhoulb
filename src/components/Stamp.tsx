import type { ReactElement } from "react";
import { type ArticleTag, TAG_LABELS } from "../content.js";

/** A rubber stamp with the article's tag. With `link`, it links to the tag's page (not on a card, which is a link already). */
export function Stamp({ tag, link = false }: { readonly tag: ArticleTag; readonly link?: boolean }): ReactElement {
	const className = `stamp stamp-${tag}`;
	return link ? (
		<a href={`/articles/${tag}`} className={className}>
			{TAG_LABELS[tag]}
		</a>
	) : (
		<span className={className}>{TAG_LABELS[tag]}</span>
	);
}
