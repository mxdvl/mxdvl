<script>
	import Layout from "./Layout.svelte";
	import { fullDate } from "./date.js";

	/** @type {string} */
	export let title;

	/** @type {string} ISO 8601, such as "2026-12-24" */
	export let date;

	/** @type {import("./lang.js").Lang} the language the note is written in */
	export let lang;
</script>

<Layout {lang} {title} url={new URL("https://www.mxdvl.com/notes")}>
	<article>
		<h1>{title}</h1>
		<time datetime={date}>{fullDate(date, { lang })}</time>

		<slot />
	</article>
</Layout>

<style>
	article {
		max-width: 36rem;
		line-height: calc(1.5 * var(--grid));
	}
</style>
