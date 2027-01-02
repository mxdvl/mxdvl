<script lang="ts">
	import { onMount } from "svelte";
	import { convert, counts, describe, format, initial, labels, parse, units } from "../frequency.js";
	import type { Unit } from "../frequency.js";
	import type { Lang } from "./lang.js";

	let { lang = "en" }: { lang: Lang } = $props();

	let count = $state<number>(initial.count);
	let unit = $state<Unit>(initial.unit);

	let equivalents = $derived(units.filter((to) => to !== unit).map((to) => convert({ count, unit, to })));

	// Client-side only, so server and first client render match
	onMount(() => {
		({ count, unit } = parse({ search: location.search, lang }));
	});

	$effect(() => {
		// An empty URL would keep the current query, so always include the path
		history.replaceState(null, "", location.pathname + format({ count, unit, lang }));
	});
</script>

<fieldset aria-label={lang === "fr" ? "Combien de fois" : "How many times"}>
	{#each counts as option}
		<label><input type="radio" name="count" value={option} bind:group={count} />{option}</label>
	{/each}
</fieldset>

<fieldset>
	<legend>
		{#if lang === "fr"}
			fois par
		{:else}
			{count === 1 ? "time" : "times"} every
		{/if}
	</legend>
	{#each units as option}
		<label><input type="radio" name="unit" value={option} bind:group={unit} />{labels[option][lang]}</label>
	{/each}
</fieldset>

<div aria-live="polite">
	<p><strong>{describe({ style: "times", unit, value: count, lang })}</strong></p>
	<ul>
		{#each equivalents as equivalent (equivalent.unit)}
			<li><span>{equivalent.exact ? "=" : "≈"}</span> {describe({ ...equivalent, lang })}</li>
		{/each}
	</ul>
</div>

<style>
	fieldset {
		display: flex;
		flex-wrap: wrap;
		margin: 0;
		padding: 0;
		border: none;
	}

	legend {
		padding: 0;
		line-height: var(--grid-double);
	}

	label {
		--frame: var(--skies);
		position: relative;
		box-sizing: border-box;
		min-width: var(--grid-double);
		height: var(--grid-double);
		padding: 0 calc(var(--grid) / 2);
		line-height: var(--grid-double);
		text-align: center;
		cursor: pointer;
	}

	label::before {
		content: "";
		position: absolute;
		inset: -1px;
		border: 2px solid var(--frame);
		pointer-events: none;
	}

	label:hover,
	label:has(:checked) {
		--frame: var(--ocean);
		z-index: 1;
	}

	label:has(:checked) {
		font-weight: 540;
	}

	label:has(:focus-visible) {
		--frame: var(--glint);
	}

	input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}

	div {
		margin-top: var(--grid);
	}

	ul {
		list-style-type: none;
		margin: 0;
		padding: 0;
	}

	li {
		line-height: var(--grid-double);
		font-variant-numeric: tabular-nums;
	}

	span {
		display: inline-block;
		width: var(--grid);
		color: var(--ocean);
	}
</style>
