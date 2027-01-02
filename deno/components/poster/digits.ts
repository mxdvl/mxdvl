/**
 * The digits of the 2027 poster, drawn with the pen of MenuXDVL: see typeface/letters.ts for the paths.
 * They fill their box whatever their weight, and only the digits of the prime years are there.
 */

import { draw, type Outline } from "../../../typeface/draw.ts";

type Box = { width: number; height: number; weight: number };

/** The middle of the line: `right` and `bottom` are as far as the pen goes, `half` is half its thickness */
type Pen = { right: number; bottom: number; half: number };

const line = (path: string, { half }: Pen): Outline[] => draw({ width: 0, pieces: [path] }, { weight: 2 * half });

/** How far a corner goes along the top or the bottom. Wider digits only get longer straight lines. */
const ROUND = 2;

const digits = {
	0: (pen: Pen) => {
		const { right: r, bottom: b } = pen;
		return line(
			`M0,${b / 4} Q0,0 ${ROUND},0 L${r - ROUND},0 Q${r},0 ${r},${b / 4}` +
				`L${r},${b * 3 / 4} Q${r},${b} ${r - ROUND},${b} L${ROUND},${b} Q0,${b} 0,${b * 3 / 4} Z`,
			pen,
		);
	},

	1: (pen: Pen) => {
		const { right: r, bottom: b } = pen;
		return [...line(`M${r / 2},0 L${r / 2},${b}`, pen), ...line(`M0,${b} L${r},${b}`, pen), flag(pen)];
	},

	2: (pen: Pen) => {
		const { right: r, bottom: b, half } = pen;
		const outlines = line(
			`M0,${b / 4} Q0,0 ${ROUND},0 L${r - ROUND},0 Q${r},0 ${r},${b / 4}` +
				`Q${r},${b * 0.465} ${r * 0.55},${b * 0.566} Q0,${b * 0.688} 0,${b} L${r},${b}`,
			pen,
		);
		// Bold lines start higher, to stay clear of the diagonal. An outline begins and ends where its line starts.
		const shift = Math.max(0, half - 1);
		return outlines.map((outline) =>
			outline.map((dot, index) =>
				index === 0 || index === outline.length - 1 ? { ...dot, y: dot.y - shift } : dot
			)
		);
	},

	3: (pen: Pen) => {
		const { right: r, bottom: b } = pen;
		const waist = b * 0.475;
		return [
			...line(
				`M0,${b / 4} Q0,0 ${ROUND},0 L${r - ROUND},0 Q${r},0 ${r},${waist / 2}` +
					`Q${r},${waist} ${r - ROUND},${waist} L${r / 2},${waist}`,
				pen,
			),
			...line(
				`M${r / 2},${waist} L${r - ROUND},${waist} Q${r},${waist} ${r},${(waist + b) / 2}` +
					`Q${r},${b} ${r - ROUND},${b} L${ROUND},${b} Q0,${b} 0,${b * 3 / 4}`,
				pen,
			),
		];
	},

	7: (pen: Pen) => [seven(pen)],

	9: (pen: Pen) => {
		const { right: r, bottom: b } = pen;
		const waist = b * 0.525;
		return line(
			`M${r},${waist / 2} Q${r},${waist} ${r - ROUND},${waist} L${ROUND},${waist} Q0,${waist} 0,${waist / 2}` +
				`Q0,0 ${ROUND},0 L${r - ROUND},0 Q${r},0 ${r},${waist / 2}` +
				`L${r},${b * 3 / 4} Q${r},${b} ${r - ROUND},${b} L${ROUND},${b} Q0,${b} 0,${b * 0.8}`,
			pen,
		);
	},
};

const corner = (x: number, y: number) => ({ x, y, kind: "corner" }) as const;
const handle = (x: number, y: number) => ({ x, y, kind: "handle" }) as const;

/** The flag of the 1, which curves down from the top of the stem and ends flat */
function flag({ right, half }: Pen): Outline {
	const stem = right / 2;
	const [tip, top] = [stem - half - 0.45 - right / 4, 1.35 - half];
	const bottom = top + half * 1.8;
	return [
		corner(tip, top),
		handle(stem - half, top),
		corner(stem - half, -half),
		corner(stem, -half),
		corner(stem, bottom),
		corner(tip, bottom),
	];
}

/** The 7 has a pointed corner, which is cut to stay in the box */
function seven({ right, bottom, half }: Pen): Outline {
	const foot = right / 4;
	const lean = (right - foot) / bottom;
	/** Half the width of the diagonal, when cut flat */
	const wide = half * Math.hypot(1, lean);
	const middle = (y: number) => right - y * lean;
	return [
		corner(-half, -half),
		corner(right + half, -half),
		corner(right + half, (wide - half) / lean),
		corner(middle(bottom + half) + wide, bottom + half),
		corner(middle(bottom + half) - wide, bottom + half),
		corner(middle(half) - wide, half),
		corner(-half, half),
	];
}

const isDigit = (character: string): character is `${keyof typeof digits}` => character in digits;

/** Outlines of a digit, with the top left of its box at 0,0 */
export function digit(character: string, { width, height, weight }: Box): Outline[] {
	if (!isDigit(character)) return [];
	const half = weight / 2;
	return digits[character]({ right: width - weight, bottom: height - weight, half })
		.map((outline) => outline.map((dot) => ({ ...dot, x: dot.x + half, y: dot.y + half })));
}
