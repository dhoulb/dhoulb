import { type ReactElement, useEffect, useRef, useState } from "react";

/** The ID of an X (Twitter) post from its URL, such as `https://x.com/name/status/123`, or `undefined` for any other URL. */
export function getPostID(url: string): string | undefined {
	return url.match(/^https:\/\/(?:www\.)?(?:x|twitter)\.com\/\w+\/status\/(\d+)/)?.[1];
}

/**
 * An X post (with its video) in a plain iframe, from X's own embed page. No X script runs on this site.
 * - `dnt=true` asks X not to track visitors.
 * - The iframe posts its height to this page as it loads, so it grows to fit the post.
 */
export function PostEmbed({ id, url, title }: { readonly id: string; readonly url: string; readonly title: string }): ReactElement {
	const ref = useRef<HTMLIFrameElement>(null);
	const [height, setHeight] = useState(560);
	useEffect(() => {
		const onMessage = (event: MessageEvent) => {
			if (event.origin !== "https://platform.twitter.com" || event.source !== ref.current?.contentWindow) return;
			const data = typeof event.data === "string" ? safeParse(event.data) : event.data;
			const params = data?.["twttr.embed"]?.params?.[0];
			if (typeof params?.height === "number") setHeight(Math.ceil(params.height));
		};
		window.addEventListener("message", onMessage);
		return () => window.removeEventListener("message", onMessage);
	}, []);
	return (
		<figure className="post-embed">
			<iframe
				ref={ref}
				src={`https://platform.twitter.com/embed/Tweet.html?id=${id}&dnt=true`}
				title={title}
				data-href={url}
				height={height}
				loading="lazy"
				allow="autoplay; fullscreen; picture-in-picture"
				allowFullScreen
			/>
		</figure>
	);
}

function safeParse(text: string): any {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
}
