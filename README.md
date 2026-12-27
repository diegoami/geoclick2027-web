# Geoclick Web

This repository is the source for Geoclick's browser website. It owns the searchable catalogue, clean localised URLs, public-page design, and web deployment. The standalone app and its installers are maintained in [Geoclick2027](https://github.com/diegoami/Geoclick2027).

The initial web source, map data, and shared `quiz-engine` and `srs` packages come from the Atlas 1.5 candidate [`f64ce71`](https://github.com/diegoami/Geoclick2027/commit/f64ce71009e69195695828b25169ac086ddac737). This snapshot gives the web app a reproducible build. Update shared logic and geographic data from a known upstream revision, record that revision in the update, and verify in the web repo before deploying. Map credits and reuse terms are in [MAPS.md](MAPS.md) and [LICENSE](LICENSE).

## Run locally

Use Node.js 24.

```sh
npm ci
npm run build
npm run preview
```

Open <http://localhost:3000/asia/capitals>. `npm run dev` also starts the SvelteKit development server at <http://localhost:5187/asia/capitals>. Run `npm run check`, `npx playwright install chromium`, `npm test`, and `npm run lint` before handing off changes. The public build validates the generated catalogue, metadata, links, maps and shared assets.

Continents appear in their own section above countries. Select a continent name in the main catalogue to open its catalogue, such as `/asia` or `/pl/azja`. Map links open **Overview**. Choose **Learn**, **Quiz**, or **Tour** from the map, or add `?mode=quiz` to a link that should open Quiz directly.

Use **Enlarge map** to fill the browser window and **Restore map** or Escape to return. Map facts open below the map in Overview and Learn. The facts panel includes a drag handle, a dock button when floating, and its own text-size controls. Expand a place in **Places on the map** for its facts. **About** links to the game manual, source repositories, and downloads.

Map pages offer **Open in the app** when the same map is in the hosted standalone build. The link keeps the current activity. Set `VITE_GEOCLICK_APP_URL` when building for a different app base, such as `https://geoclick.net/app/`. The standalone build reads the website’s generated `map-links.json` for current map URLs.

## Pages preview

Set GitHub Pages to **GitHub Actions** and run **Publish Geoclick web preview** from the Actions tab. The workflow builds a separate preview at <https://diegoami.github.io/geoclick2027-web/>. Its pages carry `noindex`. The preview uses a project subpath with directory indexes and base-aware navigation. After deployment, run the focused Pages browser check against the live URL.

```sh
node app/scripts/verify-pages.mjs https://diegoami.github.io/geoclick2027-web/
```

For a production build at the root of `geoclick.net`, run `npm run build` without `GEOCLICK_PUBLIC_BASE`. The site files are in `app/build-public` and the default canonical origin is `https://geoclick.net`. Use an HTTPS static host that serves clean URLs and supports PMTiles byte ranges. Browser progress belongs to the origin that saved it.
