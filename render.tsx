/** Render side of the build, bundled by `Bun.build` so CSS and font URLs match the browser bundle. */
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { renderToString } from "react-dom/server";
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
	return paths.length;
}

async function write(file: string, content: string): Promise<void> {
	await mkdir(dirname(file), { recursive: true });
	await Bun.write(file, content);
}
