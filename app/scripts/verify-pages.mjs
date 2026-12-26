import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
const site = new URL(process.argv[2] ?? 'http://127.0.0.1:3120/geoclick2027-web/');
const url = (path) => new URL(path, site).href;
const routes = [
	['en', 'asia/capitals/'],
	['de', 'de/asien/hauptstaedte/'],
	['it', 'it/asia/capitali/'],
	['es', 'es/asia/capitales/'],
	['fr', 'fr/asie/capitales/'],
	['pt-BR', 'pt/asia/capitais/'],
	['pl', 'pl/azja/stolice/']
];
const browser = await chromium.launch({
	args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
try {
	const noJs = await browser.newContext({ javaScriptEnabled: false });
	const crawl = await noJs.newPage();
	for (const [locale, path] of routes) {
		assert.equal((await crawl.goto(url(path))).status(), 200, path);
		assert.equal(await crawl.locator('html').getAttribute('lang'), locale);
		assert.equal(await crawl.locator('[data-target-id]').count(), 47);
		assert.equal(await crawl.locator('meta[name=robots]').getAttribute('content'), 'noindex');
		const canonical = await crawl.locator('link[rel=canonical]').getAttribute('href');
		assert.ok(canonical.endsWith(site.pathname + path), canonical);
	}
	await noJs.close();
	const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
	const misplaced = [];
	const errors = [];
	const ranges = [];
	page.on('request', (request) => {
		const target = new URL(request.url());
		if (target.origin === site.origin && !target.pathname.startsWith(site.pathname))
			misplaced.push(target.pathname);
	});
	page.on('pageerror', (error) => errors.push(error.message));
	page.on('response', (response) => {
		if (response.status() === 206 && response.url().endsWith('.pmtiles'))
			ranges.push(response.url());
	});
	assert.equal((await page.goto(site.href)).status(), 200);
	assert.equal(await page.locator('[data-map-link]').count(), 289);
	const sections = page.locator('[data-catalogue-section]');
	const checkSections = async () => {
		await sections.first().locator('[data-map-link="asia-capitals"]').waitFor();
		await sections.last().locator('[data-map-link="japan-regions"]').waitFor();
		assert.deepEqual(
			await sections.evaluateAll((items) => items.map((item) => item.dataset.catalogueSection)),
			['continents', 'countries']
		);
	};
	await checkSections();
	const continents = sections.first().locator('a[data-continent-link]');
	assert.equal(await continents.count(), 6);
	await sections.first().getByRole('link', { name: 'Asia', exact: true }).click();
	await page.waitForURL(url('asia/'));
	await page.getByRole('heading', { name: 'Asia', exact: true, level: 1 }).waitFor();
	await checkSections();
	assert.equal(await page.locator('[data-map-link="italy-regions"]').count(), 0);
	assert.equal(await page.locator('a[data-continent-link]').count(), 0);
	const search = page.getByRole('searchbox');
	await search.fill('Japan');
	await page.getByRole('region', { name: 'Continents' }).waitFor({ state: 'hidden' });
	await sections.last().locator('[data-map-link="japan-regions"]').waitFor();
	await search.clear();
	await checkSections();
	await page.locator('.languages [data-language="pl"]').click();
	await page.waitForURL(url('pl/azja/'));
	await page.goBack();
	await page.waitForURL(url('asia/'));
	const asiaPath = site.pathname + routes[0][1];
	const asia = page.locator(`[data-map-link="asia-capitals"][href="${asiaPath}"]`);
	await asia.waitFor();
	await asia.click();
	await page.waitForURL(url(routes[0][1]));
	await page.locator('[data-activity="overview"] canvas').first().waitFor();
	assert.equal(await page.getByTestId('choice').count(), 0);
	assert.deepEqual(
		await page
			.locator('a[data-mode]')
			.evaluateAll((links) => links.map((link) => link.dataset.mode)),
		['overview', 'learn', 'quiz', 'tour']
	);
	await page.locator('[data-mode="quiz"]').click();
	await page.waitForURL(url(routes[0][1] + '?mode=quiz'));
	await page.locator('.ask-marker').waitFor();
	await page.getByTestId('choice').first().click();
	const cardKey = 'geoclick:progress:v1:asia-capitals:cards';
	const progress = () =>
		page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]'), cardKey);
	await page.waitForFunction(
		(key) => JSON.parse(localStorage.getItem(key) ?? '[]').length === 1,
		cardKey
	);
	const firstAnswer = await progress();
	await page.locator('[data-language-switcher] summary').click();
	await page.locator('[data-language-switcher] [data-language="pl"]').click();
	await page.waitForURL(url(routes[6][1] + '?mode=quiz'));
	assert.equal(await page.locator('html').getAttribute('lang'), 'pl');
	await page.reload();
	assert.deepEqual(await progress(), firstAnswer);
	await page.locator('[data-mode="tour"]').click();
	await page.waitForURL(url(routes[6][1] + '?mode=tour'));
	await page.locator('[data-activity="tour"] canvas').first().waitFor();
	await page.goBack();
	await page.waitForURL(url(routes[6][1] + '?mode=quiz'));
	await page.getByTestId('choice').first().waitFor();
	await page.goto(url('asia/rivers/'));
	await page.locator('[data-activity="overview"] canvas').first().waitFor();
	assert.ok(ranges.length > 0);
	assert.deepEqual(misplaced, []);
	assert.deepEqual(errors, []);
	await page.close();
	const phone = await browser.newContext(devices['iPhone 13']);
	const mobile = await phone.newPage();
	await mobile.goto(url(routes[0][1]));
	await mobile.locator('[data-activity="overview"] canvas').first().waitFor();
	assert.equal(await mobile.getByTestId('choice').count(), 0);
	await mobile.locator('[data-mode="quiz"]').tap();
	const options = mobile.getByTestId('choice');
	await options.first().waitFor();
	assert.deepEqual(
		await options.evaluateAll((buttons) =>
			buttons.map((button) => {
				const rect = button.getBoundingClientRect();
				return rect.bottom <= innerHeight && rect.top >= 0;
			})
		),
		[true, true, true, true]
	);
	await options.first().tap();
	await mobile.waitForFunction(
		(key) => JSON.parse(localStorage.getItem(key) ?? '[]').length === 1,
		cardKey
	);
	console.log(
		'Seven no-JS localized pages, 289 map links, separate continent and country sections, six continent links, Overview-first navigation, mobile and desktop answers, localized navigation, refresh/persistence, Tour history, river map and PMTiles ranges passed under ' +
			site.pathname
	);
} finally {
	await browser.close();
}
