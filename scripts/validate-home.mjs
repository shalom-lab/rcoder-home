import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const expected = ['deepseek','openai','gemini','claude','qwen','kimi','minimax','zhipu','siliconflow','ollama'];
for (const page of ['docs/index.html', 'docs/en/index.html']) {
  const html = readFileSync(page, 'utf8');
  const list = html.match(/<ul class="models-list" id="models-list" role="list">([\s\S]*?)<\/ul>/);
  assert.ok(list, page);
  const logos = [...list[1].matchAll(/<img src="([^"]+\/models\/([a-z]+)\.svg)"[^>]*alt="">\s*<span>([^<]+)<\/span>/g)];
  assert.deepEqual(logos.map(m => m[2]), expected, page);
  assert.equal(new Set(logos.map(m => m[3])).size, expected.length, page);
  for (const [, src] of logos) assert.ok(statSync(resolve(dirname(page), src)).size > 0, src);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)[1];
  const meta = Object.fromEntries([...html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)">/g)].map(m => [m[1],m[2]]));
  assert.equal(meta.robots,'noindex, follow',page);
  assert.equal(meta['og:url'],canonical,page);
  assert.equal(meta['og:type'],'website',page);
  assert.equal(meta['og:locale'],page.includes('/en/') ? 'en_US' : 'zh_CN',page);
  assert.equal(meta['twitter:card'],'summary_large_image',page);
  assert.equal(meta['twitter:image'],meta['og:image'],page);
  assert.equal(meta['twitter:image:alt'],meta['og:image:alt'],page);
  assert.equal(meta['og:image:width'],'1200',page);
  assert.equal(meta['og:image:height'],'630',page);
  const image = new URL(meta['og:image']);
  assert.equal(image.protocol,'https:',page);
  assert.equal(image.origin,new URL(canonical).origin,page);
  assert.equal(image.pathname.split('/').at(-1),page.includes('/en/') ? 'share-mtcars-en.jpg' : 'share-mtcars-zh.jpg',page);
  assert.ok(statSync(resolve('docs/assets',image.pathname.split('/').at(-1))).size > 0,page);
  assert.ok(meta.description && meta['og:title'] && meta['og:description'] && meta['og:image:alt'],page);
  const titles = [...html.matchAll(/data-hero-line="(\d+)"[^>]*>(.*?)<\/span>\s*(?:\r?\n|$)/g)];
  assert.deepEqual(titles.map(m => Number(m[1])), Array.from({length:14}, (_,i) => i), page);
  const full = titles.map(m => m[2].replace(/<[^>]+>/g, '').trim());
  assert.equal(new Set(full).size, 14, page);
}
console.log('Both locales: share metadata and artwork, ten named model brands, and 14 unique hero lines.');

const sampleChart = readFileSync('docs/assets/mtcars-chart.svg', 'utf8');
assert.equal([...sampleChart.matchAll(/fill-opacity="\.86"/g)].length, 32);
assert.match(readFileSync('docs/assets/mtcars_summary.csv', 'utf8'), /Automatic,3\.77,17\.15,19\nManual,2\.41,24\.39,13/);
const salesRows = readFileSync('docs/assets/my-sales.csv', 'utf8').trimEnd().split('\n').slice(1).map(row => row.split(','));
assert.deepEqual(salesRows.filter(row => row[2] === '').map(row => row[0]), ['A02']);
assert.equal(salesRows.filter(row => row[0] === 'A02').length, 2);
for (const [region, total] of [['East', 200], ['West', 250]]) {
  assert.equal(salesRows.filter(row => row[1] === region).reduce((n, row) => n + Number(row[2]), 0), total);
}
const slugs = ['learn-r', 'r-quiz', 'ggplot-recreate', 'cox', 'report', 'mtcars', 'iris', 'word-report'];
const paths = ['', 'en/', 'about/', 'en/about/', 'products/', 'en/products/', 'examples/', 'en/examples/',
  ...slugs.flatMap(slug => [`examples/${slug}/`, `en/examples/${slug}/`])];
