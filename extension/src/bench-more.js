/* Workbench part 2: CSS Variables, Event Listeners, Performance & Audit, JS Snippets, Responsive. */
(() => {
'use strict';
const WB = window.__morphixBench; if (!WB || WB.more) return; WB.more = true;
const {register, ctx} = WB; const {el, label, trunc, copy, parseColor, bus, bench, api, ours, hl} = ctx, S = api.S;
const srcName = sh => sh ? (sh.href ? sh.href.split('/').pop().split('?')[0] || sh.href : '<style>') : 'inline';
const btn = (t, f, cls = 'btn', extra = {}) => el('button', {class: cls, text: t, onclick: f, ...extra});

/* ================= CSS Variables Manager ================= */
function collectVars() {
  const map = new Map(); let blocked = 0;
  const add = (name, val, src) => { if (!map.has(name)) map.set(name, {name, defs: []}); map.get(name).defs.push({val, src}); };
  const visit = (rules, sh) => { for (const r of rules) { if (r.type === 1) { const st = r.style; for (let i = 0; i < st.length; i++) if (st[i].startsWith('--')) add(st[i], st.getPropertyValue(st[i]).trim(), trunc(r.selectorText, 30) + ' · ' + srcName(sh)); }
    else if (r.type === 3 && r.styleSheet) { try { visit(r.styleSheet.cssRules, r.styleSheet); } catch (e) { blocked++; } } else if (r.cssRules) visit(r.cssRules, sh); } };
  for (const sh of document.styleSheets) { if (sh.ownerNode && ours(sh.ownerNode)) continue; try { visit(sh.cssRules, sh); } catch (e) { blocked++; } }
  const hs = document.documentElement.style; for (let i = 0; i < hs.length; i++) if (hs[i].startsWith('--')) add(hs[i], hs.getPropertyValue(hs[i]).trim(), 'html · inline');
  const cs = getComputedStyle(document.documentElement);
  const list = [...map.values()].filter(v => !v.name.startsWith('--mx-')).map(v => ({...v, computed: cs.getPropertyValue(v.name).trim()})); list.sort((a, b) => a.name.localeCompare(b.name));
  return {list, blocked};
}
const isColor = v => { try { return !!v && v.length < 80 && CSS.supports('color', v); } catch (e) { return false; } };
register('vars', {title: 'Vars', long: 'CSS Variables Manager',
  build(b) {
    let q = '', onlyOver = false; const listEl = el('div', {}), meta = el('div', {class: 'mut', style: 'margin:4px 0 8px'});
    const search = el('input', {placeholder: 'Filter variables…', 'aria-label': 'Filter variables', style: 'flex:1', oninput: e => { q = e.target.value.toLowerCase(); draw(); }});
    const chip = el('button', {class: 'chip', 'aria-pressed': 'false', text: 'Changed only', onclick: e => { onlyOver = !onlyOver; e.target.setAttribute('aria-pressed', String(onlyOver)); draw(); }});
    const nn = el('input', {class: 'mono', placeholder: '--new-name', 'aria-label': 'New variable name', style: 'width:42%'}), nv = el('input', {class: 'mono', placeholder: 'value', 'aria-label': 'New variable value', style: 'flex:1'});
    const setVar = (name, value, label) => { const root = document.documentElement, prev = api.snapshot(root, [name]); api.act(label, () => api.setProps(root, {[name]: value || null}), () => api.setProps(root, prev)); };
    b.append(el('div', {class: 'row'}, search, chip), meta, listEl,
      el('div', {class: 'card'}, el('h4', {text: 'Add / override variable'}), el('div', {class: 'row', style: 'margin:0'}, nn, nv, btn('Set', () => { const n = nn.value.trim(), v = nv.value.trim(); if (!/^--[\w-]+$/.test(n) || !v) { meta.textContent = 'Name must look like --my-var and a value is required.'; return; } setVar(n, v, 'Set ' + n); nn.value = nv.value = ''; draw(); }, 'btn p'))),
      el('div', {class: 'row'}, btn('Copy changed as CSS', e => { const m = api.mxProps.get(document.documentElement) || {}; const lines = Object.entries(m).filter(([k]) => k.startsWith('--')).map(([k, v]) => `  ${k}: ${v};`); e.target.textContent = lines.length ? (copy(':root {\n' + lines.join('\n') + '\n}') ? 'Copied ✓' : 'Copy failed') : 'Nothing changed'; }), btn('Copy all as CSS', e => { const {list} = collectVars(); e.target.textContent = copy(':root {\n' + list.map(v => `  ${v.name}: ${v.computed || v.defs[0].val};`).join('\n') + '\n}') ? 'Copied ✓' : 'Copy failed'; }), btn('Reset all changes', () => { const m = api.mxProps.get(document.documentElement) || {}; const names = Object.keys(m).filter(k => k.startsWith('--')); if (!names.length) return; const root = document.documentElement, prev = api.snapshot(root, names); api.act('Reset variables', () => api.setProps(root, Object.fromEntries(names.map(k => [k, null]))), () => api.setProps(root, prev)); draw(); })));
    function draw() {
      listEl.textContent = ''; const {list, blocked} = collectVars(); const over = api.mxProps.get(document.documentElement) || {};
      const shown = list.filter(v => (!q || v.name.toLowerCase().includes(q) || v.computed.toLowerCase().includes(q)) && (!onlyOver || over[v.name] != null)); const extra = Object.keys(over).filter(k => k.startsWith('--') && !k.startsWith('--mx-') && !list.some(v => v.name === k));
      meta.textContent = `${list.length} variable(s) found${blocked ? ` · ${blocked} cross-origin stylesheet(s) unreadable` : ''}`;
      shown.slice(0, 250).forEach(v => { const cur = over[v.name] ?? v.computed ?? ''; const swatch = el('span', {class: 'sw', style: 'flex:none;margin:0;' + (isColor(cur) ? 'background:' + cur : 'visibility:hidden')});
        const inp = el('input', {class: 'mono', value: cur, 'aria-label': 'Value of ' + v.name, style: 'flex:1'});
        const commit = () => { const nv = inp.value.trim(); if (nv === cur) return; setVar(v.name, nv, 'Set ' + v.name); draw(); };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }); inp.addEventListener('change', commit);
        listEl.append(el('div', {class: 'decl', title: v.defs.map(d => d.src).join('\n')}, swatch, el('span', {class: 'mono', style: 'width:38%;color:#8cb4ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: v.name}), inp,
          over[v.name] != null ? el('button', {text: '↺', title: 'Reset', 'aria-label': 'Reset ' + v.name, onclick: () => { setVar(v.name, null, 'Reset ' + v.name); draw(); }}) : null)); });
      extra.forEach(k => listEl.append(el('div', {class: 'decl'}, el('span', {class: 'mono', style: 'width:38%;color:#8cb4ff', text: k}), el('span', {class: 'mono', style: 'flex:1', text: over[k]}), el('button', {text: '↺', 'aria-label': 'Reset ' + k, onclick: () => { setVar(k, null, 'Reset ' + k); draw(); }}))));
      if (!shown.length && !extra.length) listEl.append(el('p', {class: 'mut', text: list.length ? 'No variables match.' : 'This page defines no readable CSS custom properties. You can still add one below.'}));
    }
    draw();
  }});

/* ================= Event Listeners ================= */
const EV = {targets: [], watch: [], log: [], paused: false, uid: 1, redraw: null};
const TYPES = ['click', 'dblclick', 'contextmenu', 'mousedown', 'mouseup', 'mouseover', 'keydown', 'keyup', 'input', 'change', 'submit', 'focus', 'blur', 'scroll', 'wheel', 'touchstart', 'pointerdown', 'resize', 'load'];
const tLabel = t => t === document ? 'document' : t === window ? 'window' : label(t);
function detail(ev) { const o = []; if ('key' in ev && ev.key !== undefined) o.push('key=' + ev.key); if (typeof ev.clientX === 'number' && ev.type !== 'scroll') o.push(`xy=${Math.round(ev.clientX)},${Math.round(ev.clientY)}`);
  if (ev.type === 'input' || ev.type === 'change') { const t = ev.target; if (t && 'value' in t) o.push('value=' + (t.type === 'password' ? '[hidden]' : trunc(t.value, 30))); } return o.join(' '); }
function addWatch(target, types, capture) {
  types.forEach(type => { const fn = ev => { if (EV.paused) return; const src = ev.composedPath ? ev.composedPath()[0] : ev.target; if (src && src.nodeType === 1 && ours(src)) return;
      EV.log.unshift({t: new Date(), type: ev.type, target: tLabel(src || target), detail: detail(ev)}); if (EV.log.length > 300) EV.log.length = 300; EV.redraw && EV.redraw(); };
    target.addEventListener(type, fn, {capture, passive: true}); EV.watch.push({id: EV.uid++, target, type, capture, fn}); });
}
const removeWatch = w => { try { w.target.removeEventListener(w.type, w.fn, {capture: w.capture}); } catch (e) {} EV.watch = EV.watch.filter(x => x !== w); };
api.resetViews.events=()=>{[...EV.watch].forEach(removeWatch);EV.targets=[];EV.log=[];EV.paused=false;};
api.endTools.push(api.resetViews.events);
register('events', {title: 'Events', long: 'Custom Event Listeners',
  leave() { EV.redraw = null; if (S.tool === 'tool:pick') api.setTool(null); },
  build(b) {
    let target = EV.targets[0] || document.body, types = new Set(['click']), capture = false;
    const tl = el('b', {class: 'mono', text: tLabel(target)}); const chips = el('div', {class: 'chips'}); const watchEl = el('div', {}), logEl = el('div', {}), inlineEl = el('div', {});
    const setTarget = t => { target = t; tl.textContent = tLabel(t); };
    const custom = el('input', {class: 'mono', placeholder: 'custom event name', 'aria-label': 'Custom event name', style: 'width:150px'});
    b.append(el('div', {class: 'card'}, el('h4', {text: 'Watch events'}),
      el('div', {class: 'row'}, el('span', {class: 'mut', text: 'Target:'}), tl, btn('⌖ Pick', () => { api.pick(n => { setTarget(n); hl(n); }); }), btn('document', () => setTarget(document)), btn('window', () => setTarget(window)), btn('body', () => setTarget(document.body))),
      chips, el('div', {class: 'row', style: 'margin-top:8px'}, custom, btn('+ add', () => { const v = custom.value.trim(); if (/^[\w:.-]{1,40}$/.test(v)) { types.add(v); drawChips(v); custom.value = ''; } })),
      el('label', {class: 'row'}, el('input', {type: 'checkbox', onchange: e => capture = e.target.checked}), 'Capture phase'),
      btn('Start watching', () => { if (!types.size) return; addWatch(target, [...types], capture); if (!EV.targets.includes(target)) EV.targets.unshift(target); drawWatch(); }, 'btn p')), watchEl,
      el('div', {class: 'card'}, el('h4', {text: 'Event log'}), el('div', {class: 'row'}, btn('Pause', e => { EV.paused = !EV.paused; e.target.textContent = EV.paused ? 'Resume' : 'Pause'; }), btn('Clear', () => { EV.log = []; drawLog(); }), btn('Copy JSON', e => { e.target.textContent = copy(JSON.stringify(EV.log.map(l => ({time: l.t.toISOString(), type: l.type, target: l.target, detail: l.detail})), null, 2)) ? 'Copied ✓' : 'Copy failed'; })), logEl),
      el('div', {class: 'card'}, el('h4', {text: 'Inline handlers on this page'}), btn('Scan', () => scan()), inlineEl));
    function drawChips(extra) { chips.textContent = ''; const all = [...new Set([...TYPES, ...types])]; all.forEach(t => chips.append(el('button', {class: 'chip', 'aria-pressed': String(types.has(t)), text: t, onclick: () => { types.has(t) ? types.delete(t) : types.add(t); drawChips(); }}))); }
    function drawWatch() { watchEl.textContent = ''; if (!EV.watch.length) return; const c = el('div', {class: 'card'}, el('h4', {text: `Active listeners (${EV.watch.length})`}));
      EV.watch.forEach(w => c.append(el('div', {class: 'decl'}, el('span', {class: 'mono', style: 'flex:1;overflow-wrap:anywhere', text: `${w.type} → ${tLabel(w.target)}${w.capture ? ' (capture)' : ''}`}), el('button', {text: '✕', 'aria-label': 'Remove listener', onclick: () => { removeWatch(w); drawWatch(); }}))));
      c.append(btn('Remove all', () => { [...EV.watch].forEach(removeWatch); drawWatch(); })); watchEl.append(c); }
    function drawLog() { logEl.textContent = ''; if (!EV.log.length) { logEl.append(el('p', {class: 'mut', text: 'No events yet. Start watching, then interact with the page.'})); return; }
      const t = el('table', {}, el('thead', {}, el('tr', {}, ['Time', 'Event', 'Target', 'Details'].map(h => el('th', {text: h})))), el('tbody', {}, EV.log.slice(0, 60).map(l => el('tr', {}, el('td', {class: 'mono', text: l.t.toTimeString().slice(0, 8) + '.' + String(l.t.getMilliseconds()).padStart(3, '0')}), el('td', {text: l.type}), el('td', {class: 'mono', text: trunc(l.target, 30)}), el('td', {class: 'mono', text: l.detail})))));
      logEl.append(t); if (EV.log.length > 60) logEl.append(el('p', {class: 'mut', text: `Showing 60 of ${EV.log.length} (copy JSON for all).`})); }
    function scan() { inlineEl.textContent = ''; const found = []; for (const e of document.querySelectorAll('*')) { if (ours(e)) continue; for (const a of e.attributes) if (/^on[a-z]+$/.test(a.name)) found.push({e, ev: a.name.slice(2)}); if (found.length > 400) break; }
      if (!found.length) { inlineEl.append(el('p', {class: 'mut', text: 'No inline on… attributes found. Listeners added with addEventListener cannot be listed by extensions — use “Start watching” to observe them.'})); return; }
      const counts = {}; found.forEach(f => counts[f.ev] = (counts[f.ev] || 0) + 1); inlineEl.append(el('div', {class: 'chips', style: 'margin:6px 0'}, Object.entries(counts).map(([k, n]) => el('span', {class: 'chip', text: `${k} × ${n}`}))));
      found.slice(0, 40).forEach(f => inlineEl.append(el('div', {class: 'issue', role: 'button', tabindex: '0', onclick: () => { bus.set(f.e, 'events'); hl(f.e); }}, el('span', {class: 'dot info'}), el('div', {class: 't'}, 'on' + f.ev, el('small', {text: label(f.e)}))))); }
    let q = 0; EV.redraw = () => { cancelAnimationFrame(q); q = requestAnimationFrame(drawLog); };
    drawChips(); drawWatch(); drawLog();
  }});

/* ================= Performance & Audit ================= */
const rate = (v, g, p) => v == null ? 'none' : v <= g ? 'pass' : v <= p ? 'warn' : 'fail';
const fmtMs = v => v == null ? '—' : v >= 1000 ? (v / 1000).toFixed(2) + ' s' : Math.round(v) + ' ms';
const fmtB = v => !v ? '—' : v > 1048576 ? (v / 1048576).toFixed(2) + ' MB' : Math.round(v / 1024) + ' KB';
const observe = type => new Promise(res => { const arr = []; try { const o = new PerformanceObserver(l => arr.push(...l.getEntries())); o.observe({type, buffered: true}); setTimeout(() => { try { o.disconnect(); } catch (e) {} res(arr); }, 150); } catch (e) { res(null); } });
async function measure() {
  const nav = performance.getEntriesByType('navigation')[0], paint = performance.getEntriesByType('paint'), res = performance.getEntriesByType('resource');
  const [lcpE, clsE, ltE] = await Promise.all([observe('largest-contentful-paint'), observe('layout-shift'), observe('longtask')]);
  const fcp = paint.find(p => p.name === 'first-contentful-paint')?.startTime ?? null, lcp = lcpE && lcpE.length ? lcpE[lcpE.length - 1].startTime : null;
  const cls = clsE ? clsE.filter(e => !e.hadRecentInput).reduce((n, e) => n + e.value, 0) : null, tbt = ltE ? ltE.reduce((n, e) => n + Math.max(0, e.duration - 50), 0) : null;
  const m = {ttfb: nav ? nav.responseStart : null, dcl: nav ? nav.domContentLoadedEventEnd : null, load: nav && nav.loadEventEnd > 0 ? nav.loadEventEnd : null, fcp, lcp, cls, tbt, longTasks: ltE ? ltE.length : null};
  const types = {}, hostsTP = new Set(); let total = nav ? (nav.transferSize || 0) : 0, unknown = 0; const reg = h => h.split('.').slice(-2).join('.'), me = reg(location.hostname);
  res.forEach(r => { const u = (() => { try { return new URL(r.name); } catch (e) { return null; } })(); const ext = u ? (u.pathname.split('.').pop() || '').toLowerCase() : '';
    const k = r.initiatorType === 'img' || /^(png|jpe?g|gif|webp|avif|svg|ico)$/.test(ext) ? 'Images' : r.initiatorType === 'css' && /^(woff2?|ttf|otf)$/.test(ext) || /^(woff2?|ttf|otf)$/.test(ext) ? 'Fonts' : r.initiatorType === 'script' || ext === 'js' || ext === 'mjs' ? 'Scripts' : r.initiatorType === 'link' && ext === 'css' || ext === 'css' ? 'Styles' : r.initiatorType === 'fetch' || r.initiatorType === 'xmlhttprequest' ? 'Fetch/XHR' : 'Other';
    const sz = r.transferSize || r.encodedBodySize || 0; if (!r.transferSize && !r.encodedBodySize) unknown++; const t = types[k] ||= {n: 0, bytes: 0}; t.n++; t.bytes += sz; total += sz; if (u && reg(u.hostname) !== me) hostsTP.add(u.hostname); });
  const slow = res.slice().sort((a, b) => b.duration - a.duration).slice(0, 8).map(r => ({name: r.name, d: r.duration, size: r.transferSize || r.encodedBodySize || 0}));
  const all = document.getElementsByTagName('*'); let depth = 0, n = 0; for (const e of all) { if (n++ > 6000) break; if (ours(e)) continue; let d = 0; for (let p = e; p; p = p.parentElement) d++; if (d > depth) depth = d; }
  const dom = {nodes: all.length, depth, images: document.images.length, scripts: document.scripts.length, styles: document.styleSheets.length, iframes: document.querySelectorAll('iframe').length, inline: document.querySelectorAll('[style]').length, forms: document.forms.length};
  const checks = []; const ck = (st, title, d) => checks.push({st, title, d});
  ck(dom.nodes <= 1500 ? 'pass' : dom.nodes <= 3000 ? 'warn' : 'fail', 'DOM size', `${dom.nodes} elements, depth ${dom.depth}`);
  const noDim = [...document.images].filter(i => !ours(i) && !(i.getAttribute('width') && i.getAttribute('height')) && !i.style.aspectRatio && getComputedStyle(i).aspectRatio === 'auto'); ck(noDim.length ? 'warn' : 'pass', 'Images have explicit size', noDim.length ? `${noDim.length} image(s) without width/height can shift layout` : 'All images declare dimensions');
  const big = [...document.images].filter(i => i.naturalWidth > 600 && i.clientWidth && i.naturalWidth > i.clientWidth * (devicePixelRatio || 1) * 1.6); ck(big.length ? 'warn' : 'pass', 'Image sizes', big.length ? `${big.length} image(s) are much larger than displayed` : 'No oversized images detected');
  const lazy = [...document.images].filter(i => i.getBoundingClientRect().top > innerHeight * 1.5 && i.loading !== 'lazy'); ck(lazy.length ? 'warn' : 'pass', 'Lazy loading', lazy.length ? `${lazy.length} below-the-fold image(s) not lazy-loaded` : 'Below-the-fold images are lazy or none');
  const rb = [...document.head.querySelectorAll('script[src]')].filter(s => !s.async && !s.defer && s.type !== 'module'); ck(rb.length ? 'warn' : 'pass', 'Render-blocking scripts', rb.length ? `${rb.length} script(s) in <head> without async/defer` : 'None in <head>');
  ck(total > 5242880 ? 'fail' : total > 2097152 ? 'warn' : 'pass', 'Page weight', unknown ? `${fmtB(total)} (some cross-origin sizes unavailable)` : fmtB(total));
  const mixed = location.protocol === 'https:' ? res.filter(r => r.name.startsWith('http:')).length : 0; ck(mixed ? 'fail' : 'pass', 'Mixed content', mixed ? `${mixed} insecure (http) resource(s) on an https page` : 'None');
  const dsc = document.querySelector('meta[name=description]')?.content?.trim(); ck(dsc ? 'pass' : 'warn', 'Meta description', dsc ? `${dsc.length} characters` : 'Missing');
  const tt = document.title.trim(); ck(tt.length >= 10 && tt.length <= 70 ? 'pass' : 'warn', 'Title', tt ? `${tt.length} characters` : 'Missing');
  ck(document.documentElement.lang ? 'pass' : 'warn', 'Language', document.documentElement.lang || 'Missing lang attribute'); ck(document.querySelector('meta[name=viewport]') ? 'pass' : 'fail', 'Viewport meta', document.querySelector('meta[name=viewport]') ? 'Present' : 'Missing');
  ck(document.querySelector('link[rel=canonical]') ? 'pass' : 'warn', 'Canonical link', document.querySelector('link[rel=canonical]') ? 'Present' : 'Missing');
  const h1 = document.querySelectorAll('h1').length; ck(h1 === 1 ? 'pass' : 'warn', 'Single <h1>', h1 + ' found');
  const ext = [...document.querySelectorAll('a[target=_blank]')].filter(a => !/noopener|noreferrer/.test(a.rel) && a.host && a.host !== location.host); ck(ext.length ? 'warn' : 'pass', 'Safe external links', ext.length ? `${ext.length} target=_blank link(s) without rel=noopener` : 'OK');
  const noAlt = [...document.images].filter(i => !i.hasAttribute('alt')).length; ck(noAlt ? 'warn' : 'pass', 'Image alt text', noAlt ? `${noAlt} image(s) without alt` : 'All images have alt');
  const vit = [['LCP', m.lcp, rate(m.lcp, 2500, 4000)], ['CLS', m.cls, rate(m.cls, 0.1, 0.25)], ['FCP', m.fcp, rate(m.fcp, 1800, 3000)], ['TTFB', m.ttfb, rate(m.ttfb, 800, 1800)], ['TBT', m.tbt, rate(m.tbt, 200, 600)]];
  const bad = vit.filter(v => v[2] === 'fail').length + checks.filter(c => c.st === 'fail').length, warn = vit.filter(v => v[2] === 'warn').length + checks.filter(c => c.st === 'warn').length;
  return {m, vit, types, total, slow, dom, checks, tp: [...hostsTP], unknown, score: Math.max(0, Math.round(100 - bad * 9 - warn * 3)), nres: res.length};
}
register('perf', {title: 'Perf', long: 'Performance & Audit',
  build(b) {
    const out = el('div', {}); let last = null;
    b.append(el('div', {class: 'row'}, btn(last ? 'Measure again' : 'Measure this page', () => run(), 'btn p', {'data-quick': '1'}), btn('Copy report', e => { if (!last) return; const r = last; e.target.textContent = copy([`Performance & audit — ${location.href}`, `Score ${r.score}`, ...r.vit.map(v => `${v[0]}: ${v[0] === 'CLS' ? (v[1] ?? '—') : fmtMs(v[1])} (${v[2]})`), `Weight ${fmtB(r.total)} in ${r.nres} requests`, ...r.checks.map(c => `[${c.st}] ${c.title}: ${c.d}`)].join('\n')) ? 'Copied ✓' : 'Copy failed'; })), out);
    async function run() { out.textContent = ''; out.append(el('p', {class: 'mut', text: 'Measuring…'})); try { last = await measure(); ctx.saveAudit('perf', {score: last.score, lcp: last.m.lcp, cls: last.m.cls, url: location.origin + location.pathname}); draw(); } catch (e) { out.textContent = ''; out.append(el('p', {class: 'err', text: 'Measurement failed: ' + e.message})); } }
    function draw() { const r = last; out.textContent = ''; const col = r.score >= 85 ? 'var(--ok)' : r.score >= 60 ? 'var(--warn)' : 'var(--err)';
      out.append(el('div', {class: 'card'}, el('div', {class: 'row', style: 'margin:0'}, el('div', {class: 'score', style: 'border-color:' + col, text: String(r.score)}), el('div', {}, el('b', {text: 'Performance & audit score'}), el('div', {class: 'mut', text: `${r.nres} requests · ${fmtB(r.total)}${r.unknown ? ' (+ unmeasured cross-origin)' : ''}`})))),
        el('div', {class: 'card'}, el('h4', {text: 'Core metrics'}), el('div', {class: 'grid'}, r.vit.map(([n, v, s]) => el('div', {class: 'tok'}, el('span', {class: 'dot ' + (s === 'none' ? 'info' : s)}), ' ' + n + ' ', el('b', {text: v == null ? '—' : n === 'CLS' ? v.toFixed(3) : fmtMs(v)})))), el('p', {class: 'mut', style: 'margin:8px 0 0', text: `DOMContentLoaded ${fmtMs(r.m.dcl)} · Load ${fmtMs(r.m.load)} · Long tasks ${r.m.longTasks ?? '—'}. Metrics reflect what the browser recorded for this page so far.`})),
        el('div', {class: 'card'}, el('h4', {text: 'Resources'}), el('table', {}, el('thead', {}, el('tr', {}, ['Type', 'Count', 'Size'].map(h => el('th', {text: h})))), el('tbody', {}, Object.entries(r.types).sort((a, b) => b[1].bytes - a[1].bytes).map(([k, v]) => el('tr', {}, el('td', {text: k}), el('td', {text: String(v.n)}), el('td', {text: fmtB(v.bytes)}))))),
          r.tp.length ? el('p', {class: 'mut', style: 'margin:8px 0 0', text: `${r.tp.length} third-party host(s): ${trunc(r.tp.slice(0, 6).join(', '), 90)}${r.tp.length > 6 ? '…' : ''}`}) : null),
        el('div', {class: 'card'}, el('h4', {text: 'Slowest requests'}), ...r.slow.map(s => el('div', {class: 'decl', title: s.name}, el('span', {class: 'mono', style: 'flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: trunc(s.name.replace(/^https?:\/\//, ''), 48)}), el('span', {class: 'mut', text: fmtMs(s.d) + ' · ' + fmtB(s.size)})))),
        el('div', {class: 'card'}, el('h4', {text: 'Checks'}), ...r.checks.map(c => el('div', {class: 'issue'}, el('span', {class: 'dot ' + c.st}), el('div', {class: 't'}, c.title, el('small', {text: c.d}))))),
        el('div', {class: 'card'}, el('h4', {text: 'Document'}), el('table', {}, el('tbody', {}, Object.entries({'Elements': r.dom.nodes, 'Max depth': r.dom.depth, 'Images': r.dom.images, 'Scripts': r.dom.scripts, 'Stylesheets': r.dom.styles, 'Iframes': r.dom.iframes, 'Inline styles': r.dom.inline, 'Forms': r.dom.forms}).map(([k, v]) => el('tr', {}, el('td', {text: k}), el('td', {text: String(v)})))))));
    }
    out.append(el('p', {class: 'mut', text: 'Measures load timing, Core Web Vitals, resource weight, DOM size and common SEO / best-practice checks for the current page.'}));
  }});

/* ================= JS Snippets ================= */
const BUILTIN = [
  {id: 'b1', name: 'Outline every element', code: "document.querySelectorAll('*').forEach(e => e.style.outline = '1px solid rgba(255,0,0,.45)');\nreturn document.querySelectorAll('*').length + ' elements outlined';"},
  {id: 'b2', name: 'Images without alt', code: "return [...document.images].filter(i => !i.alt).map(i => i.currentSrc || i.src);"},
  {id: 'b3', name: 'Fonts in use', code: "return [...new Set([...document.querySelectorAll('*')].map(e => getComputedStyle(e).fontFamily))];"},
  {id: 'b4', name: 'Highlight all links', code: "const a = [...document.links];\na.forEach(l => l.style.background = 'rgba(255,230,0,.5)');\nreturn a.length + ' links highlighted';"},
  {id: 'b5', name: 'Word count', code: "return document.body.innerText.trim().split(/\\s+/).filter(Boolean).length + ' words';"}];
register('snippets', {title: 'Snippets', long: 'JavaScript Snippets',
  build(b) {
    let lib = [], sel = BUILTIN[0], armed = null; const out = el('div', {class: 'pre', style: 'margin-top:8px;min-height:40px', 'aria-live': 'polite', text: 'Output appears here.'});
    const pick = el('select', {'aria-label': 'Snippet', style: 'flex:1'}), name = el('input', {'aria-label': 'Snippet name', placeholder: 'Name', style: 'flex:1'}), code = el('textarea', {class: 'code', rows: 9, spellcheck: 'false', 'aria-label': 'Snippet code', style: 'width:100%;resize:vertical'});
    const run = el('button', {class: 'btn p', text: '▶ Run on this page', onclick: () => go()});
    const ro = () => sel.builtin; const fill = () => { pick.textContent = ''; const g = (t, a) => { const og = el('optgroup', {label: t}); a.forEach(s => og.append(el('option', {value: s.id, text: s.name}))); pick.append(og); }; g('Built-in', BUILTIN); if (lib.length) g('My snippets', lib); pick.value = sel.id; name.value = sel.name; code.value = sel.code; name.disabled = !!sel.builtin; code.readOnly = !!sel.builtin; };
    const persist = () => api.storeSet('morphix:snippets', lib);
    pick.onchange = () => { sel = [...BUILTIN, ...lib].find(s => s.id === pick.value) || BUILTIN[0]; if (BUILTIN.includes(sel)) sel = {...sel, builtin: true}; fill(); };
    b.append(el('div', {class: 'row'}, pick, btn('New', () => { sel = {id: 's' + Date.now(), name: 'Untitled', code: '// return a value to see it below\n'}; lib.push(sel); persist(); fill(); name.focus(); })),
      el('div', {class: 'row'}, name), code, el('div', {class: 'row', style: 'margin-top:8px'}, run,
        btn('Save', () => { if (sel.builtin) { out.textContent = 'Built-in snippets are read-only — use “Duplicate”.'; return; } sel.name = (name.value.trim() || 'Untitled').slice(0, 60); sel.code = code.value.slice(0, 20000); persist(); fill(); out.textContent = 'Saved.'; }),
        btn('Duplicate', () => { const c = {id: 's' + Date.now(), name: (sel.name + ' copy').slice(0, 60), code: sel.code}; if (lib.length >= 50) { out.textContent = 'Limit of 50 snippets reached.'; return; } lib.push(c); sel = c; persist(); fill(); }),
        btn('Delete', () => { if (sel.builtin) return; lib = lib.filter(s => s.id !== sel.id); sel = {...BUILTIN[0], builtin: true}; persist(); fill(); })),
      out, el('p', {class: 'warnbox', text: 'Snippets run with the page’s own privileges and can read or change anything on it. Run only code you wrote or trust. Return a value (or a Promise) to see it as output.'}));
    BUILTIN.forEach(s => s.builtin = true); sel = {...BUILTIN[0], builtin: true};
    api.storeGet('morphix:snippets', []).then(v => { lib = Array.isArray(v) ? v.filter(s => s && typeof s.id === 'string' && typeof s.code === 'string').slice(0, 50) : []; fill(); }); fill();
    function go() {
      if (armed !== sel.id) { armed = sel.id; run.textContent = `Click again to run on ${location.hostname}`; setTimeout(() => { if (armed === sel.id) { armed = null; run.textContent = '▶ Run on this page'; } }, 4000); return; }
      armed = null; run.textContent = '▶ Run on this page'; out.textContent = 'Running…';
      chrome.runtime.sendMessage({mx: 'runSnippet', code: code.value}).then(r => { out.textContent = r?.ok ? (r.result === undefined ? '(no return value)' : r.result) : '⚠ ' + (r?.error || 'Could not run'); }, e => { out.textContent = '⚠ ' + e.message; });
    }
  }});

/* ================= Responsive ================= */
register('resp', {title: 'Responsive', long: 'Responsive Screen Simulator',
  build(b) {
    const D = window.MorphixDevices || [], pick = new Set(['se', 'ipadm', 'lap']); const w = el('input', {type: 'number', min: 200, max: 3000, value: 600, 'aria-label': 'Custom width', style: 'width:80px'}), h = el('input', {type: 'number', min: 200, max: 3000, value: 800, 'aria-label': 'Custom height', style: 'width:80px'});
    const list = el('div', {class: 'chips'});
    const draw = () => { list.textContent = ''; D.forEach(d => list.append(el('button', {class: 'chip', 'aria-pressed': String(pick.has(d.id)), title: `${d.w}×${d.h}`, text: `${d.name} ${d.w}×${d.h}`, onclick: () => { pick.has(d.id) ? pick.delete(d.id) : pick.add(d.id); draw(); }}))); };
    b.append(el('p', {class: 'mut', text: 'Opens a simulator tab that shows this page in real device-size frames — media queries respond exactly as on those screens.'}), list,
      el('div', {class: 'row', style: 'margin-top:8px'}, el('span', {class: 'mut', text: 'Custom:'}), w, '×', h), btn('Open simulator', () => { const cw = Math.round(+w.value), ch = Math.round(+h.value); chrome.runtime.sendMessage({mx: 'simulate', url: location.href, devices: [...pick], custom: cw >= 200 && ch >= 200 ? [cw, ch] : null}).then(r => { if (!r?.ok) msg.textContent = r?.error || 'Could not open simulator'; }); }, 'btn p', {'data-quick': '1'}),
      el('p', {class: 'warnbox', text: 'Frames load the live page. Sites that need a login may show their sign-in screen, and the simulator will ask permission to display this site in a frame.'}));
    const msg = el('p', {class: 'err'}); b.append(msg); draw();
  }});
})();
