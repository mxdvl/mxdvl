/** A picture of the typeface: how it is built, then how it reads at its real size. */

import { draw, toPath } from "./draw.ts";
import type { Letter } from "./letters.ts";

export type Glyph = {
	name: string;
	letter: Letter;
	/** White before the letter, in the grid of the drawings */
	left: number;
	/** Space it takes, in font units */
	advance: number;
};

/** The grid of the site, in pixels. Everything else here is counted in steps of this grid. */
const STEP = 18;
const [WIDTH, HEIGHT] = [39, 23];
/** Dots are in the middle of their square, so letters start there too */
const EDGE = 2.5;

const earth = "lch(18% 24 216)";
const clouds = "lch(98% 6 216)";
const skies = "lch(90% 12 216)";

/** In pixels, the same as the dots, whatever the size of the letters */
const STROKE = 2;

/** Between all letters, in em, like in the menu */
const LETTER_SPACING = 0.04;

/** Draws a letter. x is the left of its drawing, y its bottom. */
function show({ letter }: Glyph, { x, y, height }: { x: number; y: number; height: number }): string {
	const unit = height * STEP / 8;
	const outlines = draw(letter, { weight: STROKE / unit });
	const placed = outlines.map((outline) =>
		outline.map((dot) => ({
			...dot,
			x: round(x * STEP + dot.x * unit),
			y: round((y - height) * STEP + dot.y * unit),
		}))
	);
	return `<path d="${placed.map(toPath).join("")}"/>`;
}

export function specimen(glyphs: Glyph[]): string {
	const find = (text: string) => [...text].flatMap((name) => glyphs.find((glyph) => glyph.name === name) ?? []);

	/** Large letters, where one unit is one step of the grid. */
	const build = (text: string, { y, gap }: { y: number; gap: number }): string => {
		const letters = find(text);
		return letters.map((glyph, index) => {
			const before = sum(letters.slice(0, index).map(({ letter }) => letter.width + gap));
			return show(glyph, { x: EDGE + before, y, height: 8 });
		}).join("");
	};

	/** Text as it is on the site: letters keep their own spacing, and only the first one is on the grid. */
	const write = (text: string, { x = EDGE, y }: { x?: number; y: number }): string => {
		const letters = find(text);
		const from = x - (letters[0]?.left ?? 0) / 8;
		return letters.map((glyph, index) => {
			const before = sum(letters.slice(0, index).map(({ advance }) => advance / 1000 + LETTER_SPACING));
			return show(glyph, { x: from + before + glyph.left / 8, y, height: 1 });
		}).join("");
	};

	const menu = (words: string[], { y }: { y: number }) =>
		words.map((word, column) => write(word, { x: EDGE + column * 8, y })).join("");

	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH * STEP} ${HEIGHT * STEP}" width="${
		WIDTH * STEP
	}" fill="${earth}" role="img" aria-label="MenuXDVL">
	<pattern id="grid" width="${STEP}" height="${STEP}" patternUnits="userSpaceOnUse">
		<circle cx="${STEP / 2}" cy="${STEP / 2}" r="${STROKE / 2}" fill="${skies}"/>
	</pattern>
	<rect width="100%" height="100%" fill="${clouds}"/>
	<rect width="100%" height="100%" fill="url(#grid)"/>
	${build("MXDVL", { y: 10.5, gap: 3 })}
	${write("ABCDEFGHIJKLMNOPQRSTUVWXYZ", { y: 13.5 })}
	${write("UN BIEN MENU TRAVAIL", { y: 15.5 })}
	${menu(["WORKS", "NOTES", "TOOLS"], { y: 18.5 })}
	${menu(["TRAVAUX", "NOTES", "OUTILS"], { y: 20.5 })}
</svg>
`;
}

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);
const round = (value: number): number => Math.round(value * 1000) / 1000;
