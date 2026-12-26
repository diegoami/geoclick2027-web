<script lang="ts">
	import type { ActivityFact } from '$lib/activityHost';
	import type { PublicCopy } from './copy';

	let {
		id,
		fact,
		copy,
		closeLabel,
		textSize = $bindable(100),
		onclose
	}: {
		id: string;
		fact: ActivityFact;
		copy: PublicCopy;
		closeLabel: string;
		textSize?: number;
		onclose: () => void;
	} = $props();

	type Position = { x: number; y: number };
	let panel = $state<HTMLElement>();
	let prose = $state<HTMLElement>();
	let handle = $state<HTMLButtonElement>();
	let scrollable = $state(false);
	let position = $state<Position>();
	const floating = $derived(!!position);
	let drag: { pointerId: number; start: Position; offset: Position } | undefined;

	function move(x: number, y: number) {
		if (!panel) return;
		position = {
			x: Math.max(0, Math.min(x, innerWidth - panel.offsetWidth)),
			y: Math.max(0, Math.min(y, innerHeight - panel.offsetHeight))
		};
	}

	function startDrag(event: PointerEvent) {
		if (event.button !== 0 || !panel) return;
		const bounds = panel.getBoundingClientRect();
		drag = {
			pointerId: event.pointerId,
			start: { x: event.clientX, y: event.clientY },
			offset: { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
		};
		(event.currentTarget as HTMLButtonElement).setPointerCapture(event.pointerId);
	}

	function dragPanel(event: PointerEvent) {
		if (drag?.pointerId !== event.pointerId) return;
		if (!position && Math.hypot(event.clientX - drag.start.x, event.clientY - drag.start.y) < 6)
			return;
		move(event.clientX - drag.offset.x, event.clientY - drag.offset.y);
	}

	function endDrag() {
		drag = undefined;
	}

	function moveWithKeyboard(event: KeyboardEvent) {
		const arrows: Record<string, [number, number] | undefined> = {
			ArrowUp: [0, -16],
			ArrowDown: [0, 16],
			ArrowLeft: [-16, 0],
			ArrowRight: [16, 0]
		};
		const offset = arrows[event.key];
		if (!offset || !panel) return;
		event.preventDefault();
		const bounds = panel.getBoundingClientRect();
		move(bounds.left + offset[0], bounds.top + offset[1]);
	}

	function dock() {
		position = undefined;
		handle?.focus({ preventScroll: true });
	}

	$effect(() => {
		void fact.lines;
		void textSize;
		const element = panel;
		const body = prose;
		if (!element || !body) return;
		const fit = () => {
			scrollable = body.scrollHeight > body.clientHeight + 1;
			if (!position) return;
			const { x, y } = position;
			if (x + element.offsetWidth > innerWidth || y + element.offsetHeight > innerHeight)
				move(x, y);
		};
		const observer = new ResizeObserver(fit);
		observer.observe(element);
		observer.observe(body);
		window.addEventListener('resize', fit);
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', fit);
		};
	});
</script>

<section
	{id}
	bind:this={panel}
	class:floating
	style:--fact-left={position ? position.x + 'px' : undefined}
	style:--fact-top={position ? position.y + 'px' : undefined}
	aria-labelledby={id + '-title'}
	data-testid="public-fact-panel"
>
	<header>
		<button
			type="button"
			class="handle"
			bind:this={handle}
			aria-label={copy.moveFacts}
			title={copy.moveFacts}
			onpointerdown={startDrag}
			onpointermove={dragPanel}
			onlostpointercapture={endDrag}
			onkeydown={moveWithKeyboard}
		>
			<svg viewBox="0 0 16 16" aria-hidden="true">
				<path d="M3 5h10M3 8h10M3 11h10" />
			</svg>
		</button>
		<strong id={id + '-title'}>{fact.name}</strong>
		<div class="controls">
			<button
				type="button"
				aria-label={copy.smallerFacts}
				title={copy.smallerFacts}
				disabled={textSize <= 80}
				onclick={() => (textSize -= 10)}>A−</button
			>
			<button
				type="button"
				aria-label={copy.largerFacts}
				title={copy.largerFacts}
				disabled={textSize >= 150}
				onclick={() => (textSize += 10)}>A+</button
			>
			{#if position}
				<button type="button" aria-label={copy.dockFacts} title={copy.dockFacts} onclick={dock}>
					<svg viewBox="0 0 16 16" aria-hidden="true">
						<path d="M8 3v7m-3-3 3 3 3-3m-8 6h10" />
					</svg>
				</button>
			{/if}
			<button type="button" aria-label={closeLabel} title={closeLabel} onclick={onclose}>
				<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" /></svg>
			</button>
		</div>
	</header>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (Overflowing facts need keyboard scrolling.) -->
	<div
		class="prose"
		bind:this={prose}
		style:font-size={textSize + '%'}
		tabindex={scrollable ? 0 : undefined}
		role={scrollable ? 'region' : undefined}
		aria-label={scrollable ? copy.facts : undefined}
	>
		{#each fact.lines as line (line)}
			<p>{line}</p>
		{/each}
	</div>
</section>

<style>
	section {
		box-sizing: border-box;
		min-width: 0;
		border: 1px solid var(--public-rule);
		border-radius: 0.6rem;
		background: var(--public-surface);
		color: var(--public-ink);
	}
	section.floating {
		position: fixed;
		z-index: 20;
		left: var(--fact-left);
		top: var(--fact-top);
		width: min(30rem, calc(100vw - 0.5rem));
		margin: 0;
		box-shadow: 0 8px 24px #172f203b;
	}
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.1rem 0.3rem;
		padding-inline: 0.25rem;
		border-block-end: 1px solid var(--public-rule);
	}
	strong {
		flex: 1 1 7rem;
		overflow-wrap: anywhere;
	}
	.controls {
		display: flex;
		margin-inline-start: auto;
	}
	button {
		display: grid;
		place-items: center;
		min-width: 2rem;
		min-height: 2.25rem;
		padding: 0.15rem;
		border: 1px solid transparent;
		border-radius: 0.35rem;
		background: transparent;
		color: inherit;
		font:
			600 0.8rem system-ui,
			sans-serif;
		cursor: pointer;
	}
	button:hover:not(:disabled) {
		background: var(--public-paper);
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	.handle {
		touch-action: none;
		cursor: grab;
	}
	.handle:active {
		cursor: grabbing;
	}
	svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.prose {
		max-height: min(24dvh, 9rem);
		overflow: auto;
		padding: 0.45rem 0.8rem;
		line-height: 1.45;
		overflow-wrap: anywhere;
	}
	.floating .prose {
		max-height: min(52dvh, 20rem);
	}
	p {
		margin: 0;
	}
	p + p {
		margin-block-start: 0.3em;
	}
</style>
