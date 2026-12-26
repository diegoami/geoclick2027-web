import { getContext, setContext } from 'svelte';

export type ActivityMode = 'quiz' | 'learn' | 'overview' | 'tour';

export interface ActivityFact {
	name: string;
	lines: string[];
	dismiss?: () => void;
}

interface ActivityHost {
	href(mapId: string, mode: ActivityMode): string;
	showFact?(fact: ActivityFact): () => void;
}

const key = Symbol('activityHost');

export function provideActivityHost(host: ActivityHost) {
	setContext(key, host);
}

export function getActivityHost(): ActivityHost | undefined {
	return getContext(key);
}
