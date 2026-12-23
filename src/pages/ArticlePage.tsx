import { type ReactElement, ViewTransition } from "react";
import { Markup } from "shelving/ui/misc/Markup.js";
import { Page } from "shelving/ui/page/Page.js";
import { ArticleCard } from "../components/ArticleCard.js";
import { Masthead } from "../components/Masthead.js";
import { Stamp } from "../components/Stamp.js";
import { formatDate, useArticle, useArticles } from "../content.js";
import { NotFoundPage } from "./NotFoundPage.js";

/** One article at `/article/{id}`, on a big sheet of dot grid card, with a few more articles under it. */
export function ArticlePage({ id }: { readonly id?: string | undefined }): ReactElement {
	const article = useArticle(id);
	const more = useArticles()
		.filter(a => a.id !== id)
		.slice(0, 3);
	if (!article) return <NotFoundPage />;
	const { title, kind, date, summary, body } = article;
	return (
		<Page title={`${title} - Dave Houlbrooke`} description={summary}>
			<div className="article-page">
				<Masthead />
				<ViewTransition name={`article-${id}`} share="morph">
					<article className="cardstock sheet">
						<p className="meta">
							<Stamp kind={kind} />
							<time dateTime={date}>{formatDate(date)}</time>
						</p>
						<ViewTransition name={`title-${id}`} share="morph">
							<h1 className="paint">{title}</h1>
						</ViewTransition>
						<p className="lead">{summary}</p>
						<div className="prose">
							<Markup>{body}</Markup>
						</div>
					</article>
				</ViewTransition>
				{more.length > 0 && (
					<ViewTransition enter="page-in" exit="page-out" default="none">
<section className="latest">
						<h2 className="paint">More</h2>
						<div className="cards">
							{more.map(a => (
								<ArticleCard key={a.id} article={a} />
							))}
						</div>
					</section>
</ViewTransition>
				)}
			</div>
		</Page>
	);
}
