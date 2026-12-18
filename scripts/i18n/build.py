#!/usr/bin/env python3
"""Build the eight additional static locales and the shared language navigation.

The Chinese and English pages are authored templates. Run with Python 3 and lxml.
When English copy changes, update source.json and the eight locale dictionaries first.
"""
from pathlib import Path
from html import escape
from urllib.parse import urlsplit, urljoin
import argparse, json, posixpath, re
from lxml import html, etree
from catalogue import clear_case_list, DOCS, ROOT, LOCALES, build, template_paths, slots, parse, value, key, svg_templates, svg_slots

ORIGIN='https://shalom-lab.github.io/rcoder-home/'
LABELS={'zh-CN':'简体中文','en':'English','ja':'日本語','es':'Español','fr':'Français','de':'Deutsch','ru':'Русский','pt':'Português','zh-hant':'繁體中文','ko':'한국어'}
LANG_TAG={'zh-CN':'zh-CN','en':'en','ja':'ja','es':'es','fr':'fr','de':'de','ru':'ru','pt':'pt-BR','zh-hant':'zh-Hant','ko':'ko'}
HREFLANG={**LANG_TAG,'pt':'pt'}
OG={'zh-CN':'zh_CN','en':'en_US','ja':'ja_JP','es':'es_ES','fr':'fr_FR','de':'de_DE','ru':'ru_RU','pt':'pt_BR','zh-hant':'zh_TW','ko':'ko_KR'}
FIELDS={'Language':'language','Close preview':'preview-close','The chart could not load.':'preview-chart-error','Empty file':'preview-empty','Opening…':'preview-opening','The preview could not open. Close it and try again.':'preview-error'}
BASE=Path(__file__).parent
MENU_START='<!-- rlocale:start -->'
MENU_END='<!-- rlocale:end -->'
MENU_REGEX=r'<!-- rlocale:start -->[\s\S]*?<!-- rlocale:end -->|<a class="locale-link"[^>]*>[\s\S]*?</a>'
HEAD_START='<!-- rlocale-assets:start -->'
HEAD_END='<!-- rlocale-assets:end -->'
HEAD_REGEX=r'<!-- rlocale-assets:start -->[\s\S]*?<!-- rlocale-assets:end -->\n?'
ALT_REGEX=r'[ \t]*<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]+"[^>]*>\s*\n?'
JS_ROUTE_IDS={'index.html':['top','main','gallery','workflow','demo','faq','agent-preview','capabilities','models','footer'],'examples/index.html':['main','example-list']}
NAMES_EN={'Language':'Language'}
NAMES_ZH={'Language':'语言'}
OUTFILES={}
def write(p,text):
 OUTFILES[p]=re.sub(r"[ \t]+(?=\n)", "", text)
def prefix(lang):return '' if lang=='zh-CN' else lang+'/'
def route(file):
 assert file.endswith('index.html')
 return file[:-10]
def relto(page,target):
 if target.endswith('/'):
  t=posixpath.relpath(target.rstrip('/') or '.',posixpath.dirname(page) or '.')
  return './' if t=='.' else t+'/'
 return posixpath.relpath(target,posixpath.dirname(page) or '.')
def esc(s):return escape(s,quote=True)
def local_asset(path,lang,localizable):
 if lang in {'en','zh-CN'}:return path
 if re.fullmatch(r'assets/screenshots/(?:previews/)?[a-z]+-en\.(?:png|R|webp)',path):
  return path.replace('-en.',f'-{lang}.')
 if lang=='zh-hant' and re.fullmatch(r'assets/products/(?:charts|web)-en\.(?:mp4|webp)',path):
  return path.replace('-en.', '-zh.')
 if path in localizable:
  return path[:-7]+f'-{lang}.svg' if path.endswith('-en.svg') else path[:-4]+f'-{lang}.svg'
 if re.fullmatch(r'assets/case-(?:report|word-sales)-en\.html',path):
  return path.replace('-en.html',f'-{lang}.html')
 return path
