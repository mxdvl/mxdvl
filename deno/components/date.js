const locales = /** @type {const} */ ({ en: "en-GB", fr: "fr-FR" });

/**
 * Write a date in full, such as “24 December 2026” or “24 décembre 2026”
 *
 * @param {string} date - ISO 8601, such as "2026-12-24"
 * @param {{ lang: import("./lang.js").Lang }} options
 */
export const fullDate = (date, { lang }) =>
	new Date(date).toLocaleDateString(locales[lang], { dateStyle: "long", timeZone: "UTC" });
