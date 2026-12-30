<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ActivityFact, ActivityMode } from '$lib/activityHost';
	import type { PublicCopy } from './copy';
	import PublicFactPanel from './PublicFactPanel.svelte';

	let {
		mode,
		fact,
		copy,
		closeLabel,
		children
	}: {
		mode: ActivityMode;
		fact?: ActivityFact;
		copy: PublicCopy;
		closeLabel: string;
		children: Snippet;
	} = $props();

	const factsId = $props.id();
	let workspace = $state<HTMLDialogElement>();
	let expandButton = $state<HTMLButtonElement>();
	let factsButton = $state<HTMLButtonElement>();
	let expanded = $state(false);
	let factsOpen = $state(false);
	let textSize = $state(100);
	let offeredFacts = false;

	$effect(() => {
		if (!fact || offeredFacts || mode === 'quiz') return;
		offeredFacts = true;
		factsOpen = true;
	});

	function toggleSize() {
		if (!workspace) return;
		workspace.close();
		if (expanded) workspace.show();
		else workspace.showModal();
		expanded = !expanded;
		expandButton?.focus({ preventScroll: true });
	}

	function restoreOnEscape(event: Event) {
		event.preventDefault();
		if (expanded) toggleSize();
	}

	function closeFacts() {
		factsOpen = false;
		if (fact?.dismiss) {
			fact.dismiss();
			expandButton?.focus({ preventScroll: true });
		} else {
			factsButton?.focus({ preventScroll: true });
		}
	}
</script>

<dialog
	open
	bind:this={workspace}
	aria-label={copy.mapView}
	oncancel={restoreOnEscape}
	class="workspace"
>
	<div class="activity" data-activity={mode}>
		{@render children()}
	</div>
	<div class="map-tools">
		{#if fact}
			<button
				type="button"
				class="facts-toggle"
				bind:this={factsButton}
				aria-controls={factsOpen ? factsId : undefined}
				aria-expanded={factsOpen}
				onclick={() => (factsOpen = !factsOpen)}
			>
				<span>{copy.facts}<span class="fact-place">{' — ' + fact.name}</span></span>
				<span class="facts-chevron" aria-hidden="true"></span>
			</button>
		{/if}
		<button type="button" class="expand" bind:this={expandButton} onclick={toggleSize}>
			{expanded ? copy.restoreMap : copy.enlargeMap}
		</button>
	</div>
	{#if fact && factsOpen}
		<PublicFactPanel id={factsId} {fact} {copy} {closeLabel} bind:textSize onclose={closeFacts} />
	{/if}
</dialog>

<style>
	.workspace {
		box-sizing: border-box;
		position: relative;
		flex: 1 1 0;
		width: 100%;
		min-width: 0;
		min-height: 0;
		margin: 0;
		padding: 0;
		border: 0;
		overflow: visible;
		background: transparent;
		color: var(--public-ink);
	}
	.workspace[open] {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}
	.workspace:modal {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100dvh;
		max-width: none;
		max-height: none;
		padding: clamp(0.25rem, 1vw, 0.75rem);
		background: var(--public-paper);
	}
	.activity {
		flex: 1 1 0;
		min-width: 0;
		min-height: 0;
		--gc-activity-height: 100%;
		border: 1px solid var(--public-rule);
		border-radius: 0.9rem;
		overflow: clip;
		box-shadow: 0 10px 24px #172f2015;
	}
	.activity :global(.quiz-view .tray) {
		background: var(--public-paper);
	}
	.activity :global(.quiz-view .tray-slips:has(> .choice)) {
		box-sizing: border-box;
		justify-content: center;
		width: min(100%, 55rem);
		gap: 0.4rem;
		margin-inline: auto;
	}
	.activity :global(.quiz-view .tray .choice) {
		flex: 1 1 0;
		min-width: 0;
		min-height: 44px;
		text-align: start;
	}
	.map-tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.6rem;
	}
	.map-tools button {
		min-height: 2rem;
		max-width: 100%;
		padding: 0.25rem 0.55rem;
		border: 1px solid var(--public-rule);
		border-radius: 0.4rem;
		background: var(--public-surface);
		color: inherit;
		font:
			600 0.85rem system-ui,
			sans-serif;
		text-align: start;
		cursor: pointer;
	}
	.map-tools .facts-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		min-height: 2.75rem;
	}
	.facts-toggle:hover {
		background: var(--public-paper);
	}
	.facts-toggle:focus-visible {
		outline: 2px solid var(--public-focus);
		outline-offset: 2px;
	}
	.fact-place {
		color: var(--public-muted);
		font-weight: 400;
		overflow-wrap: anywhere;
	}
	.facts-chevron {
		flex: none;
		width: 0.4rem;
		height: 0.4rem;
		border-inline-end: 2px solid;
		border-block-end: 2px solid;
		transform: translateY(-0.1rem) rotate(45deg);
	}
	.facts-toggle[aria-expanded='true'] .facts-chevron {
		transform: translateY(0.1rem) rotate(225deg);
	}
	.expand {
		margin-inline-start: auto;
	}
	@media (max-width: 42rem) {
		.activity :global(.quiz-view .tray .choice) {
			flex-basis: calc(50% - 0.4rem);
			padding-inline: 0.45rem;
		}
	}
</style>
