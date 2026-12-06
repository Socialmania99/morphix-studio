"""Validate local project references and manifest rules, no external services."""
import json, subprocess
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
root=Path(__file__).resolve().parents[1]; ext=root/'extension'; site=root/'docs'
manifest=json.loads((ext/'manifest.json').read_text()); assert manifest['manifest_version']==3 and manifest['version']=='0.1.0'
paths=[manifest['action']['default_popup'],manifest['action']['default_icon'],manifest['background']['service_worker'],manifest['options_page'],*manifest['icons'].values()]
for name in paths: assert (ext/name).is_file(),name
count=0
for r in manifest['declarative_net_request']['rule_resources']:
 data=json.loads((ext/r['path']).read_text()); assert len({x['id'] for x in data})==len(data),r['id']; count+=len(data)
class Parser(HTMLParser):
 def __init__(self): super().__init__(); self.refs=[]; self.ids=set()
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  if 'id' in attrs:
   assert attrs['id'] not in self.ids, attrs['id'];self.ids.add(attrs['id'])
  for key in ('href','src'):
   if attrs.get(key): self.refs.append(attrs[key])
pages={}
for f in site.glob('*.html'):
 p=Parser();p.feed(f.read_text());pages[f.resolve()]=p
for f,p in pages.items():
 for href in p.refs:
  u=urlsplit(href)
  if u.scheme or u.netloc: continue
  # GitHub Pages custom 404 uses an absolute project-path home link.
  if u.path.startswith('/webmorph/'): continue
  target=(f.parent/unquote(u.path)).resolve() if u.path else f
  assert target.exists(),(f.name,href)
  if u.fragment and target in pages: assert u.fragment in pages[target].ids,(f.name,href)
for f in [*ext.glob('src/*.js'),*site.glob('assets/*.js')]: subprocess.run(['node','--check',str(f)],check=True,stdout=subprocess.DEVNULL)
print(f'PASS: manifest v{manifest["version"]}, {len(manifest["declarative_net_request"]["rule_resources"])} rulesets / {count:,} rules, {len(pages)} site pages, local links/anchors and JavaScript syntax.')
