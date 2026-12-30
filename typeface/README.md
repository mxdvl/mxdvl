# MenuXDVL

The capitals of the menu on [mxdvl.com](https://mxdvl.com/hi).

![Specimen of MenuXDVL](specimen.svg)

They grew from the digits drawn for the [parkrun tokens](https://github.com/mxdvl/mxdvl/pull/1050): a single line on a
grid 4 units wide and 8 tall, with rounded corners. The middle of that line is on the grid, and it is 2px thick, like
the logo and the dots.

There are only the letters A to Z, and a space.

## Change it

1. Edit a letter in `letters.ts`
2. Run `mise run typeface`
3. Look at `specimen.svg`, or at the menu with `mise run dev`

Letters are SVG paths, where `Q` is a rounded corner. This is `U`: down the left side, around the two corners, and back
up.

```js
U: { width: 4, pieces: ["M0,0 L0,6 Q0,8 2,8 Q4,8 4,6 L4,0"] },
```

Diagonals use `slant` instead, so that they end flat.

## How it works

| File          | What it does                                                   |
| ------------- | -------------------------------------------------------------- |
| `letters.ts`  | the drawings                                                   |
| `draw.ts`     | gives thickness to the lines, and shape to the rounded corners |
| `space.ts`    | gives each letter its margins, by comparing it to an `H`       |
| `build.ts`    | puts it all in an SVG font, then converts it to WOFF2          |
| `specimen.ts` | draws the picture above                                        |

The size of the font is the height of a capital, between the middle of its top and bottom strokes. So letters set at
`18px` fill one step of the grid of the site.

The font is made for that size only: at `36px`, its lines would be 4px thick. That is why the large letters of the
specimen are drawn again, with thin lines.
