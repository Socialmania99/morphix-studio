/* Morphix Studio — Workbench (shell + CSS Inspector + DOM Explorer + Design Intelligence).
   Page-derived strings are only ever inserted with textContent, never as HTML. */
(() => {
  'use strict';
  const M = window.__morphix;
  if (!M || !M.api || window.__morphixBench) return;
  const api = M.api,
    S = api.S;

  /* ---------- helpers ---------- */
  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'value') n.value = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity))
      if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c)));
    return n;
  }
  const label = (e) => {
    if (!e || e.nodeType !== 1) return '';
    let s = e.tagName.toLowerCase();
    if (e.id) s += '#' + e.id;
    const c = typeof e.className === 'string' ? e.className.trim().split(/\s+/).filter(Boolean).slice(0, 3) : [];
    if (c.length) s += '.' + c.join('.');
    return s;
  };
  const trunc = (s, n = 60) => {
    s = String(s ?? '');
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  };
  const ours = (e) => api.isOurs(e) || (e.id && /^morphix-studio-/.test(e.id));
  function copy(text) {
    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => fallback());
        return true;
      }
    } catch (e) {}
    return fallback();
    function fallback() {
      const t = document.createElement('textarea');
      t.value = text;
      t.style.cssText = 'position:fixed;opacity:0;top:0';
      document.body.append(t);
      t.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      t.remove();
      return ok;
    }
  }
  /* colour parsing (handles rgb(), color(), oklch() … via a 1px canvas when needed) */
  let cvs;
  const cache = new Map();
  function parseColor(str) {
    if (!str) return null;
    if (cache.has(str)) return cache.get(str);
    let r = null;
    let m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.%]+))?\s*\)$/.exec(str);
    if (m) {
      let a = m[4] == null ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      r = [+m[1], +m[2], +m[3], a];
    } else if (str === 'transparent') r = [0, 0, 0, 0];
    else {
      try {
        cvs ||= document.createElement('canvas');
        cvs.width = cvs.height = 1;
        const c = cvs.getContext('2d', { willReadFrequently: true });
        c.clearRect(0, 0, 1, 1);
        c.fillStyle = '#000';
        c.fillStyle = str;
        c.fillRect(0, 0, 1, 1);
        const d = c.getImageData(0, 0, 1, 1).data;
        r = [d[0], d[1], d[2], d[3] / 255];
      } catch (e) {
        r = null;
      }
    }
    cache.set(str, r);
    return r;
  }
  const hex = (c) =>
    '#' +
    c
      .slice(0, 3)
      .map((v) => Math.round(v).toString(16).padStart(2, '0'))
      .join('');
  const blend = (fg, bg) => {
    const a = fg[3];
    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
  };
  const lum = (c) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a, b) => {
    const l1 = lum(a),
      l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  /* effective background colour behind an element; unknown=true if an image/gradient is involved */
  function backdrop(e) {
    const layers = [];
    let n = e,
      unknown = false;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') unknown = true;
      const c = parseColor(cs.backgroundColor);
      if (c && c[3] > 0) {
        layers.push(c);
        if (c[3] >= 1) break;
      }
      n = n.parentElement;
    }
    let base = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
    return { color: base, unknown };
  }
  function textContrast(e) {
    const cs = getComputedStyle(e),
      fg = parseColor(cs.color);
    if (!fg) return null;
    const bg = backdrop(e);
    const f = blend([fg[0], fg[1], fg[2], fg[3] * (parseFloat(cs.opacity) || 1)], bg.color);
    const px = parseFloat(cs.fontSize) || 16,
      bold = (parseInt(cs.fontWeight, 10) || 400) >= 700,
      large = px >= 24 || (px >= 18.66 && bold);
    return { ratio: ratio(f, bg.color), large, unknown: bg.unknown, fg: hex(f), bg: hex(bg.color), px };
  }
  const visible = (e) => {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const cs = getComputedStyle(e);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0;
  };
  const hasOwnText = (e) => {
    for (const n of e.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    return false;
  };
  const accName = (e) =>
    (e.getAttribute('aria-label') || '').trim() ||
    (e.getAttribute('aria-labelledby') || '')
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent || '')
      .join(' ')
      .trim() ||
    (e.labels &&
      [...e.labels]
        .map((l) => l.textContent)
        .join(' ')
        .trim()) ||
    (e.tagName === 'IMG' ? (e.getAttribute('alt') || '').trim() : '') ||
    (e.textContent || '').trim() ||
    (e.getAttribute('title') || '').trim() ||
    (e.querySelector('img[alt]')?.getAttribute('alt') || '').trim() ||
    (e.tagName === 'INPUT' && /^(submit|button|reset)$/.test(e.type) ? e.value : '') ||
    (e.getAttribute('placeholder') || '').trim();

  /* shared selection bus */
  const bus = {
    cur: null,
    subs: {},
    set(n, from) {
      if (!n || n.nodeType !== 1 || ours(n)) return;
      this.cur = n;
      Object.values(this.subs).forEach((f) => {
        try {
          f(n, from);
        } catch (e) {}
      });
    },
    on(name, f) {
      this.subs[name] = f;
    },
  };

  /* ---------- shell ---------- */
  const host = document.createElement('div');
  host.id = 'morphix-studio-bench';
  host.style.cssText =
    'all:initial!important;position:fixed!important;z-index:2147483646!important;left:0!important;top:0!important;width:0!important;height:0!important;display:none!important';
  const root = host.attachShadow({ mode: 'closed' });
  const CSS = `*{box-sizing:border-box}.win{--bg:#141c20;--card:#1b252a;--chip:#243138;--line:#324148;--ink:#eff7f8;--mut:#a0b2ba;--acc:#0b826a;--ok:#22c55e;--warn:#f59e0b;--err:#ef4444;position:fixed;left:16px;top:16px;width:440px;height:min(620px,calc(100vh - 32px));min-width:320px;min-height:260px;max-width:calc(100vw - 32px);resize:both;overflow:hidden;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.5);font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Arial,sans-serif;pointer-events:auto}
.win[data-theme=light]{--bg:#fff;--card:#f7f7fb;--chip:#e9f1f2;--line:#d8e3e3;--ink:#162526;--mut:#54676d}
.hd{display:flex;align-items:center;gap:6px;padding:8px 10px;cursor:move;border-bottom:1px solid var(--line);user-select:none}.hd b{flex:1;font-size:13px}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;border-radius:6px}button:hover{background:var(--chip)}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid #6de7c5;outline-offset:1px}
.tabs{display:flex;gap:2px;padding:6px 8px;overflow-x:auto;border-bottom:1px solid var(--line);scrollbar-width:thin}.tabs button{padding:5px 10px;white-space:nowrap;font-weight:600;color:var(--mut)}.tabs button[aria-selected=true]{background:var(--acc);color:#fff}
.body{flex:1;overflow:auto;padding:10px;scrollbar-width:thin;min-height:0}
.row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.sp{flex:1}
.btn{padding:5px 10px;border:1px solid var(--line);background:var(--chip);font-weight:600}.btn.p{background:var(--acc);border-color:var(--acc);color:#fff}.btn[aria-pressed=true]{background:var(--acc);color:#fff}.btn:disabled{opacity:.45;cursor:default}
input,textarea,select{font:inherit;color:var(--ink);background:var(--chip);border:1px solid var(--line);border-radius:6px;padding:4px 7px;min-width:0}input[type=checkbox]{accent-color:var(--acc)}
.mono,code,textarea.code{font:12px ui-monospace,Menlo,Consolas,monospace}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:10px}.card h4{margin:0 0 8px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);font-weight:600}
.mut{color:var(--mut)}.ok{color:var(--ok)}.warn{color:var(--warn)}.err{color:var(--err)}
.dot{width:9px;height:9px;border-radius:50%;flex:none;display:inline-block}.dot.error{background:var(--err)}.dot.warning{background:var(--warn)}.dot.info{background:#60a5fa}.dot.pass{background:var(--ok)}
.issue{display:flex;gap:8px;padding:6px 4px;border-bottom:1px solid var(--line);cursor:pointer;align-items:flex-start}.issue:hover{background:var(--chip)}.issue .t{flex:1;min-width:0;overflow-wrap:anywhere}.issue small{display:block;color:var(--mut)}
.score{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;font-size:20px;font-weight:700;flex:none;border:5px solid var(--ok)}
.chips{display:flex;gap:4px;flex-wrap:wrap}.chip{padding:2px 8px;border-radius:99px;border:1px solid var(--line);background:var(--chip);font-size:12px}.chip[aria-pressed=true]{background:var(--acc);color:#fff;border-color:var(--acc)}
.sw{display:inline-block;width:16px;height:16px;border-radius:4px;border:1px solid rgba(128,128,150,.45);vertical-align:-3px;margin-right:6px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px}.tok{padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.bm{display:grid;place-items:center;padding:6px;border:1px dashed #f59e0b;border-radius:6px;background:rgba(245,158,11,.1);position:relative;text-align:center}.bm .l{position:absolute;left:6px;top:2px;font-size:10px;color:var(--mut)}.bm .v{font:11px ui-monospace,monospace;min-width:28px}
.bm .b{border-color:#a3a3a3;background:rgba(163,163,163,.12)}.bm .pd{border-color:#22c55e;background:rgba(34,197,94,.12)}.bm .ct{border-color:#3b82f6;background:rgba(59,130,246,.18);padding:6px 10px;border-style:solid}
.bm>.in{display:grid;grid-template-columns:auto 1fr auto;gap:2px;align-items:center;width:100%}
.decl{display:flex;gap:4px;align-items:center;padding:1px 0}.decl.off input.v,.decl.off input.n{text-decoration:line-through;opacity:.55}.decl.over input.n,.decl.over input.v{text-decoration:line-through;opacity:.5}
.decl input.n{width:42%;color:#8cb4ff;background:transparent;border-color:transparent}.decl input.v{flex:1;background:transparent;border-color:transparent;color:var(--ink)}.decl input:hover,.decl input:focus{border-color:var(--line);background:var(--chip)}
.rule{border-bottom:1px solid var(--line);padding:6px 0}.rule .sel{font:12px ui-monospace,monospace;color:#c4b5fd;overflow-wrap:anywhere}.rule .src{float:right;color:var(--mut);font-size:11px}
.tree{font:12px ui-monospace,Menlo,Consolas,monospace;overflow:auto;border:1px solid var(--line);border-radius:8px;background:var(--card);padding:4px;max-height:260px}
.node{display:flex;align-items:center;white-space:nowrap;padding:1px 2px;border-radius:4px;cursor:pointer}.node:hover{background:var(--chip)}.node[data-sel=true]{background:var(--acc);color:#fff}.caret{width:14px;display:inline-block;color:var(--mut);text-align:center}.node[data-sel=true] .caret{color:#fff}
.node span{white-space:pre}.tg{color:#f0abfc}.at{color:#7dd3fc}.tx{color:var(--mut)}.node[data-sel=true] span{color:#fff}
table{width:100%;border-collapse:collapse}td,th{padding:4px 6px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;overflow-wrap:anywhere}th{font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em;font-weight:600}
.pre{white-space:pre-wrap;font:12px ui-monospace,monospace;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:8px;max-height:200px;overflow:auto;overflow-wrap:anywhere}
.warnbox{border-left:3px solid var(--warn);padding:4px 10px;margin:8px 0;color:var(--mut)}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
.win{--accent:#70e7c6;border-radius:16px;box-shadow:0 14px 55px #07161744;font-family:'Segoe UI',Arial,sans-serif}
.win[data-theme=light]{--accent:#006b56}
.win .hd{padding:12px;background:var(--card);flex-wrap:wrap}
.win .hd b{font-size:14px;letter-spacing:-.3px;min-width:105px}
.hd b:before{content:'';display:inline-block;width:4px;height:12px;border-radius:5px;background:var(--accent);margin-right:8px}
.win .hd button{font-size:11.5px;padding:5px;color:var(--ink)}
.win .hd button:disabled{opacity:.4;cursor:default}
.switcher{display:flex;align-items:center;gap:14px;padding:11px 14px 7px}
.switcher span{font-size:10px;text-transform:uppercase;letter-spacing:1.4px;color:var(--mut);font-weight:700}
.switcher select{flex:1;padding:6px}
.win .tabs{padding:0 10px;gap:5px;flex:none;scrollbar-color:var(--line) transparent}
.win .tabs button{background:transparent;padding:9px 7px;font-size:12px;border-radius:0;border-bottom:2px solid transparent}
.win .tabs button[aria-selected=true]{border-color:var(--accent);color:var(--accent)}
.win .body{padding:14px;scrollbar-color:var(--line) transparent}
.win .btn{font-weight:550;border-radius:7px}
`;
  const win = el('div', { class: 'win', role: 'dialog', 'aria-label': 'Morphix Workbench', 'data-theme': 'dark' });
  const title = el('b', { text: 'Morphix Workbench' }),
    tabsBar = el('div', { class: 'tabs', role: 'tablist' }),
    body = el('div', { class: 'body' });
  const hd = el(
    'div',
    { class: 'hd' },
    title,
    el('button', { 'aria-label': 'Close workbench', title: 'Close', text: '✕', onclick: () => bench.close() })
  );
  const control = (name, action) =>
    el('button', {
      title: name,
      'aria-label': name,
      text: name,
      onclick: () => {
        api.handle('action', { id: 'action:' + action });
      },
    });
  const back = control('Undo', 'undo'),
    forward = control('Redo', 'redo');
  hd.insertBefore(back, hd.lastChild);
  hd.insertBefore(forward, hd.lastChild);
  const resetView = el('button', {
    text: 'Reset view',
    title: 'Reset this Workbench view',
    onclick: () => {
      api.resetViews?.[current]?.();
      bench.refresh();
    },
  });
  hd.insertBefore(resetView, hd.lastChild);
  api.resetViews = {};
  api.sub(() => {
    back.disabled = !S.canUndo;
    forward.disabled = !S.canRedo;
  });
  const moduleMenu = el('select', { 'aria-label': 'Workbench tool', onchange: (e) => bench.open(e.target.value) });
  const switcher = el('div', { class: 'switcher' }, el('span', { text: 'Workbench' }), moduleMenu);
  win.append(hd, switcher, tabsBar, body);
  const st = document.createElement('style');
  st.textContent = CSS;
  root.append(st, win);
  document.documentElement.append(host);
  hd.addEventListener('pointerdown', (e) => {
    if (e.target.tagName === 'BUTTON') return;
    const r = win.getBoundingClientRect(),
      dx = e.clientX - r.left,
      dy = e.clientY - r.top;
    const mv = (ev) => {
      win.style.left = api.clamp(ev.clientX - dx, 0, innerWidth - 80) + 'px';
      win.style.top = api.clamp(ev.clientY - dy, 0, innerHeight - 40) + 'px';
    };
    const up = () => {
      removeEventListener('pointermove', mv, true);
      removeEventListener('pointerup', up, true);
    };
    addEventListener('pointermove', mv, true);
    addEventListener('pointerup', up, true);
    e.preventDefault();
  });
  win.addEventListener('keydown', (e) => e.stopPropagation()); // typing in the workbench never triggers tool shortcuts

  const defs = {},
    order = [];
  let current = null,
    built = {};
  const ORDER = [
    'design',
    'inspect',
    'dom',
    'a11y',
    'vars',
    'events',
    'perf',
    'seo',
    'assets',
    'storage',
    'swap',
    'collect',
    'snippets',
    'resp',
  ];
  function register(name, def) {
    defs[name] = def;
    order.push(name);
    tabsBar.append(
      el('button', {
        role: 'tab',
        'data-tab': name,
        'aria-selected': 'false',
        text: def.title,
        onclick: () => bench.open(name),
      })
    );
    [...tabsBar.children]
      .sort((x, y) => ORDER.indexOf(x.dataset.tab) - ORDER.indexOf(y.dataset.tab))
      .forEach((n) => tabsBar.append(n));
    order.sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y));
    moduleMenu.replaceChildren(...order.map((k) => el('option', { value: k, text: defs[k].title })));
    if (current) moduleMenu.value = current;
  }
  const bench = {
    open(name) {
      if (!defs[name]) name = order[0];
      host.style.setProperty('display', 'block', 'important');
      win.dataset.theme = S.theme === 'light' ? 'light' : 'dark';
      if (current && current !== name && defs[current].leave) defs[current].leave();
      current = name;
      S.bench = name;
      moduleMenu.value = name;
      tabsBar
        .querySelectorAll('button')
        .forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
      const activeTab = tabsBar.querySelector('[aria-selected=true]');
      if (activeTab) tabsBar.scrollLeft = Math.max(0, activeTab.offsetLeft - 40);
      body.textContent = '';
      const d = defs[name];
      title.textContent = d.long || d.title;
      d.build(body, ctx);
      body.scrollTop = 0;
      api.emit();
    },
    close() {
      if (current && defs[current]?.leave) defs[current].leave();
      host.style.setProperty('display', 'none', 'important');
      if (S.tool === 'tool:inspect') api.setTool(null);
      current = null;
      S.bench = null;
      api.hover && api.hover(null);
      api.showHov(null);
      api.emit();
    },
    refresh() {
      if (current) bench.open(current);
    },
    quick() {
      const t = body.querySelector('[data-quick]');
      if (t) t.click();
    },
    current: () => current,
  };
  const ctx = {
    el,
    label,
    trunc,
    copy,
    parseColor,
    hex,
    blend,
    lum,
    ratio,
    backdrop,
    textContrast,
    visible,
    hasOwnText,
    accName,
    bus,
    bench,
    api,
    ours,
    S,
  };
  window.__morphixBench = { register, ctx, bench, loaded: true };
  api.bench = bench;
  api.sub &&
    api.sub(() => {
      win.dataset.theme = S.theme === 'light' ? 'light' : 'dark';
    });
  const hl = (n, pick = true) => {
    if (n && n.isConnected) {
      try {
        n.scrollIntoView({ block: 'center', inline: 'nearest' });
      } catch (e) {}
      api.showHov(n, pick);
    }
  };
  ctx.hl = hl;

  /* ================= CSS Inspector ================= */
  const SHORT = [
    'display',
    'position',
    'width',
    'height',
    'color',
    'background-color',
    'font-family',
    'font-size',
    'font-weight',
    'line-height',
    'margin',
    'padding',
    'border',
    'box-sizing',
    'opacity',
    'z-index',
    'overflow',
  ];
  function splitSel(text) {
    const out = [];
    let d = 0,
      cur = '';
    for (const ch of text) {
      if (ch === '(' || ch === '[') d++;
      else if (ch === ')' || ch === ']') d--;
      if (ch === ',' && d === 0) {
        out.push(cur.trim());
        cur = '';
      } else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function specificity(sel) {
    const s = sel
      .replace(/\[[^\]]*\]/g, ' [a] ')
      .replace(/:(not|is|where|has)\(([^)]*)\)/g, (m, n, a) => (n === 'where' ? '' : ' ' + a + ' '));
    const ids = (s.match(/#[\w-]+/g) || []).length,
      cls = (s.match(/\.[\w-]+|\[a\]|:(?!:)[\w-]+/g) || []).length,
      tags =
        (s.replace(/#[\w-]+|\.[\w-]+|\[a\]|::?[\w-]+(\([^)]*\))?/g, ' ').match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || [])
          .length + (s.match(/::[\w-]+/g) || []).length;
    return ids * 10000 + cls * 100 + tags;
  }
  function collectRules(node) {
    const out = [];
    let blocked = 0,
      order = 0;
    const visit = (rules, sheet, ctxLabel) => {
      for (const r of rules) {
        if (r.type === 1) {
          let hit = null;
          try {
            for (const part of splitSel(r.selectorText))
              if (node.matches(part)) {
                hit = part;
                break;
              }
          } catch (e) {}
          if (hit)
            out.push({
              rule: r,
              sel: r.selectorText,
              spec: specificity(hit),
              order: order++,
              sheet,
              ctx: ctxLabel,
            });
          else order++;
        } else if (r.type === 3 && r.styleSheet) {
          try {
            visit(r.styleSheet.cssRules, r.styleSheet, ctxLabel);
          } catch (e) {
            blocked++;
          }
        } else if (r.cssRules) {
          let ok = true;
          try {
            if (r.type === 4) ok = matchMedia(r.conditionText || r.media.mediaText).matches;
            else if (r.type === 12) ok = CSS.supports(r.conditionText);
          } catch (e) {
            ok = false;
          }
          if (ok)
            visit(
              r.cssRules,
              sheet,
              r.conditionText
                ? '@' + (r.type === 4 ? 'media ' : 'supports ') + trunc(r.conditionText, 40)
                : ctxLabel
            );
        }
      }
    };
    for (const sh of document.styleSheets) {
      if (sh.ownerNode && ours(sh.ownerNode)) continue;
      try {
        visit(sh.cssRules, sh, '');
      } catch (e) {
        blocked++;
      }
    }
    return { rules: out, blocked };
  }
  function declList(style) {
    const out = [];
    const t = style.cssText || '';
    let d = 0,
      q = '',
      cur = '';
    const push = (s) => {
      const i = s.indexOf(':');
      if (i < 1) return;
      const name = s.slice(0, i).trim();
      let v = s.slice(i + 1).trim();
      const imp = /!important\s*$/i.test(v);
      v = v.replace(/\s*!important\s*$/i, '');
      if (name && v) out.push({ name: name.toLowerCase(), value: v, prio: imp ? 'important' : '' });
    };
    for (const ch of t) {
      if (q) {
        cur += ch;
        if (ch === q) q = '';
        continue;
      }
      if (ch === '"' || ch === "'") {
        q = ch;
        cur += ch;
        continue;
      }
      if (ch === '(') d++;
      if (ch === ')') d--;
      if (ch === ';' && d === 0) {
        push(cur);
        cur = '';
      } else cur += ch;
    }
    push(cur);
    return out;
  }
  const srcName = (sh) =>
    sh ? (sh.href ? sh.href.split('/').pop().split('?')[0] || sh.href : '<style>') : 'inline';
  const disabledDecls = new WeakMap(); // element/rule -> [{name,value,prio}]

  register('inspect', {
    title: 'Inspect',
    long: 'CSS Inspector & Editor',
    leave() {
      if (S.tool === 'tool:inspect') api.setTool(null);
      api.onInspect = null;
    },
    build(b, c) {
      let node = bus.cur && bus.cur.isConnected ? bus.cur : null,
        sub = 'styles',
        q = '';
      const top = el('div', { class: 'row' }),
        info = el('div', {}),
        main = el('div', {});
      const pickBtn = el('button', {
        class: 'btn',
        'data-quick': '1',
        'aria-pressed': String(S.tool === 'tool:inspect'),
        text: '⌖ Pick',
        title: 'Click an element on the page',
        onclick: () => {
          api.setTool(S.tool === 'tool:inspect' ? null : 'tool:inspect');
          sync();
        },
      });
      const nav = (lab, fn, tip) =>
        el('button', {
          class: 'btn',
          text: lab,
          title: tip,
          'aria-label': tip,
          onclick: () => {
            const n = fn(node);
            if (n) {
              bus.set(n, 'inspect');
            }
          },
        });
      const sync = () => pickBtn.setAttribute('aria-pressed', String(S.tool === 'tool:inspect'));
      top.append(
        pickBtn,
        nav(
          '↑',
          (n) => (n?.parentElement && n.parentElement !== document.documentElement ? n.parentElement : null),
          'Parent'
        ),
        nav('↓', (n) => n?.firstElementChild, 'First child'),
        nav('←', (n) => n?.previousElementSibling, 'Previous sibling'),
        nav('→', (n) => n?.nextElementSibling, 'Next sibling'),
        el('span', { class: 'sp' }),
        el('button', {
          class: 'btn',
          text: 'Copy selector',
          onclick: (e) => {
            if (node) {
              copy(api.pathOf(node));
              e.target.textContent = 'Copied ✓';
              setTimeout(() => (e.target.textContent = 'Copy selector'), 1200);
            }
          },
        })
      );
      const subTabs = el(
        'div',
        { class: 'chips', style: 'margin:6px 0' },
        ...['styles', 'computed'].map((t) =>
          el('button', {
            class: 'chip',
            'aria-pressed': String(t === sub),
            text: t === 'styles' ? 'Styles' : 'Computed',
            onclick: () => {
              sub = t;
              subTabs
                .querySelectorAll('button')
                .forEach((x, i) => x.setAttribute('aria-pressed', String(['styles', 'computed'][i] === sub)));
              renderMain();
            },
          })
        )
      );
      b.append(top, info, subTabs, main);
      api.onInspect = (n) => {
        bus.set(n, 'inspect');
      };
      bus.on('inspect', (n) => {
        if (current === 'inspect') {
          node = n;
          hl(n);
          render();
        }
      });

      function boxModel(n) {
        const cs = getComputedStyle(n),
          r = n.getBoundingClientRect(),
          px = (p) => Math.round(parseFloat(cs[p]) * 10) / 10 || 0;
        const quad = (k) =>
          ['Top', 'Right', 'Bottom', 'Left'].map((s) => px(k === 'border' ? 'border' + s + 'Width' : k + s));
        const [mt, mr, mb, ml] = quad('margin'),
          [bt, br, bb, bl] = quad('border'),
          [pt, pr, pb, pl] = quad('padding');
        const lay = (cls, name, v, inner) =>
          el(
            'div',
            { class: cls ? 'bm ' + cls : 'bm' },
            el('span', { class: 'l', text: name }),
            el(
              'div',
              { class: 'in' },
              el('span', {}),
              el('span', { class: 'v', text: v[0] }),
              el('span', {}),
              el('span', { class: 'v', text: v[3] }),
              inner,
              el('span', { class: 'v', text: v[1] }),
              el('span', {}),
              el('span', { class: 'v', text: v[2] }),
              el('span', {})
            )
          );
        const content = el(
          'div',
          { class: 'bm ct' },
          el('span', {
            class: 'v',
            text: `${Math.round(r.width - bl - br - pl - pr)} × ${Math.round(r.height - bt - bb - pt - pb)}`,
          })
        );
        return lay(
          '',
          'margin',
          [mt, mr, mb, ml],
          lay('b', 'border', [bt, br, bb, bl], lay('pd', 'padding', [pt, pr, pb, pl], content))
        );
      }

      function applyDecl(target, name, value, prio, label) {
        if (target.kind === 'inline') {
          const e = target.el,
            prev = api.snapshot(e, [name]);
          api.act(
            label,
            () => api.setProps(e, { [name]: value || null }),
            () => api.setProps(e, prev)
          );
        } else {
          const st = target.rule.style,
            pv = st.getPropertyValue(name),
            pp = st.getPropertyPriority(name);
          api.act(
            label,
            () => {
              value ? st.setProperty(name, value, prio || '') : st.removeProperty(name);
            },
            () => {
              pv ? st.setProperty(name, pv, pp) : st.removeProperty(name);
            }
          );
        }
      }
      function declRow(target, name, value, prio, over, enabled = true) {
        const cb = el('input', { type: 'checkbox', 'aria-label': 'Enable ' + name });
        cb.checked = enabled;
        const n = el('input', { class: 'n mono', value: name, 'aria-label': 'Property' }),
          v = el('input', {
            class: 'v mono',
            value: value + (prio ? ' !important' : ''),
            'aria-label': 'Value of ' + name,
          });
        const row = el(
          'div',
          { class: 'decl' + (enabled ? '' : ' off') + (over ? ' over' : '') },
          cb,
          n,
          el('span', { class: 'mut', text: ':' }),
          v
        );
        const holder = target.kind === 'inline' ? target.el : target.rule;
        cb.onchange = () => {
          const list = disabledDecls.get(holder) || [];
          if (!cb.checked) {
            disabledDecls.set(holder, [...list.filter((d) => d.name !== name), { name, value, prio }]);
            applyDecl(target, name, '', '', 'Disable ' + name);
          } else {
            disabledDecls.set(
              holder,
              list.filter((d) => d.name !== name)
            );
            applyDecl(target, name, value, prio, 'Enable ' + name);
          }
          render();
        };
        const commit = () => {
          const nn = n.value.trim().toLowerCase(),
            raw = v.value.trim(),
            imp = /!important\s*$/i.test(raw),
            vv = raw.replace(/\s*!important\s*$/i, '');
          if (!/^(--)?[a-z-][\w-]*$/.test(nn)) {
            n.value = name;
            return;
          }
          if (nn === name && vv === value && imp === !!prio) return;
          if (nn !== name) applyDecl(target, name, '', '', 'Rename ' + name);
          applyDecl(target, nn, vv, imp ? 'important' : '', 'Edit ' + nn);
          render();
        };
        for (const i of [n, v]) {
          i.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
            } else if (e.key === 'Escape') {
              n.value = name;
              v.value = value;
              i.blur();
            }
          });
          i.addEventListener('change', commit);
        }
        return row;
      }
      function stylesView() {
        const wrap = el('div', {});
        const { rules, blocked } = collectRules(node);
        const inlineDecls = declList(node.style);
        const cand = []; /* cascade for strike-through */
        rules.forEach((r) => {
          declList(r.rule.style).forEach((d) =>
            cand.push({ r, name: d.name, prio: d.prio, pri: [d.prio ? 1 : 0, r.spec, r.order] })
          );
        });
        inlineDecls.forEach((d) =>
          cand.push({ inline: d, name: d.name, prio: d.prio, pri: [d.prio ? 1 : 0, 1e9, 1e9] })
        );
        const win = {};
        cand
          .sort((a, b) => a.pri[0] - b.pri[0] || a.pri[1] - b.pri[1] || a.pri[2] - b.pri[2])
          .forEach((c) => (win[c.name] = c));
        const isOver = (name, ref) => win[name] && win[name] !== ref;
        const inl = el('div', { class: 'rule' }, el('div', { class: 'sel', text: 'element.style' }));
        const offInline = disabledDecls.get(node) || [];
        inlineDecls.forEach((d) =>
          inl.append(declRow({ kind: 'inline', el: node }, d.name, d.value, d.prio, false))
        );
        offInline.forEach((d) =>
          inl.append(declRow({ kind: 'inline', el: node }, d.name, d.value, d.prio, false, false))
        );
        const add = el('input', {
          class: 'mono',
          placeholder: '+ add property: value (Enter)',
          'aria-label': 'Add declaration',
          style: 'width:100%;margin-top:4px',
          onkeydown: (e) => {
            if (e.key !== 'Enter') return;
            const m = /^\s*([a-zA-Z-][\w-]*)\s*:\s*(.+?)\s*;?\s*$/.exec(e.target.value);
            if (!m) return;
            const imp = /!important\s*$/i.test(m[2]);
            applyDecl(
              { kind: 'inline', el: node },
              m[1].toLowerCase(),
              m[2].replace(/\s*!important\s*$/i, ''),
              imp ? 'important' : '',
              'Add ' + m[1]
            );
            render();
          },
        });
        inl.append(add);
        wrap.append(inl);
        rules
          .slice()
          .sort((a, b) => b.spec - a.spec || b.order - a.order)
          .forEach((r) => {
            const box = el(
              'div',
              { class: 'rule' },
              el('span', { class: 'src', text: srcName(r.sheet) }),
              el('div', { class: 'sel', text: (r.ctx ? r.ctx + ' ' : '') + r.sel })
            );
            const st = r.rule.style,
              tgt = { kind: 'rule', rule: r.rule };
            declList(st).forEach((d) =>
              box.append(
                declRow(
                  tgt,
                  d.name,
                  d.value,
                  d.prio,
                  isOver(
                    d.name,
                    cand.find((c) => c.r === r && c.name === d.name)
                  )
                )
              )
            );
            (disabledDecls.get(r.rule) || []).forEach((d) =>
              box.append(declRow(tgt, d.name, d.value, d.prio, false, false))
            );
            wrap.append(box);
          });
        if (!rules.length) wrap.append(el('p', { class: 'mut', text: 'No matching stylesheet rules found.' }));
        if (blocked)
          wrap.append(
            el('p', {
              class: 'warnbox',
              text: `${blocked} stylesheet(s) are cross-origin and cannot be read by extensions; their rules are not listed.`,
            })
          );
        return wrap;
      }
      function computedView() {
        const cs = getComputedStyle(node),
          wrap = el('div', {}),
          list = el('div', {}),
          inp = el('input', {
            placeholder: 'Filter properties…',
            'aria-label': 'Filter computed properties',
            value: q,
            style: 'width:100%;margin-bottom:6px',
            oninput: (e) => {
              q = e.target.value;
              draw();
            },
          });
        const props = [];
        for (let i = 0; i < cs.length; i++) props.push(cs[i]);
        props.sort();
        const draw = () => {
          list.textContent = '';
          const f = q.trim().toLowerCase();
          const shown = (
            f
              ? props.filter((p) => p.includes(f) || cs.getPropertyValue(p).toLowerCase().includes(f))
              : SHORT.filter((p) => props.includes(p))
          ).slice(0, 120);
          shown.forEach((p) =>
            list.append(
              el(
                'div',
                { class: 'decl' },
                el('span', { class: 'mono', style: 'width:42%;color:#8cb4ff', text: p }),
                el('span', { class: 'mono', style: 'flex:1;overflow-wrap:anywhere', text: cs.getPropertyValue(p) })
              )
            )
          );
          if (!f)
            list.append(
              el('p', { class: 'mut', text: 'Showing key properties — type to search all ' + props.length + '.' })
            );
        };
        draw();
        wrap.append(inp, list);
        return wrap;
      }
      function renderMain() {
        main.textContent = '';
        if (!node || !node.isConnected) return;
        try {
          main.append(sub === 'styles' ? stylesView() : computedView());
        } catch (e) {
          main.append(el('p', { class: 'err', text: 'Could not read styles: ' + e.message }));
        }
      }
      function render() {
        info.textContent = '';
        if (!node || !node.isConnected) {
          info.append(
            el('p', {
              class: 'mut',
              text: 'Click “Pick”, then click any element on the page — or choose one in the DOM Explorer.',
            })
          );
          main.textContent = '';
          return;
        }
        const r = node.getBoundingClientRect(),
          tc = node.nodeType === 1 && hasOwnText(node) ? textContrast(node) : null;
        info.append(
          el('div', { class: 'mono', style: 'font-weight:700;overflow-wrap:anywhere', text: label(node) }),
          el('div', { class: 'mut', text: `${Math.round(r.width)} × ${Math.round(r.height)} px` })
        );
        if (tc && !tc.unknown)
          info.append(
            el('div', {
              class: tc.ratio >= (tc.large ? 3 : 4.5) ? 'ok' : 'err',
              text: `Contrast ${tc.ratio.toFixed(2)}:1 · ${tc.ratio >= 7 ? 'AAA' : tc.ratio >= (tc.large ? 3 : 4.5) ? 'AA' : 'fails AA'} · ${tc.fg} on ${tc.bg}`,
            })
          );
        info.append(el('div', { style: 'margin:8px 0' }, boxModel(node)));
        renderMain();
      }
      render();
      sync();
    },
  });

  /* ================= DOM Explorer ================= */
  register('dom', {
    title: 'DOM',
    long: 'HTML DOM Explorer',
    build(b, c) {
      const expanded = new Set([document.documentElement, document.body]);
      let node = bus.cur && bus.cur.isConnected ? bus.cur : document.body,
        matches = [],
        mi = 0;
      const search = el('input', {
        placeholder: 'CSS selector or text, Enter',
        'aria-label': 'Search DOM',
        style: 'flex:1',
      });
      const info = el('span', { class: 'mut' }),
        tree = el('div', { class: 'tree', role: 'tree' }),
        detail = el('div', { style: 'margin-top:8px' });
      b.append(
        el(
          'div',
          { class: 'row' },
          search,
          el('button', { class: 'btn', text: '↑', 'aria-label': 'Previous match', onclick: () => go(-1) }),
          el('button', { class: 'btn', text: '↓', 'aria-label': 'Next match', onclick: () => go(1) }),
          el('button', {
            class: 'btn',
            text: '⟳',
            title: 'Refresh',
            'aria-label': 'Refresh',
            onclick: () => drawTree(),
          })
        ),
        info,
        tree,
        detail
      );
      const kids = (n) => {
        const out = [];
        for (const k of n.childNodes) {
          if (k.nodeType === 1 && !ours(k)) out.push(k);
          else if (k.nodeType === 3 && k.nodeValue.trim()) out.push(k);
        }
        if (n.shadowRoot) out.unshift({ shadow: n.shadowRoot });
        return out;
      };
      function row(n, depth) {
        const isEl = n.nodeType === 1;
        const ch = isEl ? kids(n) : [];
        const hasKids = ch.some((k) => k.nodeType === 1 || k.shadow);
        const r = el('div', {
          class: 'node',
          role: 'treeitem',
          'data-sel': String(n === node),
          style: `padding-left:${depth * 12}px`,
          'aria-expanded': hasKids ? String(expanded.has(n)) : false,
        });
        const caret = el('span', { class: 'caret', text: hasKids ? (expanded.has(n) ? '▾' : '▸') : '' });
        caret.addEventListener('click', (e) => {
          e.stopPropagation();
          if (hasKids) {
            expanded.has(n) ? expanded.delete(n) : expanded.add(n);
            drawTree();
          }
        });
        if (!isEl) {
          r.append(caret, el('span', { class: 'tx', text: '“' + trunc(n.nodeValue.trim(), 50) + '”' }));
          return r;
        }
        const tag = n.tagName.toLowerCase();
        r.append(caret, el('span', { class: 'tg', text: '<' + tag }));
        for (const a of ['id', 'class'])
          if (n.getAttribute(a))
            r.append(el('span', { class: 'at', text: ` ${a}="${trunc(n.getAttribute(a), 28)}"` }));
        r.append(el('span', { class: 'tg', text: '>' }));
        if (!hasKids && n.textContent.trim())
          r.append(el('span', { class: 'tx', text: ' ' + trunc(n.textContent.trim(), 30) }));
        r.addEventListener('click', () => {
          bus.set(n, 'dom');
        });
        r.addEventListener('mouseenter', () => api.showHov(n));
        r.addEventListener('mouseleave', () => api.showHov(null));
        return r;
      }
      function drawTree() {
        tree.textContent = '';
        let count = 0;
        const MAX = 800;
        const walk = (n, d) => {
          if (count++ > MAX) return;
          tree.append(row(n, d));
          if (n.nodeType === 1 && expanded.has(n))
            for (const k of kids(n)) {
              if (k.shadow) {
                tree.append(
                  el(
                    'div',
                    { class: 'node', style: `padding-left:${(d + 1) * 12}px` },
                    el('span', { class: 'tx', text: '#shadow-root (open)' })
                  )
                );
                for (const s of kids(k.shadow)) walk(s, d + 2);
              } else walk(k, d + 1);
            }
        };
        walk(document.documentElement, 0);
        if (count > MAX)
          tree.append(
            el('div', { class: 'tx', text: `… tree truncated at ${MAX} rows — search or expand fewer nodes.` })
          );
        const sel = tree.querySelector('[data-sel=true]');
        if (sel) sel.scrollIntoView({ block: 'nearest' });
      }
      const reveal = (n) => {
        for (let p = n.parentElement; p; p = p.parentElement) expanded.add(p);
      };
      function drawDetail() {
        detail.textContent = '';
        if (!node || !node.isConnected) return;
        const n = node;
        const protectedNode = n === document.documentElement || n === document.body || n === document.head;
        const card = el('div', { class: 'card' }, el('h4', { text: 'Selected · ' + label(n) }));
        const attrs = el('div', {});
        [...n.attributes].forEach((a) => {
          const nm = a.name;
          const vi = el('input', {
            class: 'mono',
            value: a.value,
            'aria-label': nm + ' value',
            style: 'flex:1',
            onchange: (e) => {
              const prev = n.getAttribute(nm),
                nv = e.target.value;
              api.act(
                'Edit @' + nm,
                () => n.setAttribute(nm, nv),
                () => (prev === null ? n.removeAttribute(nm) : n.setAttribute(nm, prev))
              );
              drawTree();
            },
          });
          attrs.append(
            el(
              'div',
              { class: 'decl' },
              el('span', {
                class: 'mono',
                style: 'width:32%;color:#7dd3fc;overflow:hidden;text-overflow:ellipsis',
                text: nm,
              }),
              vi,
              el('button', {
                text: '✕',
                title: 'Remove attribute',
                'aria-label': 'Remove ' + nm,
                onclick: () => {
                  const prev = n.getAttribute(nm);
                  api.act(
                    'Remove @' + nm,
                    () => n.removeAttribute(nm),
                    () => n.setAttribute(nm, prev)
                  );
                  drawDetail();
                  drawTree();
                },
              })
            )
          );
        });
        const addA = el('input', {
          class: 'mono',
          placeholder: '+ attribute=value (Enter)',
          'aria-label': 'Add attribute',
          style: 'width:100%;margin-top:4px',
          onkeydown: (e) => {
            if (e.key !== 'Enter') return;
            const m = /^\s*([a-zA-Z_:][\w:.-]*)\s*=?\s*(.*)$/.exec(e.target.value);
            if (!m || /^on/i.test(m[1])) {
              e.target.value = '';
              return;
            }
            const prev = n.getAttribute(m[1]);
            api.act(
              'Add @' + m[1],
              () => n.setAttribute(m[1], m[2]),
              () => (prev === null ? n.removeAttribute(m[1]) : n.setAttribute(m[1], prev))
            );
            drawDetail();
            drawTree();
          },
        });
        card.append(attrs, addA);
        if (!n.firstElementChild && !/^(SCRIPT|STYLE|IFRAME|TEXTAREA|INPUT)$/.test(n.tagName)) {
          const ta = el('textarea', {
            rows: 2,
            'aria-label': 'Text content',
            style: 'width:100%;margin-top:6px',
            value: n.textContent,
            onchange: (e) => {
              const prev = n.innerHTML,
                nv = e.target.value;
              api.act(
                'Edit text',
                () => {
                  n.textContent = nv;
                },
                () => {
                  n.innerHTML = prev;
                }
              );
              drawTree();
            },
          });
          card.append(ta);
        }
        const hidden = getComputedStyle(n).display === 'none';
        card.append(
          el(
            'div',
            { class: 'row', style: 'margin-top:8px' },
            el('button', { class: 'btn', text: 'Scroll to', onclick: () => hl(n) }),
            el('button', { class: 'btn', text: 'Inspect', onclick: () => bench.open('inspect') }),
            el('button', {
              class: 'btn',
              text: 'Copy HTML',
              onclick: (e) => {
                copy(n.outerHTML.slice(0, 200000));
                e.target.textContent = 'Copied ✓';
              },
            }),
            el('button', { class: 'btn', text: 'Copy selector', onclick: () => copy(api.pathOf(n)) }),
            el('button', {
              class: 'btn',
              text: 'Hide',
              disabled: protectedNode || hidden,
              onclick: () => {
                const prev = api.snapshot(n, ['display']);
                api.act(
                  'Hide ' + label(n),
                  () => api.setProps(n, { display: 'none' }),
                  () => api.setProps(n, prev)
                );
                drawDetail();
              },
            }),
            el('button', {
              class: 'btn',
              text: 'Delete',
              disabled: protectedNode,
              onclick: () => {
                const par = n.parentNode,
                  nxt = n.nextSibling;
                api.act(
                  'Delete ' + label(n),
                  () => n.remove(),
                  () => par.insertBefore(n, nxt)
                );
                node = par.nodeType === 1 ? par : document.body;
                bus.cur = node;
                drawTree();
                drawDetail();
              },
            })
          )
        );
        detail.append(card);
      }
      bus.on('dom', (n, from) => {
        if (current !== 'dom') return;
        node = n;
        reveal(n);
        drawTree();
        drawDetail();
        if (from !== 'dom') hl(n);
      });
      function runSearch() {
        const q = search.value.trim();
        matches = [];
        mi = 0;
        if (!q) {
          info.textContent = '';
          return;
        }
        try {
          matches = [...document.querySelectorAll(q)].filter((e) => !ours(e)).slice(0, 300);
        } catch (e) {
          matches = [];
        }
        if (!matches.length) {
          const t = q.toLowerCase();
          for (const e of document.body.querySelectorAll('*')) {
            if (ours(e) || !hasOwnText(e)) continue;
            if ([...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.toLowerCase().includes(t))) {
              matches.push(e);
              if (matches.length >= 300) break;
            }
          }
        }
        info.textContent = matches.length ? `${matches.length} match(es)` : 'No matches';
        if (matches.length) show(0);
      }
      function show(i) {
        if (!matches.length) return;
        mi = (i + matches.length) % matches.length;
        info.textContent = `${mi + 1} / ${matches.length}`;
        bus.set(matches[mi], 'dom-search');
      }
      function go(d) {
        matches.length ? show(mi + d) : runSearch();
      }
      search.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          matches.length && search.value === (search._last || '')
            ? go(e.shiftKey ? -1 : 1)
            : ((search._last = search.value), runSearch());
        }
      });
      reveal(node);
      drawTree();
      drawDetail();
    },
  });

  /* ================= Design Intelligence ================= */
  function runAudit() {
    const issues = [],
      add = (sev, cat, msg, n) => issues.push({ sev, cat, msg, node: n });
    const all = [...document.body.querySelectorAll('*')]
      .filter((e) => !ours(e) && !/^(SCRIPT|STYLE|NOSCRIPT|LINK|META|TEMPLATE|HEAD|BR|WBR)$/.test(e.tagName))
      .slice(0, 5000);
    const vis = all.filter(visible);
    const seen = new Map();
    let skipped = 0,
      checked = 0;
    for (const e of vis) {
      if (checked > 1500) break;
      if (!hasOwnText(e)) continue;
      checked++;
      const t = textContrast(e);
      if (!t) continue;
      if (t.unknown) {
        skipped++;
        continue;
      }
      const need = t.large ? 3 : 4.5;
      if (t.ratio < need) {
        const key = t.fg + t.bg + t.px;
        if (seen.has(key)) {
          seen.get(key).n++;
          continue;
        }
        const rec = { n: 1 };
        seen.set(key, rec);
        add(
          'error',
          'Contrast',
          `Contrast ${t.ratio.toFixed(2)}:1 (needs ${need}:1) — ${t.fg} on ${t.bg}, ${Math.round(t.px)}px`,
          e
        );
        issues[issues.length - 1].rec = rec;
      }
    }
    for (const i of issues) if (i.rec && i.rec.n > 1) i.msg += ` · +${i.rec.n - 1} more like this`;
    document.querySelectorAll('img').forEach((i) => {
      if (ours(i)) return;
      if (
        !i.hasAttribute('alt') &&
        i.getAttribute('role') !== 'presentation' &&
        i.getAttribute('aria-hidden') !== 'true'
      )
        add('error', 'Accessibility', 'Image has no alt attribute', i);
    });
    document
      .querySelectorAll(
        'input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]),select,textarea'
      )
      .forEach((f) => {
        if (ours(f) || !visible(f)) return;
        if (!accName(f)) add('error', 'Accessibility', 'Form field has no label', f);
      });
    document.querySelectorAll('button,a[href],[role=button]').forEach((x) => {
      if (ours(x) || !visible(x)) return;
      if (!accName(x))
        add('error', 'Accessibility', (x.tagName === 'A' ? 'Link' : 'Button') + ' has no accessible name', x);
    });
    let tiny = 0;
    const small = [];
    document
      .querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button]')
      .forEach((x) => {
        if (ours(x) || !visible(x)) return;
        const r = x.getBoundingClientRect();
        if (r.width < 24 || r.height < 24) {
          tiny++;
          if (small.length < 20) small.push(x);
        }
      });
    small.forEach((x) => {
      const r = x.getBoundingClientRect();
      add(
        'warning',
        'Tap targets',
        `Touch target ${Math.round(r.width)}×${Math.round(r.height)}px is under 24×24px`,
        x
      );
    });
    if (tiny > small.length)
      add('info', 'Tap targets', `${tiny - small.length} more small targets not listed`, null);
    const h = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((x) => !ours(x)),
      h1 = h.filter((x) => x.tagName === 'H1');
    if (!h1.length) add('warning', 'Structure', 'Page has no <h1>', null);
    else if (h1.length > 1) add('info', 'Structure', `Page has ${h1.length} <h1> elements`, h1[1]);
    let last = 0;
    h.forEach((x) => {
      const l = +x.tagName[1];
      if (last && l > last + 1) add('warning', 'Structure', `Heading level skips from h${last} to h${l}`, x);
      last = l;
    });
    if (!document.documentElement.lang)
      add('warning', 'Structure', 'The <html> element has no lang attribute', document.documentElement);
    if (!document.title.trim()) add('warning', 'Structure', 'Page has no <title>', null);
    if (!document.querySelector('meta[name=viewport]'))
      add('warning', 'Responsive', 'No viewport meta tag — mobile layout may be scaled down', null);
    let smallText = 0,
      firstSmall = null;
    vis.forEach((e) => {
      if (hasOwnText(e) && (parseFloat(getComputedStyle(e).fontSize) || 16) < 12) {
        smallText++;
        firstSmall ||= e;
      }
    });
    if (smallText) add('info', 'Typography', `${smallText} text element(s) are smaller than 12px`, firstSmall);
    /* tokens */
    const colors = new Map(),
      fonts = new Map(),
      sizes = new Map(),
      spacing = new Map(),
      radii = new Map();
    let shadows = 0;
    const bump = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
    vis.slice(0, 3000).forEach((e) => {
      const cs = getComputedStyle(e);
      if (hasOwnText(e)) {
        const c = parseColor(cs.color);
        if (c && c[3] > 0) bump(colors, hex(c));
        const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
        bump(fonts, fam);
        bump(sizes, Math.round(parseFloat(cs.fontSize)) + 'px');
      }
      const bg = parseColor(cs.backgroundColor);
      if (bg && bg[3] > 0.05) bump(colors, hex(blend(bg, [255, 255, 255, 1])));
      if (parseFloat(cs.borderTopWidth) > 0) {
        const bc = parseColor(cs.borderTopColor);
        if (bc && bc[3] > 0) bump(colors, hex(bc));
      }
      for (const p of ['paddingTop', 'paddingLeft', 'marginTop', 'marginLeft']) {
        const v = Math.round(parseFloat(cs[p]));
        if (v > 0 && v <= 160) bump(spacing, v + 'px');
      }
      const rd = Math.round(parseFloat(cs.borderTopLeftRadius));
      if (rd > 0) bump(radii, rd + 'px');
      if (cs.boxShadow && cs.boxShadow !== 'none') shadows++;
    });
    const top = (m, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
    const errors = issues.filter((i) => i.sev === 'error').length,
      warnings = issues.filter((i) => i.sev === 'warning').length;
    const score = Math.max(0, Math.round(100 - Math.min(60, errors * 4) - Math.min(30, warnings * 1.5)));
    return {
      issues,
      score,
      errors,
      warnings,
      infos: issues.length - errors - warnings,
      scanned: vis.length,
      skipped,
      tokens: {
        colors: top(colors, 14),
        fonts: top(fonts, 6),
        sizes: [...sizes.keys()]
          .map((k) => parseInt(k, 10))
          .sort((a, b) => a - b)
          .filter((v, i, a) => a.indexOf(v) === i),
        spacing: top(spacing, 10),
        radii: top(radii, 6),
        shadows,
      },
    };
  }
  const saveAudit = (kind, data) => {
    api.storeGet('morphix:audits', {}).then((all) => {
      all[location.hostname] = {
        ...(all[location.hostname] || {}),
        [kind]: { ...data, time: new Date().toISOString() },
      };
      const keys = Object.keys(all);
      if (keys.length > 60) delete all[keys[0]];
      api.storeSet('morphix:audits', all);
    });
  };
  ctx.saveAudit = saveAudit;
  let lastAudit = null;
  register('design', {
    title: 'Design',
    long: 'Design Intelligence',
    build(b, c) {
      const out = el('div', {});
      let filter = 'all';
      b.append(
        el(
          'div',
          { class: 'row' },
          el('button', {
            class: 'btn p',
            'data-quick': '1',
            text: lastAudit ? 'Run audit again' : 'Run audit',
            onclick: () => run(),
          }),
          el('span', { class: 'mut', text: 'Scans the visible page. Nothing is sent anywhere.' })
        ),
        out
      );
      function run() {
        out.textContent = '';
        out.append(el('p', { class: 'mut', text: 'Scanning…' }));
        setTimeout(() => {
          try {
            lastAudit = runAudit();
            saveAudit('design', {
              score: lastAudit.score,
              errors: lastAudit.errors,
              warnings: lastAudit.warnings,
              url: location.origin + location.pathname,
            });
          } catch (e) {
            out.textContent = '';
            out.append(el('p', { class: 'err', text: 'Audit failed: ' + e.message }));
            return;
          }
          draw();
        }, 30);
      }
      function tokenCard(a) {
        const t = a.tokens,
          card = el('div', { class: 'card' }, el('h4', { text: 'Design tokens' }));
        const sect = (name, nodes) =>
          nodes.length
            ? [
                el('div', { class: 'mut', style: 'margin:8px 0 4px', text: name }),
                el('div', { class: 'grid' }, nodes),
              ]
            : [];
        card.append(
          ...sect(
            'Colours',
            t.colors.map(([h, n]) =>
              el(
                'div',
                { class: 'tok', title: h + ' · ' + n + ' uses' },
                el('span', { class: 'sw', style: 'background:' + h }),
                h + ' ×' + n
              )
            )
          ),
          ...sect(
            'Fonts',
            t.fonts.map(([f, n]) => el('div', { class: 'tok', title: f, text: f + ' ×' + n }))
          ),
          ...sect('Type scale', [el('div', { class: 'tok', text: t.sizes.join(' · ') + ' px' })]),
          ...sect(
            'Spacing',
            t.spacing.map(([s, n]) => el('div', { class: 'tok', text: s + ' ×' + n }))
          ),
          ...sect(
            'Radii',
            t.radii.map(([s, n]) => el('div', { class: 'tok', text: s + ' ×' + n }))
          )
        );
        card.append(
          el(
            'div',
            { class: 'row', style: 'margin-top:10px' },
            el('button', {
              class: 'btn',
              text: 'Copy CSS variables',
              onclick: (e) => {
                const css =
                  ':root {\n' +
                  t.colors.map(([h], i) => `  --color-${i + 1}: ${h};`).join('\n') +
                  '\n' +
                  t.fonts.map(([f], i) => `  --font-${i + 1}: "${f}";`).join('\n') +
                  '\n' +
                  t.sizes.map((s) => `  --text-${s}: ${s}px;`).join('\n') +
                  '\n' +
                  t.spacing.map(([s]) => `  --space-${parseInt(s, 10)}: ${s};`).join('\n') +
                  '\n' +
                  t.radii.map(([s]) => `  --radius-${parseInt(s, 10)}: ${s};`).join('\n') +
                  '\n}';
                e.target.textContent = copy(css) ? 'Copied ✓' : 'Copy failed';
              },
            }),
            el('button', {
              class: 'btn',
              text: 'Copy JSON',
              onclick: (e) => {
                e.target.textContent = copy(
                  JSON.stringify(
                    {
                      colors: t.colors.map((c) => c[0]),
                      fonts: t.fonts.map((f) => f[0]),
                      fontSizes: t.sizes,
                      spacing: t.spacing.map((s) => s[0]),
                      radii: t.radii.map((s) => s[0]),
                    },
                    null,
                    2
                  )
                )
                  ? 'Copied ✓'
                  : 'Copy failed';
              },
            })
          )
        );
        return card;
      }
      function draw() {
        const a = lastAudit;
        out.textContent = '';
        if (!a) return;
        const col = a.score >= 85 ? 'var(--ok)' : a.score >= 60 ? 'var(--warn)' : 'var(--err)';
        out.append(
          el(
            'div',
            { class: 'card' },
            el(
              'div',
              { class: 'row', style: 'margin:0' },
              el('div', { class: 'score', style: 'border-color:' + col, text: String(a.score) }),
              el(
                'div',
                {},
                el('b', { text: 'Design score' }),
                el('div', { class: 'mut', text: `${a.errors} errors · ${a.warnings} warnings · ${a.infos} notes` }),
                el('div', {
                  class: 'mut',
                  text: `${a.scanned} visible elements scanned${a.skipped ? ' · ' + a.skipped + ' text on images/gradients not measurable' : ''}`,
                })
              )
            )
          )
        );
        const chips = el(
          'div',
          { class: 'chips', style: 'margin-bottom:6px' },
          ...[
            ['all', 'All'],
            ['error', 'Errors'],
            ['warning', 'Warnings'],
            ['info', 'Notes'],
          ].map(([k, t]) =>
            el('button', {
              class: 'chip',
              'aria-pressed': String(filter === k),
              text: t,
              onclick: () => {
                filter = k;
                draw();
              },
            })
          )
        );
        const list = el('div', {});
        const shown = a.issues.filter((i) => filter === 'all' || i.sev === filter);
        shown.slice(0, 120).forEach((i) =>
          list.append(
            el(
              'div',
              {
                class: 'issue',
                role: 'button',
                tabindex: '0',
                onclick: () => {
                  if (i.node && i.node.isConnected) {
                    bus.set(i.node, 'design');
                    hl(i.node);
                  }
                },
                onkeydown: (e) => {
                  if (e.key === 'Enter' && i.node) {
                    bus.set(i.node, 'design');
                    hl(i.node);
                  }
                },
              },
              el('span', { class: 'dot ' + i.sev }),
              el(
                'div',
                { class: 't' },
                i.msg,
                el('small', { text: i.cat + (i.node ? ' · ' + trunc(label(i.node), 50) : '') })
              )
            )
          )
        );
        if (!shown.length)
          list.append(
            el('p', {
              class: 'ok',
              text: a.issues.length ? 'Nothing in this category.' : '✓ No issues found by these checks.',
            })
          );
        if (shown.length > 120)
          list.append(el('p', { class: 'mut', text: `+${shown.length - 120} more not shown` }));
        out.append(el('div', { class: 'card' }, el('h4', { text: 'Findings' }), chips, list), tokenCard(a));
      }
      if (lastAudit) draw();
    },
  });
})();
