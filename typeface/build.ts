/** Turns the drawings of letters.ts into deno/assets/MenuXDVL.woff2, and shows them in specimen.svg */
import svg2ttf from "svg2ttf";
import { compress } from "wawoff2";
import { draw, toPath } from "./draw.ts";
import { type Letter, letters, type Point } from "./letters.ts";
import { margins } from "./space.ts";
import { specimen } from "./specimen.ts";

const NAME = "MenuXDVL";

/** In pixels, as seen in the menu */
const FONT_SIZE = 18;
const STROKE = 2;

/** The em is the height of a letter, between the middle of its top and bottom strokes */
const HEIGHT = 8;
const EM = 1000;
const UNIT = EM / HEIGHT;
const weight = STROKE / FONT_SIZE * HEIGHT;

/** In fonts, y goes up from the bottom of the letters */
const place = ({ x, y }: Point): Point => ({ x: Math.round(x * UNIT), y: Math.round((HEIGHT - y) * UNIT) });

function toGlyph([name, letter]: [string, Letter]) {
	const { left, right } = margins(letter, { weight });
	const outlines = draw(letter, { weight })
		.map((outline) => outline.map((dot) => ({ ...dot, ...place({ x: dot.x + left, y: dot.y }) })));

	return {
		name,
		letter,
		left,
		advance: Math.round((left + letter.width + right) * UNIT),
		path: outlines.map(toPath).join(""),
	};
}

const glyphs = Object.entries(letters).map(toGlyph);

const svg = `
<svg xmlns="http://www.w3.org/2000/svg">
	<font id="${NAME}" horiz-adv-x="${EM}">
		<font-face font-family="${NAME}" units-per-em="${EM}" ascent="1200" descent="-200"/>
		<missing-glyph/>
		${
	glyphs.map(({ name, advance, path }) => `<glyph unicode="${name}" horiz-adv-x="${advance}" d="${path}"/>`).join("")
}
	</font>
</svg>`;

// A fixed date, so the same drawings always give the same file
const ttf = svg2ttf(svg, { ts: Date.UTC(2026, 11, 30) / 1000 });
const woff2 = await compress(ttf.buffer);

await Deno.writeFile(new URL(`../deno/assets/${NAME}.woff2`, import.meta.url), woff2);
await Deno.writeTextFile(new URL("specimen.svg", import.meta.url), specimen(glyphs));
console.log(`${NAME}.woff2:`, glyphs.length, "glyphs,", woff2.length, "bytes");
