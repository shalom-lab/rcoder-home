# Rcoder Home (test)
 
Rcoder Agent multilingual interactive landing page. The demo uses four prepared examples; it never uploads prompts or calls an AI model.
 
Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The **Deploy Rcoder Home to GitHub Pages** workflow validates and publishes `docs/` on pushes to `main`. For the first deployment after selecting the source, use **Actions → Deploy Rcoder Home to GitHub Pages → Run workflow** on `main` if no run is active. The test pages use `noindex`; public access remains possible. No product code, GIF reference, or private recordings are included.

## Search and social sharing

The preview pages have localized titles, descriptions, canonical and alternate URLs, and Open Graph/X cards. The preview artwork lives in `docs/assets/share-mtcars-zh.jpg` and `docs/assets/share-mtcars-en.jpg`. The test pages remain publicly readable but intentionally marked `noindex`.

Before enabling search indexing on the final domain: confirm that both language routes and card images resolve over HTTPS, update canonical/hreflang/Open Graph/X image URLs and the sitemap together, then update the noindex check in the Pages workflow and the homepage validation script as part of the same release. Publish and reference the sitemap on the final origin, then verify both URLs in Search Console. Do not remove noindex from the test host.

## Static routes

`docs/` is the Chinese site and `docs/en/` is its English counterpart. Both have a home page, an `examples/` index with individually shareable case pages, and an `about/` page. Shared assets live under `docs/assets/`. Run `node scripts/validate-home.mjs` before pushing.

GitHub Pages publishes a standalone preview from `main`. The `home-v*` tag workflow promotes a validated, pinned commit to `webr-online/develop` only; the production branch is not updated automatically.

## Ten-language preview

Chinese and English are the authored templates. Japanese, Spanish, French, German,
Russian, Brazilian Portuguese, Traditional Chinese and Korean pages are generated from the English templates and the reviewed
JSON catalogues under `scripts/i18n/`. Language switching keeps the current page;
all routes are standalone static HTML, including case discussions and report previews.
English and Chinese remain available without a regeneration step.

When updating shared English text, run `python scripts/i18n/catalogue.py` and review the
catalogue diff, then update all eight translation files to match the new catalogue.
Build with Python 3 and `lxml`: `python scripts/i18n/build.py`. The generated pages
are checked in so GitHub Pages does not need Python. Run
`python scripts/i18n/build.py --check` and `node scripts/validate-home.mjs`
before committing changes. Keep the previews noindex.

## Workspace screenshots

The gallery in all ten language editions uses real Rcoder Web sessions with built-in R datasets. Files in [docs/assets/screenshots](docs/assets/screenshots/) include five 2112 × 1140 PNGs per language and the R scripts used to produce them. Each edition uses the corresponding Rcoder interface. The gallery loads a 1232 × 665 WebP preview first and links to the full PNG for zooming. After replacing a screenshot, regenerate its preview from the repository root with ImageMagick, for example:

```sh
magick docs/assets/screenshots/surface-zh.png -resize 1232x -strip -quality 94 docs/assets/screenshots/previews/surface-zh.webp
```

The four prepared Agent prompts remain separate from these live R runs.

| Example | Run in a fresh project | Capture |
| --- | --- | --- |
| Maunga Whau | `surface.R` | Dark theme, elevation surface and console range |
| Iris | `iris.R` | Scatter plot and species means |
| Road tests | `cars.R` | Open the exported `cars.csv` alongside the plot |
| Air travel | `season.R` | Seasonal profiles and peak month |
| Old Faithful | `report-<locale>.R` | Open `report.md` beside the histogram with the console collapsed |

For matching captures, use a 1408 × 760 viewport at 1.5× device scale with the Agent panel collapsed. Set Files to 250 px and Plots to 620 px. Use a fresh browser profile without account or model credentials. Run `node scripts/validate-home.mjs` after updating the gallery.

## Product media

The product page lists Rcoder Web and the DSH chart plugin. Each card has one narrated demo. Web uses the sales overview from webr-online/promo and Charts uses the DSH promo. The Chinese pages share the Simplified Chinese recordings and other locales use the English recordings. Keep the matching WebP cover, fast-start H.264/AAC video and WebVTT captions together under docs/assets/products, using web-zh, web-en, charts-zh and charts-en as base names.

The homepage offers only the Web overview alongside the workspace link and interactive demo. Both pages share media-viewer.js. The homepage fetches no video, captions or video cover until playback is requested. On the product page only the two covers load initially. Clicking a cover loads the video. Captions are available in the player. The Web screenshot remains available at full resolution. Keep social cuts, desktop previews and source assets out of docs.
