"""Check local URLs and anchors, plus the published runtime ZIP. Standard library only."""
import hashlib, re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
from zipfile import ZipFile
root = Path(__file__).resolve().parents[1]
site = root / 'docs'
links, ids = [], {}
class Parse(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if 'id' in attributes:
            ids[self.page].add(attributes['id'])
        for attr in ['href', 'src']:
            if attributes.get(attr):
                links.append((self.page, attributes[attr]))
for f in sorted(site.glob('*.html')):
    source = f.read_text(encoding='utf-8')
    assert 'YOUR-USERNAME' not in source, f
    ids[f] = set()
    parser = Parse()
    parser.page = f
    parser.feed(source)
for css in site.rglob('*.css'):
    for path in re.findall(r'url\(([^)]+)\)', css.read_text()):
        links.append((css, path.strip(chr(34)+chr(39))))
for page, href in links:
    url = urlsplit(href)
    if url.scheme or url.netloc:
        continue
    target = (page.parent / unquote(url.path)).resolve() if url.path else page
    assert target.is_relative_to(site) and target.is_file(), (page, href)
    if url.fragment and target in ids:
        assert unquote(url.fragment) in ids[target], (page,href)
files = list((site/'downloads').glob('*Extension.zip'))
assert len(files)==1
archive = files[0]
assert hashlib.sha256(archive.read_bytes()).hexdigest() in (site/'install.html').read_text()
with ZipFile(archive) as z:
    assert z.testzip() is None and 'manifest.json' in z.namelist()
    ext = root / 'extension'
    assert set(z.namelist()) == {p.relative_to(ext).as_posix() for p in ext.rglob('*') if p.is_file() and p.name not in {'.DS_Store','Thumbs.db'}}
    for name in z.namelist():
        assert z.read(name)==(ext/name).read_bytes(), name
print(f'{len(ids)} HTML files, {len(links)} references and {len(z.namelist())} packaged files checked.')
