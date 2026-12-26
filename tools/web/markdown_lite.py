import html, os, re
def slug(t): return re.sub(r'[^a-z0-9]+', '-', re.sub(r'<[^>]+>', '', t).lower()).strip('-')

def fix_link(href, root):
    if re.match(r'^(https?:|mailto:|#)', href) or re.fullmatch(r'[a-z0-9-]+[.]html(#[a-z0-9-]+)?',href): return href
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

