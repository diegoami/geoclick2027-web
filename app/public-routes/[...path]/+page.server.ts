import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';
import { isLanguage, SUPPORTED_LANGUAGES } from '$lib/i18n/languages';
import {
	aboutPage,
	cataloguePage,
	isPublished,
	mapPage,
	publicRoutes
} from '$lib/public/content.server';
import { aboutPath, continentCatalogues, routeForPath } from '$lib/public/registry';

export const entries: EntryGenerator = () => [
	...SUPPORTED_LANGUAGES.filter((language) => language !== 'en').map((path) => ({ path })),
	...SUPPORTED_LANGUAGES.map((language) => ({ path: aboutPath(language).slice(1) })),
	...continentCatalogues.map(({ path }) => ({ path: path.slice(1) })),
	...publicRoutes.map(({ path }) => ({ path: path.slice(1) }))
];

export const load: PageServerLoad = ({ params }) => {
	const path = params.path.replace(/\/$/, '');

	if (path !== 'en' && isLanguage(path)) return { document: cataloguePage(path) };
	const language = SUPPORTED_LANGUAGES.find((language) => aboutPath(language) === '/' + path);
	if (language) return { document: aboutPage(language) };
	const catalogue = continentCatalogues.find((entry) => entry.path === '/' + path);
	if (catalogue) return { document: cataloguePage(catalogue.language, catalogue.id) };
	const route = routeForPath('/' + path);
	if (!route || !isPublished(route.id)) error(404, 'Map not found');
	return { document: mapPage(route) };
};
