/** @typedef {import("./components/lang.js").Lang} Lang */
/** @typedef {typeof units[number]} Unit */
/** @typedef {Record<Unit, string>} PerUnit */
/** @typedef {{ count: number, unit: Unit }} Frequency */
/** @typedef {{ style: "times" | "every", unit: Unit, value: number, exact: boolean }} Equivalent */

export const units = /** @type {const} */ (["H", "D", "W", "M", "Y"]);
export const counts = /** @type {const} */ ([1, 2, 3, 4, 5, 6]);

export const initial = /** @type {const} @satisfies {Frequency} */ ({ count: 3, unit: "D" });

export const labels = /** @type {const} @satisfies {Record<Lang, PerUnit>} */ ({
	en: { H: "hour", D: "day", W: "week", M: "month", Y: "year" },
	fr: { H: "heure", D: "jour", W: "semaine", M: "mois", Y: "an" },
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
 * @param {string} search
 * @param {{ lang: Lang }} options
 * @returns {Frequency}
 */
export function parse(search, { lang }) {
	const params = new URLSearchParams(search);

	return {
		count: counts.find((count) => String(count) === params.get(keys[lang].count)) ?? initial.count,
		unit: units.find((unit) => labels[lang][unit] === params.get(keys[lang].unit)) ?? initial.unit,
	};
}

/**
 * The query string for a frequency, empty for the initial one.
 *
 * @param {Frequency} frequency
 * @param {{ lang: Lang }} options
 */
export function format({ count, unit }, { lang }) {
	if (count === initial.count && unit === initial.unit) return "";
	return `?${new URLSearchParams({
		[keys[lang].count]: String(count),
		[keys[lang].unit]: labels[lang][unit],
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
	const [one, two] = [round(value, { digits: 1 }), round(value, { digits: 2 })];
	const close = Math.abs(one - value) / value < 0.09;

	return close ? one : two;
}

/**
 * @param {number} value
 * @param {{ digits: number }} options
 */
const round = (value, { digits }) => Number(value.toPrecision(digits));

/**
 * @param {Pick<Equivalent, "style" | "unit" | "value">} equivalent
 * @param {{ lang: Lang }} options
 */
export function describe({ style, unit, value }, { lang }) {
	const number = new Intl.NumberFormat(lang).format(value);
	const { once, times, per, every, everyMany } = words[lang];

	if (style === "times") return `${value === 1 ? once : times(number)} ${per[unit]}`;
	return `${once} ${value === 1 ? every[unit] : everyMany(number)[unit]}`;
}

/**
 * @typedef {{
 * 	once: string,
 * 	times: (number: string) => string,
 * 	per: PerUnit,
 * 	every: PerUnit,
 * 	everyMany: (number: string) => PerUnit,
 * }} Words
 */

const words = /** @type {const} @satisfies {Record<Lang, Words>} */ ({
	en: {
		once: "once",
		times: (number) => (number === "2" ? "twice" : `${number} times`),
		per: { H: "an hour", D: "a day", W: "a week", M: "a month", Y: "a year" },
		every: {
			H: "every hour",
			D: "every day",
			W: "every week",
			M: "every month",
			Y: "every year",
		},
		everyMany: (number) => ({
			H: `every ${number} hours`,
			D: `every ${number} days`,
			W: `every ${number} weeks`,
			M: `every ${number} months`,
			Y: `every ${number} years`,
		}),
	},
	fr: {
		once: "une fois",
		times: (number) => `${number} fois`,
		per: { H: "par heure", D: "par jour", W: "par semaine", M: "par mois", Y: "par an" },
		every: {
			H: "toutes les heures",
			D: "tous les jours",
			W: "toutes les semaines",
			M: "tous les mois",
			Y: "tous les ans",
		},
		everyMany: (number) => ({
			H: `toutes les ${number} heures`,
			D: `tous les ${number} jours`,
			W: `toutes les ${number} semaines`,
			M: `tous les ${number} mois`,
			Y: `tous les ${number} ans`,
		}),
	},
});
