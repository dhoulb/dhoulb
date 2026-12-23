import type { ReactElement, ReactNode } from "react";
import { getRandom, getSeed } from "../content.js";

/**
 * A strip of white receipt paper: flat at the left and right, torn at the top and bottom.
 * - The tear is a `clip-path` polygon made from `seed`, so it looks random but is the same on the server and in the browser.
 * - The shadow is a `drop-shadow()` on the outer box, because `clip-path` cuts off a `box-shadow`.
 */
export function Receipt({ seed, className, enter, children }: { readonly seed: string; readonly className?: string; readonly enter?: boolean; readonly children: ReactNode }): ReactElement {
	return (
		<div className={className ? `receipt-shadow ${className}` : "receipt-shadow"} data-enter={enter ? "wait" : undefined}>
			<div className="receipt" style={{ clipPath: getTear(seed) }}>
				{children}
			</div>
		</div>
	);
}

/** How deep the tear goes, in pixels. */
const DEPTH = 9;

function getTear(seed: string): string {
	const random = getRandom(getSeed(seed));
	const edge = (bottom: boolean): string[] => {
		const points: string[] = [];
		let x = 0;
		while (x < 100) {
			const y = (random() * DEPTH).toFixed(1);
			points.push(`${x.toFixed(2)}% ${bottom ? `calc(100% - ${y}px)` : `${y}px`}`);
			x += 1.2 + random() * 2.4;
		}
		points.push(`100% ${bottom ? `calc(100% - ${(random() * DEPTH).toFixed(1)}px)` : `${(random() * DEPTH).toFixed(1)}px`}`);
		return points;
	};
	return `polygon(${[...edge(false), ...edge(true).reverse()].join(",")})`;
}
