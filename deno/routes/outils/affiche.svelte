<script lang="ts">
	import Alternates from "../../components/Alternates.svelte";
	import Layout from "../../components/Layout.svelte";
	import Poster from "../../components/Poster.island.svelte";

	const lang = "fr";
</script>

<svelte:head>
	<!-- Hidden for now: not in the list of tools, nor in search results -->
	<meta name="robots" content="noindex">
</svelte:head>

<Alternates en="/tools/poster" fr="/outils/affiche" />

<Layout {lang} url={new URL("https://www.mxdvl.com/outils/affiche")} title="2027">
	<Poster {lang} />
</Layout>
