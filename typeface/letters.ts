/**
 * The drawings of MenuXDVL. This is the file to edit.
 *
 * Letters are drawn as the path of a pen. x goes right, y goes down:
 * the top of a letter is at 0 and its bottom at 8. Letters are 4 wide, and M and W are 6.
 *
 * Strings are SVG paths, made of four commands:
 *
 *     M x,y        lift the pen and move to x,y
 *     L x,y        straight line to x,y
 *     Q a,b x,y    rounded corner to x,y, where a,b is the tip of the corner if it were sharp
 *     Z            close the path
 *
 * Diagonals are drawn with `slant`, so that their ends are cut flat.
 */

export type Point = { x: number; y: number };

/**
 * - left: lines up with the left edge of a stem
 * - right: lines up with the right edge of a stem
 * - tip: the point of an A or a V
 * - hidden: inside another stroke
 * - wall: cut vertically, where two halves meet or against a stem
 */
export type End = Point & { kind: "left" | "right" | "tip" | "hidden" | "wall" };
export type Slant = { start: End; end: End };
export type Letter = { width: number; pieces: ReadonlyArray<string | Slant> };

const end = (kind: End["kind"]) => (x: number, y: number): End => ({ x, y, kind });
const left = end("left");
const right = end("right");
const tip = end("tip");
const hidden = end("hidden");
const wall = end("wall");

const slant = (start: End, end: End): Slant => ({ start, end });

const ring = "M0,2 Q0,0 2,0 Q4,0 4,2 L4,6 Q4,8 2,8 Q0,8 0,6 Z";
const bowl = "M0,8 L0,0 L2,0 Q4,0 4,2 L4,2.5 Q4,4.5 2,4.5 L0,4.5";

export const letters = {
	A: { width: 4, pieces: ["M0.8,5.4 L3.2,5.4", slant(left(0, 8), tip(2, 0)), slant(right(4, 8), tip(2, 0))] },
	B: { width: 4, pieces: ["M0,3.8 L2,3.8 Q4,3.8 4,5.8 L4,6 Q4,8 2,8 L0,8 L0,0 L2,0 Q4,0 4,1.9 Q4,3.8 2,3.8"] },
	C: { width: 4, pieces: ["M4,2 Q4,0 2,0 Q0,0 0,2 L0,6 Q0,8 2,8 Q4,8 4,6"] },
	D: { width: 4, pieces: ["M0,0 L1.5,0 Q4,0 4,2.5 L4,5.5 Q4,8 1.5,8 L0,8 Z"] },
	E: { width: 4, pieces: ["M4,0 L0,0 L0,8 L4,8 M0,3.8 L3.4,3.8"] },
	F: { width: 4, pieces: ["M4,0 L0,0 L0,8 M0,3.8 L3.4,3.8"] },
	G: { width: 4, pieces: ["M4,2 Q4,0 2,0 Q0,0 0,2 L0,6 Q0,8 2,8 Q4,8 4,6 L4,4.3 L2.3,4.3"] },
	H: { width: 4, pieces: ["M0,0 L0,8 M4,0 L4,8 M0,3.8 L4,3.8"] },
	I: { width: 0, pieces: ["M0,0 L0,8"] },
	J: { width: 4, pieces: ["M4,0 L4,6 Q4,8 2,8 Q0,8 0,6"] },
	K: { width: 4, pieces: ["M0,0 L0,8", slant(right(4, 0), wall(0, 4.8)), slant(hidden(1.4, 3.12), right(4, 8))] },
	L: { width: 4, pieces: ["M0,0 L0,8 L4,8"] },
	M: {
		width: 6,
		pieces: ["M0,8 L0,0 M6,0 L6,8", slant(left(0, 0), wall(3, 4.6)), slant(right(6, 0), wall(3, 4.6))],
	},
	N: { width: 4, pieces: ["M0,8 L0,0 M4,8 L4,0", slant(left(0, 0), right(4, 8))] },
	O: { width: 4, pieces: [ring] },
	P: { width: 4, pieces: [bowl] },
	Q: { width: 4, pieces: [ring, slant(hidden(2.4, 5.6), right(4.1, 8.4))] },
	R: { width: 4, pieces: [bowl, slant(hidden(2, 4.5), right(4, 8))] },
	S: { width: 4, pieces: ["M4,1.86 Q4,0 2,0 Q0,0 0,1.9 Q0,3.8 2,3.8 Q4,3.8 4,5.9 Q4,8 2,8 Q0,8 0,6.14"] },
	T: { width: 4, pieces: ["M0,0 L4,0 M2,0 L2,8"] },
	U: { width: 4, pieces: ["M0,0 L0,6 Q0,8 2,8 Q4,8 4,6 L4,0"] },
	V: { width: 4, pieces: [slant(left(0, 0), tip(2, 8)), slant(right(4, 0), tip(2, 8))] },
	W: {
		width: 6,
		pieces: [
			slant(left(0, 0), tip(1, 8)),
			slant(tip(1, 8), tip(3, 1)),
			slant(tip(3, 1), tip(5, 8)),
			slant(tip(5, 8), right(6, 0)),
		],
	},
	X: { width: 4, pieces: [slant(left(0, 0), right(4, 8)), slant(right(4, 0), left(0, 8))] },
	Y: { width: 4, pieces: ["M2,4.4 L2,8", slant(left(0, 0), wall(2, 4.4)), slant(right(4, 0), wall(2, 4.4))] },
	Z: { width: 4, pieces: ["M0,0 L4,0 L0,8 L4,8"] },
	" ": { width: 2, pieces: [] },
} satisfies Record<string, Letter>;
