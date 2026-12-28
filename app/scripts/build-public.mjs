import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { copyFileSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';

const run = (...args) => execFileSync(process.execPath, args, { stdio: 'inherit' });

const started = performance.now();
const base = process.env.GEOCLICK_PUBLIC_BASE ?? '';
if (base && !/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(base)) {
	throw new Error('GEOCLICK_PUBLIC_BASE must be an absolute site path without a trailing slash');
}
const directoryIndex = !!base || process.env.GEOCLICK_PUBLIC_DIRECTORY_INDEX === '1';
process.env.VITE_GEOCLICK_PUBLIC_DIRECTORY_INDEX = directoryIndex ? '1' : '0';
run('scripts/prepare-assets.mjs');
const { build } = await import('vite');
await build();
rmSync('build-public/_redirects', { force: true });
rmSync('build-public/maps/world-picker', { recursive: true, force: true });
const coverage = JSON.parse(readFileSync('build-public/coverage.json', 'utf8'));
if (coverage.base !== base || coverage.directoryIndex !== directoryIndex) {
	throw new Error('Public build serving configuration differs from the request');
}
if (directoryIndex) {
	copyFileSync('build-public/404/index.html', 'build-public/404.html');
	writeFileSync('build-public/.nojekyll', '');
}
mkdirSync('rendered', { recursive: true });
renameSync('build-public/coverage.json', 'rendered/public-translation-coverage.json');
writeFileSync(
	'build-public/robots.txt',
	coverage.indexable
		? `User-agent: *\nDisallow:\nSitemap: ${coverage.origin}/sitemap.xml\n`
		: 'User-agent: *\nDisallow: /\n'
);
// Publish the relative canonical routes so the app never needs a copy of our slugs.
const mapLinks = Object.create(null);
for (const { language, maps } of coverage.locales) {
	for (const { id, path } of maps) {
		mapLinks[id] ??= {};
		mapLinks[id][language] = path.slice(1) + (directoryIndex ? '/' : '');
	}
}
writeFileSync('build-public/map-links.json', JSON.stringify({ maps: mapLinks }) + '\n');

// Legacy documents are redirects, not SvelteKit pages. Keeping URL variants
// out of prerendering also avoids query characters in Windows filenames.
const english = coverage.locales.find(({ language }) => language === 'en');
for (const { id, path } of english.maps) {
	for (const prefix of ['map', 'Geoclick2027/map']) {
		for (const mode of ['learn', 'quiz', 'overview', 'tour']) {
			const target = base + path + (directoryIndex ? '/' : '');
			const destination = mode === 'overview' ? target : target + '?mode=' + mode;
			const legacy = mode === 'learn' ? id : id + '/' + mode;
			const file = join(
				'build-public',
				prefix,
				directoryIndex ? legacy + '/index.html' : legacy + '.html'
			);
			mkdirSync(dirname(file), { recursive: true });
			writeFileSync(
				file,
				`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Open map · Geoclick</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${destination}"></head><body><a href="${destination}">Open map</a></body></html>
`
			);
		}
	}
}
run('scripts/check-build-assets.mjs', 'build-public');
run('scripts/copy-maplibre-worker.mjs', 'build-public');
run('scripts/verify-public-static.mjs');
console.log(
	`Public build and verification: ${((performance.now() - started) / 1000).toFixed(1)} s`
);
