import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';

const site = new URL(process.argv[2] ?? 'https://geoclick.net/');
const app = new URL('app/', site);
const mirror = process.env.GEOCLICK_TEST_MIRROR;
const sourceUrl = (target) => (mirror ? new URL(target.pathname + target.search, mirror) : target);
const mapId = 'germany-states';

const getPublishedMaps = async (base) => {
	const response = await fetch(sourceUrl(new URL('map-links.json', base)));
	assert.equal(response.status, 200);
	return (await response.json()).maps;
};

const [websiteMaps, appMaps] = await Promise.all([getPublishedMaps(site), getPublishedMaps(app)]);
assert.ok(websiteMaps[mapId] && appMaps.includes(mapId));

const browser = await chromium.launch({
	args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
try {
	for (const [language, viewport, activities] of [
		['en', { viewport: { width: 1440, height: 900 } }, ['overview', 'learn', 'quiz', 'tour']],
		['de', devices['iPhone 13'], ['overview', 'quiz']]
	]) {
		const context = await browser.newContext(viewport);
		if (mirror) {
			await context.route(site.origin + '/**', async (route) => {
				const request = route.request();
				const range = request.headers().range;
				const response = await context.request.fetch(sourceUrl(new URL(request.url())).href, {
					headers: range ? { range } : {},
					maxRedirects: 0
				});
				await route.fulfill({ response });
			});
		}
		await context.addInitScript((locale) => {
			localStorage.setItem('geoclick:language:v1', locale);
		}, language);
		try {
			const page = await context.newPage();
			page.setDefaultTimeout(25_000);
			for (const activity of activities) {
				const mapPage = new URL(websiteMaps[mapId][language], site);
				if (activity !== 'overview') mapPage.searchParams.set('mode', activity);
				const appPage = new URL(app);
				appPage.hash = '/map/' + mapId + (activity === 'learn' ? '' : '/' + activity);

				assert.equal((await page.goto(mapPage.href)).status(), 200);
				const mapView = page.locator(`[data-map-id="${mapId}"] [data-activity="${activity}"]`);
				await mapView.locator('canvas').first().waitFor();
				const openApp = page.locator('a[data-open-standalone]');
				assert.equal(await openApp.getAttribute('href'), appPage.href);
				await openApp.click();
				await page.waitForURL(appPage.href);

				const tab = activity === 'learn' ? 'explore' : activity;
				await page.locator(`[data-tutorial="nav-${tab}"][aria-current="page"]`).waitFor();
				await page.locator('canvas').first().waitFor();
				const openWebsite = page.locator('a[data-open-website]');
				assert.equal(await openWebsite.getAttribute('href'), mapPage.href);
				await openWebsite.click();
				await page.waitForURL(mapPage.href);
				await mapView.waitFor();
				console.log(
					`${language} ${activity}: Germany States opened in the same activity in both directions`
				);
			}
		} finally {
			if (mirror) await context.unrouteAll({ behavior: 'wait' });
			await context.close();
		}
	}
} finally {
	await browser.close();
}
