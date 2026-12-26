/* Morphix Studio — Workbench part 3: Accessibility lab, Asset collector, SEO & content, Storage inspector,
   Text swap (find & replace) and Collections. Page-derived strings are inserted with textContent only. */
(() => {
'use strict';
const WB = window.__morphixBench; if (!WB || WB.lab || !window.__morphixLabApi) return; WB.lab = true;
const {register, ctx} = WB; const {el, label, trunc, copy, bus, api, ours, hl} = ctx, S = api.S, LA = window.__morphixLabApi;
const btn = (t, f, cls = 'btn', extra = {}) => el('button', {class: cls, text: t, onclick: f, ...extra});
const visible = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none'; };
const abs = e => { const r = e.getBoundingClientRect(); return {x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height}; };

/* overlay layer for accessibility badges (document coordinates, never intercepts the pointer) */
const ov = document.createElement('div'); ov.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:5'; api.uic.append(ov);
const bs = document.createElement('style'); bs.textContent = '.ab{position:absolute;padding:0 5px;border-radius:9px;font:700 11px/16px system-ui,sans-serif;color:#fff;background:#4f46e5;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.4);pointer-events:none}.ab.g{background:#16a34a}.ab.r{background:#dc2626}.ab.y{background:#6b7280}.ab.o{background:#d97706}'; api.layer.append(bs);
const badge = (e, text, cls = '') => { const b = document.createElement('div'); b.className = 'ab ' + cls; b.textContent = text; const a = abs(e); b.style.left = Math.max(0, a.x - 2) + 'px'; b.style.top = Math.max(0, a.y - 8) + 'px'; ov.append(b); };
const A11Y = {tab: false, head: false, land: false, alt: false};
function drawA11y() {
  ov.textContent = ''; const out = {tab: 0, head: 0, land: 0, noalt: 0, alt: 0};
  if (A11Y.tab) { const f = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex],[contenteditable=true]')].filter(e => !ours(e) && !e.disabled && visible(e) && (e.tabIndex >= 0)); const pos = f.filter(e => e.tabIndex > 0).sort((a, b) => a.tabIndex - b.tabIndex), zero = f.filter(e => e.tabIndex === 0); [...pos, ...zero].slice(0, 400).forEach((e, i) => { badge(e, String(i + 1), e.tabIndex > 0 ? 'o' : ''); out.tab++; }); }
  if (A11Y.head) document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]').forEach(e => { if (ours(e) || !visible(e)) return; badge(e, (e.tagName.startsWith('H') && e.tagName.length === 2 ? e.tagName : 'H' + (e.getAttribute('aria-level') || '?')) + ' ' + trunc(e.textContent.trim(), 18), 'g'); out.head++; });
  if (A11Y.land) document.querySelectorAll('header,nav,main,aside,footer,form[aria-label],section[aria-label],[role=banner],[role=navigation],[role=main],[role=complementary],[role=contentinfo],[role=search],[role=region]').forEach(e => { if (ours(e) || !visible(e)) return; badge(e, e.getAttribute('role') || ({HEADER: 'banner', NAV: 'navigation', MAIN: 'main', ASIDE: 'complementary', FOOTER: 'contentinfo', FORM: 'form', SECTION: 'region'})[e.tagName] || e.tagName.toLowerCase(), ''); out.land++; });
  if (A11Y.alt) document.querySelectorAll('img').forEach(e => { if (ours(e) || !visible(e)) return; const a = e.getAttribute('alt'); if (a === null) { badge(e, 'no alt', 'r'); out.noalt++; } else if (a.trim() === '') badge(e, 'decorative', 'y'); else { badge(e, 'alt: ' + trunc(a, 24), 'g'); out.alt++; } });
  return out;
}
let a11yTimer = 0; const redraw = () => { cancelAnimationFrame(a11yTimer); a11yTimer = requestAnimationFrame(() => { if (Object.values(A11Y).some(Boolean)) drawA11y(); }); }; addEventListener('resize', redraw);
const VISIONS = [['none', 'Normal'], ['protanopia', 'Protanopia'], ['deuteranopia', 'Deuteranopia'], ['tritanopia', 'Tritanopia'], ['achromatopsia', 'No colour'], ['blur', 'Low vision'], ['lowcontrast', 'Low contrast']];
const clearBadges=()=>{Object.keys(A11Y).forEach(k=>A11Y[k]=false);ov.replaceChildren();};
api.endTools.push(clearBadges);
api.resetViews.a11y=()=>{clearBadges();api.handle('labSet',{k:'vision',v:'none'});};
register('a11y', {title: 'A11y', long: 'Accessibility Lab',
  build(b) {
    const sum = el('div', {class: 'mut', style: 'margin:6px 0'}); const chips = el('div', {class: 'chips'});
    const paint = () => { chips.textContent = ''; [['tab', 'Tab order'], ['head', 'Headings'], ['land', 'Landmarks'], ['alt', 'Image alt text']].forEach(([k, t]) => chips.append(el('button', {class: 'chip', 'aria-pressed': String(A11Y[k]), text: t, onclick: () => { A11Y[k] = !A11Y[k]; const o = drawA11y(); sum.textContent = `${o.tab} focusable · ${o.head} headings · ${o.land} landmarks · ${o.noalt} images missing alt`; paint(); }}))); };
    const vis = el('div', {class: 'chips'}); const paintV = () => { vis.textContent = ''; VISIONS.forEach(([k, t]) => vis.append(el('button', {class: 'chip', 'aria-pressed': String(S.lab.vision === k), text: t, onclick: () => { api.handle('labSet', {k: 'vision', v: k}); paintV(); }}))); };
    b.append(el('div', {class: 'card'}, el('h4', {text: 'Overlays'}), chips, sum, el('div', {class: 'row', style: 'margin-top:8px'}, btn('Refresh', () => { const o = drawA11y(); sum.textContent = `${o.tab} focusable · ${o.head} headings · ${o.land} landmarks · ${o.noalt} images missing alt`; }), btn('Clear overlays', () => { Object.keys(A11Y).forEach(k => A11Y[k] = false); drawA11y(); paint(); sum.textContent = ''; })),
      el('p', {class: 'mut', text: 'Orange numbers are positive tabindex values — they jump the natural order and are best avoided.'})),
      el('div', {class: 'card'}, el('h4', {text: 'Vision simulation'}), vis, el('p', {class: 'mut', style: 'margin:8px 0 0', text: 'Applies a filter to the whole page. It is a quick approximation, not a medical simulation, and is removed when you choose Normal.'})),
      el('div', {class: 'card'}, el('h4', {text: 'Keyboard test'}), el('p', {class: 'mut', text: 'Turn on Tab order, then press Tab on the page: the focus ring should follow the numbers without getting stuck.'})));
    paint(); paintV();
  }});

/* ---------- assets ---------- */
function gatherAssets() {
  const sizes = new Map(performance.getEntriesByType('resource').map(r => [r.name, r.encodedBodySize || r.transferSize || 0])), out = [], seen = new Set();
  const add = (url, kind, extra = {}) => { if (!url || seen.has(kind + url) || !/^(https?:|data:image\/)/i.test(url)) return; seen.add(kind + url); out.push({url, kind, size: sizes.get(url) || 0, ...extra}); };
  document.querySelectorAll('img').forEach(i => { if (!ours(i)) add(i.currentSrc || i.src, 'Images', {dim: `${i.naturalWidth}×${i.naturalHeight}`, alt: i.getAttribute('alt')}); });
  document.querySelectorAll('picture source[srcset],video[poster]').forEach(s => { const u = (s.getAttribute('srcset') || s.getAttribute('poster') || '').split(',')[0].trim().split(' ')[0]; try { add(new URL(u, location.href).href, 'Images'); } catch (e) {} });
  document.querySelectorAll('link[rel~=icon],link[rel=apple-touch-icon]').forEach(l => add(l.href, 'Icons'));
  let n = 0; for (const e of document.body.querySelectorAll('*')) { if (++n > 2500) break; if (ours(e)) continue; const bg = getComputedStyle(e).backgroundImage; if (bg && bg !== 'none') for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) { try { add(new URL(m[1], location.href).href, 'Backgrounds'); } catch (er) {} } }
  performance.getEntriesByType('resource').forEach(r => { if (/\.(woff2?|ttf|otf)(\?|$)/i.test(r.name)) add(r.name, 'Fonts'); });
  const svgs = [...document.querySelectorAll('svg')].filter(s => !ours(s) && s.id !== 'morphix-studio-svgdefs').length; return {items: out, svgs};
}
register('assets', {title: 'Assets', long: 'Asset Collector',
  build(b) {
    let kind = 'Images'; const list = el('div', {}), chips = el('div', {class: 'chips', style: 'margin-bottom:8px'}); const data = gatherAssets();
    const kinds = ['Images', 'Backgrounds', 'Icons', 'Fonts']; const draw = () => { chips.textContent = ''; kinds.forEach(k => chips.append(el('button', {class: 'chip', 'aria-pressed': String(kind === k), text: `${k} (${data.items.filter(i => i.kind === k).length})`, onclick: () => { kind = k; draw(); }})));
      list.textContent = ''; const rows = data.items.filter(i => i.kind === kind); if (!rows.length) list.append(el('p', {class: 'mut', text: 'None found.'}));
      rows.slice(0, 120).forEach(i => { const th = i.kind === 'Fonts' ? el('div', {class: 'tok', style: 'width:44px;height:44px;display:grid;place-items:center', text: 'Aa'}) : el('img', {src: i.url, alt: '', loading: 'lazy', style: 'width:44px;height:44px;object-fit:contain;background:repeating-conic-gradient(#8883 0 25%,transparent 0 50%) 0 0/10px 10px;border-radius:6px'});
        list.append(el('div', {class: 'issue', style: 'cursor:default;align-items:center'}, th, el('div', {class: 't'}, trunc(i.url.replace(/^https?:\/\//, ''), 46), el('small', {text: [i.dim, i.size ? Math.round(i.size / 1024) + ' KB' : '', i.alt === '' ? 'decorative' : i.alt === null ? 'no alt' : ''].filter(Boolean).join(' · ')})), btn('Copy', e => { e.target.textContent = copy(i.url) ? 'Copied' : 'Failed'; }), el('a', {href: i.url, target: '_blank', rel: 'noopener noreferrer', class: 'btn', text: 'Open', style: 'text-decoration:none'}))); }); if (rows.length > 120) list.append(el('p', {class: 'mut', text: `+${rows.length - 120} more — use Copy all.`})); };
    b.append(el('div', {class: 'row'}, btn('Copy all URLs', e => { e.target.textContent = copy(data.items.filter(i => i.kind === kind).map(i => i.url).join('\n')) ? 'Copied' : 'Failed'; }), el('span', {class: 'mut', text: `${data.svgs} inline SVG element(s) on this page`})), chips, list); draw();
  }});

/* ---------- SEO & content ---------- */
const STOP = new Set('the a an and or but if then of to in on at by for with from as is are was were be been it its this that these those not no yes you your we our they their he she his her i me my do does did have has had will would can could should may might so than too very just about into over after before also more most some such only own same other what which who whom when where why how all any both each few many much one two there here out up down off again further once'.split(' '));
const syl = w => { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (!w) return 0; if (w.length <= 3) return 1; const m = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '').match(/[aeiouy]{1,2}/g); return Math.max(1, m ? m.length : 1); };
function readText() { return (document.body.innerText || '').replace(/\s+/g, ' ').trim(); }
register('seo', {title: 'SEO', long: 'SEO & Content Insights',
  build(b) {
    const meta = n => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content?.trim() || '';
    const rowsT = (pairs) => el('table', {}, el('tbody', {}, pairs.map(([k, v, w]) => el('tr', {}, el('td', {text: k, style: 'width:34%;color:var(--mut)'}), el('td', {class: w || '', text: v || '—'})))));
    const t = document.title.trim(), d = meta('description'), can = document.querySelector('link[rel=canonical]')?.href || '', robots = meta('robots');
    b.append(el('div', {class: 'card'}, el('h4', {text: 'Basics'}), rowsT([['Title', t ? `${t} (${t.length})` : '', t.length < 10 || t.length > 70 ? 'warn' : 'ok'], ['Description', d ? `${trunc(d, 120)} (${d.length})` : '', d ? (d.length < 50 || d.length > 170 ? 'warn' : 'ok') : 'err'], ['Canonical', can], ['Robots', robots], ['Language', document.documentElement.lang], ['Viewport', meta('viewport')], ['Charset', document.characterSet], ['Hreflang', [...document.querySelectorAll('link[hreflang]')].map(l => l.hreflang).join(', ')]])),
      el('div', {class: 'card'}, el('h4', {text: 'Social tags'}), rowsT([['og:title', meta('og:title')], ['og:description', trunc(meta('og:description'), 100)], ['og:image', trunc(meta('og:image'), 70)], ['og:type', meta('og:type')], ['twitter:card', meta('twitter:card')], ['twitter:title', meta('twitter:title')]])));
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { return {ok: true, v: JSON.parse(s.textContent)}; } catch (e) { return {ok: false, v: s.textContent.slice(0, 200)}; } });
    b.append(el('div', {class: 'card'}, el('h4', {text: `Structured data (${ld.length})`}), ...(ld.length ? ld.map(x => el('div', {style: 'margin-bottom:8px'}, el('div', {class: x.ok ? 'ok' : 'err', text: x.ok ? 'Valid JSON-LD · ' + trunc(String((x.v['@type'] || (Array.isArray(x.v['@graph']) ? 'graph' : '')) || ''), 40) : 'Invalid JSON'}), el('div', {class: 'pre', text: trunc(JSON.stringify(x.v, null, 1), 1500)}))) : [el('p', {class: 'mut', text: 'No JSON-LD blocks found.'})])));
    const text = readText(), words = text.split(/\s+/).filter(Boolean), sents = Math.max(1, (text.match(/[.!?]+(\s|$)/g) || []).length), sy = words.reduce((n, w) => n + syl(w), 0), wc = words.length || 1;
    const flesch = Math.max(0, Math.min(100, 206.835 - 1.015 * (wc / sents) - 84.6 * (sy / wc))), freq = new Map(); words.forEach(w => { w = w.toLowerCase().replace(/[^a-z']/g, ''); if (w.length > 3 && !STOP.has(w)) freq.set(w, (freq.get(w) || 0) + 1); });
    const top = [...freq.entries()].sort((a, c) => c[1] - a[1]).slice(0, 12);
    const links = [...document.querySelectorAll('a[href]')].filter(a => !ours(a)), ext = links.filter(a => a.host && a.host !== location.host), imgs = [...document.images].filter(i => !ours(i));
    b.append(el('div', {class: 'card'}, el('h4', {text: 'Content'}), rowsT([['Words', String(words.length)], ['Reading time', Math.max(1, Math.round(words.length / 200)) + ' min'], ['Readability', `${Math.round(flesch)} / 100 (Flesch, English)`, flesch < 40 ? 'warn' : 'ok'], ['Links', `${links.length} (${ext.length} external, ${links.filter(a => /nofollow/.test(a.rel)).length} nofollow)`], ['Images', `${imgs.length} (${imgs.filter(i => !i.hasAttribute('alt')).length} without alt)`], ['H1 / H2 / H3', ['h1', 'h2', 'h3'].map(h => document.querySelectorAll(h).length).join(' / ')]]),
      el('h4', {style: 'margin-top:10px', text: 'Top keywords'}), el('div', {class: 'chips'}, top.map(([w, n]) => el('span', {class: 'chip', title: (n / wc * 100).toFixed(1) + '% of words', text: `${w} ×${n}`})))));
    const outline = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h => !ours(h)); b.append(el('div', {class: 'card'}, el('h4', {text: 'Heading outline'}), ...(outline.length ? outline.slice(0, 80).map(h => el('div', {class: 'issue', role: 'button', tabindex: '0', onclick: () => { bus.set(h, 'seo'); hl(h); }}, el('span', {class: 'mut mono', style: 'width:22px', text: h.tagName}), el('div', {class: 't', style: `padding-left:${(+h.tagName[1] - 1) * 10}px`, text: trunc(h.textContent.trim(), 70)}))) : [el('p', {class: 'mut', text: 'No headings found.'})])));
  }});

/* ---------- storage ---------- */
register('storage', {title: 'Storage', long: 'Storage Inspector',
  build(b) {
    let area = 'local'; const list = el('div', {}), chips = el('div', {class: 'chips', style: 'margin-bottom:8px'}), msg = el('p', {class: 'mut', role: 'status'});
    const store = () => area === 'local' ? localStorage : sessionStorage;
    const read = () => { try { if (area === 'cookies') return document.cookie ? document.cookie.split('; ').map(c => { const i = c.indexOf('='); return [decodeURIComponent(c.slice(0, i)), decodeURIComponent(c.slice(i + 1))]; }) : []; const s = store(); return Object.keys(s).map(k => [k, s.getItem(k)]); } catch (e) { msg.textContent = 'Storage is blocked on this page: ' + e.message; return []; } };
    const write = (k, v) => { if (area === 'cookies') document.cookie = `${encodeURIComponent(k)}=${encodeURIComponent(v)}; path=/; SameSite=Lax`; else store().setItem(k, v); };
    const del = k => { if (area === 'cookies') document.cookie = `${encodeURIComponent(k)}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`; else store().removeItem(k); };
    const draw = () => { chips.textContent = ''; [['local', 'localStorage'], ['session', 'sessionStorage'], ['cookies', 'Cookies']].forEach(([k, t]) => chips.append(el('button', {class: 'chip', 'aria-pressed': String(area === k), text: t, onclick: () => { area = k; msg.textContent = ''; draw(); }})));
      list.textContent = ''; const rows = read(); const bytes = rows.reduce((n, [k, v]) => n + k.length + String(v).length, 0); msg.textContent = msg.textContent.startsWith('Storage is blocked') ? msg.textContent : `${rows.length} item(s) · about ${bytes.toLocaleString()} characters${area === 'cookies' ? ' · HttpOnly cookies are not visible to extensions' : ''}`;
      rows.slice(0, 300).forEach(([k, v]) => { const inp = el('input', {class: 'mono', value: v, 'aria-label': 'Value of ' + k, style: 'flex:1', onchange: e => { try { write(k, e.target.value); msg.textContent = 'Updated ' + k; } catch (er) { msg.textContent = er.message; } }});
        list.append(el('div', {class: 'decl'}, el('span', {class: 'mono', style: 'width:34%;color:#8cb4ff;overflow:hidden;text-overflow:ellipsis', title: k, text: k}), inp, el('button', {text: '✕', 'aria-label': 'Delete ' + k, onclick: () => { del(k); draw(); }}))); }); if (!rows.length) list.append(el('p', {class: 'mut', text: 'Empty.'})); };
    const nk = el('input', {class: 'mono', placeholder: 'key', 'aria-label': 'New key', style: 'width:34%'}), nv = el('input', {class: 'mono', placeholder: 'value', 'aria-label': 'New value', style: 'flex:1'}); let armed = false; const clr = btn('Clear this area', () => { if (!armed) { armed = true; clr.textContent = 'Click again to confirm'; setTimeout(() => { armed = false; clr.textContent = 'Clear this area'; }, 3500); return; } armed = false; clr.textContent = 'Clear this area'; read().forEach(([k]) => del(k)); draw(); });
    b.append(chips, msg, list, el('div', {class: 'card'}, el('h4', {text: 'Add item'}), el('div', {class: 'row', style: 'margin:0'}, nk, nv, btn('Set', () => { if (!nk.value) return; try { write(nk.value, nv.value); nk.value = nv.value = ''; draw(); } catch (e) { msg.textContent = e.message; } }, 'btn p'))), el('div', {class: 'row'}, btn('Copy as JSON', e => { e.target.textContent = copy(JSON.stringify(Object.fromEntries(read()), null, 2)) ? 'Copied' : 'Failed'; }), clr), el('p', {class: 'warnbox', text: 'Changing storage can sign you out or break a site. Edits apply to this page only and are not undoable.'})); draw();
  }});

/* ---------- text swap (find & replace) ---------- */
register('swap', {title: 'Swap', long: 'Text Swap',
  build(b) {
    const f = el('input', {placeholder: 'Find', 'aria-label': 'Find', style: 'width:100%'}), r = el('input', {placeholder: 'Replace with', 'aria-label': 'Replace with', style: 'width:100%;margin-top:6px'}); const opt = {cs: false, word: false, re: false}; const info = el('p', {class: 'mut', role: 'status'}); const chips = el('div', {class: 'chips', style: 'margin:8px 0'});
    const build = () => { if (!f.value) return null; try { let src = opt.re ? f.value : f.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (opt.word) src = '\\b' + src + '\\b'; return new RegExp(src, opt.cs ? 'g' : 'gi'); } catch (e) { info.textContent = 'Invalid pattern: ' + e.message; return null; } };
    const nodes = () => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode: n => { const p = n.parentElement; return p && !ours(p) && !p.closest('[id^=morphix-studio-]') && !/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName) && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; }}); let n; while ((n = w.nextNode())) out.push(n); return out; };
    const count = () => { const re = build(); if (!re) { if (!f.value) info.textContent = ''; return null; } let hits = 0, nn = 0; for (const n of nodes()) { const m = n.nodeValue.match(re); if (m) { hits += m.length; nn++; } } info.textContent = `${hits} match(es) in ${nn} text block(s)`; return re; };
    const chip = (k, t) => { const c = el('button', {class: 'chip', 'aria-pressed': 'false', text: t, onclick: () => { opt[k] = !opt[k]; c.setAttribute('aria-pressed', String(opt[k])); count(); }}); return c; }; chips.append(chip('cs', 'Match case'), chip('word', 'Whole word'), chip('re', 'Regex'));
    f.addEventListener('input', count);
    b.append(el('div', {class: 'card'}, f, r, chips, info, el('div', {class: 'row'}, btn('Replace all', () => { const re = count(); if (!re) return; const jobs = []; for (const n of nodes()) { const before = n.nodeValue; re.lastIndex = 0; const after = before.replace(re, r.value); if (after !== before) jobs.push([n, before, after]); } if (!jobs.length) { info.textContent = 'Nothing to replace'; return; }
      api.act(`Swap “${trunc(f.value, 20)}” → “${trunc(r.value, 20)}” (${jobs.length})`, () => jobs.forEach(([n, , a]) => { n.nodeValue = a; }), () => jobs.forEach(([n, bf]) => { n.nodeValue = bf; })); info.textContent = `Replaced in ${jobs.length} text block(s). Ctrl+Z undoes it.`; }, 'btn p'))),
      el('p', {class: 'mut', text: 'Handy for mock-ups and screenshots: swap names, prices or copy on any page. Changes live only in this tab until you reload.'}));
  }});

/* ---------- collections ---------- */
register('collect', {title: 'Collect', long: 'Collections',
  build(b) {
    const out = el('div', {}); const draw = async () => { const c = await LA.collect(); out.textContent = '';
      out.append(el('div', {class: 'card'}, el('h4', {text: `Colours (${c.colors.length})`}), c.colors.length ? el('div', {class: 'grid'}, c.colors.map((x, i) => { const info = LA.colorInfo(x.hex); return el('div', {class: 'tok', style: 'cursor:default;display:flex;gap:4px;align-items:center', title: `${info?.rgb} · ${info?.hsl} · from ${x.page}`}, el('span', {class: 'sw', style: 'background:' + x.hex}), el('button', {text: x.hex, style: 'flex:1;text-align:left', onclick: () => copy(x.hex)}), el('button', {text: '✕', 'aria-label': 'Remove ' + x.hex, onclick: async () => { api.handle('collectRemove', {kind: 'colors', i}); setTimeout(draw, 80); }})); })) : el('p', {class: 'mut', text: 'No colours yet — use the Color picker tool.'})),
        el('div', {class: 'card'}, el('h4', {text: `Fonts (${c.fonts.length})`}), ...(c.fonts.length ? c.fonts.map((x, i) => el('div', {class: 'decl'}, el('span', {style: `flex:1;font-family:${JSON.stringify(x.family)},sans-serif`, text: `${x.family} · ${x.size} · ${x.weight}`}), el('button', {text: 'CSS', title: 'Copy CSS', onclick: () => copy(`font-family: ${x.stack || JSON.stringify(x.family)};\nfont-size: ${x.size};\nfont-weight: ${x.weight};`)}), el('button', {text: '✕', 'aria-label': 'Remove font', onclick: () => { api.handle('collectRemove', {kind: 'fonts', i}); setTimeout(draw, 80); }}))) : [el('p', {class: 'mut', text: 'No fonts yet — use the Font finder tool.'})])),
        el('div', {class: 'row'}, btn('Copy as CSS variables', e => { e.target.textContent = copy(':root {\n' + c.colors.map((x, i) => `  --saved-color-${i + 1}: ${x.hex};`).join('\n') + '\n' + c.fonts.map((x, i) => `  --saved-font-${i + 1}: ${x.stack || JSON.stringify(x.family)};`).join('\n') + '\n}') ? 'Copied' : 'Failed'; }), btn('Copy JSON', e => { e.target.textContent = copy(JSON.stringify(c, null, 2)) ? 'Copied' : 'Failed'; })));
    }; b.append(out); draw();
  }});
})();
