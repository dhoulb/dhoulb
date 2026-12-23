import { type ReactElement, useEffect, useRef } from "react";

/**
 * The background: a grid of orange dots on springs.
 * - Dots move out of the way of the mouse or a finger.
 * - Soft ripples roll across the page by themselves, lifting the dots and turning them yellow as they pass.
 * - Hovering a link sends a ripple out from the pointer every couple of seconds.
 * - With reduced motion it draws the dots once and stays still.
 * - The canvas is fixed to the window, so the dots never scroll with the page (`site.css`).
 * - It has its own view transition name, with no animation, so it keeps moving while pages change (`site.css`).
 */
export function Dots(): ReactElement {
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		const canvas = ref.current;
		if (canvas) return startDots(canvas);
	}, []);
	return <canvas id="dots" ref={ref} aria-hidden="true" />;
}

const GAP = 28; // Space between dots (px).
const SIZE = 2.2; // Dot radius at rest (px).
const REACH = 230; // Mouse range (px).
const PUSH = 32; // Max push away from mouse (px).
const GROW = 3.2; // Max size multiplier near mouse.
const SPRING = 0.06; // Spring strength (per 60fps frame).
const DAMP = 0.8; // Velocity kept each 60fps frame.
const SWELL = 3; // How far the slow swell moves each dot (px).
const RIPPLE_EVERY = 2600; // Time between ripples that start by themselves (ms).
const HOVER_EVERY = 2000; // Time between ripples while a link is hovered (ms).
const RIPPLE_SPEED = 0.18; // Ripple speed (px per ms).
const RIPPLE_WIDTH = 90; // Ripple band width (px).
const RIPPLE_LIFE = 5200; // Time until a ripple fades out (ms).
const RIPPLE_PUSH = 7; // Ripple push outwards (px).
const RIPPLE_GROW = 0.55; // Ripple size increase (fraction).
const FRAME = 1000 / 60; // The spring constants above are tuned per frame at 60fps.

type Ripple = { x: number; y: number; t: number; strength: number };

/** Where the dots are this frame, handed to a renderer. Flat arrays, one entry per dot. */
type Frame = {
	count: number;
	homeX: Float32Array;
	homeY: Float32Array;
	posX: Float32Array;
	posY: Float32Array;
	radius: Float32Array;
	glow: Float32Array;
	t: number;
};

/** Draws a frame. WebGL where there is one (every current browser), plain canvas otherwise. */
type Renderer = {
	resize(width: number, height: number, ratio: number): void;
	draw(frame: Frame): void;
};

// Colour drifts softly from burnt orange to bright orange across the page, and warms to yellow where a ripple passes.
// The same sums are in the WebGL shader below: keep them in step.
function wave(x: number, y: number, t: number): number {
	const w = Math.sin(x * 0.004 + t * 0.00035) * 0.5 + Math.sin(y * 0.005 - t * 0.00025) * 0.3 + Math.sin((x + y) * 0.002 + t * 0.0002) * 0.2;
	return (w + 1) / 2; // 0 = burnt orange, 1 = bright orange.
}

/**
 * Runs the dots on a canvas, and returns a function that stops them.
 * - Smooth on phones: the GPU draws every dot in one go (WebGL), dot state lives in flat typed arrays,
 *   and nothing is allocated per frame.
 * - The canvas is sized to the large viewport (`100lvh` in `site.css`), so Safari's toolbar sliding in and out
 *   while you scroll never resizes it. A real resize keeps every dot where it is, so nothing blinks.
 * - Movement is scaled by real frame time, so it looks the same at 60Hz and 120Hz.
 * - A finger is tracked with touch events, which keep coming while the page scrolls (pointer events stop),
 *   in window coordinates, which match the fixed canvas.
 */
