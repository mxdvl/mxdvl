<script>
	import Layout from "../components/Layout.svelte";
	import { fullDate } from "../components/date.js";

	/**
	 * Latest first. Notes are not translated: each has a single language.
	 *
	 * @type {ReadonlyArray<{ slug: string, title: string, date: string, lang: import("../components/lang.js").Lang }>}
	 */
	const notes = [
		{ slug: "decent-squash", title: "Decent Squash", date: "2026-12-24", lang: "en" },
	];
</script>

<Layout lang="en" url={new URL("https://www.mxdvl.com/notes")}>
	<h1>Notes</h1>

	<ul>
		{#each notes as { slug, title, date, lang }}
			<li {lang}>
				<a href="/notes/{slug}" hreflang={lang}>{title}</a>
				<time datetime={date}>{fullDate(date, { lang })}</time>
			</li>
		{/each}
	</ul>
</Layout>

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style-type: none;
	}

	li {
		padding: var(--grid) 0;
	}

	a,
	time {
		display: block;
		line-height: calc(1.5 * var(--grid));
	}
</style>