def map_href(url, source,target, lang, localizable):
 if not url or url.startswith(('#','data:','mailto:','tel:')):return url
 dest=urljoin(ORIGIN+source,url); p=urlsplit(dest)
 if not dest.startswith(ORIGIN):return url
 sitepath=p.path[len(urlsplit(ORIGIN).path):]
 if sitepath.startswith('en/') and not sitepath.startswith('en/assets/'):sitepath=prefix(lang)+sitepath[3:]
 elif sitepath.startswith('assets/'):sitepath=local_asset(sitepath,lang,localizable)
 if url.startswith(('https://','http://')): result=ORIGIN+sitepath
 else: result=relto(target,sitepath if sitepath else './')
 if p.query:result+='?'+p.query
 if p.fragment:result+='#'+p.fragment
 return result
def alternates(content_path):
 return '\n'.join(f'<link rel="alternate" hreflang="{HREFLANG[lc]}" href="{ORIGIN+prefix(lc)+route(content_path)}">' for lc in LOCALES)+f'\n<link rel="alternate" hreflang="x-default" href="{ORIGIN+route(content_path)}">\n'
def make_menu(path,content_path,lang,language):
 options=[]
 suffixes=JS_ROUTE_IDS.get(content_path,['main','result','downloads'])
 for x in LOCALES:
  addr=relto(path,prefix(x)+route(content_path) or './')
  now=' aria-current="true"' if x==lang else ''
  options.append(f'<li><a href="{addr}" hreflang="{HREFLANG[x]}" lang="{LANG_TAG[x]}"{now}>{LABELS[x]}<span aria-hidden="true">{"✓" if x==lang else ""}</span></a></li>')
 return MENU_START+f'<details class="locale-picker" data-locale-anchors="{" ".join(suffixes)}"><summary class="locale-link" aria-label="{esc(language)}: {LABELS[lang]}"><svg class="locale-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18m0-18a15 15 0 0 0 0 18"/></svg><span lang="{LANG_TAG[lang]}">{LABELS[lang]}</span><span class="locale-chevron" aria-hidden="true"></span></summary><ul class="locale-options">{"".join(options)}</ul></details>'+MENU_END
def add_case_directories(lang):
 root=DOCS/prefix(lang)/'examples'
 index=html.document_fromstring(OUTFILES[root/'index.html'])
 cases=[(a.get('href'),a.find('.//h2').text_content().strip())
        for a in index.xpath('//a[@class="case-card-link"]')]
 for active,_ in cases:
  path=root/active/'index.html'
  items=[]
  for href,title in cases:
   current=' aria-current="page"' if href==active else ''
   items.append(f'    <li><a href="../{href}"{current}>{esc(title)}</a></li>')
  menu='<ol id="case-list">\n'+'\n'.join(items)+'\n   </ol>'
  page=clear_case_list(OUTFILES[path])
  if '<ol id="case-list"></ol>' not in page:raise ValueError(f'Missing case directory: {path}')
  write(path,page.replace('<ol id="case-list"></ol>',menu))

def apply_shared(s,lang,content_path,tr):
 p=prefix(lang)+content_path
 s=re.sub(ALT_REGEX,'',s)
 s=re.sub(r'(<link rel="canonical" href="[^"]+">)\s*',lambda m:m[1]+'\n'+alternates(content_path),s,count=1)
 if 'examples/sales/' in content_path:return s
 s,n=re.subn(MENU_REGEX,lambda _:make_menu(p,content_path,lang,tr['Language']),s,count=1)
 if n!=1:raise ValueError('Missing locale switch: '+p)
 s=re.sub(HEAD_REGEX,'',s)
 s=s.replace('</head>',HEAD_START+f'<link rel="stylesheet" href="{relto(p,"assets/locales/language.css")}"><script src="{relto(p,"assets/locales/language.js")}" defer></script>'+HEAD_END+'\n</head>',1)
 return s