function startDots(canvas: HTMLCanvasElement): () => void {
	const renderer = createGLRenderer(canvas) ?? create2DRenderer(canvas);
	if (!renderer) return () => {};
	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

	let cols = 0;
	const frame: Frame = {
		count: 0,
		homeX: new Float32Array(0),
		homeY: new Float32Array(0),
		posX: new Float32Array(0),
		posY: new Float32Array(0),
		radius: new Float32Array(0),
		glow: new Float32Array(0),
		t: 0,
	};
	let velX = new Float32Array(0);
	let velY = new Float32Array(0);
	let scale = new Float32Array(0);

	let ripples: Ripple[] = [];
	let width = 0;
	let height = 0;
	let mouseX = -9999;
	let mouseY = -9999;
	let hovering = false;
	let lastHover = 0;
	let lastRipple = -Infinity;
	let lastTime = 0;
	let request = 0;

	function resize() {
		const ratio = Math.min(window.devicePixelRatio || 1, 2);
		const rect = canvas.getBoundingClientRect();
		width = rect.width;
		height = rect.height;
		canvas.width = Math.round(width * ratio);
		canvas.height = Math.round(height * ratio);
		renderer!.resize(width, height, ratio);

		// Lay the grid out again, but keep each dot that was already there where it was.
		const old = { cols, count: frame.count, posX: frame.posX, posY: frame.posY, velX, velY, scale };
		cols = Math.ceil(width / GAP) + 1;
		const rows = Math.ceil(height / GAP) + 1;
		const count = cols * rows;
		frame.count = count;
		frame.homeX = new Float32Array(count);
		frame.homeY = new Float32Array(count);
		frame.posX = new Float32Array(count);
		frame.posY = new Float32Array(count);
		frame.radius = new Float32Array(count).fill(SIZE);
		frame.glow = new Float32Array(count);
		velX = new Float32Array(count);
		velY = new Float32Array(count);
		scale = new Float32Array(count).fill(1);
		const offsetX = (width - (cols - 1) * GAP) / 2;
		const offsetY = (height - (rows - 1) * GAP) / 2;
		for (let row = 0; row < rows; row++) {
			for (let col = 0; col < cols; col++) {
				const i = row * cols + col;
				const x = offsetX + col * GAP;
				const y = offsetY + row * GAP;
				frame.homeX[i] = x;
				frame.homeY[i] = y;
				const j = row * old.cols + col;
				if (col < old.cols && j < old.count) {
					// Same dot as before: it stays where it is and springs to its new home.
					frame.posX[i] = old.posX[j]!;
					frame.posY[i] = old.posY[j]!;
					velX[i] = old.velX[j]!;
					velY[i] = old.velY[j]!;
					scale[i] = old.scale[j]!;
				} else {
					frame.posX[i] = x;
					frame.posY[i] = y;
				}
			}
		}
	}

	function step(t: number) {
		// How many 60fps frames have passed (1 at 60Hz, 0.5 at 120Hz). Capped so a stall doesn't fling the dots.
		const k = lastTime ? Math.min((t - lastTime) / FRAME, 3) : 1;
		lastTime = t;
		const spring = SPRING * k;
		const damp = DAMP ** k;
		const ease = 1 - 0.8 ** k;

		if (t - lastRipple >= RIPPLE_EVERY) {
			ripples.push({ x: Math.random() * width, y: Math.random() * height, t, strength: 0.55 + Math.random() * 0.35 });
			lastRipple = t + (Math.random() - 0.5) * 1200;
		}
		if (hovering && t - lastHover >= HOVER_EVERY) {
			ripples.push({ x: mouseX, y: mouseY, t, strength: 1 });
			lastHover = t;
		}
		if (ripples.length && t - ripples[0]!.t >= RIPPLE_LIFE) ripples = ripples.filter(r => t - r.t < RIPPLE_LIFE);

		const { count, homeX, homeY, posX, posY, radius, glow } = frame;
		const swellX = t * 0.0011;
		const swellY = t * 0.0009;
		const reach2 = REACH * REACH;
		for (let i = 0; i < count; i++) {
			const hx = homeX[i]!;
			const hy = homeY[i]!;

			// Rest at home, rocked by a slow swell, pushed away from the mouse.
			let tx = hx + Math.sin(hy * 0.012 + swellX) * SWELL;
			let ty = hy + Math.cos(hx * 0.01 + swellY) * SWELL;
			let ts = 1;
			const ax = hx - mouseX;
			const ay = hy - mouseY;
			const d2 = ax * ax + ay * ay;
			if (d2 < reach2) {
				const dist = Math.sqrt(d2);
				const f = 1 - dist / REACH;
				const e = f * f * (3 - 2 * f);
				const len = dist || 1;
				tx += (ax / len) * PUSH * e;
				ty += (ay / len) * PUSH * e;
				ts = 1 + (GROW - 1) * e;
			}

			// Ripples: how strongly they touch this dot, and which way they push it.
			let g = 0;
			for (let r = 0; r < ripples.length; r++) {
				const ripple = ripples[r]!;
				const age = t - ripple.t;
				const dx = hx - ripple.x;
				const dy = hy - ripple.y;
				const dist = Math.sqrt(dx * dx + dy * dy) || 1;
				const off = (dist - age * RIPPLE_SPEED) / RIPPLE_WIDTH;
				if (off < -2 || off > 2) continue;
				const fade = 1 - age / RIPPLE_LIFE;
				const rg = Math.exp(-off * off * 2) * fade * fade * ripple.strength;
				g += rg;
				tx += (dx / dist) * rg * RIPPLE_PUSH;
				ty += (dy / dist) * rg * RIPPLE_PUSH;
			}
			if (g > 1) g = 1;
			ts *= 1 + RIPPLE_GROW * g;

			// Springs.
			const vx = (velX[i]! + (tx - posX[i]!) * spring) * damp;
			const vy = (velY[i]! + (ty - posY[i]!) * spring) * damp;
			velX[i] = vx;
			velY[i] = vy;
			posX[i] = posX[i]! + vx * k;
			posY[i] = posY[i]! + vy * k;
			const s = (scale[i] = scale[i]! + (ts - scale[i]!) * ease);
			radius[i] = SIZE * s;
			glow[i] = g;
		}
		frame.t = t;
		renderer!.draw(frame);
	}

	function loop(t: number) {
		step(t);
		request = requestAnimationFrame(loop);
	}

	function start() {
		cancelAnimationFrame(request);
		resize();
		lastTime = 0;
		if (reduced.matches) {
			ripples = [];
			away();
			frame.posX.set(frame.homeX);
			frame.posY.set(frame.homeY);
			frame.radius.fill(SIZE);
			frame.glow.fill(0);
			frame.t = 0;
			renderer!.draw(frame);
		} else request = requestAnimationFrame(loop);
	}

	function away() {
		mouseX = -9999;
		mouseY = -9999;
		hovering = false;
	}

	// Mouse and pen: pointer events. Fingers: touch events (below), which keep firing while the page scrolls.
	function onMove(e: PointerEvent) {
		if (e.pointerType === "touch") return;
		mouseX = e.clientX;
		mouseY = e.clientY;
	}
	function onOver(e: PointerEvent) {
		const link = e.target instanceof Element ? e.target.closest("a") : null;
		if (link && !hovering) {
			mouseX = e.clientX;
			mouseY = e.clientY;
			hovering = true;
			lastHover = -Infinity; // First ripple starts at once.
		} else if (!link) hovering = false;
	}
	function onTouch(e: TouchEvent) {
		const touch = e.touches[0];
		if (!touch) return away();
		mouseX = touch.clientX;
		mouseY = touch.clientY;
	}

	// WebGL can lose its context (GPU reset, memory pressure). Pause until it comes back, then pick up again.
	function onLost(e: Event) {
		e.preventDefault();
		cancelAnimationFrame(request);
	}

	let size = "";
	const observer = new ResizeObserver(() => {
		const rect = canvas.getBoundingClientRect();
		const next = `${rect.width}x${rect.height}`;
		if (next !== size) {
			size = next;
			start();
		}
	});
	const passive = { passive: true };
	observer.observe(canvas);
	reduced.addEventListener("change", start);
	canvas.addEventListener("webglcontextlost", onLost);
	window.addEventListener("pointermove", onMove, passive);
	window.addEventListener("touchstart", onTouch, passive);
	window.addEventListener("touchmove", onTouch, passive);
	window.addEventListener("touchend", onTouch, passive);
	window.addEventListener("touchcancel", onTouch, passive);
	document.addEventListener("pointerover", onOver, passive);
	document.addEventListener("pointerleave", away);
	window.addEventListener("blur", away);

	return () => {
		cancelAnimationFrame(request);
		observer.disconnect();
		reduced.removeEventListener("change", start);
		canvas.removeEventListener("webglcontextlost", onLost);
		window.removeEventListener("pointermove", onMove);
		window.removeEventListener("touchstart", onTouch);
		window.removeEventListener("touchmove", onTouch);
		window.removeEventListener("touchend", onTouch);
		window.removeEventListener("touchcancel", onTouch);
		document.removeEventListener("pointerover", onOver);
		document.removeEventListener("pointerleave", away);
		window.removeEventListener("blur", away);
	};
}

