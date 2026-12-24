/** Render side of the build, bundled by `Bun.build` so CSS and font URLs match the browser bundle. */
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { ArticleBody } from "./src/components/ArticleBody.js";
import type { Article } from "./src/content.js";
import { ENTER_SCRIPT } from "./src/enter.js";
import { getSitePaths, Site } from "./src/Site.js";

/** JSON that is safe inside a `<script>` tag. */
function getScriptJSON(data: unknown): string {
	return JSON.stringify(data).replaceAll("<", "\\u003c");
}

/**
 * Render every page to static HTML in `outdir`, and `404.html` for anything else.
 * - `/` is `index.html`, and `/article/{id}` is `article/{id}.html`, which Cloudflare serves at `/article/{id}` with no trailing slash.
 */
export async function renderSite(articles: readonly Article[], root: URL, outdir: string, script: string, stylesheet: string): Promise<number> {
	const json = getScriptJSON(articles);
	const render = (path: string) =>
		`<!doctype html>${renderToString(
			<html lang="en">
				<head>
					<meta charSet="utf-8" />
					<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
					<meta name="color-scheme" content="dark" />
					<meta name="theme-color" content="#140b05" />
					<link rel="icon" href="/favicon.ico" sizes="48x48" />
					<link rel="icon" type="image/png" href="/favicon.png" />
					<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
					<link rel="alternate" type="application/rss+xml" title="Dave Houlbrooke" href="/feed.xml" />
					<script dangerouslySetInnerHTML={{ __html: ENTER_SCRIPT }} />
					<link rel="stylesheet" href={stylesheet} />
					<script type="application/json" id="site-articles" dangerouslySetInnerHTML={{ __html: json }} />
					<script type="module" src={script} async />
				</head>
				<body>
					<Site articles={articles} url={new URL(path, root).href} root={root.href} />
				</body>
			</html>,
		)}`;
	const paths = getSitePaths(articles);
	for (const path of paths) await write(join(outdir, path === "/" ? "index.html" : `${path}.html`), render(path));
	await write(join(outdir, "404.html"), render("/404"));
	await write(join(outdir, "feed.xml"), renderFeed(articles, root));
	return paths.length;
}

/** Escape text for XML. */
function escapeXML(text: string): string {
	return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/**
 * The full-text RSS feed at `/feed.xml`, newest first.
 * - Each item has the whole article as HTML in `content:encoded`, with every link, image and video made absolute, so it works in any reader.
 */
export function renderFeed(articles: readonly Article[], root: URL): string {
	const feed = new URL("/feed.xml", root).href;
	const items = articles.map(({ id, title, date, summary, body }) => {
		const link = new URL(`/article/${id}`, root).href;
		const html = renderToStaticMarkup(<ArticleBody>{body}</ArticleBody>)
			.replace(/<figure class="post-embed"><iframe[^>]*data-href="([^"]+)"[^>]*><\/iframe><\/figure>/g, '<p><a href="$1">Watch the video on X</a></p>')
			.replace(/(src|poster|href)="#/g, `$1="${link}#`)
			.replace(/(src|poster|href)="\//g, `$1="${root.origin}/`);
		return `<item>
<title>${escapeXML(title)}</title>
<link>${link}</link>
<guid isPermaLink="true">${link}</guid>
<pubDate>${new Date(`${date}T12:00:00Z`).toUTCString()}</pubDate>
<description>${escapeXML(summary)}</description>
<content:encoded><![CDATA[<p><em>${escapeXML(summary)}</em></p>${html.replaceAll("]]>", "]]]]><![CDATA[>")}]]></content:encoded>
</item>`;
	});
	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
<title>Dave Houlbrooke</title>
<link>${root.href}</link>
<description>Little wins and things I've made.</description>
<language>en-gb</language>
<atom:link href="${feed}" rel="self" type="application/rss+xml" />
${articles[0] ? `<lastBuildDate>${new Date(`${articles[0].date}T12:00:00Z`).toUTCString()}</lastBuildDate>\n` : ""}${items.join("\n")}
</channel>
</rss>
`;
}

async function write(file: string, content: string): Promise<void> {
	await mkdir(dirname(file), { recursive: true });
	await Bun.write(file, content);
}
