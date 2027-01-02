<script lang="ts">
	import { onMount } from "svelte";
	import Button from "./Button.svelte";
	import type { Lang } from "./lang.js";
	import { colour, HEIGHT, path, WIDTH, years } from "./poster/poster.ts";
	import { colours, defaults, fromQuery, parseColour, type Settings, toQuery, weights } from "./poster/settings.ts";
	import { wishes } from "./poster/wishes.ts";

	let { lang = "en" }: { lang: Lang } = $props();

	const words = {
		en: {
			poster: "2027, and the prime years before it",
			colours: "Colours",
			paper: "Background",
			code: "hex code",
			thickness: "Thickness",
			pace: "In between, lines get thicker",
			years: "with each year",
			rows: "with each row",
			wishes: "Wishes",
			other: "fr" as const,
			path: "/outils/affiche",
			link: "En français",
			presets: "Presets",
			save: "Save as PNG",
			copy: "Copy the link",
			copied: "Copied!",
			failed: "That didn’t work",
		},
		fr: {
			poster: "2027, et les années premières qui la précèdent",
			colours: "Couleurs",
			paper: "Fond",
			code: "code hexadécimal",
			thickness: "Épaisseur",
			pace: "Entre les deux, le trait grossit",
			years: "à chaque année",
			rows: "à chaque ligne",
			wishes: "Vœux",
			other: "en" as const,
			path: "/tools/poster",
			link: "In English",
			presets: "Préréglages",
			save: "Enregistrer en PNG",
			copy: "Copier le lien",
			copied: "Copié !",
			failed: "Ça n’a pas marché",
		},
	}[lang];

	const labels = { paper: words.paper, first: "1993", last: "2017", now: "2027", ink: words.wishes };

	const presets = [
		{ paper: "#8fc4ae", first: "#1c4c2b", last: "#172e2b", now: "#ef5c00", ink: "#fff6e6" },
		{ paper: "#16231f", first: "#cfe6d9", last: "#8a5a3c", now: "#f08a4f", ink: "#fff1df" },
		{ paper: "#d8683a", first: "#3a140a", last: "#3a140a", now: "#ffe9d2", ink: "#ffffff" },
		{ paper: "#efe8da", first: "#1b2724", last: "#1b2724", now: "#ff3a00", ink: "#2f7d68" },
		{ paper: "#1a2150", first: "#a9b8f5", last: "#a9b8f5", now: "#ff7a52", ink: "#ffffff" },
	];

	let settings: Settings = $state({ ...defaults });
	let message = $state("");
	let svg: SVGSVGElement;

	// Client-side only, so server and first client render match
	const read = () => (settings = fromQuery(location.search));
	onMount(read);

	const url = () => location.pathname + toQuery(settings, lang);

	// Browsers refuse too many changes of URL in a row, and dragging a colour makes hundreds
	$effect(() => {
		const next = url();
		const timeout = setTimeout(() => history.replaceState(null, "", next), 240);
		return () => clearTimeout(timeout);
	});

	/** Presets add to the history, so going back brings the previous colours */
	const choose = (preset: Partial<Settings>) => {
		history.replaceState(null, "", url());
		settings = { ...settings, ...preset };
		history.pushState(null, "", url());
	};

	const picture = async (): Promise<Blob> => {
		const image = new Image();
		image.src = "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
		await image.decode();
		const canvas = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });
		canvas.getContext("2d")?.drawImage(image, 0, 0, WIDTH, HEIGHT);
		return new Promise((resolve, reject) =>
			canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/png")
		);
	};

	const save = async () => {
		message = "";
		try {
			const file = new File([await picture()], "2027.png", { type: "image/png" });
			// On phones, this is the way to the photos and the messages
			if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
				await navigator.share({ files: [file] });
				return;
			}
			const href = URL.createObjectURL(file);
			Object.assign(document.createElement("a"), { href, download: file.name }).click();
			setTimeout(() => URL.revokeObjectURL(href), 1_000);
		} catch (error) {
			const cancelled = error instanceof DOMException && error.name === "AbortError";
			if (!cancelled) message = words.failed;
		}
	};

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(location.origin + url());
			message = words.copied;
		} catch {
			message = words.failed;
		}
	};
</script>

<svelte:window onpopstate={read} />

