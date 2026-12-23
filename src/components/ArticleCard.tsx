import { type CSSProperties, type ReactElement, ViewTransition } from "react";
import { type Article, formatDate, getRandom, getSeed } from "../content.js";
import { Stamp } from "./Stamp.js";

/**
 * One article on a small piece of dot grid card, with a shadow and a slight tilt.
 * - The card and the article page's sheet share a view transition name, so the card grows into the page.
 */
export function ArticleCard({ article, enter }: { readonly article: Article; readonly enter?: boolean }): ReactElement {
	const { id, title, tag, date, summary } = article;
	const tilt = (getRandom(getSeed(id))() * 3 - 1.5).toFixed(2);
	return (
		<a href={`/article/${id}`} className="card-link" data-enter={enter ? "wait" : undefined} style={{ "--tilt": `${tilt}deg` } as CSSProperties}>
			<ViewTransition name={`article-${id}`} share="morph">
				<article className="cardstock card">
					<p className="meta">
						<Stamp tag={tag} />
						<time dateTime={date}>{formatDate(date)}</time>
					</p>
					<ViewTransition name={`title-${id}`} share="morph">
						<h3 className="paint">{title}</h3>
					</ViewTransition>
					<p className="summary">{summary}</p>
				</article>
			</ViewTransition>
		</a>
	);
}
