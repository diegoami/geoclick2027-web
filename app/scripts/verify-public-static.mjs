import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build-public', import.meta.url));
const reportPath = fileURLToPath(
	new URL('../rendered/public-translation-coverage.json', import.meta.url)
);

const read = (file) => readFileSync(join(build, file), 'utf8');
const readJson = (file) => JSON.parse(read(file));
const coverage = JSON.parse(readFileSync(reportPath, 'utf8'));
const base = coverage.base ?? '';
const directoryIndex = coverage.directoryIndex;
const pageUrl = (path) => base + path + (directoryIndex && path !== '/' ? '/' : '');
const htmlFile = (path) =>
	path === '/' ? 'index.html' : path.slice(1) + (directoryIndex ? '/index.html' : '.html');
const standard = readJson('maps/index.json');
const rivers = JSON.parse(
	readFileSync(new URL('../src/lib/riverMaps.json', import.meta.url), 'utf8')
);
const playable = new Map([
	...standard.map(({ id, targetIds }) => [id, targetIds]),
	...Object.entries(rivers)
]);
const localeCodes = {
	en: 'en',
	de: 'de',
	it: 'it',
	es: 'es',
	fr: 'fr',
	pt: 'pt-BR',
	pl: 'pl',
	uk: 'uk'
};
assert.equal(playable.size, standard.length + Object.keys(rivers).length);
assert.deepEqual(
	coverage.locales.map(({ language }) => language),
	Object.keys(localeCodes)
);
assert.equal(
	coverage.canonicalMapCount,
	coverage.locales.reduce((sum, { maps }) => sum + maps.length, 0)
);
const aboutPaths = new Map(
	Object.keys(localeCodes).map((language) => [
		language,
		language === 'en' ? '/about' : '/' + language + '/about'
	])
);
const projectLinks = [
	'https://github.com/opengameslab/Geoclick2027',
	'https://github.com/opengameslab/Geoclick2027/releases',
	'https://github.com/opengameslab/Geoclick2027/releases/latest',
	'https://github.com/opengameslab/geoclick2027-web',
	'https://discord.gg/h3hgQYATa',
	'https://www.youtube.com/playlist?list=PLNl_MybP55PE'
];
const appUrl = new URL(
	process.env.VITE_GEOCLICK_APP_URL || 'https://opengameslab.github.io/Geoclick2027/'
);
appUrl.pathname = appUrl.pathname.replace(/\/?$/, '/');
const manualLinks = ['en', 'de', 'it'].map(
	(language) => new URL('manual/' + language + '.html', appUrl).href
);
const allowedExternal = new Set([appUrl.href, ...projectLinks, ...manualLinks]);
const expected = new Set(['/', ...aboutPaths.values()]);
const titles = new Set();
const descriptions = new Set();
const documents = new Map();
const catalogueVariants = new Map();
for (const { language, maps, catalogues } of coverage.locales) {
	assert.equal(
		coverage.indexable ? maps.length : maps.length * Object.keys(localeCodes).length,
		coverage.indexable ? playable.size : coverage.canonicalMapCount
	);
	if (language !== 'en') expected.add('/' + language);
	assert.equal(catalogues.length, 6, 'Continent catalogues: ' + language);
	for (const { id, path } of catalogues) {
		assert(!expected.has(path), 'Duplicate catalogue path: ' + path);
		expected.add(path);
		const byContinent = catalogueVariants.get(id) ?? new Map();
		assert(!byContinent.has(language), 'Duplicate continent language: ' + id + ' ' + language);
		byContinent.set(language, path);
		catalogueVariants.set(id, byContinent);
	}
	for (const { id, path } of maps) {
		assert(!expected.has(path), 'Duplicate map path: ' + path);
		expected.add(path);
		const byMap = documents.get(id) ?? new Map();
		assert(!byMap.has(language), 'Duplicate map language: ' + id + ' ' + language);
		byMap.set(language, path);
		documents.set(id, byMap);
	}
}
const { maps: mapLinks } = JSON.parse(read('map-links.json'));
assert.deepEqual(
	mapLinks,
	Object.fromEntries(
		[...documents].map(([id, variants]) => [
			id,
			Object.fromEntries(
				[...variants].map(([language, path]) => [language, pageUrl(path).slice(base.length + 1)])
			)
		])
	),
	'Published cross-link routes'
);
const anchors = new Set([...expected].map(pageUrl));

function links(html, rel) {
	return [...html.matchAll(/<link\b[^>]*>/g)]
		.filter(([tag]) => tag.includes('rel="' + rel + '"'))
		.map(([tag]) => ({
			href: /\bhref="([^"]+)"/.exec(tag)?.[1],
			locale: /\bhreflang="([^"]+)"/.exec(tag)?.[1]
		}));
}

