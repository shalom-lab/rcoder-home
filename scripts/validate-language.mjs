import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../docs/assets/locales/language.js', import.meta.url), 'utf8');
const tags = ['zh-CN','en','ja','es','fr','de','ru','pt','zh-Hant','ko'];
const canonical = 'https://site.invalid/rcoder-home/';
const preference = 'rcoder-home:selected-language:v1';

function visit({ url=canonical, language='zh-CN', languages=[], saved={}, noStorage=false, anchors='top agent-preview' }={}) {
  const location = new URL(url);
  const events = new Map();
  let redirected;
  location.replace = value => { redirected = value; };
  const links = tags.map(tag => {
    const href = tag === 'zh-CN' ? canonical :
      canonical + (tag === 'zh-Hant' ? 'zh-hant' : tag) + '/';
    const attrs = new Map([['href', href], ['hreflang', tag]]);
    if (tag === language) attrs.set('aria-current','true');
    return {
      tag, getAttribute: name => attrs.get(name),
      setAttribute: (name, val) => attrs.set(name, val),
      addEventListener: (_name, callback) => events.set(tag, callback),
    };
  });
  const storage = {
    getItem: name => { if (noStorage) throw Error('blocked'); return saved[name] ?? null; },
    setItem: (name,val) => { if (noStorage) throw Error('blocked'); saved[name] = val; },
  };
  const picker = { dataset: { localeAnchors: anchors }, querySelectorAll: () => links,
    querySelector: () => ({ focus() {} }), addEventListener() {} };
  const document = { querySelectorAll: () => [picker], documentElement: {lang:language},
    querySelector: () => ({ getAttribute: () => canonical }), addEventListener() {},
    getElementById: () => true };
  runInNewContext(script,{URL,location,navigator:{languages,language:languages[0]},
    document,window:{localStorage:storage,sessionStorage:storage,addEventListener(){}}});
  return { redirected, links, click: tag => events.get(tag)({ preventDefault() {} }) };
}
for (const [browser,out] of [
  ['zh-CN',''],['zh-SG',''],['zh-Hans-TW',''],['zh-Hant','zh-hant'],
  ['zh-HK','zh-hant'],['zh-MO','zh-hant'],['zh-TW','zh-hant'],
  ['ko-KR','ko'],['ja-JP','ja'],['pt-PT','pt'],['en-US','en'],['ar-EG','en'],
]) {
  assert.equal(visit({languages:[browser]}).redirected,out ? canonical+out+'/' : undefined,browser);
}
assert.equal(visit({languages:['ar-EG','fr-CA']}).redirected,canonical+'fr/');
assert.equal(visit({url:canonical+'?utm_source=demo', languages:['ko-KR']}).redirected,canonical+'ko/?utm_source=demo');
assert.equal(visit({url:canonical+'index.html', languages:['ja-JP']}).redirected,canonical+'ja/');
assert.equal(visit({languages:['ko-KR'],saved:{[preference]:'zh-cn'}}).redirected,undefined);
assert.equal(visit({languages:['ko-KR'],saved:{[preference]:'es'}}).redirected,canonical+'es/');
assert.equal(visit({url:canonical+'fr/',language:'fr',languages:['en-US']}).redirected,undefined);
assert.equal(visit({url:canonical+'#faq',languages:['en-US']}).redirected,undefined);
assert.equal(visit({url:canonical+'about/',anchors:'main',languages:['en-US']}).redirected,undefined);
assert.equal(visit({url:canonical+'unknown/',languages:['en-US']}).redirected,undefined);
const saved={};
visit({url:canonical+'ko/',language:'ko',saved}).click('zh-CN');
assert.equal(saved[preference],'zh-cn');
assert.equal(visit({languages:['ko-KR'],saved}).redirected,undefined);
const limited=visit({url:canonical+'ko/',language:'ko',noStorage:true});
limited.click('zh-CN');
const explicit=limited.links.find(x=>x.tag==='zh-CN').getAttribute('href');
assert.equal(visit({url:explicit,languages:['ko-KR'],noStorage:true}).redirected,undefined);
console.log('Verified browser locale selection, saved choice, deep links and storage fallback.');
