import type { ReactElement } from "react";
import { type ArticleKind, KIND_LABELS } from "../content.js";

/** A rubber stamp that says what kind of article it is. */
export function Stamp({ kind }: { readonly kind: ArticleKind }): ReactElement {
	return <span className={`stamp stamp-${kind}`}>{KIND_LABELS[kind]}</span>;
}
