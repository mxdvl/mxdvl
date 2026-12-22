type Env = { ASSETS: { fetch(url: URL): Promise<Response> } };

/** Only runs when no static asset matches: `/` and unknown paths */
export default {
	async fetch(request: Request, { ASSETS }: Env) {
		const lang = preferredLanguage(request.headers.get("Accept-Language"));

		if (new URL(request.url).pathname === "/") {
			return Response.redirect(new URL(lang === "fr" ? "/allô" : "/hi", request.url).href);
		}

		const { body, headers } = await ASSETS.fetch(new URL(lang === "fr" ? "/erreur" : "/error", request.url));
		return new Response(body, { status: 404, headers });
	},
};

/** The first supported language listed in the header, or English */
function preferredLanguage(header: string | null) {
	return (header ?? "")
		.split(",")
		.map((tag) => tag.trim().slice(0, 2))
		.find((tag) => tag === "en" || tag === "fr") ?? "en";
}
