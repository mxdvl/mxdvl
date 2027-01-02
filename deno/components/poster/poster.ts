/** Where everything goes on the 2027 poster */

import { toPath } from "../../../typeface/draw.ts";
import { digit } from "./digits.ts";
import type { Settings } from "./settings.ts";

/** 2027, and the six prime years before it */
export const years = [1993, 1997, 1999, 2003, 2011, 2017, 2027] as const;
type Year = typeof years[number];

/** In pixels */
export const WIDTH = 1200;
export const HEIGHT = 1800;

// All the other lengths are in units of the pen
const LINE = 10.6;
const LEADING = 0.45;
const MARGIN = 0.9;
const GAP = 0.3;

/** How much of 1993 is above the top of the poster */
const HIDDEN = 0.4 * LINE;

const height = years.length * (LINE + LEADING) - LEADING - HIDDEN + MARGIN;
const UNIT = HEIGHT / height;
const DIGIT = (WIDTH / UNIT - 2 * MARGIN - 3 * GAP) / 4;

const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** How far a year is between two others, from 0 to 1 */
function progress(year: Year, { from, to, pace }: { from: Year; to: Year; pace: Settings["pace"] }): number {
	const position = (year: Year) => pace === "years" ? year : years.indexOf(year);
	return (position(year) - position(from)) / (position(to) - position(from));
}

/** From 1993 to 2027 */
export const weight = (year: Year, { thin, bold, pace }: Settings): number =>
	mix(thin, bold, progress(year, { from: 1993, to: 2027, pace }));

/** From 1993 to 2017, as 2027 has its own colour */
export function colour(year: Year, { first, last, now, pace }: Settings): string {
	if (year === 2027) return now;
	const t = progress(year, { from: 1993, to: 2017, pace });
	const channels = [1, 3, 5].map((start) => {
		const [a, b] = [first, last].map((hex) => parseInt(hex.slice(start, start + 2), 16));
		return Math.round(mix(a ?? 0, b ?? 0, t)).toString(16).padStart(2, "0");
	});
	return `#${channels.join("")}`;
}

/** An SVG path with the four digits of a year */
export const path = (year: Year, settings: Settings): string =>
	[...String(year)].flatMap((character, column) =>
		digit(character, { width: DIGIT, height: LINE, weight: weight(year, settings) })
			.map((outline) =>
				toPath(outline.map((dot) => ({
					...dot,
					x: pixels(MARGIN + column * (DIGIT + GAP) + dot.x),
					y: pixels(years.indexOf(year) * (LINE + LEADING) - HIDDEN + dot.y),
				})))
			)
	).join("");

const pixels = (units: number) => Math.round(units * UNIT * 10) / 10;
