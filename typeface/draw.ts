/** Gives the pen its thickness: from the lines of letters.ts to outlines that can be filled. */

import type { End, Letter, Point, Slant } from "./letters.ts";

// ── 1. Following the pen ──

/** Where the pen is, and which way it goes. The direction is always 1 long. */
type Step = Point & { towards: Point };

type Line = { start: Point; end: Point };
type Corner = Line & { tip: Point };
export type Segment = Line | Corner;
export type Stroke = { segments: ReadonlyArray<Segment>; closed: boolean };

/** How far a corner reaches towards its tip. 0 is a diamond, 1 is a sharp corner. */
const ROUNDNESS = { x: 0.69, y: 0.767 };

/** Reads an SVG path. Each M starts a new stroke. */
export function strokes(path: string): Stroke[] {
	return path.split("M").slice(1).map((commands) => {
		const closed = commands.includes("Z");
		const [first, ...others] = commands.replace("Z", "").split(/(?=[LQ])/).map(points);
		const start = first?.[0] ?? { x: 0, y: 0 };

		const segments = others.reduce<Segment[]>((drawn, [a, b]) => {
			if (!a) return drawn;
			const from = drawn.at(-1)?.end ?? start;
			return [...drawn, b ? { start: from, tip: a, end: b } : { start: from, end: a }];
		}, []);

		const last = segments.at(-1)?.end ?? start;
		const open = closed && (last.x !== start.x || last.y !== start.y);
		return { segments: open ? [...segments, { start: last, end: start }] : segments, closed };
	});
}