def try_titles(t,lang,tr):
 data=t.find('head')
 if data is None:return
 path_meta=data.xpath('meta[@property="og:locale"]')
 for e in path_meta:e.set('content',OG[lang])
 for e in data.xpath('meta[@property="og:locale:alternate"]'):e.getparent().remove(e)
 if path_meta:
  for lc in LOCALES:
   if lc!=lang:etree.SubElement(data,'meta',property='og:locale:alternate',content=OG[lc])
def add_traditional_footer(tree):
 frame=tree.xpath('//footer/div[contains(concat(" ",normalize-space(@class)," ")," footer-frame ")]')[0]
 grid=frame.xpath('./div[contains(concat(" ",normalize-space(@class)," ")," footer-grid ")]')[0]
 community=html.fragment_fromstring("""<section class="footer-community" aria-labelledby="footer-community-heading">
   <div><h2 id="footer-community-heading">關注 Rcoder</h2><p>用微信掃碼，取得產品更新和 R 實用教學。</p></div>
   <figure class="footer-wechat"><img src="../assets/wechat-qr.svg" width="144" height="144" loading="lazy" alt="Rcoder 微信公眾號 QR Code"><figcaption>微信公眾號</figcaption></figure>
 </section>""")
 grid.set('class',grid.get('class')+' footer-grid--filing')
 grid.append(html.fragment_fromstring('<p class="footer-filing"><a href="https://beian.miit.gov.cn/">豫ICP备2022018163号-9</a></p>'))
 frame.insert(0,community)
