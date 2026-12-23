import { type ReactElement, ViewTransition } from "react";
import { Avatar } from "./Avatar.js";
import { Receipt } from "./Receipt.js";

/** A short strip of the receipt at the top of an article: my photo and name, which go back home. */
export function Masthead(): ReactElement {
	return (
		<ViewTransition name="receipt" share="morph">
			<Receipt seed="masthead" className="receipt-masthead">
				<a href="/" className="back masthead-link">
					<Avatar small />
					<ViewTransition name="name" share="morph">
						<span className="paint name">Dave Houlbrooke</span>
					</ViewTransition>
				</a>
			</Receipt>
		</ViewTransition>
	);
}
