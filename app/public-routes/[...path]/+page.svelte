<script lang="ts">
	import AboutDocument from '$lib/public/AboutDocument.svelte';
	import CatalogueDocument from '$lib/public/CatalogueDocument.svelte';
	import MapDocument from '$lib/public/MapDocument.svelte';
	import type { PublicPageData } from '$lib/public/pageData';

	let { data }: { data: { document: PublicPageData } } = $props();
</script>

{#if data.document.kind === 'map'}
	<MapDocument data={data.document} />
{:else if data.document.kind === 'about'}
	<AboutDocument data={data.document} />
{:else}
	{#key data.document.canonical}
		<CatalogueDocument data={data.document} />
	{/key}
{/if}
