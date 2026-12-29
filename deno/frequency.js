/** @typedef {import("./components/lang.js").Lang} Lang */
/** @typedef {typeof units[number]} Unit */
/** @typedef {Record<Unit, string>} PerUnit */
/** @typedef {{ count: number, unit: Unit }} Frequency */
/** @typedef {{ style: "times" | "every", unit: Unit, value: number, exact: boolean }} Equivalent */

export const units = /** @type {const} */ (["hour", "day", "week", "month", "year"]);
export const counts = /** @type {const} */ ([1, 2, 3, 4, 5, 6]);

export const initial = /** @type {const} @satisfies {Frequency} */ ({ count: 3, unit: "day" });

export const labels = /** @type {const} @satisfies {Record<Lang, PerUnit>} */ ({
	en: { hour: "hour", day: "day", week: "week", month: "month", year: "year" },
	fr: { hour: "heure", day: "jour", week: "semaine", month: "mois", year: "an" },
});

const keys = /** @type {const} @satisfies {Record<Lang, Record<keyof Frequency, string>>} */ ({
	en: { count: "times", unit: "per" },
	fr: { count: "fois", unit: "par" },
});

const day = 24;
const year = 365.25 * day;

const hours = /** @type {const} @satisfies {Record<Unit, number>} */ ({
	hour: 1,
	day,
	week: 7 * day,
	month: year / 12,
	year,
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
		per: { hour: "an hour", day: "a day", week: "a week", month: "a month", year: "a year" },
		every: {
			hour: "every hour",
			day: "every day",
			week: "every week",
			month: "every month",
			year: "every year",
		},
		everyMany: (number) => ({
			hour: `every ${number} hours`,
			day: `every ${number} days`,
			week: `every ${number} weeks`,
			month: `every ${number} months`,
			year: `every ${number} years`,
		}),
	},
	fr: {
		once: "une fois",
		times: (number) => `${number} fois`,
		per: { hour: "par heure", day: "par jour", week: "par semaine", month: "par mois", year: "par an" },
		every: {
			hour: "toutes les heures",
			day: "tous les jours",
			week: "toutes les semaines",
			month: "tous les mois",
			year: "tous les ans",
		},
		everyMany: (number) => ({
			hour: `toutes les ${number} heures`,
			day: `tous les ${number} jours`,
			week: `toutes les ${number} semaines`,
			month: `tous les ${number} mois`,
			year: `tous les ${number} ans`,
		}),
	},
});
