import { useEffect } from "react";

/**
 * Entry animations: on the first visit to a page, the receipt drops in from the top, then cards and photos file in one by one as they scroll into view, jiggle and settle.
 * - `ENTER_SCRIPT` runs in `<head>` before first paint and adds `entering` to `<html>`, which hides anything marked `data-enter="wait"`.
 * - It only does that when motion is allowed and the browser has `IntersectionObserver`, and it takes the class off again after a few seconds if the page script never starts. So nothing stays hidden if the script fails.
 * - `useEnter()` watches the marked elements. Each one that comes into view gets the next free slot in the queue, so they arrive in order with a steady beat.
 * - When the page unmounts (going to an article), `entering` comes off, so coming back shows everything at once with no replay.
 */
export const ENTER_SCRIPT = `(function(){var d=document.documentElement;if(!window.IntersectionObserver||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("entering");setTimeout(function(){if(!window.__entering)d.classList.remove("entering")},3000)})()`;

/** Gap between one element starting and the next, in ms. */
const BEAT = 90;

/** How long the first element waits after the receipt starts, in ms, so the receipt has nearly landed. */
const AFTER_RECEIPT = 520;

declare global {
	interface Window {
		__entering?: boolean;
	}
}

export function useEnter(): void {
	useEffect(() => {
		const root = document.documentElement;
		if (!root.classList.contains("entering")) return;
		window.__entering = true;

		let next = 0; // Time the next element may start.
		const start = (el: HTMLElement) => {
			const now = performance.now();
			const delay = Math.max(0, next - now);
			next = now + delay + BEAT;
			el.style.setProperty("--enter-delay", `${Math.round(delay)}ms`);
			el.dataset.enter = "in";
			el.addEventListener(
				"animationend",
				e => {
					// Only the element's own animation, not the tape's on its `::before`.
					if (e.target === el && !e.pseudoElement) el.dataset.enter = "done";
				},
			);
		};

		// The receipt goes first, straight away.
		const receipt = document.querySelector<HTMLElement>('[data-enter="wait"].receipt-home');
		if (receipt) {
			start(receipt);
			next = performance.now() + AFTER_RECEIPT;
		}

		const observer = new IntersectionObserver(
			entries => {
				const shown = entries.filter(e => e.isIntersecting).map(e => e.target as HTMLElement);
				// Sort by position on the page, top to bottom then left to right, so a row files in left to right.
				shown.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
				for (const el of shown) {
					observer.unobserve(el);
					start(el);
				}
			},
			{ rootMargin: "0px 0px -8% 0px" },
		);
		for (const el of document.querySelectorAll<HTMLElement>('[data-enter="wait"]')) if (el !== receipt) observer.observe(el);

		return () => {
			observer.disconnect();
			root.classList.remove("entering");
		};
	}, []);
}
