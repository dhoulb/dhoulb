import type { ReactElement } from "react";
import { Page } from "shelving/ui/page/Page.js";
import { Masthead } from "../components/Masthead.js";

/** Any page that does not exist. Also written to `404.html`, which Cloudflare serves for unknown paths. */
export function NotFoundPage(): ReactElement {
	return (
		<Page title="Not found - Dave Houlbrooke" description="This page does not exist.">
			<div className="article-page">
				<Masthead />
				<article className="cardstock sheet not-found">
					<h1 className="paint">Not found</h1>
					<p className="lead">There's nothing here. Maybe it blew away.</p>
					<p>
						<a href="/" className="back">
							Go home
						</a>
					</p>
				</article>
			</div>
		</Page>
	);
}
