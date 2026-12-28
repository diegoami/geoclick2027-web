import { base } from '$app/paths';
import {
	catalogueCoverage,
	indexable,
	publicOrigin,
	publicRoutes
} from '$lib/public/content.server';

import { publicDirectoryIndex } from '$lib/public/urls';

export const prerender = true;

export function GET() {
	return Response.json({
		origin: publicOrigin(),
		base,
		directoryIndex: publicDirectoryIndex,
		indexable,
		canonicalMapCount: publicRoutes.length,
		locales: catalogueCoverage()
	});
}
