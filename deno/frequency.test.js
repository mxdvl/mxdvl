import { assertEquals } from "@std/assert";
import { approximate, convert, describe, format, initial, parse, units } from "./frequency.js";

/** @param {Parameters<typeof convert>[0] & { lang?: "en" | "fr" }} options */
const phrase = ({ lang = "en", ...options }) => {
	const equivalent = convert(options);
	return `${equivalent.exact ? "=" : "≈"} ${describe({ ...equivalent, lang })}`;
};

Deno.test("Frequency - 3 times a day", () => {
	assertEquals(units.map((to) => phrase({ count: 3, unit: "D", to })), [
		"= once every 8 hours",
		"= 3 times a day",
		"≈ 20 times a week",
		"≈ 90 times a month",
		"≈ 1,000 times a year",
	]);
});

Deno.test("Frequency - 5 times a year", () => {
	assertEquals(units.map((to) => phrase({ count: 5, unit: "Y", to })), [
		"≈ once every 1,800 hours",
		"≈ once every 70 days",
		"≈ once every 10 weeks",
		"= once every 2.4 months",
		"= 5 times a year",
	]);
});

Deno.test("Frequency - French", () => {
	assertEquals(units.map((to) => phrase({ count: 3, unit: "W", to, lang: "fr" })), [
		"≈ une fois toutes les 60 heures",
		"≈ une fois tous les 2,3 jours",
		"= 3 fois par semaine",
		"≈ 13 fois par mois",
		"≈ 160 fois par an",
	]);
});

Deno.test("Frequency - once and twice", () => {
	assertEquals(phrase({ count: 1, unit: "D", to: "D" }), "= once a day");
	assertEquals(phrase({ count: 2, unit: "W", to: "W" }), "= twice a week");
});

Deno.test("Frequency - approximate drops to one significant digit when close", () => {
	assertEquals([2.333, 21, 24, 52.18, 168, 365.25, 730.5, 1095.75, 8766].map(approximate), [
		2.3,
		20,
		24,
		50,
		170,
		370,
		700,
		1000,
		9000,
	]);
});

Deno.test("Frequency - query string", () => {
	const frequency = /** @type {const} */ ({ count: 5, unit: "Y" });

	assertEquals(format({ ...frequency, lang: "en" }), "?times=5&per=year");
	assertEquals(format({ ...frequency, lang: "fr" }), "?fois=5&par=an");
	assertEquals(parse({ search: "?times=5&per=year", lang: "en" }), frequency);
	assertEquals(parse({ search: "?fois=5&par=an", lang: "fr" }), frequency);

	assertEquals(format({ ...initial, lang: "en" }), "");
	assertEquals(parse({ search: "", lang: "en" }), initial);
	assertEquals(parse({ search: "?times=7&per=fortnight", lang: "en" }), initial);
});