function verifyHead(html, path, language, variants) {
	assert(html.includes('<html lang="' + localeCodes[language] + '">'), 'Wrong language: ' + path);
	assert.deepEqual(
		links(html, 'canonical'),
		[{ href: coverage.origin + pageUrl(path), locale: undefined }],
		'Canonical: ' + path
	);
	const alternates = links(html, 'alternate');
	assert.equal(alternates.length, variants.size + 1, 'Alternate count: ' + path);
	assert.deepEqual(
		new Map(alternates.map(({ href, locale }) => [locale, href])),
		new Map([
			...[...variants].map(([language, path]) => [
				localeCodes[language],
				coverage.origin + pageUrl(path)
			]),
			['x-default', coverage.origin + pageUrl(variants.get('en'))]
		])
	);
	const title = /<title>([^<]+)<\/title>/.exec(html)?.[1];
	assert(title && !titles.has(title), 'Missing or duplicate title: ' + path);
	titles.add(title);
	const description = /<meta name="description" content="([^"]+)"/.exec(html)?.[1];
	assert(
		description && !descriptions.has(description),
		'Missing or duplicate description: ' + path
	);
	descriptions.add(description);
	if (!coverage.indexable)
		assert(html.includes('<meta name="robots" content="noindex"'), 'Indexable preview: ' + path);

	// Prerendered HTML contains the same ordinary anchors the browser hydrates.
	for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
		if (href.startsWith('/')) {
			assert(anchors.has(href.split(/[?#]/)[0]), 'Broken anchor from ' + path + ' to ' + href);
		} else {
			assert(allowedExternal.has(href), 'Unexpected external anchor: ' + href);
		}
	}
	for (const [, href, module] of html.matchAll(
		/(?:href|src)="(\/[^"]*?_app\/[^"]+)"|import\("(\/[^"]*?_app\/[^"]+)"\)/g
	)) {
		const asset = href ?? module;
		assert(asset.startsWith(base + '/_app/'), 'Wrong base for client asset: ' + asset);
		assert(existsSync(join(build, asset.slice(base.length + 1))), 'Missing client asset: ' + asset);
	}
}

const cataloguePaths = new Map(
	Object.keys(localeCodes).map((language) => [language, language === 'en' ? '/' : '/' + language])
);
for (const [language, path] of aboutPaths) {
	const html = read(htmlFile(path));
	verifyHead(html, path, language, aboutPaths);
	for (const href of projectLinks)
		assert(html.includes('href="' + href + '"'), 'Missing project link: ' + path);
	assert(
		html.includes('href="' + pageUrl(cataloguePaths.get(language)) + '"'),
		'Missing catalogue return: ' + path
	);
}

function verifyCatalogue(path, language, variants, maps, catalogues) {
	const html = read(htmlFile(path));
	verifyHead(html, path, language, variants);
	const playLinks = [...html.matchAll(/<a\b[^>]*\bdata-play-game\b[^>]*>/g)].map(
		([tag]) => /\bhref="([^"]+)"/.exec(tag)?.[1]
	);
	assert.deepEqual(
		playLinks,
		path === cataloguePaths.get(language) ? [appUrl.href] : [],
		'Catalogue game link: ' + path
	);
	const mapIds = (html) =>
		[...html.matchAll(/data-map-link="([^"]+)"/g)].map(([, id]) => id).sort();
	assert.deepEqual(
		mapIds(html),
		maps.map(({ id }) => id).sort(),
		'Catalogue reachability: ' + path
	);
	const catalogueByPath = new Map(catalogues.map(({ id, path }) => [path, id]));
	const continentId = (path) => catalogueByPath.get(path.slice(0, path.lastIndexOf('/')));
	const expectedGroups = [
		['continents', maps.filter(({ path }) => continentId(path))],
		['countries', maps.filter(({ path }) => !continentId(path))]
	].filter(([, maps]) => maps.length);
	const sections = [
		...html.matchAll(
			/<section data-catalogue-section="(continents|countries)"[^>]*>(.*?)<\/section>/gs
		)
	];
	assert.deepEqual(
		sections.map(([, kind, content]) => [kind, mapIds(content)]),
		expectedGroups.map(([kind, maps]) => [kind, maps.map(({ id }) => id).sort()]),
		'Catalogue section order and membership: ' + path
	);
	const links = [...html.matchAll(/data-continent-link="([^"]+)"/g)].map(([, id]) => id);
	const expectedLinks =
		path === cataloguePaths.get(language)
			? [...new Set(maps.map(({ path }) => continentId(path)).filter(Boolean))]
			: [];
	assert.deepEqual(links.sort(), expectedLinks.sort(), 'Continent links: ' + path);
}

