import { type ReactElement, ViewTransition } from "react";
import { Page } from "shelving/ui/page/Page.js";
import { ArticleCard } from "../components/ArticleCard.js";
import { Avatar } from "../components/Avatar.js";
import { Photos } from "../components/Photos.js";
import { Receipt } from "../components/Receipt.js";
import { useArticles } from "../content.js";
import { useEnter } from "../enter.js";

const LINKS = [
	{ label: "GitHub", href: "https://github.com/dhoulb" },
	{ label: "LinkedIn", href: "https://www.linkedin.com/in/dhoulb" },
	{ label: "Instagram", href: "https://www.instagram.com/dhoulb" },
];

/** MOCK-UP: placeholder posts until the real ones are collected from Instagram. */
const PHOTOS = [
	"2026-12-14",
	"2026-11-30",
	"2026-11-02",
	"2026-10-12",
	"2026-09-20",
	"2026-08-31",
	"2026-08-03",
	"2026-07-19",
].map(date => ({ href: "https://www.instagram.com/dhoulb", date, caption: "the caption from the insta post goes here" }));

/** The home page: my receipt in the middle, and the latest articles under it on pieces of dot grid card. */
export function HomePage(): ReactElement {
	const articles = useArticles();
	const latest = articles.slice(0, 6);
	useEnter();
	return (
		<Page title="Dave Houlbrooke" description="Dave Houlbrooke. Product engineering, climbing, design. Little wins and things I've made.">
			<div className="home">
				<ViewTransition name="receipt" share="morph">
					<Receipt seed="home" className="receipt-home" enter>
						<p className="receipt-line">
							<span>DHOULB.COM</span>
							<span>No. {String(articles.length).padStart(4, "0")}</span>
						</p>
						<Avatar />
						<ViewTransition name="name" share="morph">
							<h1 className="paint name">Dave Houlbrooke</h1>
						</ViewTransition>
						<p className="tagline">Product engineering, climbing, design.</p>
						<hr />
						<ul className="items">
							{LINKS.map(({ label, href }) => (
								<li key={href}>
									<a href={href} rel="me" draggable={false}>
										<span>{label}</span>
										<span className="leader" />
										<span aria-hidden="true">↗</span>
									</a>
								</li>
							))}
						</ul>
						<hr />
						<p className="receipt-line receipt-total">
							<span>Articles</span>
							<span>{articles.length}</span>
						</p>
						<p className="receipt-thanks">Thank you ❤</p>
						<div className="barcode" aria-hidden="true" />
					</Receipt>
				</ViewTransition>
				<ViewTransition enter="page-in" exit="page-out" default="none">
<section className="latest">
					<h2 className="paint">Latest</h2>
					<div className="cards">
						{latest.map(article => (
							<ArticleCard key={article.id} article={article} enter />
						))}
					</div>
					<p className="all-link">
						<a href="/articles" className="paint">
							All {articles.length} articles →
						</a>
					</p>
				</section>
</ViewTransition>
				<Photos photos={PHOTOS} />
			</div>
		</Page>
	);
}
