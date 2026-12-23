import { type ReactElement, useLayoutEffect, useRef } from "react";
import { App } from "shelving/ui/app/App.js";
import { requireMeta } from "shelving/ui/misc/MetaContext.js";
import { Navigation } from "shelving/ui/router/Navigation.js";
import { Router } from "shelving/ui/router/Router.js";
import type { Routes } from "shelving/ui/router/Routes.js";
import type { PossibleMeta } from "shelving/ui/util/meta.js";
import type { AbsolutePath } from "shelving/util/path";
import { Dots } from "./components/Dots.js";
import { type Article, ContentContext, TAGS } from "./content.js";
import { ArticlePage } from "./pages/ArticlePage.js";
import { ArticlesPage } from "./pages/ArticlesPage.js";
import { HomePage } from "./pages/HomePage.js";
import { NotFoundPage } from "./pages/NotFoundPage.js";
import "./site.css";

const ROUTES: Routes = {
	"/": HomePage,
	"/article/{id}": ArticlePage,
	"/articles": ArticlesPage,
	"/articles/{tag}": ArticlesPage,
};

/** Every page path: the build writes one HTML file for each. */
export function getSitePaths(articles: readonly Article[]): readonly AbsolutePath[] {
	const tags = TAGS.filter(tag => articles.some(a => a.tag === tag));
	return ["/", "/articles", ...tags.map((tag): AbsolutePath => `/articles/${tag}`), ...articles.map(({ id }): AbsolutePath => `/article/${id}`)];
}

export interface SiteProps extends PossibleMeta {
	readonly articles: readonly Article[];
}

/**
 * The whole site as one React app: `render.tsx` renders it to static HTML, and `client.tsx` hydrates it.
 * - After hydration, shelving's `<Navigation>` swaps pages with no reload, inside a React transition.
 * - React turns each swap into a view transition: the receipt, the photo, the name, and each article's card and title
 *   have shared `<ViewTransition>` names, so they move and morph into their place on the next page (`site.css`, "View transitions").
 */
export function Site({ articles, ...meta }: SiteProps): ReactElement {
	return (
		<App {...meta}>
			<ContentContext value={articles}>
				<Navigation>
					<Dots />
					<main>
						<ScrollTop />
						<Router routes={ROUTES} fallback={<NotFoundPage />} />
					</main>
				</Navigation>
			</ContentContext>
		</App>
	);
}

/**
 * Scroll to the top for a new page (or to the heading in its `#hash`), or back to where it was for the browser's back and forward buttons.
 * - Runs in a layout effect, inside the transition, so the new page is already scrolled when the view transition starts.
 */
function ScrollTop(): null {
	const { url } = requireMeta();
	const positions = useRef(new Map<string, number>());
	const traversing = useRef(false);
	const first = useRef(true);

	useLayoutEffect(() => {
		const onScroll = () => positions.current.set(window.location.href, window.scrollY);
		const onPop = () => {
			traversing.current = true;
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("popstate", onPop);
		return () => {
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("popstate", onPop);
		};
	}, []);

	useLayoutEffect(() => {
		if (!url) return;
		if (first.current) {
			first.current = false;
			return;
		}
		// A link to a heading (`#slug`) scrolls to the heading, not the top.
		const target = !traversing.current && url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
		if (target) target.scrollIntoView();
		else window.scrollTo(0, traversing.current ? (positions.current.get(url.href) ?? 0) : 0);
		traversing.current = false;
	}, [url]);

	return null;
}
