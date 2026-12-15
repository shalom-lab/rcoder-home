# Rcoder Home (test)
 
Rcoder Agent bilingual interactive landing page. The demo uses four prepared examples; it never uploads prompts or calls an AI model.
 
Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The **Deploy Rcoder Home to GitHub Pages** workflow validates and publishes `docs/` on pushes to `main`. For the first deployment after selecting the source, use **Actions → Deploy Rcoder Home to GitHub Pages → Run workflow** on `main` if no run is active. The test pages use `noindex`; public access remains possible. No product code, GIF reference, or private recordings are included.

## Search and social sharing

Both test pages have localized titles, descriptions, canonical and alternate URLs, and Open Graph/X cards. The preview artwork lives in `docs/assets/share-mtcars-zh.jpg` and `docs/assets/share-mtcars-en.jpg`. The test pages remain publicly readable but intentionally marked `noindex`.

Before enabling search indexing on the final domain: confirm that both language routes and card images resolve over HTTPS, update canonical/hreflang/Open Graph/X image URLs and the sitemap together, then update the noindex check in the Pages workflow and the homepage validation script as part of the same release. Publish and reference the sitemap on the final origin, then verify both URLs in Search Console. Do not remove noindex from the test host.

## Workspace screenshots

The gallery in both language editions uses real Rcoder Web sessions with built-in R datasets. Files in [docs/assets/screenshots](docs/assets/screenshots/) include five 2112 × 1140 PNGs per language and the R scripts used to produce them. The four prepared Agent prompts remain separate from these live R runs.

| Example | Run in a fresh project | Capture |
| --- | --- | --- |
| Maunga Whau | `surface.R` | Dark theme, elevation surface and console range |
| Iris | `iris.R` | Scatter plot and species means |
| Road tests | `cars.R` | Open the exported `cars.csv` alongside the plot |
| Air travel | `season.R` | Seasonal profiles and peak month |
| Old Faithful | `report-zh.R` or `report-en.R` | Open `report.md` beside the histogram with the console collapsed |

For matching captures, use a 1408 × 760 viewport at 1.5× device scale with the Agent panel collapsed. Set Files to 250 px and Plots to 620 px. Use a fresh browser profile without account or model credentials. Run `node scripts/validate-home.mjs` after updating either edition.
