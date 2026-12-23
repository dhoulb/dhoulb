import { type CSSProperties, type MouseEvent, type PointerEvent, type ReactElement, useRef, useState } from "react";
import { getRandom, getSeed } from "../content.js";

/** One Instagram post: a link to the post, a square image, and the date and caption for the back. */
export interface Photo {
	readonly href: string;
	readonly src?: string | undefined;
	readonly date: string;
	readonly caption: string;
}

/**
 * Instagram posts as square prints taped onto the background. The front is just the photo.
 * - Turning a print over shows the date and caption, handwritten on the back. It pulls down from the tape, turns over, then goes back up under the tape.
 * - Mouse: hover turns it over, click opens the post. Keyboard: focus turns it over, Enter opens the post.
 * - Touch has no hover, so the first tap turns it over and a second tap opens the post.
 * - Each print gets a tilt, a nudge and a strip of tape from its seed, so the layout looks random but is stable.
 */
export function Photos({ photos }: { readonly photos: readonly Photo[] }): ReactElement {
	const [turned, setTurned] = useState<number | undefined>(undefined);
	return (
		<section className="photos" aria-label="Instagram">
			<h2 className="paint">
				<a href="https://www.instagram.com/dhoulb" rel="me">
					Life
				</a>
			</h2>
			<div className="prints">
				{photos.map((photo, i) => (
					<Print
						key={photo.href + i}
						photo={photo}
						seed={`photo-${i}`}
						turned={turned === i}
						onTurn={() => setTurned(i)}
						onReturn={() => setTurned(t => (t === i ? undefined : t))}
					/>
				))}
			</div>
		</section>
	);
}

function Print({
	photo,
	seed,
	turned,
	onTurn,
	onReturn,
}: {
	readonly photo: Photo;
	readonly seed: string;
	readonly turned: boolean;
	readonly onTurn: () => void;
	readonly onReturn: () => void;
}): ReactElement {
	// Once a print has been turned over, turning it back plays the way back (and not before, or every print would play it on load).
	const wasTurned = useRef(false);
	if (turned) wasTurned.current = true;
	const state = turned ? "over" : wasTurned.current ? "back" : "front";
	const { href, src, date, caption } = photo;
	const random = getRandom(getSeed(seed));
	const style = {
		"--tilt": `${(random() * 8 - 4).toFixed(2)}deg`,
		"--nudge": `${(random() * 16 - 8).toFixed(0)}px`,
		"--tape": `${(random() * 16 - 8).toFixed(2)}deg`,
		"--tape-x": `${(30 + random() * 40).toFixed(0)}%`,
		"--hue": `${(random() * 50 + 10).toFixed(0)}`,
		"--light": `${(random() * 30 + 35).toFixed(0)}%`,
		"--scrawl": `${(random() * 6 - 3).toFixed(2)}deg`,
	} as CSSProperties;
	const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
		// A tap on the front turns the print over; the next tap follows the link.
		const pointer = (event.nativeEvent as globalThis.PointerEvent).pointerType;
		if (pointer === "touch" && !turned) {
			event.preventDefault();
			onTurn();
		}
	};
	const onPointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
		if (event.pointerType === "mouse") onTurn();
	};
	const onPointerLeave = (event: PointerEvent<HTMLAnchorElement>) => {
		if (event.pointerType === "mouse") onReturn();
	};
	return (
		<a
			href={href}
			className={`print ${state}`}
			style={style}
			data-enter="wait"
			onClick={onClick}
			onPointerEnter={onPointerEnter}
			onPointerLeave={onPointerLeave}
			onFocus={e => e.currentTarget.matches(":focus-visible") && onTurn()}
			onBlur={onReturn}
			aria-label={caption ? `${formatDate(date)}: ${caption}` : formatDate(date)}
		>
			<span className="print-inner">
				<span className="print-face print-front">
					{src ? <img src={src} alt="" loading="lazy" draggable={false} /> : <span className="print-placeholder" />}
				</span>
				<span className="print-face print-back" aria-hidden="true">
					<time dateTime={date}>{formatDate(date)}</time>
					{caption && <span className="print-caption">{caption}</span>}
				</span>
			</span>
		</a>
	);
}

/** Dates on the back of a print, the way they'd be scribbled: `23 Dec 2026`. */
function formatDate(date: string): string {
	return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
