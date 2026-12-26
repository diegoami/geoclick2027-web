import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';

const publicBase = process.env.GEOCLICK_PUBLIC_BASE ?? '';
if (publicBase && !publicBase.startsWith('/')) throw new Error('Invalid public site base');

const pkg = JSON.parse(
	readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8')
);

// Best-effort short commit SHA for the version badge (VersionBadge.svelte) -
// falls back to "unknown" rather than failing the build on a checkout with
// no git history (a zip export, a shallow clone missing HEAD, etc.).
let buildSha = 'unknown';
try {
	buildSha = execSync('git rev-parse --short HEAD', {
		cwd: fileURLToPath(new URL('.', import.meta.url))
	})
		.toString()
		.trim();
} catch {
	// leave as 'unknown'
}

export default defineConfig({
	// Use the web development port consistently.
	server: { port: 5187, strictPort: true },
	define: {
		__APP_VERSION__: JSON.stringify(pkg.version),
		__BUILD_SHA__: JSON.stringify(buildSha)
	},
	// maplibre-gl spawns its tile-parsing worker from a sibling file
	// (maplibre-gl-worker.mjs) resolved relative to its own module URL. Vite's
	// dependency pre-bundling relocates the main module without that sibling,
	// breaking the worker at runtime (tiles fetch fine, nothing renders).
	// Excluding it from pre-bundling serves it straight from node_modules,
	// where the relative path still resolves.
	//
	// The `include` list is for modules imported dynamically at runtime
	// (`isNativeShell`, the pmtiles reader). Vite discovers them mid-test-run
	// otherwise, reloads the page and the import fails; naming them up front
	// keeps that discovery out of the run.
	optimizeDeps: {
		exclude: ['maplibre-gl'],
		include: [
			'@tauri-apps/api/core',
			'@capacitor/core',
			'pmtiles',
			'firebase/app',
			'firebase/auth',
			'firebase/firestore/lite'
		]
	},
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			adapter: adapter({ pages: 'build-public', assets: 'build-public' }),
			files: {
				routes: 'public-routes',
				appTemplate: 'src/public.html',
				hooks: { server: 'src/public-hooks.server' }
			},
			prerender: { crawl: false, concurrency: 6 },
			paths: { base: publicBase as '' | `/${string}`, relative: false }
		})
	],
	test: {
		expect: { requireAssertions: true },
		// Vitest's 5 s default is not enough on a loaded machine: tests that
		// import the whole map catalogue (worldPicker.test.ts, mapColors.test.ts)
		// took longer than that while three test runs shared a CPU, and so did
		// the pre-push hook next to a review in the background (the "flaky test
		// gate"). A generous limit still catches a real hang.
		testTimeout: 30_000,
		hookTimeout: 30_000,
		projects: [
			{
				// Component tests (`*.svelte.test.ts`) in a real headless Chromium
				// via Playwright - the SvelteKit template's `client` project, which
				// had been removed, leaving those files silently unrun. One-time
				// per machine: `npx playwright install chromium`.
				extends: './vite.config.ts',
				test: {
					name: 'client',
					browser: {
						enabled: true,
						// Windows can reserve Vitest’s default port 63315. Keep the
						// browser API on loopback and let Vite try the next port if busy.
						api: { host: '127.0.0.1', port: 5191 },
						provider: playwright(),
						instances: [{ browser: 'chromium', headless: true }]
					},
					// Plus plain-TS tests that need a real DOM: `*.browser.test.ts`.
					include: ['src/**/*.svelte.{test,spec}.{js,ts}', 'src/**/*.browser.{test,spec}.{js,ts}']
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					testTimeout: 30_000,
					hookTimeout: 30_000,
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}', 'src/**/*.browser.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
