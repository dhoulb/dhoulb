import type { ReactElement } from "react";
import { type ArticleTag, TAG_LABELS } from "../content.js";

/** A rubber stamp with the article's tag. */
export function Stamp({ tag }: { readonly tag: ArticleTag }): ReactElement {
	return <span className={`stamp stamp-${tag}`}>{TAG_LABELS[tag]}</span>;
}
