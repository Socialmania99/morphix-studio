"""Render the no-build GitHub Pages site under docs/ using local inputs."""
from pathlib import Path
import html, json, re, hashlib, subprocess, sys
sys.dont_write_bytecode = True
from web import markdown_lite as md
R=Path(__file__).resolve().parent.parent
D=R/'docs'
T=R/'tools/web'
GH='https://github.com/Socialmania99/morphix-studio'
URL='https://socialmania99.github.io/morphix-studio/'
ZIP='downloads/Morphix-Studio-Float-v0.1.0-Extension.zip'
read=lambda f:f.read_text(encoding='utf-8')
esc=html.escape
catalog=json.loads(subprocess.check_output(['node',str(T/'catalog.cjs')],cwd=R))
icons=catalog['ICON']
for name,path in {
'east':'M4 12h16m-6-6 6 6-6 6','ne':'M5 19 19 5M6 5h13v13','lock':'M7 10V7a5 5 0 1 1 10 0v3M5 10h14v11H5zM12 14v3','refresh':'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7','menu':'M3 7h18M3 17h18','play':'M6 4v16l13-8z','center':'M3 5h18M6 10h12M3 15h18M6 20h12','left':'M3 5h18M3 10h12M3 15h18M3 20h12','right':'M3 5h18M9 10h12M3 15h18M9 20h12','down':'M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4','copy':'M8 8h12v13H8zM4 16V4h12'}.items():
 icons[name]=f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="{path}"/></svg>'
icons['chrome']='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4.4"/><path d="M12 7.6h9M8.2 14.2 3.7 6.5M15.8 14.2l-4.5 7.7"/></svg>'
icons['github']=read(T/'github.svg')
def fmt(s):
 return re.sub(r'@([a-z]+)\b',lambda m:icons.get(m[1],m[0]).replace('<svg ','<svg aria-hidden="true" '),s)
def swatches(colors):
 return ''.join(f'<button type="button" style="--swatch:{c}" data-color="{c}" aria-label="{name}" title="{name}"></button>' for name,c in colors)
brand='<a class="brand" href="index.html"><img src="assets/media/morphix.png" alt="" width="34" height="34">Morphix Studio</a>'
links=[('features','Tools'),('guide','Guide'),('release','Releases')]
resources=[('shapes','Shape library'),('documentation','Documentation'),('support','Help & FAQ'),('privacy','Privacy')]
pages=[]
def page(name,title,desc,body):
 target=name+'.html'
 def nav(seq):
  return ''.join('<a '+('aria-current="page" ' if n==name else '')+f'href="{n}.html">{v}</a>' for n,v in seq)
 header=f'''<a href="#main" class="skip">Skip to content</a><header><div class="wrap nav">{brand}<nav id="nav" aria-label="Main">{nav(links)}
 <details class="drop"><summary>Resources @chev</summary><div>{nav(resources)}</div></details></nav>
 <div class="navend"><a class="hub" href="{GH}" aria-label="GitHub repository">@github <span>GitHub</span></a><a class="btn black" href="install.html">Download @down</a><button class="hamb" aria-label="Toggle menu" aria-expanded="false" aria-controls="nav">@menu</button></div></div></header>'''
 foot=f'''<footer><div class="wrap"><div class="foot"><div>{brand}<p>A visual editor for Chrome.</p><a class="hub" href="{GH}">@github View source @ne</a></div>
 <div><b>Product</b>{nav([('features','Tools'),('shapes','Shape library'),('playground','Live demo'),('install','Download'),('release','Releases')])}</div>
 <div><b>Resources</b>{nav([('guide','Guide'),('documentation','Documentation'),('support','Support'),('changelog','Changelog'),('contributing','Contribute')])}</div>
 <div><b>Project</b>{nav([('privacy','Privacy'),('permissions','Permissions'),('security','Security'),('licenses','Licenses')])}</div></div>
 <div class="bottom"><span>© 2026 Morphix Studio</span><a href="release.html">v0.1.0 &nbsp;·&nbsp; Development preview</a></div></div></footer>'''
 if name=='404': body=body.replace('href="index.html"',f'href="{URL}"')
 title=esc(title);desc=esc(desc)
 markup=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{URL+target if name!='index' else URL}">
