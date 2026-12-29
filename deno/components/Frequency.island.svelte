<script lang="ts">
	import { convert, describe, units, type Unit } from "../frequency.js";
	import type { Lang } from "./lang.js";

	let { lang = "en" }: { lang: Lang } = $props();

	const counts = [1, 2, 3, 4, 5, 6] as const;

	const labels = {
		en: { hour: "hour", day: "day", week: "week", month: "month", year: "year" },
		fr: { hour: "heure", day: "jour", week: "semaine", month: "mois", year: "an" },
	} as const satisfies Record<Lang, Record<Unit, string>>;

	let count = $state(3);
	let unit = $state<Unit>("day");

	let equivalents = $derived(units.filter((to) => to !== unit).map((to) => convert({ count, unit, to })));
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
		<label><input type="radio" name="unit" value={option} bind:group={unit} />{labels[lang][option]}</label>
	{/each}
</fieldset>

<div aria-live="polite">
	<p><strong>{describe({ style: "times", unit, value: count }, { lang })}</strong></p>
	<ul>
		{#each equivalents as equivalent (equivalent.unit)}
			<li><span>{equivalent.exact ? "=" : "≈"}</span> {describe(equivalent, { lang })}</li>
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
