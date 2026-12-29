/** @typedef {import("./components/lang.js").Lang} Lang */
/** @typedef {typeof units[number]} Unit */
/** @typedef {{ count: number, unit: Unit }} Frequency */
/** @typedef {{ style: "times" | "every", unit: Unit, value: number, exact: boolean }} Equivalent */

export const units = /** @type {const} */ (["H", "D", "W", "M", "Y"]);
export const counts = /** @type {const} */ ([1, 2, 3, 4, 5, 6]);

export const initial = /** @type {const} @satisfies {Frequency} */ ({ count: 3, unit: "D" });

export const labels = /** @type {const} @satisfies {Record<Unit, Record<Lang, string>>} */ ({
	H: { en: "hour", fr: "heure" },
	D: { en: "day", fr: "jour" },
	W: { en: "week", fr: "semaine" },
	M: { en: "month", fr: "mois" },
	Y: { en: "year", fr: "an" },
});

const keys = /** @type {const} @satisfies {Record<Lang, Record<keyof Frequency, string>>} */ ({
	en: { count: "times", unit: "per" },
	fr: { count: "fois", unit: "par" },
});

const day = 24;
const year = 365.25 * day;

const hours = /** @type {const} @satisfies {Record<Unit, number>} */ ({
	H: 1,
	D: day,
	W: 7 * day,
	M: year / 12,
	Y: year,
});

/**
 * Read a frequency from a query string like `?times=5&per=year` or `?fois=5&par=an`, ignoring anything the tool can’t show.
 *
 * @param {{ search: string, lang: Lang }} options
 * @returns {Frequency}
 */
export function parse({ search, lang }) {
	const params = new URLSearchParams(search);

	return {
		count: counts.find((count) => String(count) === params.get(keys[lang].count)) ?? initial.count,
		unit: units.find((unit) => labels[unit][lang] === params.get(keys[lang].unit)) ?? initial.unit,
	};
}

/**
 * The query string for a frequency, empty for the initial one.
 *
 * @param {Frequency & { lang: Lang }} options
 */
export function format({ count, unit, lang }) {
	if (count === initial.count && unit === initial.unit) return "";
	return `?${new URLSearchParams({
		[keys[lang].count]: String(count),
		[keys[lang].unit]: labels[unit][lang],
	})}`;
}

/**
 * The same frequency, seen from another unit: “3 times a day” in hours is “once every 8 hours”.
 *
 * @param {Frequency & { to: Unit }} options
 * @returns {Equivalent}
 */
export function convert({ count, unit, to }) {
	const times = (count * hours[to]) / hours[unit];
	const style = times >= 1 ? "times" : "every";
	const precise = style === "times" ? times : 1 / times;
	const value = approximate(precise);

	return { style, unit: to, value, exact: Math.abs(value - precise) < 1e-9 };
}

/**
 * One significant digit if it lands close, two otherwise: 21 → 20, but 24 → 24.
 *
 * @param {number} value
 */
export function approximate(value) {
	const [one, two] = [round({ value, digits: 1 }), round({ value, digits: 2 })];
	const close = Math.abs(one - value) / value < 0.09;

	return close ? one : two;
}

/** @param {{ value: number, digits: number }} options */
const round = ({ value, digits }) => Number(value.toPrecision(digits));

/**
 * @param {Omit<Equivalent, "exact"> & { lang: Lang }} options
 */
export function describe({ style, unit, value, lang }) {
	const number = new Intl.NumberFormat(lang).format(value);
	const { once, times } = words[lang];
	const { per, every, everyMany } = phrases[unit][lang];

	if (style === "times") return `${value === 1 ? once : times(number)} ${per}`;
	return `${once} ${value === 1 ? every : everyMany(number)}`;
}

const words = /** @type {const} @satisfies {Record<Lang, { once: string, times: (number: string) => string }>} */ ({
	en: { once: "once", times: (number) => (number === "2" ? "twice" : `${number} times`) },
	fr: { once: "une fois", times: (number) => `${number} fois` },
});

/** @typedef {{ per: string, every: string, everyMany: (number: string) => string }} Phrases */

const phrases = /** @type {const} @satisfies {Record<Unit, Record<Lang, Phrases>>} */ ({
	H: {
		en: { per: "an hour", every: "every hour", everyMany: (number) => `every ${number} hours` },
		fr: { per: "par heure", every: "toutes les heures", everyMany: (number) => `toutes les ${number} heures` },
	},
	D: {
		en: { per: "a day", every: "every day", everyMany: (number) => `every ${number} days` },
		fr: { per: "par jour", every: "tous les jours", everyMany: (number) => `tous les ${number} jours` },
	},
	W: {
		en: { per: "a week", every: "every week", everyMany: (number) => `every ${number} weeks` },
		fr: {
			per: "par semaine",
			every: "toutes les semaines",
			everyMany: (number) => `toutes les ${number} semaines`,
		},
	},
	M: {
		en: { per: "a month", every: "every month", everyMany: (number) => `every ${number} months` },
		fr: { per: "par mois", every: "tous les mois", everyMany: (number) => `tous les ${number} mois` },
	},
	Y: {
		en: { per: "a year", every: "every year", everyMany: (number) => `every ${number} years` },
		fr: { per: "par an", every: "tous les ans", everyMany: (number) => `tous les ${number} ans` },
	},
});
