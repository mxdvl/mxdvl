<script>
	import Alternates from "../../components/Alternates.svelte";
	import Frequency from "../../components/Frequency.island.svelte";
	import Layout from "../../components/Layout.svelte";

	const lang = "fr";
</script>

<Alternates en="/tools/frequency" fr="/outils/fréquence" />

<Layout {lang}>
	<Frequency {lang} />
</Layout>
