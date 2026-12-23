import { type ReactElement, ViewTransition } from "react";
import { Page } from "shelving/ui/page/Page.js";
import { ArticleCard } from "../components/ArticleCard.js";
import { Masthead } from "../components/Masthead.js";
import { type ArticleTag, TAG_LABELS, TAGS, useArticles } from "../content.js";
import { NotFoundPage } from "./NotFoundPage.js";

/**
 * Every article at `/articles`, or the articles with one tag at `/articles/{tag}`.
 * - A row of tag links at the top, so each tag has its own address. Only tags with articles are shown.
 */
export function ArticlesPage({ tag }: { readonly tag?: string | undefined }): ReactElement {
	const all = useArticles();
	const current = TAGS.find(t => t === tag);
	if (tag !== undefined && !current) return <NotFoundPage />;
	const articles = current ? all.filter(a => a.tag === current) : all;
	const used = TAGS.filter(t => all.some(a => a.tag === t));
	const title = current ? TAG_LABELS[current] : "Articles";
	return (
		<Page title={`${title} - Dave Houlbrooke`} description={current ? `Dave Houlbrooke's ${TAG_LABELS[current]} articles.` : "Every article by Dave Houlbrooke."}>
			<div className="article-page">
				<Masthead />
				<ViewTransition enter="page-in" exit="page-out" default="none">
					<section className="latest">
						<h1 className="paint">{title}</h1>
						<nav className="tags" aria-label="Tags">
							<TagLink tag={undefined} current={current} />
							{used.map(t => (
								<TagLink key={t} tag={t} current={current} />
							))}
						</nav>
						<div className="cards">
							{articles.map(article => (
								<ArticleCard key={article.id} article={article} />
							))}
						</div>
						<p className="feed-link">
							<a href="/feed.xml">RSS feed</a>
						</p>
					</section>
				</ViewTransition>
			</div>
		</Page>
	);
}

function TagLink({ tag, current }: { readonly tag: ArticleTag | undefined; readonly current: ArticleTag | undefined }): ReactElement {
	const selected = tag === current;
	return (
		<a href={tag ? `/articles/${tag}` : "/articles"} className={tag ? `stamp stamp-${tag}` : "stamp stamp-all"} aria-current={selected ? "page" : undefined}>
			{tag ? TAG_LABELS[tag] : "All"}
		</a>
	);
}
