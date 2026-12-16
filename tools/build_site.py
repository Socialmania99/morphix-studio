#!/usr/bin/env python3
"""Builds the static website in site/ — marketing pages are written here; Privacy, Security, Changelog,
Contributing and the Docs pages are rendered from the repository's Markdown files so they never drift apart.
Run: python3 tools/build_site.py   (no dependencies)"""
import html, os, re, shutil, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / 'site'
REPO = 'https://github.com/YOUR-USERNAME/morphix-studio'
BASE = 'https://YOUR-USERNAME.github.io/morphix-studio/'
VERSION = '0.1.0'
UPDATED = '11 December 2026'

# ------------------------------------------------------------------ markdown (small, safe subset)
MDMAP = {'PRIVACY.md': 'privacy.html', 'SECURITY.md': 'security.html', 'CHANGELOG.md': 'changelog.html', 'CONTRIBUTING.md': 'contributing.html',
         'CODE_OF_CONDUCT.md': None, 'LICENSE': 'licenses.html', 'ARCHITECTURE.md': 'docs/architecture.html', 'PERMISSIONS.md': 'docs/permissions.html',
         'FILE-FORMATS.md': 'docs/file-formats.html', 'TESTING.md': 'docs/testing.html', 'RELEASING.md': 'docs/releasing.html'}

def slug(t): return re.sub(r'[^a-z0-9]+', '-', re.sub(r'<[^>]+>', '', t).lower()).strip('-')

def fix_link(href, root):
    if re.match(r'^(https?:|mailto:|#)', href): return href
    base = href.split('#')[0]; frag = href[len(base):]
    name = os.path.basename(base)
    if name in MDMAP and MDMAP[name]: return root + MDMAP[name] + frag
    return REPO + '/blob/main/' + base.replace('../', '').replace('./', '') + frag

def inline(s, root):
    s = html.escape(s, quote=False)
    codes = []
    s = re.sub(r'`([^`]+)`', lambda m: (codes.append(m.group(1)), '\x00%d\x00' % (len(codes) - 1))[1], s)
    s = re.sub(r'!\[([^\]]*)\]\(img/([^)]+)\)', lambda m: '<img src="%sassets/img/%s" alt="%s" loading="lazy">' % (root, m.group(2), m.group(1)), s)
    s = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'(?<![*\w])\*([^*]+)\*(?!\w)', r'<em>\1</em>', s)
    s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', lambda m: '<a href="%s">%s</a>' % (html.escape(fix_link(html.unescape(m.group(2)), root), quote=True), m.group(1)), s)
    return re.sub(r'\x00(\d+)\x00', lambda m: '<code>%s</code>' % codes[int(m.group(1))], s)

