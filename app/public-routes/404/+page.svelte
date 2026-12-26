<script lang="ts">
	import { publicHref } from '$lib/public/urls';
</script>

<svelte:head>
	<title>Map not found · Geoclick</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main>
	<h1>Map not found</h1>
	<p>
		Check the address or choose a map from the <a href={publicHref('/')}>Geoclick catalogue</a>.
	</p>
</main>

<style>
	main {
		max-width: 46rem;
		margin: auto;
		padding: 2rem 1rem;
	}
</style>
