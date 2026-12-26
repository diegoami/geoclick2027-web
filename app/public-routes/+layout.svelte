<script lang="ts">
	import '../src/app.css';
	import '../src/appearance.css';
	import AppearanceSettings from '$lib/AppearanceSettings.svelte';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { afterNavigate, goto } from '$app/navigation';
	import { initializeBrowserAccount, accountRevision } from '$lib/account.svelte';
	import { setRouteLanguage } from '$lib/i18n.svelte';
	import { LANGUAGE_METADATA } from '$lib/i18n/languages';
	import { aboutPath, languageForPath, legacyTarget } from '$lib/public/registry';
	import { publicHref, publicPathname } from '$lib/public/urls';
	import favicon from '$lib/assets/favicon.svg';
	import PublicProjectLinks from '$lib/public/PublicProjectLinks.svelte';

	let { children } = $props();
	const path = $derived(publicPathname(page.url.pathname).replace(/\/$/, ''));
	const language = $derived(languageForPath(path));

	onMount(() => {
		void initializeBrowserAccount();
		const restoreHash = () => {
			const path = publicPathname(location.pathname);
			if (location.hash.startsWith('#/map/')) {
				const destination = legacyTarget(path, location.hash) ?? '/404';
				void goto(publicHref(destination), { replaceState: true });
			} else if (path.replace(/\/$/, '') === '/Geoclick2027') {
				void goto(publicHref('/'), { replaceState: true });
			}
		};
		restoreHash();
		window.addEventListener('hashchange', restoreHash);
		return () => window.removeEventListener('hashchange', restoreHash);
	});
	afterNavigate(({ to }) => {
		if (to) {
			const language = languageForPath(publicPathname(to.url.pathname));
			setRouteLanguage(language);
			document.documentElement.lang = LANGUAGE_METADATA[language].locale;
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#key accountRevision()}{@render children()}{/key}
{#if path !== aboutPath(language)}
	<footer><PublicProjectLinks {language} /></footer>
{/if}
<AppearanceSettings />

<style>
	footer {
		box-sizing: border-box;
		max-width: 100rem;
		margin-inline: auto;
		padding: 1rem clamp(0.75rem, 3vw, 2rem);
		border-block-start: 1px solid var(--public-rule);
	}

	:global(body) {
		--public-paper: var(--gc-page, #f3efe4);
		--public-surface: var(--gc-surface);
		--public-ink: var(--gc-text);
		--public-muted: var(--gc-muted);
		--public-rule: var(--gc-border);
		--public-band: #16352f;
		--public-band-ink: #fffaf0;
		--public-band-rule: #769788;
		--public-focus: #f1c986;
		--public-display: Georgia, 'Times New Roman', serif;
		margin: 0;
		font-family: system-ui, sans-serif;
		color: var(--public-ink);
		background: var(--public-paper);
	}
	:global(html[data-scheme]:not([data-scheme='classic']) body) {
		--public-band: var(--gc-surface);
		--public-band-ink: var(--gc-text);
		--public-band-rule: var(--gc-border);
		--public-focus: var(--gc-accent);
	}
	:global(body a) {
		color: var(--public-ink);
	}
</style>
