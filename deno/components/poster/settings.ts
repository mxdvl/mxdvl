/** What can be changed on the 2027 poster, and how it is written in the URL */

import type { Lang } from "../lang.js";

export type Settings = {
	/** background */
	paper: string;
	/** 1993 */
	first: string;
	/** 2017 */
	last: string;
	/** 2027 */
	now: string;
	/** tagline */
	ink: string;
	/** thickness of 1993 */
	thin: number;
	/** thickness of 2027 */
	bold: number;
	/** in between, lines get thicker with each year, or with each row */
	pace: "years" | "rows";
	tagline: Lang | "none";
};

export const colours = ["paper", "first", "last", "now", "ink"] as const;
export const weights = { min: 0.2, max: 3.2, step: 0.05 } as const;

export const defaults = (lang: Lang): Settings => ({
	paper: "#8fc4ae",
	first: "#1c4c2b",
	last: "#172e2b",
	now: "#ef5c00",
	ink: "#fff6e6",
	thin: 0.5,
	bold: 2.75,
	pace: "years",
	tagline: lang,
});

/** Accepts `#abc`, `abcdef`… and gives back `#aabbcc` */
export function parseColour(text: string | null): string | undefined {
	const hex = text?.trim().replace(/^#/, "").toLowerCase() ?? "";
	if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
	if (/^[0-9a-f]{3}$/.test(hex)) return `#${[...hex].map((digit) => digit + digit).join("")}`;
}

function parseWeight(text: string | null): number | undefined {
	const weight = text ? Number(text) : NaN;
	return weight >= weights.min && weight <= weights.max ? weight : undefined;
}

const oneOf = <const Options extends readonly string[]>(options: Options, text: string | null) =>
	options.find((option): option is Options[number] => option === text);

/** Anything missing or unreadable takes its default value */
export function fromQuery(query: string, lang: Lang): Settings {
	const params = new URLSearchParams(query);
	const base = defaults(lang);
	return {
		paper: parseColour(params.get("paper")) ?? base.paper,
		first: parseColour(params.get("first")) ?? base.first,
		last: parseColour(params.get("last")) ?? base.last,
		now: parseColour(params.get("now")) ?? base.now,
		ink: parseColour(params.get("ink")) ?? base.ink,
		thin: parseWeight(params.get("thin")) ?? base.thin,
		bold: parseWeight(params.get("bold")) ?? base.bold,
		pace: oneOf(["years", "rows"], params.get("pace")) ?? base.pace,
		tagline: oneOf(["en", "fr", "none"], params.get("tagline")) ?? base.tagline,
	};
}

/** Only what differs from the defaults, so the untouched poster has a clean URL */
export function toQuery(settings: Settings, lang: Lang): string {
	const base: Record<string, unknown> = defaults(lang);
	const changed = Object.entries(settings)
		.filter(([key, value]) => value !== base[key])
		.map(([key, value]) => [key, String(value).replace("#", "")]);
	return changed.length > 0 ? `?${new URLSearchParams(changed)}` : "";
}
