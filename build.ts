/**
 * Build the site into `dist/` with no framework, the same way as the Trajectory marketing site.
 * 1. Read the articles in `src/articles/*.md` (front matter and a Markdown body).
 * 2. Bundle `client.tsx` for the browser: one script and one stylesheet (fonts inlined), with hashed names in `/_site/`.
 * 3. Bundle `render.tsx` for Bun, and render every page to static HTML with React.
 * 4. Copy `public/` as it is.
 */
import { cp, mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { type Article, type ArticleTag, TAGS } from "./src/content.js";

const ROOT = import.meta.dir;
const OUT = join(ROOT, "dist");
const ASSETS = "_site";

interface RenderModule {
	readonly renderSite: (
		articles: readonly Article[],
		root: URL,
		outdir: string,
		script: string,
		stylesheet: string,
	) => Promise<number>;
}

export async function buildSite(outdir = OUT, root = new URL("https://dhoulb.com/")): Promise<void> {
	const start = performance.now();
	await rm(outdir, { recursive: true, force: true });
	await mkdir(join(outdir, ASSETS), { recursive: true });
	await cp(join(ROOT, "public"), outdir, { recursive: true });

	const articles = await Promise.all((await readArticles()).map(async a => ({ ...a, body: await buildImages(a.body, outdir) })));

	const temp = await mkdtemp(join(tmpdir(), "site-"));
	try {
		const options = {
			outdir: temp,
			publicPath: "/",
			naming: { entry: `${ASSETS}/[name]-[hash].[ext]`, chunk: `${ASSETS}/[name]-[hash].[ext]`, asset: `${ASSETS}/[name]-[hash].[ext]` },
			define: { "process.env.NODE_ENV": JSON.stringify("production") },
		} as const;

		const browser = await Bun.build({ ...options, entrypoints: [join(ROOT, "client.tsx")], target: "browser", minify: true });
		if (!browser.success) throw new AggregateError(browser.logs, "Build: browser bundle failed");
		let script = "";
		let stylesheet = "";
		for (const output of browser.outputs) {
			const path = `/${ASSETS}/${basename(output.path)}`;
			await Bun.write(join(outdir, path), Bun.file(output.path));
			if (output.kind === "entry-point" && path.endsWith(".js")) script = path;
			if (path.endsWith(".css")) stylesheet = path;
		}
		if (!script || !stylesheet) throw new Error("Build: the browser bundle has no script or no stylesheet");

		const render = await Bun.build({ ...options, outdir: join(temp, "render"), entrypoints: [join(ROOT, "render.tsx")], target: "bun" });
		if (!render.success) throw new AggregateError(render.logs, "Build: render bundle failed");
		const entry = render.outputs.find(o => o.kind === "entry-point");
		if (!entry) throw new Error("Build: the render bundle has no entry");
		const { renderSite } = (await import(`${entry.path}?${Date.now()}`)) as RenderModule;
		const pages = await renderSite(articles, root, outdir, script, stylesheet);
		console.debug(`Build: ${pages} pages in ${Math.round(performance.now() - start)} ms`);
	} finally {
		await rm(temp, { recursive: true, force: true });
	}
}

/**
 * Read `src/articles/*.md`, newest first.
 * - Front matter needs `id` (the URL: `/article/{id}`), `title`, `tag` (`Work`, `Wins`, `Thoughts`, `Experiments` or `Life`), `date` (`YYYY-MM-DD`) and `summary`.
 */
async function readArticles(): Promise<Article[]> {
	const dir = join(ROOT, "src/articles");
	const files = (await readdir(dir)).filter(f => f.endsWith(".md"));
	const articles = await Promise.all(
		files.map(async (file): Promise<Article> => {
			const text = await Bun.file(join(dir, file)).text();
			const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
			if (!match) throw new Error(`Build: ${file} has no front matter`);
			const meta = Bun.YAML.parse(match[1] ?? "") as Record<string, unknown>;
			const get = (field: string): string => {
				const value = meta[field];
				if (value instanceof Date) return value.toISOString().slice(0, 10);
				if (typeof value !== "string" && typeof value !== "number") throw new Error(`Build: ${file} needs "${field}" in its front matter`);
				return String(value);
			};
			const tag = get("tag").toLowerCase() as ArticleTag;
			if (!TAGS.includes(tag)) throw new Error(`Build: ${file} has tag "${tag}", which must be one of ${TAGS.join(", ")}`);
			const date = get("date");
			if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Build: ${file} has date "${date}", which must be YYYY-MM-DD`);
			return { id: get("id"), title: get("title"), tag, date, summary: get("summary"), body: (match[2] ?? "").trim() };
		}),
	);
	const ids = new Set<string>();
	for (const { id } of articles) {
		if (ids.has(id)) throw new Error(`Build: two articles have the id "${id}"`);
		ids.add(id);
	}
	return articles.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Copy each image or video an article names with a relative path (`![Alt](images/name.webp)`) into `/_site/` with a hash in its
 * name, and point the body at the copy. The path is relative to `src/articles/`, so images show on GitHub too.
 */
async function buildImages(body: string, outdir: string): Promise<string> {
	let result = body;
	for (const [, src] of body.matchAll(/!\[[^\]\n]*\]\(([^)\s]+)\)/g)) {
		if (!src || /^[a-z]+:|^\//.test(src)) continue;
		const file = Bun.file(join(ROOT, "src/articles", src));
		if (!(await file.exists())) throw new Error(`Build: image ${src} does not exist`);
		let out = await copyAsset(file, outdir);
		// A video needs a poster: the image next to it with the same name (`clip.mp4` and `clip.webp`).
		if (src.endsWith(".mp4")) {
			const poster = Bun.file(join(ROOT, "src/articles", src.replace(/\.mp4$/, ".webp")));
			if (!(await poster.exists())) throw new Error(`Build: video ${src} needs a poster image with the same name, ending .webp`);
			out += `?poster=${await copyAsset(poster, outdir)}`;
		}
		result = result.replaceAll(`](${src})`, `](${out})`);
	}
	return result;
}

/** Copy a file into `/_site/` with a hash of its bytes in its name, and return its path. */
async function copyAsset(file: ReturnType<typeof Bun.file>, outdir: string): Promise<string> {
	const bytes = await file.bytes();
	const out = `/${ASSETS}/${basename(file.name ?? "asset").replace(/(\.\w+)$/, `-${Bun.hash(bytes).toString(36)}$1`)}`;
	await Bun.write(join(outdir, out), bytes);
	return out;
}

if (import.meta.main) await buildSite();
