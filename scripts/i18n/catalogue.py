"""Ordered translation slots in the canonical English templates."""
from pathlib import Path
from lxml import html, etree
import re, json
ROOT=Path(__file__).resolve().parents[2]
DOCS=ROOT/'docs'
LOCALES=['zh-CN','en','ja','es','fr','de','ru','pt','zh-hant','ko']
ATTRS={'alt','title','aria-label','placeholder','data-chart-alt','data-custom','data-detail','data-done','data-example','data-failure','data-fit','data-hero-pause','data-hero-play','data-idle','data-labels','data-note','data-pause','data-play','data-prompt','data-running','data-sent','data-stop','data-success','data-title'}
NO_TRANSLATE={'Rcoder','Rcoder Agent','GitHub','DeepSeek','OpenAI','Gemini','Claude','Qwen','Kimi','MiniMax','Zhipu','SiliconFlow','Ollama','R','CSV','SVG','HTML','DOCX','R CONSOLE','QUICK DEMO','AGENT','Q1','Q2','Q3','Q4','R script','mtcars.R'}
def template_paths():
 return [*sorted((DOCS/'en').rglob('index.html')), DOCS/'assets/case-report-en.html', DOCS/'assets/case-word-sales-en.html']
def key(raw):
 v=(raw or '').strip()
 if not re.search(r'[A-Za-z]',v) or v in NO_TRANSLATE-{'QUICK DEMO','R script'}:return None
 if re.fullmatch(r'[\w.-]+\.(?:R|csv|svg|png|html|docx|jpg|zip|pdf)',v,re.I):return None
 if v.startswith(('http://','https://','©')):return None
 return v
def slots(tree):
 for e in tree.iter():
  if not isinstance(e.tag,str):continue
  ci='code' in [a.tag for a in e.iterancestors()] or e.tag in {'code','pre','script','style'}
  if e.get('id')=='switch-language' or 'locale-link' in e.get('class','').split():continue
  if not ci and e.text is not None and key(e.text): yield e,'text',None
  parent=e.getparent()
  if e.tail is not None and parent is not None and parent.tag not in {'pre','script','style','code'} and key(e.tail):yield e,'tail',None
  for a in sorted(e.attrib):
   if a in ATTRS and key(e.attrib[a]):yield e,'attr',a
   if a=='content' and e.tag=='meta' and (e.get('name') in {'description','twitter:title','twitter:description','twitter:image:alt'} or e.get('property') in {'og:title','og:description','og:image:alt'}) and key(e.attrib[a]):yield e,'attr',a
def value(e,ty,a):return e.attrib[a] if ty=='attr' else getattr(e,ty)
def clear_case_list(s):
 # The localized index supplies these links after translation.
 return re.sub(r'(<ol id="case-list">)[\s\S]*?</ol>',r'\1</ol>',s)
def parse(p):
 s=p.read_text(encoding='utf-8')
 s=re.sub(r'<!-- rlocale:start -->[\s\S]*?<!-- rlocale:end -->','',s)
 return html.document_fromstring(clear_case_list(s))
def svg_templates():
 paths=[]
 for p in sorted((DOCS/'assets').glob('*.svg')):
  if p.stem.endswith('-en') or p.name=='mtcars-chart.svg':paths.append(p)
 return paths
def svg_slots(tree):
 for e in tree.iter():
  if not isinstance(e.tag,str):continue
  if etree.QName(e).localname in {'title','desc','text','tspan'} and key(e.text):yield e,'text',None
  if key(e.get('aria-label')):yield e,'attr','aria-label'
def build():
 v={};types={}
 def add(raw,ctx):
  if raw not in v:v[raw]=str(len(v)+1).zfill(3)
  types.setdefault(v[raw],set()).add(ctx)
 for p in template_paths():
  for e,ty,a in slots(parse(p)):
   add(key(value(e,ty,a)),p.relative_to(DOCS).as_posix())
 for p in svg_templates():
  for e,ty,a in svg_slots(etree.parse(str(p))):add(key(value(e,ty,a)),p.relative_to(DOCS).as_posix())
 for raw in ['Language','Close preview','The chart could not load.','Empty file','Opening…','The preview could not open. Close it and try again.']:
  add(raw,'shared UI')
 return v,types
if __name__=='__main__':
 v,t=build()
 out=ROOT/'scripts/i18n/source.json'
 out.write_bytes((json.dumps({i:{'text':raw,'context':sorted(t[i])} for raw,i in v.items()},ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
 print(len(v),out)