// Each dot is one point. The vertex shader works out its colour, the fragment shader rounds it off with a soft edge.
const VERTEX = `
attribute vec2 home;
attribute vec2 pos;
attribute float radius;
attribute float glow;
uniform vec2 size;
uniform float ratio;
uniform float t;
varying vec3 colour;
varying float edge;

vec3 hsl(float h, float s, float l) {
	vec3 k = mod(vec3(0.0, 8.0, 4.0) + h / 30.0, 12.0);
	float a = s * min(l, 1.0 - l);
	return l - a * clamp(min(k - 3.0, 9.0 - k), -1.0, 1.0);
}

void main() {
	float w = sin(home.x * 0.004 + t * 0.00035) * 0.5 + sin(home.y * 0.005 - t * 0.00025) * 0.3 + sin((home.x + home.y) * 0.002 + t * 0.0002) * 0.2;
	float k = (w + 1.0) / 2.0;
	colour = hsl(20.0 + k * 14.0 + glow * 22.0, 1.0, (40.0 + k * 15.0 + glow * 16.0) / 100.0);
	float px = radius * ratio;
	edge = px;
	gl_PointSize = px * 2.0 + 2.0;
	gl_Position = vec4(pos.x / size.x * 2.0 - 1.0, 1.0 - pos.y / size.y * 2.0, 0.0, 1.0);
}
`;
const FRAGMENT = `
precision mediump float;
varying vec3 colour;
varying float edge;

void main() {
	float d = length(gl_PointCoord - 0.5) * (edge * 2.0 + 2.0);
	float a = clamp(edge - d + 0.5, 0.0, 1.0);
	gl_FragColor = vec4(colour * a, a);
}
`;