const origin = 'https://shalom-lab.github.io/rcoder-home/';
const content = new Map(paths.map(path => [path, readFileSync(resolve('docs', path, 'index.html'), 'utf8')]));
const byRoute = url => content.get(url.pathname.slice(new URL(origin).pathname.length));
const idsOf = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const sitemap = readFileSync('docs/sitemap.xml', 'utf8');
for (const [path, html] of content) {
  const en = path.startsWith('en/');
  const zhPath = en ? path.slice(3) : path;
  const page = new URL(path, origin);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, path);
  assert.ok(html.includes(`<html lang="${en ? 'en' : 'zh-CN'}"`), path);
  assert.ok(html.includes('content="noindex, follow"'), path);
  assert.ok(html.includes(`<link rel="canonical" href="${page}">`), path);
  for (const [lang, target] of [['zh-CN', zhPath], ['en', 'en/' + zhPath]]) {
    assert.match(html, new RegExp(`hreflang="${lang}"[^>]*href="${new URL(target, origin)}"|href="${new URL(target, origin)}"[^>]*hreflang="${lang}"`), path);
  }
  assert.ok(sitemap.includes(`<loc>${page}</loc>`), path);
  assert.equal([...(html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "").matchAll(/aria-current="(?:page|location)"/g)].length, 1, path);
  assert.equal((html.match(/\sid="[^"]+"/g) || []).length, idsOf(html).size, `Duplicate ID: ${path}`);
  assert.ok(!en || !/豫ICP备|wechat-qr\.svg/.test(html), path);
  if (/examples\/[^/]+\/$/.test(path)) {
    const conversation = html.match(/<ol class="case-chat-thread">([\s\S]*?)<\/ol>/)?.[1];
    assert.ok(conversation, path);
    assert.match(conversation, /case-chat-user[\s\S]*?case-chat-prompt[\s\S]*?case-chat-agent/);
    assert.match(html, /示例对话|Example conversation|Illustrative conversation|Illustrative example|Sample conversation/i, path);
    assert.doesNotMatch(conversation, /\sdownload(?:\s|>|=)/, path);
    const files = [...conversation.matchAll(/data-file-preview="(r|csv|svg|html)"/g)].map(m => m[1]);
    const turns = [...conversation.matchAll(/case-chat-user/g)].length;
    const copies = [...conversation.matchAll(/\bdata-case-copy(?=\s)/g)].length;
    assert.equal(copies, turns, path);
    if (path.endsWith('/report/')) {
      assert.ok(turns >= 3 && files.includes('html') && files.includes('csv') && files.includes('r'), path);
    } else if (path.endsWith('/word-report/')) {
      assert.equal(turns, 2, path);
      assert.ok(files.includes('html'), path);
      const original = html.match(/data-original-file="([^"]+\.docx)"/)?.[1];
      assert.ok(original && statSync(resolve('docs/assets', original)).size > 0, path);
    } else if (path.endsWith('/learn-r/') || path.endsWith('/r-quiz/')) {
      assert.equal(turns, 2, path);
      assert.match(conversation, /<code>/, path);
    } else {
      assert.ok(files.length >= 2 && files.includes('r'), path);
    }
  }
  for (const [, rel] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if (/^(?:https?:|mailto:|data:|tel:)/.test(rel)) continue;
    const target = new URL(rel, page);
    assert.ok(target.href.startsWith(origin), path + ': ' + rel);
    const targetPath = decodeURIComponent(target.pathname.slice(new URL(origin).pathname.length));
    const local = resolve('docs', targetPath, target.pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(statSync(local).size > 0, path + ': ' + rel);
    if (target.hash && byRoute(target)) assert.ok(idsOf(byRoute(target)).has(decodeURIComponent(target.hash.slice(1))), path + ': ' + rel);
  }
}
for (const path of ['examples/', 'en/examples/']) {
  const order = [...content.get(path).matchAll(/class="case-card-link" href="([^/]+)\/"/g)].map(m => m[1]);
  assert.deepEqual(order, slugs, path);
  assert.ok(!sitemap.includes(new URL('sales/', new URL(path, origin)).href), path);
  assert.match(readFileSync(resolve('docs', path, 'sales/index.html'), 'utf8'), /url=\.\.\/report\//, path);
}
for (const path of ['', 'en/']) {
  const html = content.get(path);
  for (const slug of ['mtcars','report','iris']) assert.ok(html.includes(`href="examples/${slug}/"`), slug);
  assert.match(html, /id="agent-preview"/);
  assert.equal([...html.matchAll(/data-scene="\d+"/g)].length, 4);
  assert.ok(html.indexOf('id="demo"') < html.indexOf('id="models"'), path);
  assert.ok(html.indexOf('id="models"') < html.indexOf('id="faq"'), path);
  const plot = `mtcars-transmission-${path ? 'en' : 'zh'}.svg`;
  const svg = readFileSync('docs/assets/' + plot, 'utf8');
  assert.equal([...svg.matchAll(/<circle\b/g)].length, 32, plot);
}
console.log(`Verified ${paths.length} bilingual static pages: routes, assets, metadata, demo controls and homepage order.`);

const locales = ['zh-CN','en','ja','es','fr','de','ru','pt','zh-hant','ko'];
const language = loc => ({pt:'pt-BR','zh-hant':'zh-Hant'})[loc] ?? loc;
const hrefLang = loc => loc === 'pt' ? 'pt' : language(loc);
for (const route of ['', 'about/', 'products/', 'examples/', ...slugs.map(slug => `examples/${slug}/`)]) {
  for (const loc of locales) {
    const at = (loc === 'zh-CN' ? '' : loc + '/') + route;
    const raw = readFileSync(resolve('docs', at, 'index.html'), 'utf8');
    if (!route) validateGallery(raw, loc, at);
    const url = new URL(at, origin);
    assert.equal(raw.match(/<html lang="([^"]+)"/)?.[1], language(loc), at);
    assert.ok(raw.includes('content="noindex, follow"'), at);
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), at);
    assert.ok(raw.includes(`<link rel="canonical" href="${url}">`), at);
    if (route === 'products/') {
      assert.equal((raw.match(/class="sub-card product-card"/g) ?? []).length, 2, at);
      assert.match(raw, /href="https:\/\/rcoder\.top\/workplace"/);
      assert.ok(!raw.includes('href="#ggplot-details"'), at);
      assert.match(raw, /<article class="sub-card product-card" id="ggplot-details" aria-labelledby="ggplot-heading">[\s\S]*?id="copy-plugin-prompt"[\s\S]*?<\/article>/, at);
      assert.ok(raw.includes("DeepSeek Harness"), at);
      assert.ok(raw.includes('<h2 id="ggplot-heading">dsh-rcoder-ggplot</h2>'), at);
      assert.equal((raw.match(/<header\b[\s\S]*?<\/header>/)?.[0].match(/<a[^>]+aria-current="page"/g) ?? []).length, 1, at);
    }
    const menu = raw.match(/<details class="locale-picker"[^>]*>([\s\S]+?)<\/details>/)?.[1];
    assert.ok(menu, at);
    assert.equal([...menu.matchAll(/aria-current="true"/g)].length, 1, at);
    assert.deepEqual([...menu.matchAll(/href="([^"]+)" hreflang="([^"]+)"/g)].map(([, href, code]) => [new URL(href, url).href,code]),
      locales.map(l => [new URL((l === 'zh-CN' ? '' : l + '/') + route, origin).href,hrefLang(l)]), at);
    for (const [, rel] of raw.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|data:|tel:|#)/.test(rel)) continue;
      const target = new URL(rel.replaceAll('&amp;','&'), url);
      assert.ok(target.href.startsWith(origin), at + ': ' + rel);
      const dest = target.pathname.slice(new URL(origin).pathname.length);
      assert.ok(statSync(resolve('docs', dest, dest.endsWith('/') || !dest ? 'index.html' : '')).size > 0, at + ': ' + rel);
    }
  }
}
console.log(`Verified ${locales.length * (4 + slugs.length)} landing pages across ${locales.length} languages, with equivalent-page switching and valid local assets.`);