const points = (command: string): Point[] =>
	[...command.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(([, x, y]) => ({ x: Number(x), y: Number(y) }));

/** Where the pen is along a segment, from 0 at the start to 1 at the end. */
function follow(segment: Segment, t: number): Step {
	const { start, end } = segment;
	if (!("tip" in segment)) {
		return { ...mix(start, end, t), towards: direction(start, end) };
	}
	// A cubic Bézier, found by mixing its four points until only one is left
	const { tip } = segment;
	const a = { x: start.x + (tip.x - start.x) * ROUNDNESS.x, y: start.y + (tip.y - start.y) * ROUNDNESS.y };
	const b = { x: end.x + (tip.x - end.x) * ROUNDNESS.x, y: end.y + (tip.y - end.y) * ROUNDNESS.y };
	const middle = mix(a, b, t);
	const before = mix(mix(start, a, t), middle, t);
	const after = mix(middle, mix(b, end, t), t);
	return { ...mix(before, after, t), towards: direction(before, after) };
}

/** The pen at regular intervals along a segment, both ends included. */
export const walk = (segment: Segment, { pieces }: { pieces: number }): Step[] =>
	Array.from({ length: pieces + 1 }, (_, index) => follow(segment, index / pieces));

const mix = (from: Point, to: Point, t: number): Point => ({
	x: from.x + (to.x - from.x) * t,
	y: from.y + (to.y - from.y) * t,
});

function direction(from: Point, to: Point): Point {
	const length = Math.hypot(to.x - from.x, to.y - from.y);
	return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
}

// ── 2. Strokes ──

/** Outlines are made of corners, and of handles that pull the line without touching it, like Q in SVG. */
export type Dot = Point & { kind: "corner" | "handle" };
export type Outline = Dot[];

/** Each rounded corner becomes this many curves. */
const SMOOTHNESS = 4;

/**
 * Goes along the left side of the pen, then comes back along the other one,
 * which is on the left too once the pen is turned around.
 */
function thicken({ segments, closed }: Stroke, weight: number): Outline[] {
	const steps = segments.map((segment) => walk(segment, { pieces: "tip" in segment ? SMOOTHNESS : 1 }));
	const path = closed ? steps : extend(steps, weight / 2);
	const back = path.toReversed().map((steps) => steps.toReversed().map(turnAround));

	const [there, andBack] = [path, back].map((path) => leftSide(path, { distance: weight / 2, closed }));
	if (!there || !andBack) return [];
	return closed ? [there, andBack] : [[...there, ...andBack]];
}

/** Strokes end half a thickness further than the pen. */
const extend = (path: Step[][], length: number): Step[][] =>
	path.map((steps, index) => {
		const [first, last] = [steps[0], steps.at(-1)];
		return [
			...(index === 0 && first ? [move(first, -length)] : []),
			...steps.slice(index === 0 ? 1 : 0, index === path.length - 1 ? -1 : undefined),
			...(index === path.length - 1 && last ? [move(last, length)] : []),
		];
	});

const move = (step: Step, length: number): Step => ({
	...step,
	x: step.x + step.towards.x * length,
	y: step.y + step.towards.y * length,
});

const turnAround = (step: Step): Step => ({ ...step, towards: { x: -step.towards.x, y: -step.towards.y } });

function leftSide(path: Step[][], { distance, closed }: { distance: number; closed: boolean }): Outline {
	const sides = path.map((steps) => steps.map((step) => shiftLeft(step, distance)));

	return sides.flatMap((steps, index) => {
		const previous = (index === 0 && !closed) ? undefined : sides.at(index - 1)?.at(-1);
		const isLast = index === sides.length - 1 && !closed;

		return steps.flatMap((step, position): Outline => {
			const next = steps[position + 1];
			// The next segment starts where this one ends
			if (!next) return isLast ? [corner(step)] : [];

			const start = position === 0 && previous ? crossing(previous, step) ?? step : step;
			const handle = crossing(step, next);
			return handle ? [corner(start), { ...handle, kind: "handle" }] : [corner(start)];
		});
	});
}

const corner = ({ x, y }: Point): Dot => ({ x, y, kind: "corner" });

const shiftLeft = (step: Step, distance: number): Step => ({
	...step,
	x: step.x + step.towards.y * distance,
	y: step.y - step.towards.x * distance,
});

/** Where two steps would meet if they kept going straight, unless they go the same way. */
function crossing(a: Step, b: Step): Point | undefined {
	const turn = a.towards.x * b.towards.y - a.towards.y * b.towards.x;
	if (Math.abs(turn) < 1e-6) return undefined;
	const length = ((b.x - a.x) * b.towards.y - (b.y - a.y) * b.towards.x) / turn;
	return move(a, length);
}

// ── 3. Diagonals ──

/** The four corners of a diagonal, with its ends cut flat. */
function cut({ start, end }: Slant, weight: number): Outline {
	const [y0, y1] = [reach(start, end, weight), reach(end, start, weight)];

	// The more it leans, the wider the flat ends, which makes it lean less: a few rounds settle it
	const [x0, x1] = Array.from({ length: 8 }).reduce<[number, number]>(([x0, x1]) => {
		const width = weight * Math.hypot(x1 - x0, y1 - y0) / Math.abs(y1 - y0);
		return [start.x + align(start, width - weight), end.x + align(end, width - weight)];
	}, [start.x, end.x]);

	const towards = direction({ x: x0, y: y0 }, { x: x1, y: y1 });
	const from = { x: x0, y: y0, towards };
	const to = { x: x1, y: y1, towards };

	return [
		trim(start, from, weight / 2),
		trim(end, to, weight / 2),
		trim(end, to, -weight / 2),
		trim(start, from, -weight / 2),
	].map(corner);
}

/** Visible ends go as far as the outer edge of a stroke. */
function reach(end: End, other: End, weight: number): number {
	if (end.kind === "hidden" || end.kind === "wall") return end.y;
	return end.y + Math.sign(end.y - other.y) * weight / 2;
}

function align({ kind }: End, extra: number): number {
	if (kind === "left") return extra / 2;
	if (kind === "right") return -extra / 2;
	return 0;
}

/** Slides the side of a diagonal until it meets the cut. */
function trim({ kind }: End, step: Step, distance: number): Point {
	const side = shiftLeft(step, distance);
	return kind === "wall"
		? move(side, (step.x - side.x) / step.towards.x)
		: move(side, (step.y - side.y) / step.towards.y);
}

// ── 4. Letters ──

/** Outlines may overlap: they all turn the same way, so the font fills them as one shape. */
export const draw = ({ pieces }: Letter, { weight }: { weight: number }): Outline[] =>
	pieces.flatMap((piece) =>
		typeof piece === "string" ? strokes(piece).flatMap((stroke) => thicken(stroke, weight)) : [cut(piece, weight)]
	);

/** An SVG path, where handles bend the line on its way to the next corner */
export function toPath(outline: Outline): string {
	const commands = outline.map(({ x, y, kind }, index) => {
		if (index === 0) return `M${x},${y}`;
		if (kind === "handle") return `Q${x},${y}`;
		return outline[index - 1]?.kind === "handle" ? `${x},${y}` : `L${x},${y}`;
	});
	const [start, last] = [outline[0], outline.at(-1)];
	const bendsBack = start && last?.kind === "handle";

	return `${commands.join(" ")}${bendsBack ? ` ${start.x},${start.y}` : ""}Z`;
}
