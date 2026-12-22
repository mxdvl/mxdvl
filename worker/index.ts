/** Only runs on `/`, see `run_worker_first` in wrangler.jsonc: everything else is a static asset */
export default {
	fetch(request: Request) {
		const lang = preferredLanguage(request.headers.get("Accept-Language"));
		return Response.redirect(new URL(lang === "fr" ? "/allô" : "/hi", request.url).href);
	},
};

/** The first supported language listed in the header, or English */
function preferredLanguage(header: string | null) {
	return (header ?? "")
		.split(",")
		.map((tag) => tag.trim().slice(0, 2))
		.find((tag) => tag === "en" || tag === "fr") ?? "en";
}
