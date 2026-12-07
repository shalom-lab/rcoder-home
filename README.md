# Rcoder Home (test)
 
Rcoder Agent bilingual interactive landing page. The demo uses four prepared examples; it never uploads prompts or calls an AI model.
 
Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The **Deploy Rcoder Home to GitHub Pages** workflow validates and publishes `docs/` on pushes to `main`. For the first deployment after selecting the source, use **Actions → Deploy Rcoder Home to GitHub Pages → Run workflow** on `main` if no run is active. The test pages use `noindex`; public access remains possible. No product code, GIF reference, or private recordings are included.

## Search and social sharing

Both test pages have localized titles, descriptions, canonical and alternate URLs, and Open Graph/X cards. The preview artwork lives in `docs/assets/share-mtcars-zh.jpg` and `docs/assets/share-mtcars-en.jpg`. The test pages remain publicly readable but intentionally marked `noindex`.

Before enabling search indexing on the final domain: confirm that both language routes and card images resolve over HTTPS, update canonical/hreflang/Open Graph/X image URLs and the sitemap together, then update the noindex check in the Pages workflow and the homepage validation script as part of the same release. Publish and reference the sitemap on the final origin, then verify both URLs in Search Console. Do not remove noindex from the test host.

## Static routes

`docs/` is the Chinese site and `docs/en/` is its English counterpart. Both have a home page, an `examples/` index with individually shareable case pages, and an `about/` page. Shared assets live under `docs/assets/`. Run `node scripts/validate-home.mjs` before pushing.

The existing `webr-online` composer only accepts the old two-page layout; keep its pinned commit unchanged until the composer supports these new routes and assets. This repository's GitHub Pages workflow publishes the multi-page preview independently.

## Eight-language preview

Chinese and English are the authored templates. Japanese, Spanish, French, German,
Russian and Portuguese pages are generated from the English templates and the reviewed
JSON catalogues under `scripts/i18n/`. Language switching keeps the current page;
all routes are standalone static HTML, including case discussions and report previews.
English and Chinese remain available without a regeneration step.

When updating shared English text, run `python scripts/i18n/catalogue.py` and review the
catalogue diff, then update all six translation files to match the new catalogue.
Build with Python 3 and `lxml`: `python scripts/i18n/build.py`. The generated pages
are checked in so GitHub Pages does not need Python. Run
`python scripts/i18n/build.py --check` and `node scripts/validate-home.mjs`
before committing changes. Keep the previews noindex.