def md(text, root='', shift=0):
    lines = text.split('\n'); out = []; i = 0; toc = []; para = []
    def flush():
        nonlocal para
        if para: out.append('<p>%s</p>' % inline(' '.join(para), root)); para = []
    while i < len(lines):
        ln = lines[i]
        if ln.startswith('```'):
            flush(); lang = ln[3:].strip(); buf = []; i += 1
            while i < len(lines) and not lines[i].startswith('```'): buf.append(lines[i]); i += 1
            out.append('<pre><code%s>%s</code></pre>' % (' class="lang-%s"' % lang if lang else '', html.escape('\n'.join(buf)))); i += 1; continue
        m = re.match(r'^(#{1,4})\s+(.*)$', ln)
        if m:
            flush(); lvl = len(m.group(1)) + shift; t = m.group(2); sid = slug(t)
            if lvl in (2, 3): toc.append((lvl, sid, re.sub(r'<[^>]+>', '', inline(t, root))))
            out.append('<h%d id="%s">%s</h%d>' % (lvl, sid, inline(t, root), lvl)); i += 1; continue
        if re.match(r'^---+$', ln.strip()): flush(); out.append('<hr>'); i += 1; continue
        if ln.startswith('>'):
            flush(); buf = []
            while i < len(lines) and lines[i].startswith('>'): buf.append(lines[i].lstrip('>').strip()); i += 1
            out.append('<blockquote>%s</blockquote>' % inline(' '.join(buf), root)); continue
        if '|' in ln and i + 1 < len(lines) and re.match(r'^\s*\|?[\s:|-]+\|[\s:|-]*$', lines[i + 1]):
            flush(); head = [c.strip() for c in ln.strip().strip('|').split('|')]; i += 2; rows = []
            while i < len(lines) and '|' in lines[i] and lines[i].strip(): rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')]); i += 1
            out.append('<div class="tablewrap"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (''.join('<th>%s</th>' % inline(c, root) for c in head), ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % inline(c, root) for c in r) for r in rows))); continue
        m = re.match(r'^(\s*)([-*]|\d+\.)\s+(.*)$', ln)
        if m:
            flush(); ordered = m.group(2)[0].isdigit(); items = []
            while i < len(lines) and (re.match(r'^(\s*)([-*]|\d+\.)\s+', lines[i]) or (lines[i].startswith('  ') and lines[i].strip() and items)):
                mm = re.match(r'^(\s*)([-*]|\d+\.)\s+(.*)$', lines[i])
                if mm: items.append(mm.group(3))
                else: items[-1] += ' ' + lines[i].strip()
                i += 1
            out.append('<%s>%s</%s>' % ('ol' if ordered else 'ul', ''.join('<li>%s</li>' % inline(x, root) for x in items), 'ol' if ordered else 'ul')); continue
        if not ln.strip(): flush(); i += 1; continue
        if ln.startswith('<'): flush(); out.append(ln); i += 1; continue
        para.append(ln.strip()); i += 1
    flush(); return '\n'.join(out), toc

# ------------------------------------------------------------------ template
NAV = [('features.html', 'Features'), ('guide.html', 'Guide'), ('docs/index.html', 'Docs'), ('privacy.html', 'Privacy'), ('support.html', 'Support')]
ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>'
GH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 000 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.200.7-3.900-1.400-3.900-1.400-.5-1.300-1.300-1.700-1.300-1.700-1-.7.1-.7.1-.7 1.200.1 1.800 1.200 1.800 1.200 1 1.800 2.700 1.300 3.400 1 .1-.8.4-1.300.7-1.600-2.600-.3-5.300-1.300-5.300-5.700 0-1.300.5-2.300 1.200-3.100-.1-.3-.5-1.500.1-3.100 0 0 1-.3 3.200 1.200a11 11 0 015.800 0C17.700 5 18.700 5.300 18.700 5.300c.6 1.600.2 2.800.1 3.100.8.800 1.200 1.800 1.200 3.100 0 4.400-2.700 5.400-5.300 5.700.4.400.8 1.100.8 2.200v3.200c0 .3.2.7.8.6A11.500 11.500 0 0023.500 12 11.500 11.500 0 0012 .5z"/></svg>'

def page(path, title, desc, body, root='', active='', toc=None, og='og.png', wide=False, sidebar=''):
    nav = ''.join('<a href="%s%s"%s>%s</a>' % (root, h, ' aria-current="page"' if h == active else '', t) for h, t in NAV)
    tocs = ''
    if toc: tocs = '<nav class="toc" aria-label="On this page"><b>On this page</b>%s</nav>' % ''.join('<a href="#%s" class="l%d">%s</a>' % (s, l, t) for l, s, t in toc)
    layout = ('<div class="docgrid">%s<article class="prose">%s</article>%s</div>' % (sidebar, body, tocs)) if (toc or sidebar) else body
    canon = BASE + path
    return f'''<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc, quote=True)}">
<link rel="canonical" href="{canon}">
<meta name="theme-color" content="#2f3052">
<meta property="og:type" content="website"><meta property="og:title" content="{html.escape(title, quote=True)}"><meta property="og:description" content="{html.escape(desc, quote=True)}"><meta property="og:image" content="{BASE}assets/img/{og}"><meta property="og:url" content="{canon}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="{root}assets/img/icon32.png"><link rel="apple-touch-icon" href="{root}assets/img/icon128.png">
<script>try{{var t=localStorage.getItem('mx-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t}}catch(e){{}}</script>
<link rel="stylesheet" href="{root}assets/css/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap bar">
  <a class="brand" href="{root}index.html"><img src="{root}assets/img/icon48.png" width="32" height="32" alt=""><span>Morphix Studio</span></a>
  <button class="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav">☰</button>
  <nav id="nav" aria-label="Main">{nav}<a class="gh" data-repo href="{REPO}">{GH}<span>GitHub</span></a></nav>
  <button class="theme" aria-label="Switch light / dark theme" title="Switch light / dark theme"></button>
</div></header>
<main id="main">{layout}</main>
<footer class="foot"><div class="wrap cols">
  <div><a class="brand" href="{root}index.html"><img src="{root}assets/img/icon48.png" width="28" height="28" alt=""><span>Morphix Studio</span></a><p>Edit, annotate, inspect and capture any web page — privately, on your device.</p></div>
  <div><b>Product</b><a href="{root}features.html">Features</a><a href="{root}guide.html">Guide</a><a href="{root}changelog.html">Changelog</a><a data-repo data-path="/releases" href="{REPO}/releases">Download</a></div>
  <div><b>Resources</b><a href="{root}docs/index.html">Documentation</a><a href="{root}support.html">Support &amp; FAQ</a><a href="{root}contributing.html">Contributing</a><a data-repo href="{REPO}">Source code</a></div>
  <div><b>Legal</b><a href="{root}privacy.html">Privacy Policy</a><a href="{root}security.html">Security</a><a href="{root}licenses.html">Licenses</a></div>
</div><div class="wrap legal"><span>© 2026 Morphix Studio contributors · MIT licensed · v{VERSION}</span><span>Not affiliated with or endorsed by Google. Chrome is a trademark of Google LLC.</span></div></footer>
<script src="{root}assets/js/site.js" defer></script>
</body></html>'''

# ------------------------------------------------------------------ css + js
CSS = r'''
:root{--bg:#14152a;--bg2:#1b1c38;--card:#232548;--card2:#2b2d57;--line:rgba(255,255,255,.09);--ink:#eef0ff;--mut:#a9acd6;--acc:#6c63ff;--acc2:#8f7fff;--cy:#22d3ee;--ok:#34d399;--glow:rgba(108,99,255,.45);--code:#10112a;--sh:0 18px 50px rgba(5,5,25,.45);--r:18px}
html[data-theme=light]{--bg:#f6f7ff;--bg2:#ecedff;--card:#fff;--card2:#f1f2ff;--line:rgba(40,44,100,.12);--ink:#1f2147;--mut:#5d6191;--code:#f0f1ff;--glow:rgba(108,99,255,.25);--sh:0 18px 50px rgba(60,60,140,.14)}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:84px}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
img{max-width:100%;height:auto}a{color:var(--acc2)}a:hover{text-decoration:none}:focus-visible{outline:3px solid var(--cy);outline-offset:3px;border-radius:6px}
.skip{position:absolute;left:-999px;top:8px;background:var(--acc);color:#fff;padding:8px 14px;border-radius:10px;z-index:99}.skip:focus{left:8px}
.wrap{width:min(1180px,92vw);margin:0 auto}
.top{position:sticky;top:0;z-index:50;background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.bar{display:flex;align-items:center;gap:14px;height:68px}.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;color:var(--ink);text-decoration:none}.brand img{border-radius:9px}
#nav{display:flex;align-items:center;gap:6px;margin-left:auto}#nav a{padding:8px 13px;border-radius:10px;color:var(--mut);text-decoration:none;font-weight:600;font-size:15px}#nav a:hover,#nav a[aria-current]{color:var(--ink);background:var(--card)}
#nav .gh{display:flex;gap:7px;align-items:center;border:1px solid var(--line);margin-left:6px}
.theme,.menu{border:1px solid var(--line);background:var(--card);color:var(--ink);width:40px;height:40px;border-radius:12px;cursor:pointer;font-size:18px;display:grid;place-items:center}.theme:hover,.menu:hover{filter:brightness(1.15)}.menu{display:none}
.btn{display:inline-flex;align-items:center;gap:9px;padding:13px 22px;border-radius:14px;font-weight:700;text-decoration:none;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;font-size:16px}.btn:hover{filter:brightness(1.12)}
.btn.p{background:linear-gradient(135deg,var(--acc),var(--acc2));border-color:transparent;color:#fff;box-shadow:0 10px 26px var(--glow)}
.hero{position:relative;overflow:hidden;padding:84px 0 40px;background:radial-gradient(900px 480px at 78% -10%,var(--glow),transparent 70%),radial-gradient(700px 400px at 5% 10%,rgba(34,211,238,.14),transparent 70%)}
.hero .wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:48px;align-items:center}.eyebrow{display:inline-flex;gap:8px;align-items:center;padding:6px 14px;border-radius:99px;background:var(--card);border:1px solid var(--line);color:var(--mut);font-size:13px;font-weight:600}
h1{font-size:clamp(34px,5.4vw,60px);line-height:1.06;margin:18px 0 18px;letter-spacing:-.025em}h1 em{font-style:normal;background:linear-gradient(120deg,var(--acc2),var(--cy));-webkit-background-clip:text;background-clip:text;color:transparent}
.lead{font-size:clamp(17px,2vw,20px);color:var(--mut);max-width:56ch}.cta{display:flex;flex-wrap:wrap;gap:12px;margin:26px 0 18px}.trust{display:flex;flex-wrap:wrap;gap:8px 18px;color:var(--mut);font-size:14px;margin:0;padding:0;list-style:none}.trust li:before{content:"✓ ";color:var(--ok);font-weight:800}
.frame{border-radius:20px;overflow:hidden;border:1px solid var(--line);box-shadow:var(--sh);background:var(--bg2)}.frame .tb{display:flex;gap:7px;padding:11px 14px;border-bottom:1px solid var(--line);background:var(--card)}.frame .tb i{width:11px;height:11px;border-radius:50%;background:#ff5f57}.frame .tb i:nth-child(2){background:#febc2e}.frame .tb i:nth-child(3){background:#28c840}.frame img{display:block;width:100%}
.hero .frame{transform:perspective(1400px) rotateY(-6deg) rotateX(2deg)}
section.s{padding:72px 0}section.alt{background:var(--bg2)}h2{font-size:clamp(26px,3.6vw,40px);line-height:1.15;margin:0 0 14px;letter-spacing:-.02em}.sub{color:var(--mut);font-size:18px;max-width:62ch;margin:0 0 36px}.center{text-align:center}.center .sub{margin-left:auto;margin-right:auto}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:24px}.card h3{margin:12px 0 6px;font-size:18px}.card p{margin:0;color:var(--mut);font-size:15px}.card .ic{width:44px;height:44px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;box-shadow:0 8px 18px var(--glow)}
.split{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}.split.rev .frame{order:-1}.split ul{padding-left:20px;color:var(--mut)}.split li{margin:6px 0}
.steps{counter-reset:s;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;padding:0;list-style:none}.steps li{counter-increment:s;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:24px}.steps li:before{content:counter(s);display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;font-weight:800;margin-bottom:12px}.steps b{display:block;margin-bottom:4px}.steps span{color:var(--mut);font-size:15px}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{padding:6px 13px;border-radius:99px;background:var(--card);border:1px solid var(--line);font-size:14px;color:var(--mut)}
.faq details{background:var(--card);border:1px solid var(--line);border-radius:14px;margin:10px 0;padding:4px 18px}.faq summary{cursor:pointer;font-weight:700;padding:14px 0;list-style:none}.faq summary::-webkit-details-marker{display:none}.faq summary:after{content:"+";float:right;color:var(--acc2);font-size:22px;line-height:1}.faq details[open] summary:after{content:"–"}.faq p{margin:0 0 16px;color:var(--mut)}
.cta-band{margin:0 auto;padding:46px 30px;border-radius:26px;text-align:center;background:linear-gradient(135deg,#4f46e5,#8b7bff);color:#fff;box-shadow:0 20px 50px var(--glow)}.cta-band h2{color:#fff}.cta-band p{color:rgba(255,255,255,.85);margin:0 auto 22px;max-width:56ch}.cta-band .btn{background:#fff;color:#4338ca;border:0}
.page-head{padding:56px 0 20px;background:radial-gradient(700px 300px at 80% -20%,var(--glow),transparent 70%)}.page-head h1{font-size:clamp(30px,4.4vw,46px);margin:8px 0 10px}.crumbs{color:var(--mut);font-size:14px}.crumbs a{color:var(--mut)}
.docgrid{width:min(1240px,94vw);margin:0 auto;padding:30px 0 80px;display:grid;grid-template-columns:230px minmax(0,1fr) 220px;gap:36px}.docgrid>.prose:only-child{grid-column:1/-1}
.side,.toc{position:sticky;top:90px;align-self:start;max-height:calc(100vh - 110px);overflow:auto;font-size:14px}.side a,.toc a{display:block;padding:6px 10px;border-radius:9px;color:var(--mut);text-decoration:none}.side a:hover,.toc a:hover,.side a[aria-current],.toc a.on{color:var(--ink);background:var(--card)}.side b,.toc b{display:block;margin:0 10px 8px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}.toc a.l3{padding-left:22px;font-size:13px}
.prose{min-width:0;max-width:78ch}.prose h1{font-size:clamp(28px,4vw,40px);margin-top:0}.prose h2{margin-top:2.2em;padding-top:.4em;border-top:1px solid var(--line);font-size:28px}.prose h3{margin-top:1.8em;font-size:20px}.prose p,.prose li{color:color-mix(in srgb,var(--ink) 88%,var(--mut))}.prose ul,.prose ol{padding-left:22px}.prose li{margin:5px 0}.prose img{border-radius:14px;border:1px solid var(--line)}
code{font:.88em ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:var(--code);padding:.15em .4em;border-radius:6px;border:1px solid var(--line)}pre{position:relative;background:var(--code);border:1px solid var(--line);border-radius:14px;padding:16px 18px;overflow:auto;line-height:1.5}pre code{background:none;border:0;padding:0;font-size:13.5px}.copy{position:absolute;top:8px;right:8px;border:1px solid var(--line);background:var(--card);color:var(--mut);border-radius:8px;padding:3px 9px;font-size:12px;cursor:pointer}
.tablewrap{overflow:auto;margin:16px 0;border:1px solid var(--line);border-radius:14px}table{width:100%;border-collapse:collapse;font-size:15px}th,td{padding:11px 14px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}th{background:var(--card);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}tr:last-child td{border-bottom:0}
blockquote{margin:18px 0;padding:12px 18px;border-left:4px solid var(--acc);background:var(--card);border-radius:0 12px 12px 0;color:var(--mut)}kbd{font:12px ui-monospace,Menlo,Consolas,monospace;padding:2px 7px;border-radius:7px;border:1px solid var(--line);border-bottom-width:2px;background:var(--card)}
.note{padding:14px 18px;border-radius:14px;background:var(--card);border:1px solid var(--line);margin:18px 0}.note.warn{border-left:4px solid #f59e0b}.note.ok{border-left:4px solid var(--ok)}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}.shots figure{margin:0}.shots figcaption{color:var(--mut);font-size:14px;margin-top:8px}
.foot{border-top:1px solid var(--line);background:var(--bg2);padding:46px 0 24px;margin-top:20px}.cols{display:grid;grid-template-columns:1.6fr 1fr 1fr 1fr;gap:30px}.foot b{display:block;margin-bottom:10px}.foot a{display:block;color:var(--mut);text-decoration:none;padding:3px 0}.foot a:hover{color:var(--ink)}.foot .brand{display:flex;padding:0}.foot p{color:var(--mut);font-size:14px;max-width:34ch}.legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;color:var(--mut);font-size:13px;margin-top:30px;padding-top:18px;border-top:1px solid var(--line)}
@media(max-width:980px){.hero .wrap,.split{grid-template-columns:1fr}.hero .frame{transform:none}.split.rev .frame{order:0}.docgrid{grid-template-columns:1fr}.toc,.side{position:static;max-height:none}.cols{grid-template-columns:1fr 1fr}}
@media(max-width:760px){.menu{display:grid;margin-left:auto}#nav{position:absolute;left:0;right:0;top:68px;flex-direction:column;align-items:stretch;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 4vw;display:none;margin:0}#nav.open{display:flex}.bar{position:relative}.cols{grid-template-columns:1fr}.hero{padding-top:50px}}
'''
JS = r'''(() => {
  const REPO = 'https://github.com/YOUR-USERNAME/morphix-studio';
  const root = document.documentElement;
  document.querySelectorAll('a[data-repo]').forEach(a => { a.href = REPO + (a.dataset.path || ''); });
  const tb = document.querySelector('.theme');
  const paint = () => { tb.textContent = root.dataset.theme === 'light' ? '☾' : '☀'; tb.setAttribute('aria-pressed', String(root.dataset.theme === 'light')); };
  tb.addEventListener('click', () => { const t = root.dataset.theme === 'light' ? 'dark' : 'light'; root.dataset.theme = t; try { localStorage.setItem('mx-theme', t); } catch (e) {} paint(); });
  paint();
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); });
  document.querySelectorAll('pre').forEach(p => { const b = document.createElement('button'); b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy'; b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(p.innerText.replace(/\nCopy$/, '')); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1400); } catch (e) { b.textContent = 'Press Ctrl+C'; } }); p.append(b); });
  const links = [...document.querySelectorAll('.toc a')];
  if (links.length && 'IntersectionObserver' in window) {
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a])); const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { links.forEach(l => l.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); } }); }, {rootMargin: '-80px 0px -70% 0px'});
    document.querySelectorAll('.prose h2[id],.prose h3[id]').forEach(h => io.observe(h));
  }
})();
'''

# ------------------------------------------------------------------ marketing pages
def ic(d): return ICON % d
def frame(img, alt, url='example.com'): return f'<div class="frame"><div class="tb"><i></i><i></i><i></i></div><img src="assets/img/{img}" alt="{alt}" width="1280" height="900" loading="lazy"></div>'
def shot(img, alt, cap, root=''): return f'<figure><div class="frame"><img src="{root}assets/img/{img}" alt="{alt}" loading="lazy"></div><figcaption>{cap}</figcaption></figure>'

FAQ = [
 ('Is Morphix Studio free?', 'Yes. It is open source under the MIT licence. There is no paid tier, no account and no trial.'),
 ('Does it send my data anywhere?', 'No. Morphix has no servers. Everything it remembers is stored locally in your browser, and nothing is uploaded. The only network traffic is what you trigger yourself, such as loading a site in the Responsive Preview. See the <a href="privacy.html">Privacy Policy</a>.'),
 ('Do my edits change the real website?', 'No. Edits exist only in your browser tab. Reload the page to see the original. Save a session, a rule or an image if you want to keep your work.'),
 ('Why does Chrome show permission prompts?', 'By default Morphix uses only <code>activeTab</code>: access to the tab you click it on. Permanent site access is optional, per site and revocable. Every permission is explained in <a href="docs/permissions.html">Permissions</a>.'),
 ('Which browsers are supported?', 'Chrome 122 or newer. Other Chromium browsers that implement the Side Panel and Manifest V3 APIs may work but are not tested. Running snippets from the Workbench needs Chrome 135+ with “Allow user scripts” enabled.'),
 ('Can it capture a whole page?', 'Yes. Export image supports the visible area, the full page (it scrolls and stitches for you), a single element or a dragged region, as PNG, JPG or WebP, optionally inside a browser frame.'),
 ('Why can’t the CSS inspector see some rules?', 'Chrome does not let extensions read stylesheets served from another origin. Morphix tells you when some were skipped; rules from the page’s own stylesheets and inline styles are always listed.'),
 ('Does the ad blocker work?', 'Yes, with 54 bundled rule collections using Chrome’s declarativeNetRequest. Element-hiding (cosmetic) filters are not included in 0.1.0.')]

def faq_html(items): return '<div class="faq">%s</div>' % ''.join('<details><summary>%s</summary><p>%s</p></details>' % (q, a) for q, a in items)

def index():
    feats = [('M12 3l9 5-9 5-9-5z M3 13l9 5 9-5', 'Edit like a design tool', 'Draw, add text, arrows, shapes and emoji. Objects stay selected with a floating toolbar, square handles, lasso, snapping and copy-paste.'),
             ('M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14', 'See how any page is built', 'CSS inspector, DOM explorer, variables, events, storage, SEO and performance in one draggable Workbench.'),
             ('M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z', 'Audit design & accessibility', 'Contrast, alt text, tab order, headings, tap targets — plus colour-blindness and low-vision simulation.'),
             ('M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z', 'Capture anything', 'Visible area, full page, one element or a region — as PNG, JPG or WebP, optionally in a browser frame.'),
             ('M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'Redact in one click', 'Privacy shield blurs e-mails, phones, bank and card numbers and profile pictures; Privacy blur covers the rest.'),
             ('M4 6h16M4 12h10M4 18h16', 'Keep and replay your work', 'Autosave with restore, sessions you can export, style kits and rules that replay on every visit.')]
    cards = ''.join(f'<div class="card"><div class="ic">{ic(d)}</div><h3>{t}</h3><p>{x}</p></div>' for d, t, x in feats)
    return f'''
<section class="hero"><div class="wrap">
  <div><span class="eyebrow">🔒 Free · open source · runs on your device</span>
  <h1>Edit, annotate, inspect and capture <em>any web page</em></h1>
  <p class="lead">Morphix Studio is a Chrome extension that turns every page into a canvas — and a developer’s toolbox. No account, no analytics, nothing uploaded.</p>
  <div class="cta"><a class="btn p" data-repo data-path="/releases" href="{REPO}/releases">Download for Chrome</a><a class="btn" href="guide.html">Read the guide</a></div>
  <ul class="trust"><li>No account</li><li>No analytics or ads</li><li>Works offline</li><li>MIT licensed</li></ul></div>
  {frame('hero_dark.webp', 'Morphix Studio panel docked next to a web page in dark mode')}
</div></section>
<section class="s"><div class="wrap center"><h2>One panel. Three layouts. Light or dark in one click.</h2><p class="sub">The panel docks beside the page (or opens in Chrome’s side panel). Switch between list, grid and compact layouts, flip the theme with the sun / moon button, and reorder or shuffle tools to suit you.</p>
  <div class="frame"><img src="assets/img/panel_modes.webp" alt="Morphix Studio panel in dark list, light list, light grid and dark compact layouts" loading="lazy" width="1310" height="900"></div></div></section>
<section class="s alt"><div class="wrap"><div class="center"><h2>Everything you need, nothing you have to sign up for</h2><p class="sub">Forty-plus tools across editing, privacy, inspection and capture.</p></div><div class="grid">{cards}</div></div></section>
<section class="s"><div class="wrap split">
  <div><h2>Annotate with real editing controls</h2><p class="lead">Every new object stays selected with a floating toolbar: colour, rotate, duplicate, bring to front, delete. Drag the square handles, re-aim arrows by their ends, lasso several objects, and snap to others.</p><ul><li>Eraser that cuts strokes instead of deleting them</li><li>Undo / redo with a full, clickable history</li><li>Layout mover: drag blocks freely or reorder them inside the page</li></ul></div>
  <div class="frame"><img src="assets/img/editing_objects.webp" alt="A text box, an arrow with end handles and an emoji, each with a floating toolbar" loading="lazy"></div></div></section>
<section class="s alt"><div class="wrap split rev">
  <div><h2>A Workbench for how pages really work</h2><p class="lead">Inspect the cascade and edit declarations live, browse the DOM, change CSS variables, log events, read storage, check SEO and performance — in one window you can drag and resize.</p><ul><li>Design intelligence scores contrast, accessibility and structure, and extracts colours, fonts and spacing as tokens</li><li>Accessibility lab overlays tab order, headings, landmarks and alt text</li><li>Collections keep the colours and fonts you pick</li></ul></div>
  <div class="frame"><img src="assets/img/wb_design.webp" alt="Design Intelligence audit with score and findings" loading="lazy"></div></div></section>
<section class="s"><div class="wrap split">
  <div><h2>Pick, measure and capture</h2><p class="lead">Use the eyedropper, see the font that actually renders, measure the gap between two elements, then capture the visible area, the full page, an element or a region.</p><ul><li>Command palette: press <kbd>Ctrl</kbd>+<kbd>K</kbd> to run any tool</li><li>Page lab: freeze motion, outline everything, grayscale, clean view, column grid</li></ul></div>
  <div class="frame"><img src="assets/img/ruler.webp" alt="Pixel ruler showing the distance between two elements" loading="lazy"></div></div></section>
<section class="s alt"><div class="wrap"><div class="center"><h2>Up and running in a minute</h2></div><ol class="steps">
  <li><b>Install</b><span>Download the release, open <code>chrome://extensions</code>, enable Developer mode and choose <b>Load unpacked</b>.</span></li>
  <li><b>Start editing</b><span>Open any site, click the Morphix icon and press <b>Start editing</b> — or press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>.</span></li>
  <li><b>Make it yours</b><span>Pick a tool, drag on the page, press <kbd>Esc</kbd> to finish, <kbd>Ctrl</kbd>+<kbd>Z</kbd> to undo.</span></li></ol></div></section>
<section class="s"><div class="wrap split">
  <div><h2>Private by design</h2><p class="lead">Morphix has no servers to send data to. Your preferences, kits, rules and sessions live in your browser and nowhere else.</p><div class="chips"><span class="chip">No account</span><span class="chip">No analytics</span><span class="chip">No remote code</span><span class="chip">No eval</span><span class="chip">Closed shadow DOM</span><span class="chip">Incognito disabled</span><span class="chip">Per-site access</span></div><p><a href="privacy.html">Read the Privacy Policy →</a> &nbsp; <a href="security.html">Security model →</a></p></div>
  <div class="frame"><img src="assets/img/dash_security.webp" alt="Dashboard security page with site access and ad blocker" loading="lazy"></div></div></section>
<section class="s alt"><div class="wrap"><div class="center"><h2>Frequently asked questions</h2></div><div style="max-width:820px;margin:0 auto">{faq_html(FAQ)}</div><p class="center"><a href="support.html">More answers and troubleshooting →</a></p></div></section>
<section class="s"><div class="wrap"><div class="cta-band"><h2>Make the web yours</h2><p>Free, open source and private. Download the latest release and be editing in a minute.</p><a class="btn" data-repo data-path="/releases" href="{REPO}/releases">Download v{VERSION}</a></div></div></section>'''

def features():
    def sec(title, sub, items):
        return f'<section class="s{" alt" if title in ("Advanced","Actions & library") else ""}"><div class="wrap"><h2>{title}</h2><p class="sub">{sub}</p><div class="grid">%s</div></div></section>' % ''.join(f'<div class="card"><h3>{n}{" <kbd>%s</kbd>" % k if k else ""}</h3><p>{d}</p></div>' for n, k, d in items)
    T = [('Freehand brush','B','Sketch in any colour, width and opacity.'),('Color fill','G','Fill or clear a block’s background.'),('Live text','T','Type into the page’s own text and format selected words.'),('Layer manager','L','Reorder, bring forward, send back or delete every object.'),('Select & move','V','Move, resize, rotate, recolour; lasso, snapping, copy / cut / paste / duplicate, opacity and angle.'),('Hide block','H','Hide any block; show them all again in one click.'),('Focus highlight','S','Ring elements in colour and dim everything else.'),('Emoji stickers','J','Stamp emoji; move, resize and rotate them.'),('Stroke eraser','E','Cuts strokes at the eraser edge; one undo per gesture.'),('Style editor','C','Colours, size, outline, spacing and opacity without DevTools.'),('Arrow marker','A','Drag to point; drag the square ends to re-aim.'),('Text overlay','N','Floating captions with colour, marker and backdrop.'),('Vector shapes','U','Rectangle, circle, triangle and line with fill and border.')]
    A = [('Privacy shield','Q','Blur e-mails, phones, bank / card numbers and profile pictures; untick a category and run again to lift it.'),('Image studio','I','Drop, paste or link a picture; crop, round and resize; replace images on the page.'),('Privacy blur','F','Blur a rectangle, circle, triangle or brush stroke with soft / balanced / deep strength.'),('Layout mover','M','Move blocks freely or reorder them in the page; eight resize handles, toolbar, nudge.'),('Quick notes','O','A draggable, resizable note sheet with colours and tasks, kept per site.'),('Sticky pad','K','Drop sticky notes, then move, resize and recolour them.')]
    L = [('CSS inspector','X','Box model, matched rules with cascade, computed styles; edit, add or switch off declarations live.'),('Color picker','','EyeDropper for any pixel or read an element’s colours; HEX / RGB / HSL and contrast.'),('Performance & audit','P','Timings, LCP / CLS / FCP / TTFB / TBT, weight, third parties, DOM size, best-practice checks.'),('Pixel ruler','','Element sizes and the gaps between two elements.'),('DOM explorer','Z','Tree with shadow roots, selector / text search, edit attributes, hide or delete nodes.'),('Accessibility lab','','Tab order, headings, landmarks, alt text overlays; colour-blindness and low-vision simulation.'),('Font finder','','The font that really renders, size, weight, line height; list all fonts on the page.'),('Design intelligence','D','0–100 score for contrast, accessibility, structure; design tokens as CSS variables or JSON.'),('Asset collector','','Images, backgrounds, icons and fonts the page uses; copy their links.'),('Page lab','','Freeze motion, outline everything, grayscale, clean view, column grid, vision simulation.'),('Event listeners','','Watch any event on any element; scan inline handlers.'),('SEO & content','','Meta and social tags, JSON-LD, heading outline, readability, keywords.'),('JS snippets','W','Your snippet library with built-ins; run on the page (Chrome 135+) or from DevTools.'),('Storage inspector','','View and edit localStorage, sessionStorage and cookies.'),('CSS variables','','List and override custom properties live.'),('Text swap','','Find and replace page text for mock-ups; undoable.'),('Collections','','Saved colours and fonts, copy as CSS variables.'),('Responsive preview','R','Real device-size frames side by side.')]
    AL = [('Edit history','Y','Every change as a step you can jump to.'),('Export image','','Visible / full page / element / region, PNG-JPG-WebP, size, quality, browser frame.'),('Save as PDF','','Print dialog with portrait / landscape.'),('Undo / Redo','Ctrl+Z','With step counters.'),('Clear all edits','','Two-step confirm.'),('Export / import sessions','','Keep in the extension or as a .morphix file; merge or replace.'),('Style kits','','Save and recall tool settings.'),('Auto-replay rules','','Replay hide and style edits on every visit — page or whole site.')]
    body = '<section class="page-head"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Features</div><h1>Everything Morphix can do</h1><p class="lead">Forty-plus tools, grouped the way the panel groups them.</p></div></section>'
    body += sec('Tools', 'The core editing toolkit.', T) + sec('Advanced', 'Privacy, images and layout.', A) + sec('Lab', 'Inspect, measure, audit and collect.', L) + sec('Actions & library', 'Keep, export and replay your work.', AL)
    body += f'''<section class="s"><div class="wrap"><h2>Around the tools</h2><div class="shots">{shot('popup.webp','Toolbar popup','Toolbar popup — Start editing, website customization, theme and ad blocker.')}{shot('dash_layouts.webp','Dashboard workspace layouts','Dashboard — layouts, tool order, kits, rules, backups and site access.')}{shot('quickstart.webp','Quick start tour','Quick start tour.')}{shot('simulator.webp','Responsive simulator','Responsive preview in real device-size frames.')}{shot('page_lab.webp','Page lab','Page lab: grid overlay, grayscale and vision simulation.')}{shot('palette.webp','Command palette','Command palette (Ctrl+K).')}</div></div></section>'''
    return body

GUIDE = r'''# Guide

Everything you need to install Morphix Studio and get productive. New here? Start with **Install** and **Your first edit**.

## Install

1. Download `Morphix-Studio-v0.1.0.zip` from the [Releases page](__REPO__/releases) and unzip it (or clone the repository and use its `extension/` folder).
2. Open `chrome://extensions` and switch on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Pin Morphix from the puzzle-piece menu so the icon is always visible.

**Requirements:** Chrome 122 or newer. Incognito windows are not supported. Running JavaScript snippets from the Workbench needs Chrome 135+ with *Allow user scripts* enabled for Morphix (Details page); the DevTools → Morphix panel works on any version.

## Your first edit

1. Open any website and click the Morphix icon, then **Start editing** (or press `Alt+Shift+M`).
2. The panel docks beside the page. Hover a row to read what it does.
3. Press `H`, click a block — it disappears. Press `Ctrl+Z` — it comes back.
4. Press `B`, drag on the page to draw, then `Esc` to finish.
5. Press `Y` to open the history and jump to any step.

The first time you install, the **Quick start** tour opens automatically; you can reopen it from the popup or the panel footer.

## The panel

![Morphix Studio panel in list, grid and compact layouts](img/panel_modes.webp)

- **Layouts:** the layout button in the header cycles **list → grid → compact**. Grid and compact show icons only; hover for a description.
- **Light / dark:** one click on the sun / moon button. Your choice is remembered everywhere.
- **Site card:** shows the page you are editing. The bottom card suggests the next step — *Audit this page* or, once you have edits, *Export session*.
- **Dock side:** the header menu (`⋯`) moves the dock to the left or right; the page reflows so nothing is covered.
- **Side panel:** *Open side panel* in the popup shows the same panel inside Chrome’s side panel.
- **Command palette:** press `Ctrl+K` with Studio open to search and run any tool or action.
- **Tool order:** Dashboard → Workspace layouts → Tool order lets you shuffle, sort A–Z or arrange items by hand.
- **Close Studio** hides the dock, closes the Workbench and the side panel and ends the current tool. Your edits stay on the page.

## Editing tools

| Tool | Key | Tips |
|---|---|---|
| Freehand brush | `B` | Colour, width, opacity. “Clear all drawings” removes every stroke. |
| Color fill | `G` | Switch to *Clear fill* to remove a background. |
| Live text | `T` | Click a text block, select words, then bold / italic / colour / marker. |
| Layer manager | `L` | Top row is the front. Reorder with the arrows. |
| Select & move | `V` | See below. |
| Hide block | `H` | *Show hidden blocks* brings them all back. |
| Focus highlight | `S` | Ring an element; turn on *Dim the rest* to blur everything else. |
| Emoji stickers | `J` | Search by group; size slider. |
| Stroke eraser | `E` | Rubbing cuts strokes at the eraser edge. |
| Style editor | `C` | Edit colour, size, outline, spacing, opacity of any element. |
| Arrow marker | `A` | Drag; then drag the square ends to re-aim. Optional dashed line. |
| Text overlay | `N` | Click to place, type, click elsewhere to confirm. |
| Vector shapes | `U` | Hold `Shift` for a perfect square or circle. |

### Select & move

Things you add become objects. Click one to select it: a floating toolbar appears with **colour, rotate, duplicate, bring to front, delete** (and *crop* for pictures). Drag the square handles to resize; drag the arrow’s end squares to re-aim it.

- `Ctrl`+click adds to the selection; drag on empty space to **lasso** several objects.
- Hold `Alt` while dragging to switch off **snapping**; the red guides show when edges and centres line up.
- Arrow keys nudge by 1 px (`Shift` = 10 px). `Ctrl+C / X / V / D` copy, cut, paste and duplicate. `Del` deletes.
- The tool card has opacity and angle sliders, plus crop and rounding for pictures.

![A text box, an arrow and an emoji with floating toolbars](img/editing_objects.webp)

## Advanced tools

- **Privacy shield (`Q`)** — tick e-mails, phone numbers, bank & card numbers and profile pictures, press **Apply**. Untick a category and apply again to lift just that blur. Names are not detected; use Privacy blur for those.
- **Privacy blur (`F`)** — drag a rectangle, circle or triangle, or paint with the brush. Choose Soft / Balanced / Deep.
- **Image studio (`I`)** — drag a picture onto the drop zone, paste a link, or press `Ctrl+V`. Click an image already on the page to replace it. Added pictures can be cropped from their toolbar.
- **Layout mover (`M`)** — *Free* moves a block without touching the rest of the page; *In the page* reorders it among its siblings, with a green marker where it will land. Eight handles: corners scale everything (text and images), edges stretch one side. Arrows nudge, `Ctrl`+arrows resize.
- **Quick notes (`O`)** and **Sticky pad (`K`)** — floating notes kept per site.

## The Lab

Open any Lab tool from the panel, or press `Ctrl+K`. Most open in the **Workbench**, a window you can drag and resize.

- **CSS inspector (`X`)** — click an element for its box model, the rules that match it (with struck-through overridden declarations) and computed styles. Edit a value and press `Enter`; untick to switch a declaration off.
- **DOM explorer (`Z`)** — expand the tree, search by selector or text, edit attributes, hide or delete nodes.
- **Design intelligence (`D`)** — run the audit; click a finding to jump to the element. Copy the extracted tokens as CSS variables.
- **Accessibility lab** — toggle tab-order, heading, landmark and alt-text overlays; simulate protanopia, deuteranopia, tritanopia, no colour, low vision.
- **Color picker** — *From screen* uses Chrome’s EyeDropper; *From element* reads text and background colours. Saved colours go to **Collections**.
- **Font finder** — hover text to see the font that really renders; click to save it.
- **Pixel ruler** — hover for size; click one element, then hover another to see the gaps.
- **Page lab** — freeze motion, outline every element, grayscale, clean view (hides fixed and sticky bars), column grid.
- **Performance & audit (`P`)**, **SEO & content**, **Asset collector**, **Storage inspector**, **CSS variables**, **Event listeners**, **Text swap**, **JS snippets (`W`)** and **Responsive preview (`R`)** — each has a short hint inside its window.

![Design Intelligence audit](img/wb_design.webp)

## Capture and export

**Actions → Export image** has four modes: *Visible*, *Full page* (scrolls and stitches — keep the tab open), *Element* (click one) and *Region* (drag). Choose PNG, JPG or WebP, quality, size and an optional browser frame. **Save as PDF** opens the print dialog.

## Sessions, kits and rules

- **Autosave** keeps your edits per page. Next visit, the panel offers **Restore** or **Discard**.
- **Export session** saves your edits in the extension or downloads a `.morphix` file. **Import session** merges it in or replaces the page’s edits. A file saved for another site must be opened on that site.
- **Style kits** store tool settings (colours, widths, fonts, blur) under a name.
- **Auto-replay rules** save hide and style edits for *this page* or the *whole site*. To replay them automatically you must allow the site in Dashboard → Security (or *Site restore* in the popup).

## Popup features

The toolbar popup has **Start editing**, **Website customization** (apply a saved look), **Website theme** (original, light, dark or system), an **Ad blocker** switch (54 rule collections) and **Site restore**.

## Keyboard shortcuts

| Keys | Action |
|---|---|
| `Alt+Shift+M` | Open Morphix on the current tab |
| `Ctrl+K` | Command palette |
| `B` `G` `T` `L` `V` `H` `S` `J` `E` `C` `A` `N` `U` | Tools: brush, fill, live text, layers, select, hide, focus, emoji, eraser, style, arrow, text overlay, shapes |
| `Q` `I` `F` `M` `O` `K` | Privacy shield, images, blur, layout mover, notes, sticky pad |
| `X` `Z` `D` `P` `W` `R` | CSS inspector, DOM explorer, design audit, performance, snippets, responsive |
| `Y` | Edit history |
| `Esc` | Leave the current tool |
| `Ctrl+Z` / `Ctrl+Y` | Undo / redo |
| `Ctrl+Click`, drag on empty space | Add to selection, lasso |
| `Del`, arrows, `Alt` | Delete, nudge (`Shift` = faster), no snapping |
| `Ctrl+C / X / V / D / A` | Copy, cut, paste, duplicate, select all |
| `?` | Shortcut sheet |

## Recipes

**Annotate a screenshot.** Open the page → Arrow marker and Text overlay to point things out → Export image (Full page, optional browser frame).

**Redact before sharing.** Privacy shield → Apply → Privacy blur for names and anything else → Export image.

**Check a page’s accessibility.** Design intelligence → Run audit → click each finding → Accessibility lab for tab order and colour-blindness simulation.

**Grab a brand’s colours and fonts.** Color picker → From screen; Font finder → click headings; open Collections → Copy as CSS variables.

**Compare breakpoints.** Responsive preview → choose devices → Open previews. Media queries respond as on those screens.

**Make a clean mock-up.** Text swap to replace names and prices; Page lab → Clean view; Export image with the browser frame.

## Troubleshooting

- **The panel does not appear.** Click the Morphix icon on the tab and press *Start editing*. Browser pages (`chrome://`), the Web Store and PDFs cannot be edited.
- **The side panel says “Connect to this page”.** Start from the popup, or press *Connect* and allow access to this site.
- **Full-page capture has repeated headers or gaps.** Fixed bars are hidden after the first slice; very long pages are capped at 16,000 px. Use *Clean view* first.
- **EyeDropper is missing.** Use *From element*; the EyeDropper API needs a recent Chrome.
- **Snippets will not run.** Turn on *Allow user scripts* for Morphix in `chrome://extensions` (Chrome 135+), or use DevTools → Morphix.
- **Some CSS rules are missing in the inspector.** Cross-origin stylesheets cannot be read by extensions.
- **An edit disappeared.** A site’s own scripts may re-render the element. Use Autosave’s *Restore*, or re-apply a session.
- **Still stuck?** See [Support](support.html) or open an issue.
'''

def guide():
    body, toc = md(GUIDE.replace('__REPO__', REPO), '')
    return body, toc

def support():
    ts = [('The panel does not appear', 'Click the Morphix toolbar icon on the tab and press <b>Start editing</b>. Pages like <code>chrome://</code>, the Chrome Web Store and PDF viewers cannot be edited.'),
          ('Close Studio', '<b>Close Studio</b> hides the dock, the Workbench and the side panel. Reopen from the toolbar icon or <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>.'),
          ('My edits vanished after reload', 'Edits are visual and live in the tab. Morphix autosaves and offers <b>Restore</b> next time you open the page; use <b>Export session</b> or an <b>Auto-replay rule</b> to keep them deliberately.'),
          ('Full-page capture looks wrong', 'Use <b>Page lab → Clean view</b> first, keep the tab in the foreground, and note that pages are capped at 16,000 px tall.')]
    body = '<section class="page-head"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Support</div><h1>Support &amp; FAQ</h1><p class="lead">Quick answers first; the guide and the issue tracker cover the rest.</p></div></section>'
    body += f'<section class="s"><div class="wrap" style="max-width:860px"><h2>Frequently asked questions</h2>{faq_html(FAQ)}<h2 style="margin-top:50px">Troubleshooting</h2>{faq_html(ts)}'
    body += f'<h2 style="margin-top:50px">Get help or report a problem</h2><div class="grid"><div class="card"><h3>Read the guide</h3><p><a href="guide.html">Step-by-step instructions, recipes and shortcuts.</a></p></div><div class="card"><h3>Report a bug</h3><p><a data-repo data-path="/issues/new/choose" href="{REPO}/issues/new/choose">Open an issue</a> with your Chrome version, steps and what you expected. Never paste private data.</p></div><div class="card"><h3>Security issue?</h3><p>Please report it privately: see the <a href="security.html">Security policy</a>.</p></div></div></div></section>'
    return body

def licenses():
    lic = (ROOT / 'LICENSE').read_text()
    body = '<section class="page-head"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Licenses</div><h1>Licenses &amp; third-party notices</h1></div></section>'
    body += f'<section class="s"><div class="wrap prose" style="max-width:860px"><h2>Morphix Studio</h2><p>Morphix Studio is released under the MIT licence.</p><pre><code>{html.escape(lic)}</code></pre><h2>Bundled filter lists</h2><p>The ad and tracker blocker ships 54 static rule collections derived from open filter lists. Each keeps its own licence; the licence texts and sources are included in the extension package under <code>third-party/</code>.</p><p><a data-repo data-path="/tree/main/extension/third-party" href="{REPO}/tree/main/extension/third-party">Browse the third-party notices on GitHub →</a></p><h2>Trademarks</h2><p>Chrome and Chromium are trademarks of Google LLC. Morphix Studio is not affiliated with or endorsed by Google.</p></div></section>'
    return body

def not_found():
    return '<section class="s"><div class="wrap center" style="padding:80px 0"><h1>Page not found</h1><p class="lead" style="margin:0 auto 24px">That page does not exist — it may have moved.</p><a class="btn p" href="index.html">Back to home</a></div></section>'

def md_page(src, title, desc, path, root='', active='', docs=False, lead=None):
    text = (ROOT / src).read_text()
    body, toc = md(text, root)
    side = ''
    if docs:
        items = [('docs/index.html', 'Overview'), ('docs/architecture.html', 'Architecture'), ('docs/permissions.html', 'Permissions'), ('docs/file-formats.html', 'File formats'), ('docs/testing.html', 'Testing'), ('docs/releasing.html', 'Releasing'), ('contributing.html', 'Contributing'), ('security.html', 'Security'), ('privacy.html', 'Privacy')]
        side = '<nav class="side" aria-label="Documentation"><b>Documentation</b>%s</nav>' % ''.join('<a href="%s%s"%s>%s</a>' % (root, h, ' aria-current="page"' if h == path else '', t) for h, t in items)
    return page(path, title, desc, body, root, active, toc, sidebar=side)

def docs_index():
    cards = [('docs/architecture.html', 'Architecture', 'Modules, injection model, messaging and storage keys.'), ('docs/permissions.html', 'Permissions', 'Why each permission exists and when it is used.'), ('docs/file-formats.html', 'File formats', 'The .morphix session, backup and snippet files.'), ('docs/testing.html', 'Testing', 'Automated checks and the manual browser checklist.'), ('docs/releasing.html', 'Releasing', 'Versioning, tagging and publishing.'), ('contributing.html', 'Contributing', 'Ground rules and how to send a pull request.'), ('security.html', 'Security', 'Security model and private vulnerability reporting.'), ('privacy.html', 'Privacy Policy', 'What is stored, what is not, and what leaves your device.')]
    g = ''.join(f'<a class="card" href="{h[5:] if h.startswith("docs/") else "../" + h}" style="text-decoration:none;color:inherit"><h3>{t}</h3><p>{d}</p></a>' for h, t, d in cards)
    body = f'''<section class="page-head"><div class="wrap"><div class="crumbs"><a href="../index.html">Home</a> / Docs</div><h1>Documentation</h1><p class="lead">For users who want details and developers who want to contribute.</p></div></section>
<section class="s"><div class="wrap"><div class="grid">{g}</div>
<div class="tablewrap" style="margin-top:34px"><table><thead><tr><th>At a glance</th><th></th></tr></thead><tbody><tr><td>Platform</td><td>Chrome 122+, Manifest V3, plain JavaScript (no bundler)</td></tr><tr><td>Version</td><td>{VERSION}</td></tr><tr><td>Data</td><td>Local only — no servers, accounts or analytics</td></tr><tr><td>Source &amp; issues</td><td><a data-repo href="{REPO}">GitHub repository</a></td></tr><tr><td>Licence</td><td>MIT</td></tr></tbody></table></div></div></section>'''
    return body

# ------------------------------------------------------------------ build
def write(rel, content):
    p = SITE / rel; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(content, encoding='utf-8')

def build():
    SITE.mkdir(exist_ok=True)
    (SITE / 'assets' / 'css').mkdir(parents=True, exist_ok=True); (SITE / 'assets' / 'js').mkdir(parents=True, exist_ok=True); (SITE / 'assets' / 'img').mkdir(parents=True, exist_ok=True)
    write('assets/css/site.css', CSS.strip() + '\n'); write('assets/js/site.js', JS)
    for n in ('icon32', 'icon48', 'icon128'):
        src = ROOT / 'extension' / 'icons' / (n + '.png')
        if src.exists(): shutil.copyfile(src, SITE / 'assets' / 'img' / (n + '.png'))
    write('index.html', page('index.html', 'Morphix Studio — edit, annotate, inspect and capture any web page', 'A free, open-source Chrome extension to edit, annotate, inspect and capture any web page. Private by design: no account, no analytics, nothing uploaded.', index(), '', ''))
    write('features.html', page('features.html', 'Features — Morphix Studio', 'Every tool in Morphix Studio: editing, privacy, inspection, accessibility, capture, sessions and rules.', features(), '', 'features.html'))
    gb, gt = guide(); write('guide.html', page('guide.html', 'Guide — Morphix Studio', 'Install Morphix Studio and learn every tool: editing, privacy, the Lab, capture, sessions, shortcuts and recipes.', gb, '', 'guide.html', gt))
    write('support.html', page('support.html', 'Support & FAQ — Morphix Studio', 'Answers, troubleshooting and how to report a problem with Morphix Studio.', support(), '', 'support.html'))
    write('licenses.html', page('licenses.html', 'Licenses — Morphix Studio', 'Morphix Studio is MIT licensed. Third-party filter lists keep their own licences.', licenses(), '', ''))
    write('privacy.html', md_page('PRIVACY.md', 'Privacy Policy — Morphix Studio', 'How Morphix Studio handles data: everything stays on your device. No accounts, analytics or servers.', 'privacy.html', '', 'privacy.html', True))
    write('security.html', md_page('SECURITY.md', 'Security — Morphix Studio', 'Security model and how to report a vulnerability privately.', 'security.html', '', '', True))
    write('changelog.html', md_page('CHANGELOG.md', 'Changelog — Morphix Studio', 'Release notes for Morphix Studio.', 'changelog.html', '', '', False))
    write('contributing.html', md_page('CONTRIBUTING.md', 'Contributing — Morphix Studio', 'How to contribute to Morphix Studio.', 'contributing.html', '', '', True))
    write('docs/index.html', page('docs/index.html', 'Documentation — Morphix Studio', 'Architecture, permissions, file formats, testing and releasing.', docs_index(), '../', 'docs/index.html'))
    for src, rel, t, d in [('docs/ARCHITECTURE.md', 'docs/architecture.html', 'Architecture', 'Modules, injection model, messaging and storage.'), ('docs/PERMISSIONS.md', 'docs/permissions.html', 'Permissions', 'Why each permission is needed.'), ('docs/FILE-FORMATS.md', 'docs/file-formats.html', 'File formats', 'Session, backup and snippet file formats.'), ('docs/TESTING.md', 'docs/testing.html', 'Testing', 'Automated tests and the manual checklist.'), ('docs/RELEASING.md', 'docs/releasing.html', 'Releasing', 'How to cut a release.')]:
        write(rel, md_page(src, t + ' — Morphix Studio docs', d, rel, '../', 'docs/index.html', True))
    write('404.html', page('404.html', 'Page not found — Morphix Studio', 'Page not found', not_found(), ''))
    pages = ['index.html', 'features.html', 'guide.html', 'docs/index.html', 'docs/architecture.html', 'docs/permissions.html', 'docs/file-formats.html', 'docs/testing.html', 'docs/releasing.html', 'privacy.html', 'security.html', 'changelog.html', 'contributing.html', 'support.html', 'licenses.html']
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s</urlset>\n' % ''.join('  <url><loc>%s%s</loc></url>\n' % (BASE, p) for p in pages))
    write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: %ssitemap.xml\n' % BASE); write('.nojekyll', '')
    print('built %d pages' % (len(pages) + 1))

if __name__ == '__main__':
    build()
