<script lang="ts">
	import { page } from '$app/state';
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { provideActivityHost, type ActivityFact, type ActivityMode } from '$lib/activityHost';
	import { setRouteLanguage } from '$lib/i18n.svelte';
	import { LANGUAGE_METADATA, type Language } from '$lib/i18n/languages';
	import { tForLanguage } from '$lib/i18n/messages';
	import type QuizView from '$lib/QuizView.svelte';
	import PublicHead from './PublicHead.svelte';
	import PublicMapWorkspace from './PublicMapWorkspace.svelte';
	import { publicCopy } from './copy';
	import type { MapPageData } from './pageData';
	import {
		aboutPath,
		activityMode,
		activityModes,
		activityUrl,
		cataloguePath,
		routeForMap
	} from './registry';
	import { publicHref } from './urls';
	import { standaloneMapHref, standaloneMapIds } from './standaloneLinks';

	let { data }: { data: MapPageData } = $props();
	const loaders = {
		quiz: () => import('$lib/QuizView.svelte'),
		learn: () => import('$lib/MapView.svelte'),
		overview: () => import('$lib/OverviewView.svelte'),
		tour: () => import('$lib/TourView.svelte')
	};
	const modeKeys = {
		quiz: 'nav.quiz',
		learn: 'nav.explore',
		overview: 'nav.overview',
		tour: 'nav.tour'
	} as const;
	const mode = $derived(activityMode(browser ? page.url.searchParams.get('mode') : null));
	const relatedMode = $derived(mode === 'quiz' ? 'overview' : mode);
	const copy = $derived(publicCopy[data.language]);
	let loaded = $state<{ mode: ActivityMode; language: Language; View: typeof QuizView }>();
	let loadError = $state(false);
	let client = $state(false);
	let languagesOpen = $state(false);
	let similarOpen = $state(false);
	let activityFact = $state.raw<ActivityFact>();
	let standaloneIds = $state.raw<Set<string>>();
	const standaloneHref = $derived(
		standaloneIds?.has(data.id) ? standaloneMapHref(data.id, mode) : undefined
	);
	const factsByTarget = $derived(new Map(data.facts.map(({ id, lines }) => [id, lines])));
	const View = $derived(
		loaded?.mode === mode && loaded.language === data.language ? loaded.View : undefined
	);

	provideActivityHost({
		href: (id, mode) => {
			const path = routeForMap(id, data.language)?.path;
			return publicHref(path ? activityUrl(path, mode) : cataloguePath(data.language));
		},
		showFact: (fact) => {
			activityFact = fact;
			return () => {
				if (activityFact === fact) activityFact = undefined;
			};
		}
	});

	onMount(() => {
		let mounted = true;
		void standaloneMapIds().then((ids) => {
			if (mounted) standaloneIds = ids;
		});
		return () => {
			mounted = false;
		};
	});

	afterNavigate(() => {
		languagesOpen = false;
		similarOpen = false;
	});

	$effect(() => {
		const requested = mode;
		const language = data.language;
		let cancelled = false;
		client = true;
		loadError = false;
		setRouteLanguage(language);
		void loaders[requested]()
			.then((module) => {
				if (!cancelled) loaded = { mode: requested, language, View: module.default };
			})
			.catch(() => {
				if (!cancelled) loadError = true;
			});
		return () => {
			cancelled = true;
		};
	});
</script>

<PublicHead {data} />