<div class="tool">
	<figure>
		<svg
			bind:this={svg}
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 {WIDTH} {HEIGHT}"
			width={WIDTH}
			height={HEIGHT}
			role="img"
			aria-label={words.poster}
		>
			<rect width={WIDTH} height={HEIGHT} fill={settings.paper} />
			{#each years as year (year)}
				<path d={path(year, settings)} fill={colour(year, settings)} />
			{/each}
			{#if settings.wishes}
				<path d={wishes[lang]} fill={settings.ink} />
			{/if}
		</svg>
	</figure>

	<div>
		<h3>{words.colours}</h3>
		<ul class="colours">
			{#each colours as name (name)}
				<li>
					<input type="color" id="colour-{name}" bind:value={settings[name]} />
					<label for="colour-{name}">{labels[name]}</label>
					<input
						type="text"
						aria-label="{labels[name]}, {words.code}"
						value={settings[name]}
						onchange={({ currentTarget }) => {
							settings[name] = parseColour(currentTarget.value) ?? settings[name];
							currentTarget.value = settings[name];
						}}
						maxlength="7"
						spellcheck="false"
						autocomplete="off"
					/>
				</li>
			{/each}
		</ul>

		<h3>{words.presets}</h3>
		<ul class="presets">
			{#each presets as preset, index (index)}
				<li>
					<button
						aria-label="{words.presets} {index + 1}"
						style:background="linear-gradient({preset.first} 0 35%, {preset.last} 35% 70%, {preset.now} 70%)"
						style:border-color={preset.paper}
						onclick={() => choose(preset)}
					></button>
				</li>
			{/each}
		</ul>

		<h3>{words.thickness}</h3>
		<label class="weight">1993 <input type="range" {...weights} bind:value={settings.thin} /></label>
		<label class="weight">2027 <input type="range" {...weights} bind:value={settings.bold} /></label>
		<p>{words.pace}</p>
		<p class="choices">
			{#each ["years", "rows"] as const as pace (pace)}
				<Button disabled={settings.pace === pace} on:click={() => (settings.pace = pace)}>{words[pace]}</Button>
			{/each}
		</p>

		<p class="choices">
			<label><input type="checkbox" bind:checked={settings.wishes} /> {words.wishes}</label>
			<a href={words.path + toQuery(settings, words.other)} hreflang={words.other} lang={words.other}>{words.link}</a>
		</p>

		<p class="choices">
			<Button on:click={save}>{words.save}</Button>
			<Button on:click={copy}>{words.copy}</Button>
			<span role="status">{message}</span>
		</p>
	</div>
</div>

<style>
	.tool {
		display: grid;
	}

	/* The poster stays in sight while its colours change */
	figure {
		position: sticky;
		top: 0;
		z-index: 1;
		/*
			On phones, a single grid step above and below, instead of the padding of the page.
			The background stops short of the line of the header, and covers the frames that scroll under it.
		*/
		margin: calc(1px - var(--grid-double)) -1px 0;
		padding: calc(var(--grid) - 1px) 0 var(--grid);
		background: var(--clouds);
		transition: background-color 1.2s;
	}

	svg {
		display: block;
		width: auto;
		height: 54vh;
		height: 54svh;
		max-width: 100%;
		margin: 0 auto;
	}

	@media screen and (min-width: 48em) {
		.tool {
			grid-template-columns: 3fr 2fr;
			gap: var(--grid-double);
		}

		figure {
			align-self: start;
			margin: 0;
			padding: 0;
		}

		svg {
			width: 100%;
			height: auto;
			max-height: 90vh;
		}
	}

	h3 {
		margin: 0;
		font-weight: 600;
	}

	ul {
		list-style-type: none;
		margin: 0 0 var(--grid);
		padding: 0;
	}

	.colours li {
		display: grid;
		grid-template-columns: var(--grid-double) 1fr 6rem;
		column-gap: var(--grid);
		align-items: center;
		height: calc(3 * var(--grid));
	}

	input[type="color"],
	input[type="text"] {
		box-sizing: border-box;
		width: 100%;
		height: var(--grid-double);
		margin: 0;
		padding: 0;
		border: none;
		outline: 2px solid var(--skies);
		outline-offset: -1px;
		border-radius: 1px;
		color: inherit;
		font: inherit;
		background: transparent;
	}

	input[type="text"] {
		padding: 0 0.5rem;
	}

	input[type="color"] {
		appearance: none;
		cursor: pointer;
	}

	input[type="color"]::-webkit-color-swatch-wrapper {
		padding: 0;
	}

	input[type="color"]::-webkit-color-swatch {
		border: none;
	}

	input:focus-visible,
	.presets button:focus-visible {
		outline: 2px solid var(--glint);
	}

	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: var(--grid);
		padding-top: calc(var(--grid) / 2);
	}

	.presets button {
		display: block;
		width: calc(2.5 * var(--grid));
		height: calc(3 * var(--grid));
		padding: 0;
		border: 6px solid;
		cursor: pointer;
	}

	.weight {
		display: flex;
		align-items: center;
		gap: var(--grid);
		height: calc(2.5 * var(--grid));
	}

	input[type="checkbox"] {
		width: var(--grid);
		height: var(--grid);
		margin: 0 0.25rem 0 0;
		vertical-align: bottom;
		accent-color: var(--ocean);
	}

	input[type="range"] {
		flex: 1;
		min-width: 0;
		accent-color: var(--ocean);
	}

	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: var(--grid);
	}
</style>
