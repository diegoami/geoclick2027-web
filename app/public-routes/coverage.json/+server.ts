import { base } from '$app/paths';
import {
	catalogueCoverage,
	indexable,
	publicOrigin,
	publicRoutes
} from '$lib/public/content.server';

export const prerender = true;

export function GET() {
	return Response.json({
		origin: publicOrigin(),
		base,
		indexable,
		canonicalMapCount: publicRoutes.length,
		locales: catalogueCoverage()
	});
}