def generate(allowed):
 data,contexts=build()
 source={i:{'text':raw,'context':sorted(contexts[i])} for raw,i in data.items()}
 expected=json.loads((BASE/'source.json').read_text(encoding='utf-8'))
 if source!=expected:
  # Shared navigation changes do not enter the English content inventory.
  missing=[x for x in expected if x not in source or expected[x]['text']!=source[x]['text']]
  raise ValueError(f'English translation catalogue changed: {len(missing)} positions differ; refresh source and translations')
 original={p.relative_to(DOCS).as_posix():p.read_text(encoding='utf-8') for p in template_paths()}
 charts={'assets/'+p.name for p in svg_templates()}
 # Keep the existing authored pages' casing, formatting, and exact fixtures.
 for lang,names in [('zh-CN',NAMES_ZH),('en',NAMES_EN)]:
  for sourcefile in original:
   if not sourcefile.startswith('en/'):continue
   content=sourcefile[3:]
   p=DOCS/(prefix(lang)+content)
   write(p,apply_shared(p.read_text(encoding='utf-8'),lang,content,names))
 for lang in allowed:
  mapping=json.loads((BASE/(lang+'.json')).read_text(encoding='utf-8'))
  if set(mapping)!=set(expected) or any(not isinstance(s,str) or not s.strip() for s in mapping.values()):
   raise ValueError(f'{lang}: missing {set(expected)-set(mapping)}; extra {set(mapping)-set(expected)}')
  tr={raw:mapping[n] for raw,n in data.items()}
  def translate(tree,iterator):
   for e,ty,a in list(iterator):
    raw=value(e,ty,a); k=key(raw)
    if k not in tr:continue
    lead=raw[:len(raw)-len(raw.lstrip())];trail=raw[len(raw.rstrip()):]
    fixed=lead+tr[k]+trail
    if ty=='attr':e.set(a,fixed)
    else:setattr(e,ty,fixed)
  for sourcefile,text in original.items():
   content=sourcefile[3:] if sourcefile.startswith('en/') else sourcefile
   target=prefix(lang)+content if sourcefile.startswith('en/') else local_asset(sourcefile,lang,charts)
   if content=='examples/sales/index.html':
    target_title=tr.get('From CSV checks to a quarterly report','Rcoder')
    page=f'''<!doctype html><html lang="{LANG_TAG[lang]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(target_title)} | Rcoder</title><meta name="robots" content="noindex, follow"><link rel="canonical" href="{ORIGIN}{prefix(lang)}examples/report/"><meta http-equiv="refresh" content="0; url=../report/"></head><body><main><a href="../report/">{esc(target_title)}</a></main></body></html>\n'''
    write(DOCS/target,page);continue
   raw=re.sub(MENU_REGEX,'',clear_case_list(text),count=1)
   raw=re.sub(HEAD_REGEX,'',raw)
   t=html.document_fromstring(raw);translate(t,slots(t))
   t.set('lang',LANG_TAG[lang])
   if lang=='zh-hant' and content in {'index.html','products/index.html'}:
    # Use the time badges of the Chinese cuts, whose narration lengths differ.
    cn=html.document_fromstring(OUTFILES[DOCS/content])
    for badge,source in zip(t.xpath('//time'),cn.xpath('//time'),strict=True):
     badge.set('datetime',source.get('datetime'))
     badge.text=source.text
   if sourcefile.startswith('en/'):
    for k,en in FIELDS.items():
     if en!='language':t.set('data-'+en,tr[k])
   # Use the same localized route, regardless of how a template wrote each site-relative link.
   for node in t.iter():
    if not isinstance(node.tag,str):continue
    for a in ('href','src'):
     if node.get(a):node.set(a,map_href(node.get(a),sourcefile,target,lang,charts))
    if node.tag=='meta' and (node.get('property','') in {'og:url','og:image'} or node.get('name')=='twitter:image'):
     val=node.get('content')
     if val:node.set('content',map_href(val,sourcefile,target,lang,charts))
   if lang=='zh-hant' and content=='index.html':add_traditional_footer(t)
   try_titles(t,lang,tr)
   page=html.tostring(t,encoding='unicode',method='html',doctype='<!doctype html>')+'\n'
   if sourcefile.startswith('en/'):
    options=make_menu(target,content,lang,tr['Language'])
    page,n=re.subn(r'(<div class="nav-actions">)',lambda m:m[1]+'\n'+options,page,count=1)
    if n!=1:raise ValueError('No navbar '+target)
    page=apply_shared(page,lang,content,tr)
   write(DOCS/target,page)
  for p in svg_templates():
   t=etree.parse(str(p));translate(t,svg_slots(t))
   write(DOCS/local_asset('assets/'+p.name,lang,charts),etree.tostring(t,encoding='unicode')+'\n')
 # Marketing routes only. Legacy redirects are not indexed for any language.
 routes=[route(p[3:]) for p in original if p.startswith('en/') and p!='en/examples/sales/index.html']
 langs=[lc for lc in LOCALES if lc in {'zh-CN','en'} or lc in allowed]
 for lang in langs:add_case_directories(lang)
 sitemap=['<?xml version="1.0" encoding="utf-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
 for r in routes:
  for lc in langs:
   sitemap+=['  <url>',f'    <loc>{ORIGIN+prefix(lc)+r}</loc>']
   sitemap+=[f'    <xhtml:link rel="alternate" hreflang="{HREFLANG[x]}" href="{ORIGIN+prefix(x)+r}" />' for x in langs]
   sitemap += [f'    <xhtml:link rel="alternate" hreflang="x-default" href="{ORIGIN+r}" />','  </url>']
 write(DOCS/'sitemap.xml','\n'.join(sitemap+['</urlset>','']))
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--languages',nargs='*',default=LOCALES[2:]);ap.add_argument('--check',action='store_true');a=ap.parse_args()
 generate(a.languages)
 diffs=[]
 for p,text in OUTFILES.items():
  if a.check:
   if not p.exists() or p.read_text(encoding='utf-8')!=text:diffs.append(p.relative_to(ROOT))
  else:
   p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(text.encode('utf-8'))
 if diffs:raise ValueError(f'{len(diffs)} generated files need rebuilding: {diffs[:4]}')
 print(f'{len(OUTFILES)} locale pages, art assets and sitemap {"checked" if a.check else "built"}.')
if __name__=='__main__':main()
