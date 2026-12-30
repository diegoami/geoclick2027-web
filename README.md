# Geoclick Web

This repository is the source for Geoclick's browser website. It owns the searchable catalogue, clean localised URLs, public-page design, and web deployment. The standalone app and its installers are maintained in [Geoclick2027](https://github.com/opengameslab/Geoclick2027).

[Watch the Geoclick playlist on LynxSupercluster](https://www.youtube.com/playlist?list=PLNl_MybP55PE).

The initial web source, map data, and shared `quiz-engine` and `srs` packages come from the Atlas 1.5 candidate [`f64ce71`](https://github.com/diegoami/Geoclick2027/commit/f64ce71009e69195695828b25169ac086ddac737). This snapshot gives the web app a reproducible build. Update shared logic and geographic data from a known upstream revision, record that revision in the update, and verify in the web repo before deploying. Map credits and reuse terms are in [MAPS.md](MAPS.md) and [LICENSE](LICENSE).

## Run locally

Use Node.js 24.

```sh
npm ci
npm run build
npm run preview
```

Open <http://localhost:3000/asia/capitals>. `npm run dev` also starts the SvelteKit development server at <http://localhost:5187/asia/capitals>. Run `npm run check`, `npx playwright install chromium`, `npm test`, and `npm run lint` before handing off changes. The public build validates the generated catalogue, metadata, links, maps and shared assets.

Choose **Play Geoclick** on the homepage to open the browser game. Continents appear in their own section above countries. Select a continent name in the main catalogue to open its catalogue, such as `/asia` or `/pl/azja`. Map links open **Overview**. Choose **Learn**, **Quiz**, or **Tour** from the map, or add `?mode=quiz` to a link that should open Quiz directly.

Use **Enlarge map** to fill the browser window and **Restore map** or Escape to return. Map facts open below the map in Overview, Learn, and Tour. Select **Interesting facts** to open or close the panel. The panel includes a drag handle, a dock button when floating, and its own text-size controls. Expand a place in **Places on the map** for its facts. **About** links to the game manual, source repositories, and downloads.

Map pages offer **Open in the app** when the same map is in the hosted standalone build. The link keeps the current activity. Set `VITE_GEOCLICK_APP_URL` when building for a different app base, such as `https://geoclick.net/app/`. The standalone build reads the website’s generated `map-links.json` for current map URLs.

## Publish to geoclick.net

The **Publish geoclick.net** GitHub Actions workflow builds the catalogue at `/` and the standalone browser app at `/app/`. It checks out the selected Geoclick2027 revision and stages its HTML5 archive in the Pages artifact. Run it from `main` and supply an app commit or tag to pin a specific revision.

The workflow uses directory indexes for Pages and configures the cross-links with `https://geoclick.net/` and `https://geoclick.net/app/`. The standalone repository retains its own source, releases, and GitHub Pages workflow.

After deployment, check the cross-links with:

```sh
node app/scripts/verify-domain-pages.mjs
```

To serve the combined artifact locally, build the website with `GEOCLICK_PUBLIC_DIRECTORY_INDEX=1` and `VITE_GEOCLICK_APP_URL=https://geoclick.net/app/`, build the sibling standalone app with `VITE_GEOCLICK_WEBSITE_URL=https://geoclick.net/`, and stage it with `python3 app/scripts/stage-pages-app.py app/build-public ../Geoclick2027`. Run the preview server with `GEOCLICK_PUBLIC_DIRECTORY_INDEX=1`. Set `GEOCLICK_TEST_MIRROR=http://127.0.0.1:3000` for the cross-link check to use the local files with the production URLs.
