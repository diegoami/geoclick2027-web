<script lang="ts">
	import { tForLanguage } from '$lib/i18n/messages';
	import type { Language } from '$lib/i18n/languages';
	import { RELEASES_REPO_URL, RELEASES_URL, SOURCE_URL, YOUTUBE_PLAYLIST_URL } from '$lib/platform';
	import { aboutPath } from './registry';
	import { publicHref } from './urls';
	import { standaloneAssetHref } from './standaloneLinks';

	let { language, onAbout = false }: { language: Language; onAbout?: boolean } = $props();
	const manualLanguage = $derived(language === 'de' || language === 'it' ? language : 'en');
</script>

<nav aria-label={tForLanguage('home.about', language)} data-project-links>
	{#if !onAbout}
		<a href={publicHref(aboutPath(language))}>{tForLanguage('home.about', language)}</a>
	{:else}
		<a href={standaloneAssetHref('manual/' + manualLanguage + '.html')}>
			{tForLanguage('about.manual', language)}
		</a>
	{/if}
	<a href="https://discord.gg/h3hgQYATa">Discord</a>
	<a href={YOUTUBE_PLAYLIST_URL}>YouTube</a>
	<a href={RELEASES_URL} data-download-app>{tForLanguage('home.download.link', language)}</a>
	<a href={RELEASES_REPO_URL}>{tForLanguage('about.releasesLink', language)}</a>
	<a href={SOURCE_URL}>Geoclick2027 · {tForLanguage('about.sourceLink', language)}</a>
	<a href="https://github.com/opengameslab/geoclick2027-web">
		geoclick2027-web · {tForLanguage('about.sourceLink', language)}
	</a>
</nav>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem 1.1rem;
		font-size: 0.9rem;
	}
	a {
		text-underline-offset: 0.18em;
	}
</style>