<main data-map-id={data.id} data-target-count={data.targets.length}>
	<div class="first-screen" class:interactive={client}>
		<header>
			<div class="heading">
				<div class="page-links">
					<a href={publicHref(cataloguePath(data.language))} data-catalogue-link>{copy.catalogue}</a
					>
					<a href={publicHref(aboutPath(data.language))}
						>{tForLanguage('home.about', data.language)}</a
					>
					{#if standaloneHref}
						<a href={standaloneHref} data-sveltekit-reload data-open-standalone>{copy.openApp}</a>
					{/if}
				</div>
				<h1>{data.heading}</h1>
			</div>
			<nav aria-label={copy.activities}>
				{#each activityModes as activity (activity)}
					<a
						data-mode={activity}
						href={publicHref(activityUrl(data.path, activity))}
						aria-current={mode === activity ? 'page' : undefined}
						data-sveltekit-noscroll>{tForLanguage(modeKeys[activity], data.language)}</a
					>
				{/each}
				{#if data.related.length}
					<details bind:open={similarOpen} data-map-switcher>
						<summary>{data.geography}</summary>
						<ul>
							{#each data.related as map (map.id)}
								<li>
									<a data-map-switch={map.id} href={publicHref(activityUrl(map.path, relatedMode))}
										>{map.label}</a
									>
								</li>
							{/each}
						</ul>
					</details>
				{/if}
				<details bind:open={languagesOpen} data-language-switcher>
					<summary aria-label={copy.languages}>{LANGUAGE_METADATA[data.language].shortName}</summary
					>
					<ul>
						{#each data.alternates as { language, path } (language)}
							<li>
								<a
									data-language={language}
									lang={LANGUAGE_METADATA[language].locale}
									aria-current={language === data.language ? 'page' : undefined}
									href={publicHref(activityUrl(path, mode))}
									>{LANGUAGE_METADATA[language].nativeName}</a
								>
							</li>
						{/each}
					</ul>
				</details>
			</nav>
		</header>
		{#if View}
			{#key `${data.id}:${data.language}:${mode}`}
				<PublicMapWorkspace
					{mode}
					fact={activityFact}
					{copy}
					closeLabel={tForLanguage('fact.close', data.language)}
				>
					<View mapId={data.id} />
				</PublicMapWorkspace>
			{/key}
		{:else if loadError}
			<p class="notice" role="alert">{copy.loadError}</p>
		{:else if client}
			<p class="notice" role="status">{copy.loading}</p>
		{/if}
	</div>
	<section class="study" aria-labelledby="study-title">
		<h2 id="study-title">{copy.places}</h2>
		<p>{data.description}</p>
		{#snippet placeName(target: MapPageData['targets'][number])}
			<strong>{target.name}</strong>{#if target.country}
				<span class="country"><span aria-hidden="true">· </span>{target.country}</span>
			{/if}
		{/snippet}
		<ul class="targets">
			{#each data.targets as target (target.id)}
				{@const lines = factsByTarget.get(target.id)}
				<li data-target-id={target.id} data-fact-target={lines ? target.id : undefined}>
					{#if lines}
						<details class="place-facts">
							<summary>
								{@render placeName(target)}
								<span class="visually-hidden"> — {copy.facts}</span>
							</summary>
							{#each lines as line (line)}
								<p>{line}</p>
							{/each}
						</details>
					{:else}
						{@render placeName(target)}
					{/if}
				</li>
			{/each}
		</ul>
		{#if data.related.length}
			<h2>{copy.related}</h2>
			<ul>
				{#each data.related as map (map.id)}
					<li>
						<a data-map-link={map.id} href={publicHref(activityUrl(map.path, relatedMode))}
							>{map.label}</a
						>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</main>

<style>
	.first-screen {
		box-sizing: border-box;
		max-width: 100rem;
		margin-inline: auto;
		padding: clamp(0.5rem, 2vw, 1.65rem);
		gap: 0.65rem;
	}
	.first-screen.interactive {
		display: flex;
		flex-direction: column;
		height: max(31rem, calc(100dvh - clamp(1.75rem, 4vw, 3.75rem)));
	}
	header {
		position: relative;
		z-index: 4;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.45rem 1.25rem;
		padding: 0.8rem clamp(0.85rem, 2.3vw, 2rem);
		border: 1px solid var(--public-band-rule);
		border-radius: 0.9rem;
		color: var(--public-band-ink);
		background: var(--public-band);
	}
	.heading {
		display: grid;
		min-width: 0;
		gap: 0.15rem;
	}
	.page-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.9rem;
	}
	.heading a {
		width: fit-content;
		color: inherit;
		font-size: 0.8rem;
		text-underline-offset: 0.18em;
	}
	h1 {
		margin: 0;
		font: 500 clamp(1.55rem, 4vw, 2.7rem) / 1.08 var(--public-display);
		overflow-wrap: anywhere;
	}
	.notice {
		padding: 1rem;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.2rem;
	}
	nav > a,
	nav summary {
		box-sizing: border-box;
		display: block;
		padding: 0.55rem 0.65rem;
		border: 1px solid transparent;
		border-radius: 0.45rem;
		color: inherit;
		font-size: 0.9rem;
		line-height: 1.2;
		text-decoration: none;
	}
	nav > a[aria-current] {
		color: var(--public-ink);
		background: var(--public-paper);
		font-weight: 700;
	}
	nav > a:not([aria-current]):hover,
	nav summary:hover {
		border-color: var(--public-band-rule);
	}
	.heading a:focus-visible,
	nav > a:focus-visible,
	nav summary:focus-visible {
		outline-color: var(--public-focus);
	}
	nav details {
		position: relative;
	}
	nav summary {
		display: list-item;
		cursor: pointer;
	}
	nav details ul {
		position: absolute;
		z-index: 1;
		inset-inline-end: 0;
		margin: 0;
		padding: 0.25rem;
		width: max-content;
		max-width: min(16rem, 70vw);
		max-height: 50vh;
		overflow: auto;
		list-style: none;
		color: var(--public-ink);
		background: var(--public-surface);
		border: 1px solid var(--public-rule);
		border-radius: 0.5rem;
	}
	nav details a {
		display: block;
		padding: 0.45rem 0.55rem;
	}
	.study {
		box-sizing: border-box;
		width: min(calc(100% - 2rem), 75rem);
		margin: 0 auto 2.5rem;
		padding: clamp(1rem, 4vw, 2.75rem);
		padding-block-start: clamp(1rem, 3vw, 2rem);
		border: 1px solid var(--public-rule);
		border-radius: 0.9rem;
		background: var(--public-surface);
	}
	.study h2 {
		margin: 1.35rem 0 0.35rem;
		font: 500 clamp(1.5rem, 3.2vw, 2.3rem) / 1.15 var(--public-display);
	}
	.study h2:first-child {
		margin-top: 0;
	}
	.study p {
		max-width: 66ch;
		margin-top: 0;
		color: var(--public-muted);
		line-height: 1.6;
	}
	.targets {
		columns: 3 14rem;
		column-gap: 1.5rem;
		padding: 0;
		border-block-start: 1px solid var(--public-rule);
		list-style: none;
	}
	.targets li {
		break-inside: avoid;
		padding: 0.55rem 0.15rem;
		border-block-end: 1px solid var(--public-rule);
		line-height: 1.4;
		overflow-wrap: anywhere;
	}
	.place-facts summary {
		cursor: pointer;
	}
	.place-facts p {
		margin: 0.45rem 0 0;
		line-height: 1.45;
	}
	.country {
		margin-inline-start: 0.3rem;
		color: var(--public-muted);
	}
	.study > ul:not(.targets) {
		padding-inline-start: 1.2rem;
		line-height: 1.55;
	}
	.study > ul:not(.targets) li {
		margin-block: 0.45rem;
	}
	@media (max-width: 42rem) {
		.first-screen {
			gap: 0.45rem;
		}
		.first-screen.interactive {
			height: max(31rem, 100dvh);
		}
		header {
			padding: 0.6rem;
		}
		nav {
			position: relative;
			width: 100%;
			gap: 0.05rem;
		}
		nav > a,
		nav summary {
			min-height: 2.5rem;
			padding: 0.6rem 0.32rem;
			font-size: 0.8125rem;
		}
		nav details {
			position: static;
		}
		nav details ul {
			inset-inline: 0 auto;
			top: 100%;
		}
		.study {
			width: calc(100% - 1rem);
		}
	}
</style>
