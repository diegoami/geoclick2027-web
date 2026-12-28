<script lang="ts">
	import { publicHref } from './urls';
	import { tForLanguage } from '$lib/i18n/messages';
	import { LANGUAGE_METADATA } from '$lib/i18n/languages';
	import PublicHead from './PublicHead.svelte';
	import { publicCopy } from './copy';
	import type { CataloguePageData } from './pageData';
	import { aboutPath, cataloguePath } from './registry';
	import { standaloneAssetHref } from './standaloneLinks';

	let { data }: { data: CataloguePageData } = $props();
	const copy = $derived(publicCopy[data.language]);
	let search = $state('');
	let showDetails = $state(true);
	const normalize = (text: string) =>
		text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(data.language);
	const groups = $derived.by(() => {
		const query = normalize(search.trim());
		if (!query && showDetails) return data.groups;
		return data.groups
			.map((group) => ({
				...group,
				maps: group.maps.filter(
					(map) => (showDetails || !map.advanced) && normalize(map.label).includes(query)
				)
			}))
			.filter((group) => group.maps.length);
	});
	const sections = $derived([
		{
			id: 'continents',
			title: tForLanguage('picker.continents', data.language),
			groups: groups.filter((group) => group.continent)
		},
		{
			id: 'countries',
			title: tForLanguage('mapType.countries', data.language),
			groups: groups.filter((group) => !group.continent)
		}
	]);
</script>

<PublicHead {data} />