function createGLRenderer(canvas: HTMLCanvasElement): Renderer | undefined {
	const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "low-power" });
	if (!gl) return;

	function shader(type: number, source: string) {
		const s = gl!.createShader(type)!;
		gl!.shaderSource(s, source);
		gl!.compileShader(s);
		return s;
	}
	const program = gl.createProgram();
	gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
	gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
	gl.useProgram(program);
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
	gl.clearColor(0, 0, 0, 0);

	const size = gl.getUniformLocation(program, "size");
	const ratio = gl.getUniformLocation(program, "ratio");
	const time = gl.getUniformLocation(program, "t");

	// One buffer per attribute, each a flat Float32Array straight from the frame.
	const attributes = (["home", "pos", "radius", "glow"] as const).map(name => {
		const location = gl.getAttribLocation(program, name);
		const buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.enableVertexAttribArray(location);
		gl.vertexAttribPointer(location, name === "home" || name === "pos" ? 2 : 1, gl.FLOAT, false, 0, 0);
		return buffer;
	});
	const [homeBuffer, posBuffer, radiusBuffer, glowBuffer] = attributes;
	let homes = new Float32Array(0);
	let positions = new Float32Array(0);
	let homesFor: Float32Array | undefined;

	function upload(buffer: WebGLBuffer, data: Float32Array) {
		gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
		gl!.bufferData(gl!.ARRAY_BUFFER, data, gl!.DYNAMIC_DRAW);
	}

	return {
		resize(width, height, r) {
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(size, width, height);
			gl.uniform1f(ratio, r);
		},
		draw({ count, homeX, homeY, posX, posY, radius, glow, t }) {
			if (positions.length !== count * 2) {
				homes = new Float32Array(count * 2);
				positions = new Float32Array(count * 2);
			}
			// Home positions only change on resize.
			if (homesFor !== homeX) {
				homesFor = homeX;
				for (let i = 0; i < count; i++) {
					homes[i * 2] = homeX[i]!;
					homes[i * 2 + 1] = homeY[i]!;
				}
				upload(homeBuffer!, homes);
			}
			for (let i = 0; i < count; i++) {
				positions[i * 2] = posX[i]!;
				positions[i * 2 + 1] = posY[i]!;
			}
			upload(posBuffer!, positions);
			upload(radiusBuffer!, radius);
			upload(glowBuffer!, glow);
			gl.uniform1f(time, t);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.drawArrays(gl.POINTS, 0, count);
		},
	};
}

/** Fallback with no WebGL: one path per colour step, so it's a few dozen fills a frame, not one per dot. */
function create2DRenderer(canvas: HTMLCanvasElement): Renderer | undefined {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const SHADES = 12;
	const GLOWS = 8;
	const palette: string[] = [];
	for (let g = 0; g < GLOWS; g++) {
		for (let s = 0; s < SHADES; s++) {
			const k = s / (SHADES - 1);
			const glow = g / (GLOWS - 1);
			palette.push(`hsl(${(20 + k * 14 + glow * 22).toFixed(1)} 100% ${(40 + k * 15 + glow * 16).toFixed(1)}%)`);
		}
	}
	const paths: (Path2D | undefined)[] = [];
	let width = 0;
	let height = 0;
	return {
		resize(w, h, ratio) {
			width = w;
			height = h;
			ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		},
		draw({ count, homeX, homeY, posX, posY, radius, glow, t }) {
			paths.length = 0;
			for (let i = 0; i < count; i++) {
				const shade = Math.round(wave(homeX[i]!, homeY[i]!, t) * (SHADES - 1));
				const p = Math.round(glow[i]! * (GLOWS - 1)) * SHADES + shade;
				const path = (paths[p] ??= new Path2D());
				const x = posX[i]!;
				const y = posY[i]!;
				const r = radius[i]!;
				path.moveTo(x + r, y);
				path.arc(x, y, r, 0, Math.PI * 2);
			}
			ctx.clearRect(0, 0, width, height);
			for (let p = 0; p < paths.length; p++) {
				const path = paths[p];
				if (!path) continue;
				ctx.fillStyle = palette[p]!;
				ctx.fill(path);
			}
		},
	};
}
