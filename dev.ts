/**
 * Dev server: build the site, serve `dist/` like Cloudflare does, and build again when a file changes.
 * - Run with `bun run dev`. Serves at `PORT` (default 4321).
 */
import { watch } from "node:fs";
import { join } from "node:path";
import { buildSite } from "./build.js";

const OUT = join(import.meta.dir, "dist");
const PORT = Number(process.env.PORT ?? 4321);
const ROOT = new URL(`http://localhost:${PORT}/`);

await buildSite(OUT, ROOT);

const server = Bun.serve({
	port: PORT,
	async fetch(request) {
		const { pathname } = new URL(request.url);
		for (const path of [join(OUT, pathname), join(OUT, `${pathname}.html`), join(OUT, pathname, "index.html")]) {
			const file = Bun.file(path);
			if ((await file.exists()) && (await file.stat()).isFile()) return new Response(file);
		}
		return new Response(Bun.file(join(OUT, "404.html")), { status: 404, headers: { "Content-Type": "text/html" } });
	},
});
console.debug(`Site: serving at ${server.url.href}`);

// One build at a time: a build deletes `dist/` first, so two at once break each other.
let timer: Timer | undefined;
let building = false;
let again = false;
async function rebuild(): Promise<void> {
	if (building) {
		again = true;
		return;
	}
	building = true;
	try {
		do {
			again = false;
			await buildSite(OUT, ROOT).catch(console.error);
		} while (again);
	} finally {
		building = false;
	}
}
for (const dir of ["src", "public"]) {
	watch(join(import.meta.dir, dir), { recursive: true }, () => {
		clearTimeout(timer);
		timer = setTimeout(rebuild, 200);
	});
}
