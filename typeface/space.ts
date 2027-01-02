/** Gives each letter the white it needs on both sides, by comparing it to an H, row by row. */

import { type Segment, strokes, walk } from "./draw.ts";
import { type Letter, letters } from "./letters.ts";

const ROWS_PER_UNIT = 2;
const [TOP, BOTTOM] = [0, 8];

/** Room between two stems, like in HH. */
const STEMS = 2.4;
/** How much open shapes, like L or T, draw their neighbour in. */
const PULL = 0.6;
/** White further than this no longer counts. */
const DEEPEST = 2;
/** The least white between two strokes. */
const CLEARANCE = 1.05;

/** The white between a letter and the sides of its box. */
type White = { left: number; right: number };
type Rows = ReadonlyMap<number, White>;

function measure({ width, pieces }: Letter): Rows {
	const segments = pieces.flatMap((piece): readonly Segment[] =>
		typeof piece === "string" ? strokes(piece).flatMap(({ segments }) => segments) : [piece]
	);
	const points = segments.flatMap((segment) => walk(segment, { pieces: 32 }));
	const rows = Map.groupBy(points, ({ y }) => Math.round(y * ROWS_PER_UNIT));

	return new Map(
		[...rows].map(([row, points]) => {
			const across = points.map(({ x }) => x);
			return [row, { left: Math.min(...across), right: width - Math.max(...across) }];
		}),
	);
}

/** The room two letters need, so that all pairs seem equally close. */
function between(before: Rows, after: Rows, { weight }: { weight: number }): number {
	const height = (BOTTOM - TOP) * ROWS_PER_UNIT + 1;
	const whites = Array.from({ length: height }, (_, row) => {
		const white = (before.get(row)?.right ?? DEEPEST) + (after.get(row)?.left ?? DEEPEST);
		return Math.min(DEEPEST, white);
	});
	const average = whites.reduce((sum, white) => sum + white) / whites.length;

	// Strokes are thick, so look at the rows above and below too
	const nearest = Math.min(
		...[...before].flatMap(([row, { right }]) =>
			[row - 1, row, row + 1].map((row) => right + (after.get(row)?.left ?? Infinity))
		),
	);

	return Math.max(STEMS - PULL * average, weight + CLEARANCE - nearest);
}

/** The white to add on each side of a letter. */
export function margins(letter: Letter, { weight }: { weight: number }): White {
	const [stem, rows] = [measure(letters.H), measure(letter)];
	const half = between(stem, stem, { weight }) / 2;

	return { left: between(stem, rows, { weight }) - half, right: between(rows, stem, { weight }) - half };
}