<meta name="theme-color" content="#ffffff"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:image" content="{URL}assets/media/cover.webp"><meta name="twitter:card" content="summary_large_image">
{'<base href="'+URL+'"><meta name="robots" content="noindex">' if name=='404' else ''}
<link rel="icon" href="assets/media/morphix.png"><link rel="preload" href="assets/fonts/DMSans_700Bold.ttf" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="assets/site.css"><script src="assets/site.js" defer></script></head>
<body class="page-{name}">{fmt(header)}<main id="main">{body}</main>{fmt(foot)}</body></html>'''
 (D/target).write_text(markup,encoding='utf-8')
 if name!='404':pages.append(target)
def drawing(d):
 return '<svg aria-hidden="true" viewBox="0 0 72 72">'+d['svg']+'</svg>'
def intro(k,h,t):
 return f'<section class="pageintro wrap"><span class="eyebrow">{k}</span><h1>{h}</h1><p>{t}</p></section>'
faq=json.loads(read(T/'faq.json'))
def questions(count=99):
 return ''.join(f'<details class="q"><summary>{esc(q)}<span></span></summary><p>{esc(a)}</p></details>' for q,a in faq[:count])
closing=fmt('''<section class="closing wrap"><div><h2>Make your <em>first edit.</em></h2><p>Try it on a sample page or bring Morphix to your browser.</p><div class="actions"><a class="btn primary" href="install.html">@chrome Get Morphix for Chrome</a><a class="btn secondary" href="playground.html">@play Try live demo</a></div></div></section>''')
def home():
 s=read(T/'home.html')
 for k,v in dict(ink=swatches([('Black','#12151e'),('Cobalt','#3454ef'),('Violet','#9358f6'),('Coral','#f45656'),('Green','#00a887'),('White','#ffffff')]),paper=swatches([('Ice','#e9effd'),('Cream','#fff2d6'),('Lilac','#e9dffa'),('Mint','#c7f5e2'),('Blush','#fcd7d4'),('White','#ffffff')]),shapeart=''.join(drawing(catalog['designs'][i]) for i in [105,23,19,28,51,108]),faq=questions(5),closing=closing).items():s=s.replace('%%'+k+'%%',v)
 page('index','Morphix Studio — Visual web editor for Chrome','Edit text and styles, annotate pages, inspect layouts and capture screenshots in Chrome. Try a live demo or download the open-source extension.',fmt(s))
def library(shapes):
 cards=[]
 if shapes:
  for d in catalog['designs']:
   cards.append((d['group'],d['search'],drawing(d)+'<h3>'+esc(d['name'])+'</h3>'))
 else:
  for group,rows in catalog['groups'].items():
   for _,ic,label,key,detail in rows:
    cards.append((group,label+' '+key,f'<div class="tilehead"><span>{icons[ic]}</span>'+ (f'<kbd>{esc(key)}</kbd>' if key else '')+f'</div><h3>{esc(label)}</h3><p>{esc(detail)}</p>'))
 noun='shapes' if shapes else 'tools'
 desc='Search 125 vectors, including 20 shaded 3D illustrations. Open Vector shapes in the editor to place one on a page.' if shapes else 'Find all 47 tools and actions, with the same shortcuts and descriptions you’ll see in the editor.'
 body=intro('Shape library' if shapes else 'Tool directory','Explore the <em>'+noun+'.</em>',desc)
 buttons=''.join(f'<button type="button" data-filter="{esc(group)}" aria-pressed="false">{esc(group)}</button>' for group in dict.fromkeys(x[0] for x in cards))
 body+=fmt(f'''<section class="wrap library {noun}"><div class="filters"><label>@search<input type="search" id="filter" placeholder="Search {noun}" aria-label="Search {noun}"></label><span role="status" id="count">{len(cards)} {noun}</span></div><div class="chips"><button type="button" aria-pressed="true" data-filter="">All</button>{buttons}</div><div class="results">''')
 for group,terms,card in cards:
  body+=f'<article data-group="{esc(group)}" data-terms="{esc(terms)}">{card}</article>'
 body+='</div><p id="empty" hidden>No matches. Try a different term or <button type="button">clear all filters</button>.</p></section>'
 page('shapes' if shapes else 'features',noun.title()+' — Morphix Studio',desc,body+closing)
subprocess.run([sys.executable, str(T/'playground.py')],check=True,cwd=R)
home()
library(False)
library(True)
page('install','Download Morphix Studio for Chrome','Get the unpacked Chrome extension and installation steps.',fmt(read(T/'install.html').replace('%%zip%%',ZIP).replace('%%digest%%',hashlib.sha256((D/ZIP).read_bytes()).hexdigest()).replace('%%gh%%',GH)))
page('support','Help and troubleshooting — Morphix Studio','Answers about editing, permissions, restoring sessions and Chrome support.',intro('Support','How can we <em>help?</em>','Common questions about using Morphix Studio.')+f'<section class="support wrap">{questions()}<h2>Still stuck?</h2><p>Include your Chrome version and steps to reproduce the issue. Remove private information from screenshots. Report security issues privately.</p><div class="actions"><a class="btn primary" href="{GH}/issues/new/choose">Report a bug</a><a class="btn secondary" href="security.html">Security policy</a></div></section>')
entries=[
('guide','tools/web/guide.md','User guide','How to install, edit a page, capture screenshots and restore your work.'),
('release','RELEASE.md','Latest release','Floating toolbar and resizable side panel in version 0.1.0.'),
('release-notes','RELEASE_NOTES.md','Release notes','Changes and compatibility for the Float build.'),
('changelog','CHANGELOG.md','Changelog','The release history of Morphix Studio.'),
('privacy','PRIVACY.md','Privacy','What stays on your device and how to manage it.'),
('security','SECURITY.md','Security','How to report a security issue privately.'),
('contributing','CONTRIBUTING.md','Contributing','Set up the extension and submit a change.'),
('conduct','CODE_OF_CONDUCT.md','Code of conduct','Community participation guidelines.'),
('architecture','docs/ARCHITECTURE.md','Architecture','Explore the engine, modules and data flow.'),
('permissions','docs/PERMISSIONS.md','Permissions','Learn when each Chrome permission is used.'),
('file-formats','docs/FILE-FORMATS.md','File formats','Sessions, imports and exported data.'),
('testing','docs/TESTING.md','Testing','Automated tests and desktop checks.'),
('releasing','docs/RELEASING.md','Release process','Prepare packages and verify a release.')]
md.MDMAP={Path(src).name:k+'.html' for k,src,*_ in entries}
md.MDMAP['LICENSE']='licenses.html'
md.REPO=GH
doclinks=''.join(fmt(f'<a href="{k}.html"><h3>{label} @ne</h3><p>{desc}</p></a>') for k,src,label,desc in entries)
page('documentation','Documentation — Morphix Studio','User and developer guides for Morphix Studio.',intro('Documentation','The <em>handbook.</em>','Start with the user guide or go deeper into the extension.')+'<section class="wrap doclinks">'+doclinks+'</section>')
for k,src,label,desc in entries:
 raw=read(R/src)
 raw=raw.replace('[Website setup](../WEBSITE.md)', '[Website setup]('+GH+'/blob/main/WEBSITE.md)')
 body,toc=md.md(raw)
 sidebar=''.join(f'<a class="lvl{l}" href="#{s}">{t}</a>' for l,s,t in toc)
 add=''
 if k in ['guide','release','release-notes']:
  add=fmt('<div class="docbuttons"><a href="install.html">Download @down</a><a href="playground.html">Try demo @play</a></div>')
 if k=='release':
  body=body.replace('<h2 id="downloads">Downloads</h2>',f'<h2 id="downloads">Downloads</h2><p><a href="{ZIP}" download>Download the extension ZIP</a> or <a href="playground.html">try the live demo</a>. The release kit includes the assets below. Visit <a href="{GH}/releases">GitHub Releases</a> for published packages.</p>')
 if k=='security':body+=f'<p><a href="{GH}/security/advisories/new">Report a vulnerability privately</a></p>'
 if k=='privacy':body+=f'<p><a href="{GH}/issues">Contact the project on GitHub</a></p>'
 page(k,label+' — Morphix Studio',desc,f'<div class="wrap paper"><aside><a href="documentation.html">← Documentation</a><b>On this page</b>{sidebar}</aside><article class="prose">{add}{body}<p class="return"><a href="documentation.html">All documentation</a> · <a href="support.html">Get help</a></p></article></div>')
page('licenses','Licenses — Morphix Studio','Extension and third-party license information.',intro('Open source','Licenses','Morphix Studio is released under the MIT license.')+f'<article class="support prose"><pre>{esc(read(R/"LICENSE"))}</pre><h2>Third-party resources</h2><p>Read the <a href="{GH}/tree/main/extension/third-party">filter list notices</a>. The site uses <a href="assets/fonts/dm-sans-license.txt">DM Sans</a> and <a href="assets/fonts/lora-license.txt">Lora</a> under the SIL Open Font License.</p></article>')
page('404','Page not found — Morphix Studio','Return to Morphix Studio.',intro('404','Page not found.','The link may have moved.')+'<div class="actions missing"><a class="btn primary" href="index.html">Back to Morphix</a></div>')
(D/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+URL+('' if x=='index.html' else x)+'</loc></url>\n' for x in pages)+'</urlset>\n')
(D/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+URL+'sitemap.xml\n')
(D/'.nojekyll').touch()
print(len(pages),'pages plus playground and 404 in docs/')
