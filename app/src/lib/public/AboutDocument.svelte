<script lang="ts">
	import { tForLanguage } from '$lib/i18n/messages';
	import type { AboutPageData } from './pageData';
	import { cataloguePath } from './registry';
	import { publicCopy } from './copy';
	import PublicHead from './PublicHead.svelte';
	import PublicProjectLinks from './PublicProjectLinks.svelte';
	import { publicHref } from './urls';

	let { data }: { data: AboutPageData } = $props();
	const language = $derived(data.language);
</script>

<PublicHead {data} />

<main>
	<a href={publicHref(cataloguePath(language))}>{publicCopy[language].catalogue}</a>
	<h1>{tForLanguage('home.about', language)} · Geoclick</h1>
	<p>{tForLanguage('about.tagline', language)}</p>
	<p>{tForLanguage('about.author', language)}</p>
	<p class="version">
		{tForLanguage('about.version', language, { version: __APP_VERSION__, build: __BUILD_SHA__ })}
	</p>
	<PublicProjectLinks {language} onAbout />
	<p class="credits">{tForLanguage('about.credits', language)}</p>
</main>

<style>
	main {
		box-sizing: border-box;
		max-width: 46rem;
		margin: clamp(0.75rem, 4vw, 2rem) auto;
		padding: clamp(1.25rem, 4vw, 2.5rem);
		border: 1px solid var(--public-rule);
		border-radius: 0.9rem;
		background: var(--public-surface);
		overflow-wrap: anywhere;
	}
	h1 {
		font: 500 clamp(1.75rem, 5vw, 3rem) / 1.1 var(--public-display);
	}
	.version,
	.credits {
		color: var(--public-muted);
	}
	.version {
		font-size: 0.85rem;
	}
	.credits {
		margin-block-start: 1.5rem;
	}
</style>
