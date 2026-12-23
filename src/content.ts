import { createContext, use } from "react";

/** What an article is about. */
export type ArticleTag = "work" | "wins" | "thoughts" | "experiments" | "life";

/** Every tag, in the order they are listed. */
export const TAGS: readonly ArticleTag[] = ["work", "wins", "thoughts", "experiments", "life"];

/** One article at `/article/{id}`, from a Markdown file in `src/articles/`. */
export interface Article {
	readonly id: string;
	readonly title: string;
	readonly tag: ArticleTag;
	/** Date in `YYYY-MM-DD` form. */
	readonly date: string;
	/** One or two sentences, shown on the card and under the title. */
	readonly summary: string;
	/** The Markdown body. */
	readonly body: string;
}

/** Every article, newest first. The build reads them and puts them in each page as JSON, so the browser has them all. */
export const ContentContext = createContext<readonly Article[]>([]);

export function useArticles(): readonly Article[] {
	return use(ContentContext);
}

export function useArticle(id: string | undefined): Article | undefined {
	return useArticles().find(a => a.id === id);
}

export const TAG_LABELS: { readonly [K in ArticleTag]: string } = {
	work: "Work",
	wins: "Wins",
	thoughts: "Thoughts",
	experiments: "Experiments",
	life: "Life",
};

/** `2026-12-23` as `23 Dec 2026`. Written by hand, so the server and the browser always agree. */
export function formatDate(date: string): string {
	const [y, m, d] = date.split("-").map(Number);
	const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	return `${d} ${months[(m ?? 1) - 1]} ${y}`;
}

/** A small stable number from a string, for things that should look random but match on server and browser. */
export function getSeed(text: string): number {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
	return h >>> 0;
}

/** A seeded random number generator (mulberry32). */
export function getRandom(seed: number): () => number {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
