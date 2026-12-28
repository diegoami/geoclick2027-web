import { describe, expect, it } from 'vitest';
import { SUPPORTED_LANGUAGES } from '$lib/i18n/languages';
import { mapTargetIndex } from '$lib/mapTargetIndex';
import {
	activityMode,
	activityUrl,
	continentCatalogues,
	legacyTarget,
	routeForMap,
	routeForPath,
	routesInLanguage
} from './registry';

const referencePaths = [
	'/asia/capitals',
	'/de/asien/hauptstaedte',
	'/it/asia/capitali',
	'/es/asia/capitales',
	'/fr/asie/capitales',
	'/pt/asia/capitais',
	'/pl/azja/stolice',
	'/uk/aziia/stolytsi'
];

describe('public map routes', () => {
	it('matches the independent standard and river inventories in every language', () => {
		const inventory = mapTargetIndex.map(({ id }) => id).sort();
		expect(inventory.length).toBe(new Set(inventory).size);
		const paths = new Set<string>();
		for (const language of SUPPORTED_LANGUAGES) {
			const routes = routesInLanguage(language);
			expect(routes.map(({ id }) => id).sort(), language).toEqual(inventory);
			for (const route of routes) {
				expect(routeForMap(route.id, language)).toBe(route);
				expect(routeForPath(route.path)).toBe(route);
				expect(paths.has(route.path)).toBe(false);
				paths.add(route.path);
			}
		}
		expect(paths.size).toBe(SUPPORTED_LANGUAGES.length * inventory.length);
	});

	it('preserves the approved Asia Capitals URLs and canonical activity shape', () => {
		expect(
			SUPPORTED_LANGUAGES.map((language) => routeForMap('asia-capitals', language)?.path)
		).toEqual(referencePaths);
		expect(activityUrl('/asia/capitals', 'overview')).toBe('/asia/capitals');
		expect(activityUrl('/asia/capitals', 'quiz')).toBe('/asia/capitals?mode=quiz');
		expect(activityMode(null)).toBe('overview');
		expect(activityMode('unknown')).toBe('overview');
		expect(activityMode('quiz')).toBe('quiz');
		expect(activityUrl('/asia/capitals', 'tour')).toBe('/asia/capitals?mode=tour');
	});

	it('provides six distinct continent catalogues per language', () => {
		for (const language of SUPPORTED_LANGUAGES) {
			const catalogues = continentCatalogues.filter((catalogue) => catalogue.language === language);
			expect(new Set(catalogues.map(({ path }) => path)).size).toBe(6);
			const asia = routeForMap('asia-capitals', language)!;
			expect(catalogues.find(({ id }) => id === asia.continent)?.path).toBe(
				asia.path.slice(0, asia.path.lastIndexOf('/'))
			);
		}
	});

	it('maps legacy links to the current map and rejects unknown map IDs', () => {
		expect(legacyTarget('/map/asia-capitals')).toBe('/asia/capitals?mode=learn');
		expect(legacyTarget('/Geoclick2027/map/asia-capitals/overview')).toBe('/asia/capitals');
		expect(legacyTarget('/Geoclick2027/', '#/map/asia-capitals/quiz')).toBe(
			'/asia/capitals?mode=quiz'
		);
		expect(legacyTarget('/map/unknown')).toBeUndefined();
	});
});
