import type { ActivityMode } from '$lib/activityHost';
import { PLAY_URL } from '$lib/platform';

const app = new URL(import.meta.env.VITE_GEOCLICK_APP_URL || PLAY_URL);
app.pathname = app.pathname.replace(/\/?$/, '/');
let catalogue: Promise<Set<string> | undefined> | undefined;

/** Check the published edition, which has a smaller, independently updated map catalogue. */
export function standaloneMapIds() {
	catalogue ??= fetch(new URL('map-links.json', app))
		.then(async (response) => {
			if (!response.ok) throw new Error('Standalone map index unavailable');
			const { maps }: { maps: string[] } = await response.json();
			if (!Array.isArray(maps)) throw new Error('Invalid standalone map index');
			return new Set(maps);
		})
		.catch(() => {
			catalogue = undefined;
			return undefined;
		});
	return catalogue;
}

export function standaloneMapHref(id: string, mode: ActivityMode): string {
	const url = new URL(app);
	// The portable app's original Learn route has no activity suffix.
	url.hash = '/map/' + encodeURIComponent(id) + (mode === 'learn' ? '' : '/' + mode);
	return url.href;
}