for (const { language, maps, catalogues } of coverage.locales) {
	verifyCatalogue(cataloguePaths.get(language), language, cataloguePaths, maps, catalogues);
	for (const { id, path, maps: mapIds } of catalogues) {
		verifyCatalogue(
			path,
			language,
			catalogueVariants.get(id),
			maps.filter(({ id }) => mapIds.includes(id)),
			catalogues
		);
	}
	for (const { id, path, targets, publicFacts } of maps) {
		const doc = read(htmlFile(path));
		verifyHead(doc, path, language, documents.get(id));
		assert(
			doc.includes(`data-map-id="${id}" data-target-count="${targets}"`),
			'Map identity: ' + path
		);
		assert(/<h1\b[^>]*>[^<]+<\/h1>/.test(doc), 'Missing H1: ' + path);
		assert.deepEqual(
			[...doc.matchAll(/data-mode="([^"]+)"/g)].map(([, mode]) => mode),
			['overview', 'learn', 'quiz', 'tour'],
			'Activity order: ' + path
		);
		assert(/data-mode="overview"[^>]*aria-current="page"/.test(doc), 'Default activity: ' + path);
		assert.deepEqual(
			[...doc.matchAll(/data-target-id="([^"]+)"/g)].map(([, target]) => target).sort(),
			[...(playable.get(id) ?? [])].sort(),
			'Target identity: ' + path
		);
		const factRows = [...doc.matchAll(/<li data-target-id="([^"]+)" data-fact-target="([^"]+)"/g)];
		assert.equal(factRows.length, publicFacts, 'Fact count: ' + path);
		for (const [, target, fact] of factRows)
			assert.equal(fact, target, 'Fact in the wrong place: ' + path);
	}
}

for (const [id] of documents) {
	if (id in rivers) {
		assert(statSync(join(build, 'rivers', id.replace(/-rivers$/, '') + '.json')).size > 0);
	} else {
		for (const asset of ['map.json', 'facts.json', 'tour.json', 'tiles.pmtiles']) {
			assert(statSync(join(build, 'maps', id, asset)).size > 0, 'Missing ' + id + '/' + asset);
		}
	}
}
assert(existsSync(join(build, 'styles/base.json')));
const sitemap = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
assert.deepEqual(
	sitemap.sort(),
	coverage.indexable ? [...expected].map((path) => coverage.origin + pageUrl(path)).sort() : []
);
assert(
	read('robots.txt').includes(
		coverage.indexable ? 'Sitemap: ' + coverage.origin + '/sitemap.xml' : 'Disallow: /'
	)
);

for (const [id, variants] of documents) {
	const url = variants.get('en');
	for (const prefix of ['map', 'Geoclick2027/map']) {
		for (const [suffix, query] of [
			['', '?mode=learn'],
			['/quiz', '?mode=quiz'],
			['/overview', ''],
			['/tour', '?mode=tour']
		]) {
			const redirect = read(htmlFile('/' + prefix + '/' + id + suffix));
			assert(
				redirect.includes('http-equiv="refresh" content="0;url=' + pageUrl(url) + query + '"')
			);
			assert(!redirect.includes('rel="canonical"'), 'Legacy alias is indexable: ' + id + suffix);
		}
	}
}

const files = readdirSync(build, { recursive: true, withFileTypes: true })
	.filter((entry) => entry.isFile())
	.map((entry) => {
		const path = join(entry.parentPath, entry.name);
		return { path: relative(build, path), size: statSync(path).size };
	});
const mapFiles = files
	.filter(({ path }) => path.endsWith('.html'))
	.filter(({ path }) => /data-map-id="/.test(read(path)));
assert.equal(mapFiles.length, coverage.canonicalMapCount, 'Unexpected canonical map documents');
const mapTilePaths = files.filter(({ path }) => /^maps[/\\][^/\\]+[/\\]tiles\.pmtiles$/.test(path));
assert.equal(mapTilePaths.length, standard.length, 'Unexpected copy of a shared map tileset');
assert.equal(new Set(mapTilePaths.map(({ path }) => path.split(/[/\\]/)[1])).size, standard.length);

console.log(
	JSON.stringify(
		{
			playableMaps: playable.size,
			publishedMaps: documents.size,
			canonicalMapDocuments: mapFiles.length,
			catalogueDocuments: cataloguePaths.size * (1 + catalogueVariants.size),
			fileCount: files.length,
			bytes: files.reduce((total, { size }) => total + size, 0),
			referenceHtmlBytes: statSync(join(build, htmlFile('/asia/capitals'))).size,
			largest: [...files].sort((a, b) => b.size - a.size).slice(0, 5)
		},
		null,
		2
	)
);