<main class="catalogue">
	<header class="catalogue-header">
		<div class="catalogue-top">
			<strong class="wordmark">Geoclick</strong>
			<a href={publicHref(aboutPath(data.language))}>{tForLanguage('home.about', data.language)}</a>
		</div>
		<h1>{data.heading}</h1>
		{#if !data.continent}
			<a class="play-game" href={standaloneAssetHref('')} data-play-game data-sveltekit-reload>
				{copy.playGame}
			</a>
		{/if}
		<nav class="languages" aria-label={copy.languages}>
			{#each data.alternates as { language, path } (language)}
				<a
					href={publicHref(path)}
					data-language={language}
					lang={LANGUAGE_METADATA[language].locale}
					aria-current={language === data.language ? 'page' : undefined}
					>{LANGUAGE_METADATA[language].nativeName}</a
				>
			{/each}
		</nav>
	</header>
	{#if data.continent}
		<a class="catalogue-home" href={publicHref(cataloguePath(data.language))} data-catalogue-home>
			{copy.catalogue}
		</a>
	{/if}
	<label class="search">
		<span>{copy.findMap}</span>
		<input type="search" bind:value={search} />
	</label>
	<label class="details-toggle">
		<input type="checkbox" bind:checked={showDetails} />
		{tForLanguage('nav.detailedMaps', data.language)}
	</label>
	{#if groups.length === 0}<p class="empty" role="status">{copy.noResults}</p>{/if}
	{#each sections as section (section.id)}
		{#if section.groups.length}
			<section data-catalogue-section={section.id} aria-labelledby={section.id + '-heading'}>
				<h2 id={section.id + '-heading'}>{section.title}</h2>
				<div class="groups">
					{#each section.groups as group (group.name)}
						<article class="group">
							{#if group.continent && !data.continent}
								<h3>
									<a
										href={publicHref(group.continent.path)}
										data-continent-link={group.continent.id}>{group.name}</a
									>
								</h3>
							{:else if !group.continent}
								<h3>{group.name}</h3>
							{/if}
							<ul>
								{#each group.maps as map (map.id)}
									<li>
										<a class="map-link" data-map-link={map.id} href={publicHref(map.path)}>
											<span>{map.label}</span>
										</a>
									</li>
								{/each}
							</ul>
						</article>
					{/each}
				</div>
			</section>
		{/if}
	{/each}
</main>

<style>
	.catalogue {
		box-sizing: border-box;
		max-inline-size: 76rem;
		min-block-size: 100dvh;
		margin-inline: auto;
		padding: clamp(0.75rem, 2vw, 1.25rem) clamp(0.75rem, 3vw, 2rem) 2rem;
		background: var(--public-paper, #f3efe4);
		color: var(--public-ink, #1c2b22);
	}

	.catalogue-header {
		margin-block-end: 1.25rem;
		padding: clamp(1.1rem, 4vw, 2.75rem);
		border-radius: 0.9rem;
		background: var(--public-band, #16352f);
		color: var(--public-band-ink, #fffaf0);
	}

	.catalogue-top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
	}
	.catalogue-top a {
		color: inherit;
		font-size: 0.9rem;
		text-underline-offset: 0.18em;
	}

	.wordmark {
		font-size: 0.85rem;
		letter-spacing: 0.08em;
	}

	h1,
	h2,
	h3 {
		font-family: var(--public-display, Georgia, 'Times New Roman', serif);
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	h1 {
		margin: 0.35rem 0 1rem;
		font-size: clamp(2.15rem, 6vw, 4.5rem);
		line-height: 1.06;
	}

	.play-game {
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		max-inline-size: 100%;
		margin-block-end: 1.15rem;
		padding: 0.6rem 1.15rem;
		border: 1px solid var(--public-band-rule, #769788);
		border-radius: 0.5rem;
		background: var(--public-paper, #f3efe4);
		color: var(--public-ink, #1c2b22);
		font-weight: 750;
		overflow-wrap: anywhere;
		text-decoration: none;
		text-underline-offset: 0.2em;
	}

	.play-game:hover {
		text-decoration: underline;
	}

	.languages {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
	}

	.languages a {
		display: inline-flex;
		box-sizing: border-box;
		align-items: center;
		min-block-size: 2.25rem;
		max-inline-size: 100%;
		padding: 0.35rem 0.7rem;
		border: 1px solid var(--public-band-rule, #769788);
		border-radius: 0.45rem;
		color: inherit;
		line-height: 1.25;
		overflow-wrap: anywhere;
		text-decoration: none;
	}

	.languages [aria-current='page'] {
		background: var(--public-paper, #f3efe4);
		color: var(--public-ink, #1c2b22);
		font-weight: 650;
	}

	.play-game:focus-visible,
	.languages a:focus-visible {
		outline: 2px solid var(--public-band-ink, #fffaf0);
		outline-offset: 2px;
	}

	.catalogue-home {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		margin-block-end: 0.5rem;
	}

	.catalogue-home,
	.group h3 a {
		color: inherit;
		text-underline-offset: 0.18em;
	}

	.search {
		display: grid;
		gap: 0.35rem;
		max-inline-size: 37rem;
		font-weight: 650;
	}

	.search input {
		box-sizing: border-box;
		inline-size: 100%;
		min-inline-size: 0;
		min-block-size: 2.75rem;
		padding: 0.55rem 0.75rem;
		border: 1px solid var(--public-muted, #4a5650);
		border-radius: 0.5rem;
		background: var(--public-surface, #fff);
		color: inherit;
		font: inherit;
		font-weight: 400;
	}

	.details-toggle {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-block-size: 2rem;
		margin-block-start: 0.35rem;
	}

	.details-toggle input {
		flex: none;
		inline-size: 1rem;
		block-size: 1rem;
		margin: 0;
		accent-color: var(--public-ink, #1c2b22);
	}

	.empty {
		margin-block: 1rem 0;
		color: var(--public-muted, #4a5650);
	}

	section {
		margin-block-start: 1.5rem;
	}

	section h2 {
		margin: 0 0 0.75rem;
		font-size: 2rem;
	}

	.groups {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		gap: 1rem;
	}

	.group {
		min-inline-size: 0;
		padding: clamp(0.9rem, 2vw, 1.35rem);
		border: 1px solid var(--public-rule, #c9d3cc);
		border-radius: 0.75rem;
		background: var(--public-surface, #fff);
	}

	.group h3 {
		margin: 0;
		padding-block-end: 0.4rem;
		border-block-end: 1px solid var(--public-rule, #c9d3cc);
		font-size: 1.6rem;
	}

	.group ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.group h3 + ul {
		margin-block-start: 0.5rem;
	}

	.group li + li {
		border-block-start: 1px solid var(--public-rule, #c9d3cc);
	}

	.map-link {
		display: flex;
		box-sizing: border-box;
		align-items: center;
		justify-content: space-between;
		gap: 0.55rem;
		min-block-size: 2.25rem;
		padding-block: 0.42rem;
		color: inherit;
		line-height: 1.35;
		text-decoration: none;
	}

	.map-link span {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.map-link::after {
		content: '';
		flex: none;
		inline-size: 0.38em;
		block-size: 0.38em;
		margin-inline-end: 0.22em;
		border: solid var(--public-muted, #4a5650);
		border-width: 1px 1px 0 0;
		rotate: 45deg;
	}

	:is(.languages a, .map-link):is(:hover, :focus-visible) {
		text-decoration: underline;
		text-underline-offset: 0.18em;
	}

	:is(.search input, .details-toggle input, .map-link):focus-visible {
		outline: 2px solid var(--public-ink, #1c2b22);
		outline-offset: 3px;
	}

	@media (max-width: 42rem) {
		h1 {
			font-size: clamp(1.85rem, 7vw, 2.4rem);
		}

		:is(.languages a, .details-toggle, .map-link) {
			min-block-size: 2.75rem;
		}
	}
</style>
