import { type ReactElement, useEffect, useRef } from "react";

/**
 * The background: a grid of orange dots on springs.
 * - Dots move out of the way of the mouse or a finger.
 * - Soft ripples roll across the page by themselves, lifting the dots and turning them yellow as they pass.
 * - Hovering a link sends a ripple out from the pointer every couple of seconds.
 * - With reduced motion it draws the dots once and stays still.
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
const SPRING = 0.06; // Spring strength.
const DAMP = 0.8; // Velocity kept each frame.
const SWELL = 3; // How far the slow swell moves each dot (px).
const RIPPLE_EVERY = 2600; // Time between ripples that start by themselves (ms).
const HOVER_EVERY = 2000; // Time between ripples while a link is hovered (ms).
const RIPPLE_SPEED = 0.18; // Ripple speed (px per ms).
const RIPPLE_WIDTH = 90; // Ripple band width (px).
const RIPPLE_LIFE = 5200; // Time until a ripple fades out (ms).
const RIPPLE_PUSH = 7; // Ripple push outwards (px).
const RIPPLE_GROW = 0.55; // Ripple size increase (fraction).

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; s: number };
type Ripple = { x: number; y: number; t: number; strength: number };

function startDots(canvas: HTMLCanvasElement): () => void {
	const ctx = canvas.getContext("2d");
	if (!ctx) return () => {};
	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

	let dots: Dot[] = [];
	let ripples: Ripple[] = [];
	let width = 0;
	let height = 0;
	let mouseX = -9999;
	let mouseY = -9999;
	let hovering = false;
	let lastHover = 0;
	let lastRipple = -Infinity;
	let frame = 0;

	function resize() {
		const ratio = Math.min(window.devicePixelRatio || 1, 2);
		const rect = canvas.getBoundingClientRect();
		width = rect.width;
		height = rect.height;
		canvas.width = Math.round(width * ratio);
		canvas.height = Math.round(height * ratio);
		ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
		dots = [];
		const cols = Math.ceil(width / GAP) + 1;
		const rows = Math.ceil(height / GAP) + 1;
		const offsetX = (width - (cols - 1) * GAP) / 2;
		const offsetY = (height - (rows - 1) * GAP) / 2;
		for (let row = 0; row < rows; row++) {
			for (let col = 0; col < cols; col++) {
				const x = offsetX + col * GAP;
				const y = offsetY + row * GAP;
				dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, s: 1 });
			}
		}
	}

	// Colour drifts softly from burnt orange to bright orange across the page, and warms to yellow where a ripple passes.
	function colour(x: number, y: number, t: number, glow: number) {
		const wave =
			Math.sin(x * 0.004 + t * 0.00035) * 0.5 + Math.sin(y * 0.005 - t * 0.00025) * 0.3 + Math.sin((x + y) * 0.002 + t * 0.0002) * 0.2;
		const k = (wave + 1) / 2; // 0 = burnt orange, 1 = bright orange.
		const hue = 20 + k * 14 + glow * 22;
		const light = 40 + k * 15 + glow * 16;
		return `hsl(${hue.toFixed(1)} 100% ${light.toFixed(1)}%)`;
	}

	// How strongly the ripples touch a point (0–1), and which way they push it.
	function rippleAt(x: number, y: number, t: number) {
		let glow = 0;
		let px = 0;
		let py = 0;
		for (const r of ripples) {
			const age = t - r.t;
			const dx = x - r.x;
			const dy = y - r.y;
			const dist = Math.hypot(dx, dy) || 1;
			const off = (dist - age * RIPPLE_SPEED) / RIPPLE_WIDTH;
			if (off < -2 || off > 2) continue;
			const fade = 1 - age / RIPPLE_LIFE;
			const g = Math.exp(-off * off * 2) * fade * fade * r.strength;
			glow += g;
			px += (dx / dist) * g;
			py += (dy / dist) * g;
		}
		return { glow: Math.min(glow, 1), px, py };
	}

	function step(t: number) {
		if (t - lastRipple >= RIPPLE_EVERY) {
			ripples.push({ x: Math.random() * width, y: Math.random() * height, t, strength: 0.55 + Math.random() * 0.35 });
			lastRipple = t + (Math.random() - 0.5) * 1200;
		}
		if (hovering && t - lastHover >= HOVER_EVERY) {
			ripples.push({ x: mouseX, y: mouseY, t, strength: 1 });
			lastHover = t;
		}
		ripples = ripples.filter(r => t - r.t < RIPPLE_LIFE);
		ctx!.clearRect(0, 0, width, height);
		for (const dot of dots) {
			// Rest at home, rocked by a slow swell, pushed away from the mouse.
			let tx = dot.hx + Math.sin(dot.hy * 0.012 + t * 0.0011) * SWELL;
			let ty = dot.hy + Math.cos(dot.hx * 0.01 + t * 0.0009) * SWELL;
			let ts = 1;
			const ax = dot.hx - mouseX;
			const ay = dot.hy - mouseY;
			const dist = Math.hypot(ax, ay);
			if (dist < REACH) {
				const f = 1 - dist / REACH;
				const ease = f * f * (3 - 2 * f);
				const len = dist || 1;
				tx += (ax / len) * PUSH * ease;
				ty += (ay / len) * PUSH * ease;
				ts = 1 + (GROW - 1) * ease;
			}
			const { glow, px, py } = rippleAt(dot.hx, dot.hy, t);
			tx += px * RIPPLE_PUSH;
			ty += py * RIPPLE_PUSH;
			ts *= 1 + RIPPLE_GROW * glow;
			dot.vx = (dot.vx + (tx - dot.x) * SPRING) * DAMP;
			dot.vy = (dot.vy + (ty - dot.y) * SPRING) * DAMP;
			dot.x += dot.vx;
			dot.y += dot.vy;
			dot.s += (ts - dot.s) * 0.2;
			ctx!.fillStyle = colour(dot.hx, dot.hy, t, glow);
			ctx!.beginPath();
			ctx!.arc(dot.x, dot.y, SIZE * dot.s, 0, Math.PI * 2);
			ctx!.fill();
		}
	}

	function drawStill() {
		ctx!.clearRect(0, 0, width, height);
		for (const dot of dots) {
			ctx!.fillStyle = colour(dot.hx, dot.hy, 0, 0);
			ctx!.beginPath();
			ctx!.arc(dot.x, dot.y, SIZE, 0, Math.PI * 2);
			ctx!.fill();
		}
	}

	function loop(t: number) {
		step(t);
		frame = requestAnimationFrame(loop);
	}

	function start() {
		cancelAnimationFrame(frame);
		resize();
		if (reduced.matches) drawStill();
		else frame = requestAnimationFrame(loop);
	}

	function away() {
		mouseX = -9999;
		mouseY = -9999;
		hovering = false;
	}

	function onMove(e: PointerEvent) {
		mouseX = e.clientX;
		mouseY = e.clientY;
	}
	function onUp(e: PointerEvent) {
		if (e.pointerType !== "mouse") away();
	}
	function onOver(e: PointerEvent) {
		const link = e.target instanceof Element ? e.target.closest("a") : null;
		if (link && !hovering) {
			onMove(e);
			hovering = true;
			lastHover = -Infinity; // First ripple starts at once.
		} else if (!link) hovering = false;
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
	observer.observe(canvas);
	reduced.addEventListener("change", start);
	window.addEventListener("pointermove", onMove);
	window.addEventListener("pointerup", onUp);
	document.addEventListener("pointerover", onOver);
	document.addEventListener("pointerleave", away);
	window.addEventListener("blur", away);

	return () => {
		cancelAnimationFrame(frame);
		observer.disconnect();
		reduced.removeEventListener("change", start);
		window.removeEventListener("pointermove", onMove);
		window.removeEventListener("pointerup", onUp);
		document.removeEventListener("pointerover", onOver);
		document.removeEventListener("pointerleave", away);
		window.removeEventListener("blur", away);
	};
}
