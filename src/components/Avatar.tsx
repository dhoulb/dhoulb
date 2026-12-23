import { type ReactElement, ViewTransition } from "react";

/** My photo, which spins over to the DH logo when the receipt it sits on is hovered. */
export function Avatar({ small }: { readonly small?: boolean }): ReactElement {
	const size = small ? 56 : 144;
	return (
		<ViewTransition name="avatar" share="morph">
			<div className={small ? "avatar avatar-small" : "avatar"}>
				<div className="flip">
					<picture>
						<source srcSet="/dave.webp" type="image/webp" />
						<img draggable={false} src="/dave.jpg" alt="Dave Houlbrooke" width={size} height={size} />
					</picture>
					<img draggable={false} className="back" src="/dh.webp" alt="" width={size} height={size} />
				</div>
			</div>
		</ViewTransition>
	);
}