await import('./validate-language.mjs');

function validateGallery(html, locale, path) {
  const lang = locale === 'zh-CN' ? 'zh' : locale;
  const root = (path ? '../' : '') + 'assets/screenshots/';
  const shots = [...html.matchAll(/<figure id="shot-([a-z]+)"[^>]*>([\s\S]*?)<\/figure>/g)];
  assert.deepEqual(shots.map(([, id]) => id), ['surface', 'iris', 'cars', 'season', 'report'], locale);
  assert.match(html, /data-locale-anchors="[^"]*\bgallery\b/, locale);
  for (const [i, [, id, figure]] of shots.entries()) {
    const image = root + id + '-' + lang + '.png';
    const script = root + (id === 'report' ? 'report-' + lang : id) + '.R';
    assert.ok(html.includes('href="' + image + '" aria-controls="shot-' + id + '"'), image);
    assert.ok(figure.includes('src="' + image + '"') && figure.includes('href="' + image + '"'), image);
    assert.match(figure, /alt="[^"]+"/);
    assert.ok(figure.includes(i ? 'loading="lazy"' : 'fetchpriority="high"'), image);
    const png = readFileSync(resolve('docs', path, image));
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2112, 1140], image);
    assert.ok(figure.includes('href="' + script + '" download'), script);
    assert.match(readFileSync(resolve('docs', path, script), 'utf8'), /datasets::/);
  }
}
console.log('Workspace gallery: 5 original captures and runnable script links in each of 10 locales.');
