/**
 * Browser side of the build: hydrates the static HTML, so shelving's `<Navigation>` then swaps pages with no reload.
 * - Every page has all the articles as JSON in `<script id="site-articles">`, so it hydrates with no fetch.
 */
import { hydrateRoot } from "react-dom/client";
import type { Article } from "./src/content.js";
import { Site } from "./src/Site.js";

const json = document.getElementById("site-articles")?.textContent;
if (json) {
	const articles = JSON.parse(json) as Article[];
	hydrateRoot(document.body, <Site articles={articles} url={window.location.href} root={`${window.location.origin}/`} />);
}
