/* Morphix Studio — on-page engine (isolated world, injected on demand).
   Every change goes through act() so it is reversible; nothing leaves the device. */
(() => {
  'use strict';
  if (window.__morphix) {
    window.__morphix.show();
    return;
  }

  const KEYS = {
    V: 'tool:select',
    T: 'tool:text',
    H: 'tool:hide',
    B: 'tool:draw',
    E: 'tool:eraser',
    G: 'tool:paint',
    C: 'tool:style',
    S: 'tool:spot',
    N: 'tool:addtext',
    A: 'tool:arrow',
    U: 'tool:shape',
    J: 'tool:emoji',
    F: 'tool:blurElement',
    M: 'tool:move',
    I: 'tool:image',
    Q: 'tool:anonymize',
    O: 'tool:notepad',
    K: 'tool:sticky',
  };
  const AKEYS = { D: 'design', X: 'inspect', Z: 'dom', W: 'snippets', R: 'resp', P: 'perf' };
  const PAGE_TOOLS = new Set([
    'tool:fonts',
    'tool:measure',
    'tool:inspect',
    'tool:pick',
    'tool:text',
    'tool:hide',
    'tool:paint',
    'tool:style',
    'tool:spot',
    'tool:move',
    'tool:image',
  ]);
  const DRAG_TOOLS = new Set([
    'tool:region',
    'tool:draw',
    'tool:eraser',
    'tool:shape',
    'tool:arrow',
    'tool:blurElement',
    'tool:addtext',
    'tool:emoji',
    'tool:sticky',
  ]);
  const MAXOBJ = 500,
    MAXSESSION = 5e6;

  const V = window.MorphixVectors,
    W = window.MorphixWorkspace;
  const S = {
    active: true,
    draft: '',
    view: 'compact',
    floating: false,
    collapsed: [],
    paletteWidth: 0,
    tileSize: 36,
    host: location.hostname,
    bench: null,
    density: 'comfortable',
    tool: null,
    panel: null,
    theme: 'dark',
    dockSide: 'right',
    connected: true,
    status: '',
    canUndo: false,
    canRedo: false,
    layers: [],
    history: [],
    historyIndex: 0,
    selection: null,
    kits: [],
    rules: [],
    opts: { ...W.defaults },
  };
  let savedOptions = { ...S.opts },
    closing = false;
  const listeners = [];
  const emit = () => {
    S.canUndo = H.idx > 0;
    S.canRedo = H.idx < H.stack.length;
    S.historyIndex = H.idx;
    S.undoN = H.idx;
    S.redoN = H.stack.length - H.idx;
    S.hiddenCount = [...touched].filter((e) => mxProps.get(e)?.display === 'none').length;
    if (S.panel === 'saveSession')
      S.sessCount =
        (S.opts.sessObjs !== false ? objs.length : 0) +
        (S.opts.sessEdits !== false ? collectEdits(false).length : 0);
    S.history = H.stack.map((h, i) => ({ label: h.label, undone: i >= H.idx }));
    S.layers = [...objs].reverse().map((o) => ({ id: o.id, label: o.label(), sel: selected.has(o.id) }));
    listeners.forEach((f) => {
      try {
        f(S);
      } catch (e) {}
    });
    try {
      chrome.runtime.sendMessage({ mx: 'state', state: S }).catch(() => {});
    } catch (e) {}
  };
  const say = (t) => {
    S.status = t;
    emit();
  };

  /* ---------- history ---------- */
  const H = { stack: [], idx: 0 };
  function rec(label, redo, undo) {
    if (H.collect) {
      H.collect.push({ redo, undo });
      return;
    }
    H.stack.length = H.idx;
    H.stack.push({ label, redo, undo });
    H.idx++;
    autosaveSoon();
  }
  function act(label, redo, undo) {
    redo();
    rec(label, redo, undo);
    emit();
  }
  /* One history entry for everything done inside fn (one Ctrl+Z undoes the whole group). */
  function grouped(label, fn) {
    const prev = H.collect;
    H.collect = [];
    try {
      fn();
    } finally {
      const items = H.collect;
      H.collect = prev;
      if (items.length)
        rec(
          label,
          () => items.forEach((i) => i.redo()),
          () => [...items].reverse().forEach((i) => i.undo())
        );
    }
    emit();
  }
  function undo() {
    settleInputs();
    if (H.idx > 0) {
      H.stack[--H.idx].undo();
      afterHistory();
      say('Undid: ' + H.stack[H.idx].label);
    }
  }
  function redo() {
    settleInputs();
    if (H.idx < H.stack.length) {
      H.stack[H.idx++].redo();
      afterHistory();
      say('Redid: ' + H.stack[H.idx - 1].label);
    }
  }
  function afterHistory() {
    selectNone();
    if (styleSel?.isConnected) pickStyle(styleSel);
    pPaint();
    autosaveSoon();
  }
  function jump(i) {
    settleInputs();
    i = clamp(Math.trunc(+i) || 0, 0, H.stack.length);
    while (H.idx > i) {
      H.stack[--H.idx].undo();
    }
    while (H.idx < i) {
      H.stack[H.idx++].redo();
    }
    afterHistory();
    emit();
  }

  /* ---------- hosts (closed shadow roots keep page CSS out) ---------- */
  const mkHost = (id, css) => {
    const h = document.createElement('div');
    h.id = id;
    h.style.cssText = css;
    return h;
  };
  let DOCKW = 300;
  const dockHost = mkHost(
    'morphix-studio-dock',
    'all:initial!important;position:fixed!important;top:0!important;right:0!important;width:' +
      DOCKW +
      'px!important;height:100vh!important;z-index:2147483647!important;overflow:hidden!important;box-shadow:-6px 0 28px rgba(0,0,0,.28)!important;border-left:1px solid rgba(120,120,160,.28)!important;border-right:0!important'
  );
  const layerHost = mkHost(
    'morphix-studio-layer',
    'all:initial!important;position:absolute!important;top:0!important;left:0!important;width:0!important;height:0!important;z-index:2147483000!important;pointer-events:none!important'
  );
  const dock = dockHost.attachShadow({ mode: 'closed' });
  const L = layerHost.attachShadow({ mode: 'closed' });
  const printCss = document.createElement('style');
  printCss.textContent =
    '@media print{#morphix-studio-dock{display:none!important}html.mx-docked{margin:0!important;width:auto!important}}' +
    'html.mx-docked{margin-right:var(--mx-dock-w,300px)!important;width:auto!important}html.mx-docked.mx-left{margin-right:0!important;margin-left:var(--mx-dock-w,300px)!important}' +
    'body.mx-cb{position:relative!important}html.mx-docked .mx-shift{margin-right:var(--mx-dock-w,300px)!important;max-width:var(--mx-free,100%)!important;box-sizing:border-box!important}' +
    'html.mx-docked.mx-left .mx-shift{margin-right:0!important;margin-left:var(--mx-dock-w,300px)!important}html.mx-docked.mx-unmin body,html.mx-docked.mx-unmin body *{min-width:0!important}' +
    'html.mx-pick,html.mx-pick *{cursor:crosshair!important}';
  function setDockWidth(w) {
    DOCKW = clamp(Math.round(+w) || 300, 260, 420);
    dockHost.style.setProperty('width', DOCKW + 'px', 'important');
    applyDock();
  }
  /* Docking: reserve the panel width so the site reflows instead of being covered. */
  let dockQ = 0,
    shifted = new Set();
  function applyDock() {
    const compact = S.view === 'compact' && S.floating;
    dockHost.style.setProperty('height', compact ? '0px' : '100vh', 'important');
    dockHost.style.setProperty('width', compact ? '0px' : DOCKW + 'px', 'important');
    dockHost.style.setProperty('overflow', compact ? 'visible' : 'hidden', 'important');
    dockHost.style.setProperty('box-shadow', compact ? 'none' : '0 0 22px #0002', 'important');
    dockHost.style.setProperty('left', compact || S.dockSide === 'left' ? '0' : 'auto', 'important');
    dockHost.style.setProperty('right', !compact && S.dockSide === 'right' ? '0' : 'auto', 'important');
    const d = document.documentElement,
      on = !compact && S.active && dockHost.isConnected && dockHost.style.display !== 'none',
      left = S.dockSide === 'left';
    d.classList.toggle('mx-docked', on);
    d.classList.toggle('mx-left', on && left);
    d.style.setProperty('--mx-dock-w', DOCKW + 'px');
    for (const e of shifted) e.classList.remove('mx-shift');
    shifted.clear();
    d.classList.remove('mx-unmin');
    document.body?.classList.remove('mx-cb');
    if (!on) {
      d.style.removeProperty('--mx-free');
      d.style.removeProperty('--mx-dock-w');
      return;
    }
    if (document.body && getComputedStyle(document.body).position === 'static')
      document.body.classList.add('mx-cb');
    const free = innerWidth - DOCKW;
    d.style.setProperty('--mx-free', free + 'px');
    let n = 0;
    for (const e of document.body ? document.body.querySelectorAll('*') : []) {
      if (++n > 3000) break;
      if (isOurs(e)) continue;
      const cs = getComputedStyle(e);
      if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
      const r = e.getBoundingClientRect();
      if (r.width && (left ? r.left < DOCKW : r.right > free + 1)) {
        e.classList.add('mx-shift');
        shifted.add(e);
      }
    }
    if (d.scrollWidth > innerWidth + 2) d.classList.add('mx-unmin');
  }
  const dockSoon = () => {
    cancelAnimationFrame(dockQ);
    dockQ = requestAnimationFrame(applyDock);
  };
  addEventListener('resize', dockSoon);
  const LCSS = `*{box-sizing:border-box}.o{position:absolute;transform-origin:50% 50%;user-select:none}.o svg{display:block;width:100%;height:100%;overflow:visible}
.o[data-sel=true]{outline:none}[data-ph]:empty:before{content:attr(data-ph);color:#9aa0b4;font-weight:700;pointer-events:none}
.cap{touch-action:none;position:fixed;inset:0;pointer-events:auto;cursor:crosshair;display:none}.cap.on{display:block}
.hov{position:fixed;pointer-events:none;border:2px solid #0b826a;background:rgba(16,154,122,.12);border-radius:3px;display:none;z-index:3}
.hov.pick{border-color:#22c55e;background:rgba(34,197,94,.12)}
.showblur .blurobj{outline:1px dashed rgba(16,154,122,.85)}
.uic{position:absolute;left:0;top:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:2}
.selbox{position:absolute;pointer-events:none;display:none;border:1px solid #0b826a;box-sizing:border-box;z-index:3}
.h{touch-action:none;position:absolute;width:10px;height:10px;border-radius:2px;background:#0b826a;border:1px solid #fff;pointer-events:auto;z-index:2;box-sizing:border-box}
.h.nw{left:-6px;top:-6px;cursor:nwse-resize}.h.ne{right:-6px;top:-6px;cursor:nesw-resize}.h.sw{left:-6px;bottom:-6px;cursor:nesw-resize}.h.se{right:-6px;bottom:-6px;cursor:nwse-resize}
.h.n{left:50%;top:-6px;margin-left:-8px;width:16px;height:8px;cursor:ns-resize}.h.s{left:50%;bottom:-6px;margin-left:-8px;width:16px;height:8px;cursor:ns-resize}.h.w{top:50%;left:-6px;margin-top:-8px;width:8px;height:16px;cursor:ew-resize}.h.e{top:50%;right:-6px;margin-top:-8px;width:8px;height:16px;cursor:ew-resize}.h.ep{cursor:move}
.otb{position:absolute;display:none;gap:2px;padding:4px;background:#172125;border:1px solid #304249;border-radius:9px;box-shadow:0 8px 22px rgba(0,0,0,.45);pointer-events:auto;z-index:6}
.otb button{width:26px;height:26px;padding:0;border:0;border-radius:6px;background:none;color:#eff7f8;cursor:pointer;display:grid;place-items:center}.otb button:hover{background:#304249}.otb button:disabled{opacity:.4;cursor:default}
.pop{position:absolute;display:none;padding:8px;background:#172125;border:1px solid #304249;border-radius:10px;box-shadow:0 8px 22px rgba(0,0,0,.45);pointer-events:auto;z-index:7;color:#eff7f8;font:12px system-ui,sans-serif}
.prow{display:flex;gap:5px;align-items:center;margin:3px 0}.prow>span{width:48px;color:#a0b2ba}.psw{width:18px;height:18px;border-radius:50%;border:1px solid rgba(255,255,255,.35);padding:0;cursor:pointer}.psw.none{background:linear-gradient(135deg,transparent 45%,#ef4444 45% 55%,transparent 55%),#243138}.cu{width:22px;height:20px;padding:0;border:0;background:none}
.egrid{display:grid;grid-template-columns:repeat(5,30px);gap:2px}.egrid button{width:30px;height:30px;border:0;background:none;font-size:18px;border-radius:6px;cursor:pointer}.egrid button:hover{background:#304249}
.lasso{position:absolute;display:none;border:1px dashed #0b826a;background:rgba(16,154,122,.12);pointer-events:none}
.guide{position:absolute;display:none;background:#f43f5e;pointer-events:none;opacity:.85}.guide.v{top:0;width:1px}.guide.h{left:0;height:1px}
.focus{position:fixed;inset:0;pointer-events:none;display:none}
.pad{position:fixed;z-index:4;width:320px;height:300px;min-width:240px;min-height:180px;max-width:92vw;max-height:90vh;resize:both;overflow:hidden;background:#11171b;color:#eff7f8;border:1px solid #324148;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.5);pointer-events:auto;display:none;flex-direction:column;font:14px/1.45 system-ui,sans-serif}
.pad.light{background:#fff;color:#162526;border-color:#d8e3e3}
.pad header{cursor:move;padding:10px 12px;display:flex;gap:8px;align-items:center;border-bottom:1px solid #324148;user-select:none}.pad.light header,.pad.light .tbr{border-color:#d8e3e3}.pad header b{flex:1;font-size:13px}.pad .grip{color:#7d839c}
.pad button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;min-width:26px;height:26px;border-radius:6px;padding:0 6px}.pad button:hover{background:rgba(128,128,150,.22)}
.pad .tbr{display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:8px 10px;border-bottom:1px solid #324148}.pad .sep{width:1px;height:16px;background:#304249;margin:0 2px}.pad .dot{min-width:16px;width:16px;height:16px;padding:0;border-radius:50%}.pad .task{font-size:12px;padding:0 8px}
.pad .body{flex:1;padding:12px;outline:none;overflow:auto}
.modal{position:fixed;inset:0;display:none;place-items:center;background:rgba(0,0,0,.45);pointer-events:auto;z-index:6;font:13px system-ui,sans-serif}.modal.on{display:grid}
.modal div{background:#141c20;color:#eff7f8;border-radius:14px;padding:18px 22px;max-width:520px;max-height:80vh;overflow:auto;box-shadow:0 20px 60px #000a}
.modal h3{margin:0 0 10px;font-size:15px}.modal h4{margin:12px 0 4px;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:#a0b2ba}.modal ul{list-style:none;margin:0;padding:0;columns:2;column-gap:28px}.modal li{display:flex;justify-content:space-between;gap:14px;padding:4px 0}
.modal kbd{font:11px ui-monospace,monospace;border:1px solid #334348;border-radius:5px;padding:1px 6px;background:#223037}
.o [contenteditable]{outline:none}.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#141c20;color:#fff;padding:8px 14px;border-radius:10px;font:13px system-ui;display:none;pointer-events:none}`;
  const lstyle = document.createElement('style');
  lstyle.textContent = LCSS;
  const layer = document.createElement('div');
  layer.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;overflow:hidden';
  const cap = Object.assign(document.createElement('div'), { className: 'cap' });
  const hov = Object.assign(document.createElement('div'), { className: 'hov' });
  const mkd = (cls, tag = 'div') => Object.assign(document.createElement(tag), { className: cls });
  const uic = mkd('uic'),
    selbox = mkd('selbox'),
    tbar = mkd('otb'),
    pop = mkd('pop'),
    lasso = mkd('lasso'),
    guideV = mkd('guide v'),
    guideH = mkd('guide h');
  selbox.innerHTML =
    ['nw', 'ne', 'sw', 'se', 'n', 's', 'w', 'e'].map((c) => `<div class="h ${c}"></div>`).join('') +
    '<div class="h ep ep1"></div><div class="h ep ep2"></div>';
  tbar.setAttribute('role', 'toolbar');
  tbar.setAttribute('aria-label', 'Object tools');
  uic.append(selbox, tbar, pop, lasso, guideV, guideH);
  const focusEl = Object.assign(document.createElement('div'), { className: 'focus' });
  const pad = document.createElement('div');
  pad.className = 'pad';
  pad.setAttribute('role', 'dialog');
  pad.setAttribute('aria-label', 'Quick notes');
  const NOTE_COLORS = ['#c7d2fe', '#fb7185', '#fdba74', '#fde68a', '#86efac', '#93c5fd', '#c4b5fd'];
  pad.innerHTML =
    '<header><span class="grip" aria-hidden="true">⠿</span><b>Quick notes</b><button data-c="x" aria-label="Close notes" title="Close">✕</button></header>' +
    '<div class="tbr"><button data-c="bold" title="Bold"><b>B</b></button><button data-c="italic" title="Italic"><i>I</i></button><button data-c="underline" title="Underline"><u>U</u></button><button data-c="strikeThrough" title="Strikethrough"><s>S</s></button><span class="sep"></span>' +
    NOTE_COLORS.map(
      (c) =>
        `<button class="dot" data-col="${c}" style="background:${c}" title="Text color ${c}" aria-label="Text color ${c}"></button>`
    ).join('') +
    '<span class="sep"></span><button data-c="todo" class="task" title="Add a checkbox line">☑ Task</button><button data-c="removeFormat" title="Clear formatting" aria-label="Clear formatting">⌫</button></div>' +
    '<div class="body" contenteditable="true" data-ph="Type your notes here…" aria-label="Notes"></div>';
  const modal = document.createElement('div');
  modal.className = 'modal';
  const toast = Object.assign(document.createElement('div'), { className: 'toast' });
  L.append(lstyle, layer, focusEl, cap, uic, hov, pad, modal, toast);
  document.documentElement.append(layerHost, dockHost);
  document.head?.append(printCss);

  /* ---------- utilities ---------- */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const isOurs = (n) => {
    if (!n || !n.nodeType) return false;
    if (n.nodeType === 1 && typeof n.id === 'string' && n.id.startsWith('morphix-studio-')) return true;
    if (n === dockHost || n === layerHost || dockHost.contains(n) || layerHost.contains(n)) return true;
    const r = n.getRootNode?.();
    return !!(r && r.host && (r.host === dockHost || r.host === layerHost));
  };
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const doc = () => ({ x: scrollX, y: scrollY });
  function pathOf(n) {
    if (n === document.documentElement) return 'html';
    if (n === document.body) return 'body';
    if (n.id && document.querySelectorAll('#' + CSS.escape(n.id)).length === 1) return '#' + CSS.escape(n.id);
    const parts = [];
    while (n && n.nodeType === 1 && n !== document.body && n !== document.documentElement) {
      let i = 1,
        s = n;
      while ((s = s.previousElementSibling)) if (s.tagName === n.tagName) i++;
      parts.unshift(n.tagName.toLowerCase() + ':nth-of-type(' + i + ')');
      n = n.parentElement;
    }
    return 'body > ' + parts.join(' > ');
  }
  let toastT;
  function flash(t) {
    toast.textContent = t;
    toast.style.display = 'block';
    clearTimeout(toastT);
    toastT = setTimeout(() => (toast.style.display = 'none'), 1800);
  }
  function fit() {
    layerHost.style.width = layerHost.style.height = '0';
    layer.style.width = layer.style.height = '0';
    const d = document.documentElement;
    const w = Math.max(d.scrollWidth, innerWidth),
      h = Math.max(d.scrollHeight, innerHeight);
    layer.style.width = w + 'px';
    layer.style.height = h + 'px';
  }
  let fitQ = 0;
  const fitSoon = () => {
    cancelAnimationFrame(fitQ);
    fitQ = requestAnimationFrame(() => {
      fit();
      drawFocus();
    });
  };
  addEventListener('resize', fitSoon);
  addEventListener('scroll', () => drawFocus(), { passive: true });
  new ResizeObserver(fitSoon).observe(document.documentElement);
  fit();

  /* allow-list sanitizer for rich text that comes from imports */
  function cleanHtml(html) {
    const t = document.createElement('template');
    t.innerHTML = String(html).slice(0, 20000);
    const ok = new Set([
      'B',
      'I',
      'U',
      'S',
      'STRIKE',
      'STRONG',
      'EM',
      'BR',
      'SPAN',
      'DIV',
      'P',
      'LI',
      'UL',
      'FONT',
    ]);
    (function walk(n) {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 3) continue;
        if (c.nodeType !== 1 || !ok.has(c.tagName)) {
          c.remove();
          continue;
        }
        for (const a of [...c.attributes]) {
          if (a.name === 'color' && c.tagName === 'FONT' && /^(#[0-9a-f]{3,8}|rgb\([\d\s,]+\))$/i.test(a.value))
            continue;
          if (a.name === 'style') {
            c.setAttribute(
              'style',
              a.value
                .split(';')
                .filter((r) =>
                  /^\s*(color|background-color|font-size|font-weight|font-style|text-decoration)\s*:\s*[#\w(),.\s%-]+$/i.test(
                    r
                  )
                )
                .join(';')
            );
          } else c.removeAttribute(a.name);
        }
        walk(c);
      }
    })(t.content);
    return t.innerHTML;
  }

  /* ---------- per-element tracked style edits ---------- */
  const originals = new WeakMap();
  const mxProps = new WeakMap();
  const touched = new Set();
  const htmlEdits = new Map();
  function setProps(elm, props) {
    let m = mxProps.get(elm);
    if (!m) mxProps.set(elm, (m = {}));
    let orig = originals.get(elm);
    if (!orig) originals.set(elm, (orig = new Map()));
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === '') {
        const entry = orig.get(k);
        if (entry) {
          if (entry.value) elm.style.setProperty(k, entry.value, entry.priority);
          else elm.style.removeProperty(k);
          orig.delete(k);
        }
        delete m[k];
      } else {
        if (!orig.has(k))
          orig.set(k, { value: elm.style.getPropertyValue(k), priority: elm.style.getPropertyPriority(k) });
        elm.style.setProperty(k, v, 'important');
        m[k] = v;
      }
    }
    Object.keys(m).length ? touched.add(elm) : touched.delete(elm);
  }
  function snapshot(elm, keys) {
    const m = mxProps.get(elm) || {};
    const prev = {};
    for (const k of keys) prev[k] = m[k] ?? null;
    return prev;
  }
  function styleAct(label, elm, props) {
    const prev = snapshot(elm, Object.keys(props));
    const next = { ...props };
    act(
      label,
      () => setProps(elm, next),
      () => setProps(elm, prev)
    );
  }

  /* ---------- overlay objects ---------- */
  const objs = [];
  const selected = new Set();
  let uid = 1;
  /* ---- freehand strokes: polylines of [x,y], relative to the object's box ---- */
  const f1 = (n) => Math.round(n * 10) / 10;
  function strokesPath(strokes) {
    return (strokes || [])
      .map((st) =>
        st.length === 1
          ? `M${f1(st[0][0])} ${f1(st[0][1])}h.01`
          : 'M' + st.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L')
      )
      .join(' ');
  }
  /* Remove the part of a polyline inside circle (c, r). Segments are cut at the exact circle intersections
   (quadratic), vertices outside the circle are kept untouched. Returns the surviving polylines. */
  function clipPolyline(pts, c, r) {
    const out = [];
    let cur = [];
    const r2 = r * r,
      inside = (p) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 < r2;
    const flush = () => {
      if (cur.length) out.push(cur);
      cur = [];
    };
    if (pts.length === 1) return inside(pts[0]) ? [] : [pts];
    if (!inside(pts[0])) cur.push(pts[0]);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        fx = a[0] - c[0],
        fy = a[1] - c[1];
      const A = dx * dx + dy * dy,
        B = 2 * (fx * dx + fy * dy),
        C = fx * fx + fy * fy - r2,
        ina = C < 0,
        inb = inside(b);
      let t1 = null,
        t2 = null;
      if (A > 0) {
        const D = B * B - 4 * A * C;
        if (D > 0) {
          const q = Math.sqrt(D);
          t1 = (-B - q) / (2 * A);
          t2 = (-B + q) / (2 * A);
        }
      }
      const at = (t) => [a[0] + dx * t, a[1] + dy * t];
      if (!ina && !inb) {
        if (t1 !== null && t1 > 0 && t2 < 1) {
          cur.push(at(t1));
          flush();
          cur.push(at(t2));
        }
        cur.push(b);
      } else if (!ina && inb) {
        if (t1 !== null) cur.push(at(Math.max(0, Math.min(1, t1))));
        flush();
      } else if (ina && !inb) {
        cur = [];
        if (t2 !== null) cur.push(at(Math.max(0, Math.min(1, t2))));
        cur.push(b);
      } else {
        /* both inside: nothing survives */
      }
    }
    flush();
    return out.filter((l) => l.length > 1 || l.length === 1);
  }
  class Obj {
    constructor(type, x, y, w, h, data = {}, rot = 0) {
      this.id = uid++;
      this.type = type;
      this.x = x;
      this.y = y;
      this.w = w;
      this.h = h;
      this.rot = rot;
      this.data = data;
      this.op = 1;
      this.el = document.createElement('div');
      this.el.className = 'o';
      this.el.dataset.id = this.id;
      this.render();
    }
    label() {
      const d = this.data;
      return (
        {
          draw: 'Drawing',
          shape: V.byId.get(d.kind)?.name || 'Shape',
          arrow: (V.arrows[d.kind] || 'Classic') + ' arrow',
          text: 'Text · ' + (d.text || '').slice(0, 18),
          emoji: 'Emoji ' + (d.ch || ''),
          sticky: 'Sticky note',
          image: 'Image',
          blur: 'Blur area',
        }[this.type] || this.type
      );
    }
    place() {
      const s = this.el.style;
      s.left = this.x + 'px';
      s.top = this.y + 'px';
      s.width = this.w + 'px';
      s.height = this.h + 'px';
      s.transform = `rotate(${this.rot}deg)`;
      s.opacity = this.op == null ? 1 : this.op;
    }
    render() {
      const d = this.data,
        e = this.el;
      e.textContent = '';
      this.place();
      const svg = (inner) => {
        e.innerHTML = `<svg viewBox="0 0 ${this.w} ${this.h}" preserveAspectRatio="none">${inner}</svg>`;
      };
      if (this.type === 'draw') {
        const vw = d.vw || this.w,
          vh = d.vh || this.h;
        e.innerHTML = `<svg viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="none"><path d="${strokesPath(d.strokes)}" fill="none" stroke="${d.color}" stroke-width="${d.thick}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
      } else if (this.type === 'shape') {
        svg(V.shape(d, this.w, this.h));
      } else if (this.type === 'arrow') {
        svg(V.arrow(d));
      } else if (this.type === 'text') {
        const t = document.createElement('div');
        t.setAttribute('contenteditable', 'false');
        t.innerHTML = d.html || '';
        t.style.cssText = `font:${d.i ? 'italic ' : ''}${d.b ? '700 ' : '400 '}${d.size}px/1.25 system-ui,sans-serif;color:${d.color};padding:2px 4px;white-space:pre-wrap;min-width:20px;${d.bg && d.bg !== 'none' ? 'background:' + d.bg + ';border-radius:4px;' : ''}${d.hl ? 'background:' + d.hl + ';' : ''}text-decoration:${[d.u && 'underline', d.s && 'line-through'].filter(Boolean).join(' ') || 'none'}`;
        e.style.width = 'auto';
        e.style.height = 'auto';
        e.append(t);
        this.t = t;
      } else if (this.type === 'emoji') {
        e.style.cssText += `;font-size:${this.w * 0.8}px;line-height:${this.h}px;text-align:center`;
        e.textContent = d.ch;
      } else if (this.type === 'sticky') {
        const note = document.createElement('div');
        Object.assign(note.style, {
          width: '100%',
          height: '100%',
          padding: '12px',
          background: d.color,
          color: d.ink || '#111111',
          font:
            (d.italic ? 'italic ' : '') +
            (d.bold ? '700 ' : '400 ') +
            (d.size || 16) +
            'px/1.4 system-ui,sans-serif',
          textAlign: d.align || 'left',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          borderRadius: '4px',
          boxShadow: '0 5px 14px #0002',
          overflow: 'hidden',
        });
        if (typeof d.text === 'string') note.textContent = d.text;
        else note.innerHTML = cleanHtml(d.html || '');
        e.append(note);
      } else if (this.type === 'image') {
        const c = d.crop || { l: 0, t: 0, r: 0, b: 0 },
          fw = this.w / (1 - c.l - c.r),
          fh = this.h / (1 - c.t - c.b);
        e.style.overflow = 'hidden';
        e.style.borderRadius = (d.radius || 0) + '%';
        const i = new Image();
        i.src = d.src;
        i.alt = '';
        i.draggable = false;
        i.style.cssText = `position:absolute;left:${-c.l * fw}px;top:${-c.t * fh}px;width:${fw}px;height:${fh}px;max-width:none;display:block;pointer-events:none`;
        e.append(i);
      } else if (this.type === 'blur') {
        const sh = d.shape || 'rect',
          st = e.style;
        st.backdropFilter = st.webkitBackdropFilter = d.mode === 'solid' ? 'none' : 'blur(' + d.px + 'px)';
        st.background =
          d.mode === 'solid'
            ? d.color || '#111111'
            : d.mode === 'frost'
              ? 'rgba(235,239,250,.55)'
              : 'rgba(128,128,128,.06)';
        st.borderRadius = sh === 'ellipse' ? '50%' : sh === 'rect' ? (d.r || 0) + 'px' : '0';
        st.webkitMaskImage = st.maskImage = ['rect', 'ellipse', 'brush'].includes(sh) ? '' : V.mask(sh);
        st.maskSize = '100% 100%';
        if (sh === 'brush') {
          const vw = d.vw || this.w,
            vh = d.vh || this.h,
            svgm = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="none"><path d="${strokesPath(d.strokes)}" fill="none" stroke="#000" stroke-width="${d.bw || 28}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`,
            u = `url("data:image/svg+xml,${encodeURIComponent(svgm)}")`;
          st.webkitMaskImage = st.maskImage = u;
          st.webkitMaskSize = st.maskSize = '100% 100%';
        }
        e.classList.add('blurobj');
      }
    }
    json() {
      return {
        op: this.op,
        type: this.type,
        x: this.x,
        y: this.y,
        w: this.w,
        h: this.h,
        rot: this.rot,
        data: this.data,
      };
    }
  }
  function addObj(o, label) {
    if (['draw', 'shape', 'arrow'].includes(o.type) && o.op === 1) {
      o.op = clamp((S.opts.inkOpacity || 100) / 100, 0.1, 1);
      o.place();
    }
    if (objs.length >= MAXOBJ) return flash('Limit of ' + MAXOBJ + ' elements reached');
    act(
      label,
      () => {
        objs.push(o);
        layer.append(o.el);
        fitSoon();
      },
      () => {
        const i = objs.indexOf(o);
        if (i >= 0) objs.splice(i, 1);
        o.el.remove();
        selected.delete(o.id);
      }
    );
    selectOnly(o);
    return o;
  }
  function restack() {
    objs.forEach((o, i) => (o.el.style.zIndex = i + 1));
  }
  const origAdd = layer.append.bind(layer);
  layer.append = (...n) => {
    origAdd(...n);
    restack();
  };
  function deleteSelected() {
    const sel = objs.filter((o) => selected.has(o.id));
    if (!sel.length) return;
    const idx = sel.map((o) => objs.indexOf(o));
    act(
      'Delete ' + sel.length + ' element(s)',
      () => {
        sel.forEach((o) => {
          objs.splice(objs.indexOf(o), 1);
          o.el.remove();
        });
        selected.clear();
      },
      () => {
        sel.forEach((o, k) => {
          objs.splice(Math.min(idx[k], objs.length), 0, o);
          layer.append(o.el);
        });
        restack();
      }
    );
    paintSel();
  }
  function layerCmd(id, a) {
    const o = objs.find((x) => x.id === id);
    if (!o) return;
    const i = objs.indexOf(o),
      before = [...objs];
    const to =
      a === 'front'
        ? objs.length - 1
        : a === 'back'
          ? 0
          : a === 'up'
            ? Math.min(objs.length - 1, i + 1)
            : a === 'down'
              ? Math.max(0, i - 1)
              : i;
    if (a === 'select') {
      if (S.tool !== 'tool:select') setTool('tool:select');
      selectOnly(o);
      return;
    }
    if (a === 'del') {
      selected.clear();
      selected.add(id);
      return deleteSelected();
    }
    if (to === i) return;
    const after = [...objs];
    after.splice(i, 1);
    after.splice(to, 0, o);
    const set = (arr) => {
      objs.splice(0, objs.length, ...arr);
      restack();
    };
    act(
      'Reorder layers',
      () => set(after),
      () => set(before)
    );
    selected.clear();
    selected.add(id);
    paintSel();
  }

  /* ---------- pointer plumbing for overlay tools ---------- */
  const pt = (e) => ({ x: e.clientX + scrollX, y: e.clientY + scrollY });
  let drag = null;
  let noteEditor = null;
  function editSticky(o) {
    if (!o || o.type !== 'sticky') return;
    noteEditor?.blur();
    const input = document.createElement('textarea'),
      before = snapO(o);
    noteEditor = input;
    input.setAttribute('aria-label', 'Edit sticky note');
    input.placeholder = 'Type a note…';
    input.maxLength = 5000;
    input.value = o.data.text ?? o.el.firstChild.innerText ?? o.el.firstChild.textContent;
    input.style.cssText = o.el.firstChild.style.cssText;
    Object.assign(input.style, {
      position: 'absolute',
      left: o.x + 'px',
      top: o.y + 'px',
      width: o.w + 'px',
      height: o.h + 'px',
      resize: 'none',
      pointerEvents: 'auto',
      zIndex: '10',
      transform: 'rotate(' + o.rot + 'deg)',
      outline: '2px solid #7973ed',
      border: 'none',
      overflow: 'auto',
      userSelect: 'text',
    });
    let cancel = false;
    input.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && e.key === 'Enter')) {
        e.preventDefault();
        cancel = e.key === 'Escape';
        input.blur();
      }
    };
    input.onblur = () => {
      noteEditor = null;
      input.remove();
      if (!cancel && input.value !== input.defaultValue) {
        o.data.text = input.value;
        delete o.data.html;
        o.render();
        recObj('Edit sticky text', [[o, before, snapO(o)]]);
      }
    };
    input.defaultValue = input.value;
    uic.append(input);
    input.focus();
  }
  cap.addEventListener('dblclick', (e) => {
    if (S.tool === 'tool:select') editSticky(hitObj(pt(e)));
  });
  function onCapDown(e) {
    if (!S.active || closing) return;
    if (noteEditor) {
      noteEditor.blur();
      if (S.tool === 'tool:sticky') return;
    }
    if (tmpObj) tmpObj.t.blur();

    if (e.button !== 0) return;
    e.preventDefault();
    dock.activeElement?.blur();
    const p = pt(e);
    try {
      cap.setPointerCapture(e.pointerId);
    } catch (er) {}
    const t = S.tool,
      o = S.opts;
    if (t === 'tool:select') {
      selPointerDown(e, p);
      return;
    }
    closePop();
    selectNone();
    if (t === 'tool:draw') drag = { t, pts: [p] };
    else if (t === 'tool:eraser') {
      drag = { t };
      erase = null;
      eraseAt(p);
    } else if (t === 'tool:blurElement' && o.blurShape === 'brush') {
      drag = { t, brush: true, pts: [p], ghost: null };
    } else if (t === 'tool:shape' || t === 'tool:arrow' || t === 'tool:blurElement') {
      drag = { t, p0: p, ghost: null };
    } else if (t === 'tool:addtext') {
      placeText(p);
      drag = null;
    } else if (t === 'tool:emoji') {
      const s = o.emojiSize;
      addObj(new Obj('emoji', p.x - s / 2, p.y - s / 2, s, s, { ch: o.emoji }), 'Emoji ' + o.emoji);
    } else if (t === 'tool:sticky') {
      const note = addObj(
        new Obj('sticky', p.x, p.y, 204, 146, {
          color: o.stickyColor,
          text: S.draft,
          ink: o.stickyInk,
          size: o.stickySize,
          bold: o.stickyBold,
          italic: o.stickyItalic,
          align: o.stickyAlign,
        }),
        'Sticky note'
      );
      if (note && !S.draft) editSticky(note);
    }
  }
  function onCapMove(e) {
    if (!drag) {
      if (S.tool === 'tool:select') cap.style.cursor = hitObj(pt(e)) ? 'move' : 'default';
      return;
    }
    const p = pt(e);
    if (drag.t === 'tool:draw') {
      drag.pts.push(p);
      drawGhost();
    } else if (drag.t === 'tool:eraser') eraseAt(p);
    else if (drag.brush) {
      drag.pts.push(p);
      drawGhost();
    } else if (drag.p0) {
      drag.p1 = p;
      if (e.shiftKey && drag.t === 'tool:shape') {
        const s = Math.max(Math.abs(p.x - drag.p0.x), Math.abs(p.y - drag.p0.y));
        drag.p1 = {
          x: drag.p0.x + Math.sign(p.x - drag.p0.x || 1) * s,
          y: drag.p0.y + Math.sign(p.y - drag.p0.y || 1) * s,
        };
      }
      drawGhost();
    }
  }
  function onCapUp() {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.ghost) {
      d.ghost.el.remove();
    }
    if (d.t === 'tool:eraser') return eraseEnd();
    const o = S.opts;
    if (d.brush) {
      if (d.pts.length > 1) {
        const pad = o.blurWidth / 2 + 2,
          xs = d.pts.map((p) => p.x),
          ys = d.pts.map((p) => p.y),
          x = Math.min(...xs) - pad,
          y = Math.min(...ys) - pad,
          w = Math.max(...xs) - x + pad,
          h = Math.max(...ys) - y + pad;
        addObj(
          new Obj('blur', x, y, w, h, {
            px: o.blur,
            mode: o.blurMode,
            color: o.blurColor,
            r: 0,
            shape: 'brush',
            bw: o.blurWidth,
            strokes: [d.pts.filter((p, i) => i % 2 === 0 || i === d.pts.length - 1).map((p) => [p.x - x, p.y - y])],
            vw: w,
            vh: h,
          }),
          'Blur brush'
        );
      }
      return;
    }
    if (d.t === 'tool:draw' && d.pts.length > 1) {
      const pad = o.thick,
        xs = d.pts.map((p) => p.x),
        ys = d.pts.map((p) => p.y),
        x = Math.min(...xs) - pad,
        y = Math.min(...ys) - pad,
        w = Math.max(...xs) - x + pad,
        h = Math.max(...ys) - y + pad;
      const pts = d.pts.filter((p, i) => i % 2 === 0 || i === d.pts.length - 1).map((p) => [p.x - x, p.y - y]);
      addObj(
        new Obj('draw', x, y, Math.max(w, 1), Math.max(h, 1), {
          color: o.color,
          thick: o.thick,
          strokes: [pts],
          vw: Math.max(w, 1),
          vh: Math.max(h, 1),
        }),
        'Drawing'
      );
    } else if (d.p1 && Math.hypot(d.p1.x - d.p0.x, d.p1.y - d.p0.y) > 4) {
      const x = Math.min(d.p0.x, d.p1.x),
        y = Math.min(d.p0.y, d.p1.y),
        w = Math.max(Math.abs(d.p1.x - d.p0.x), 6),
        h = Math.max(Math.abs(d.p1.y - d.p0.y), 6);
      if (d.t === 'tool:shape')
        addObj(
          new Obj('shape', x, y, w, h, {
            kind: o.shapeKind,
            fill: o.fill,
            stroke: o.stroke,
            sw: o.strokeW,
            rad: o.shapeRadius,
          }),
          'Shape · ' + o.shapeKind
        );
      else if (d.t === 'tool:blurElement')
        addObj(
          new Obj('blur', x, y, w, h, {
            px: o.blur,
            mode: o.blurMode,
            color: o.blurColor,
            r: o.blurRadius,
            shape: o.blurShape,
          }),
          'Blur area'
        );
      else {
        const pad = 14;
        addObj(
          new Obj('arrow', x - pad, y - pad, w + pad * 2, h + pad * 2, {
            x1: d.p0.x - x + pad,
            y1: d.p0.y - y + pad,
            x2: d.p1.x - x + pad,
            y2: d.p1.y - y + pad,
            color: o.color,
            thick: o.thick,
            dash: o.arrowDash,
            kind: o.arrowKind,
            headSize: o.headSize,
          }),
          'Arrow'
        );
      }
    }
  }
  function drawGhost() {
    if (!drag) return;
    if (drag.ghost) drag.ghost.el.remove();
    const o = S.opts;
    let g;
    if (drag.brush) {
      const pad = o.blurWidth / 2 + 2,
        xs = drag.pts.map((p) => p.x),
        ys = drag.pts.map((p) => p.y),
        x = Math.min(...xs) - pad,
        y = Math.min(...ys) - pad,
        w = Math.max(...xs) - x + pad,
        h = Math.max(...ys) - y + pad;
      g = new Obj('blur', x, y, w, h, {
        px: o.blur,
        mode: o.blurMode,
        color: o.blurColor,
        r: 0,
        shape: 'brush',
        bw: o.blurWidth,
        strokes: [drag.pts.map((p) => [p.x - x, p.y - y])],
        vw: w,
        vh: h,
      });
    } else if (drag.t === 'tool:draw') {
      const xs = drag.pts.map((p) => p.x),
        ys = drag.pts.map((p) => p.y),
        pad = o.thick,
        x = Math.min(...xs) - pad,
        y = Math.min(...ys) - pad;
      {
        const w = Math.max(...xs) - x + pad,
          h = Math.max(...ys) - y + pad;
        g = new Obj('draw', x, y, w, h, {
          color: o.color,
          thick: o.thick,
          strokes: [drag.pts.map((p) => [p.x - x, p.y - y])],
          vw: w,
          vh: h,
        });
      }
    } else if (drag.p1) {
      const p0 = drag.p0,
        p1 = drag.p1,
        x = Math.min(p0.x, p1.x),
        y = Math.min(p0.y, p1.y),
        w = Math.max(Math.abs(p1.x - p0.x), 2),
        h = Math.max(Math.abs(p1.y - p0.y), 2);
      g =
        drag.t === 'tool:shape'
          ? new Obj('shape', x, y, w, h, {
              kind: o.shapeKind,
              fill: o.fill,
              stroke: o.stroke,
              sw: o.strokeW,
              rad: o.shapeRadius,
            })
          : drag.t === 'tool:blurElement'
            ? new Obj('blur', x, y, w, h, {
                px: o.blur,
                mode: o.blurMode,
                color: o.blurColor,
                r: o.blurRadius,
                shape: o.blurShape,
              })
            : new Obj('arrow', x - 14, y - 14, w + 28, h + 28, {
                x1: p0.x - x + 14,
                y1: p0.y - y + 14,
                x2: p1.x - x + 14,
                y2: p1.y - y + 14,
                color: o.color,
                thick: o.thick,
                dash: o.arrowDash,
                kind: o.arrowKind,
                headSize: o.headSize,
              });
    }
    if (g) {
      drag.ghost = g;
      layer.append(g.el);
    }
  }
  /* Eraser: one gesture = one history entry. Works on the polylines only (no DOM geometry in the hot loop). */
  let erase = null;
  function eraseAt(p) {
    const r = S.opts.eraser / 2;
    erase ||= new Map();
    for (const o of objs.slice()) {
      if (o.type !== 'draw') continue;
      const cx = o.x + o.el.offsetWidth / 2,
        cy = o.y + o.el.offsetHeight / 2,
        a = (-o.rot * Math.PI) / 180,
        dx = p.x - cx,
        dy = p.y - cy;
      const lx = (dx * Math.cos(a) - dy * Math.sin(a) + cx - o.x) * ((o.data.vw || o.w) / o.w),
        ly = (dx * Math.sin(a) + dy * Math.cos(a) + cy - o.y) * ((o.data.vh || o.h) / o.h),
        sc = (o.data.vw || o.w) / o.w;
      const rr = r * sc + o.data.thick / 2;
      if (lx < -rr || ly < -rr || lx > (o.data.vw || o.w) + rr || ly > (o.data.vh || o.h) + rr) continue;
      let changed = false;
      const next = [];
      for (const st of o.data.strokes) {
        const res = clipPolyline(st, [lx, ly], rr);
        if (res.length !== 1 || res[0].length !== st.length) changed = true;
        next.push(...res);
      }
      if (!changed) continue;
      if (!erase.has(o)) erase.set(o, { before: o.data.strokes, index: objs.indexOf(o) });
      o.data.strokes = next;
      if (!next.length) {
        const i = objs.indexOf(o);
        if (i >= 0) objs.splice(i, 1);
        o.el.remove();
        selected.delete(o.id);
      } else o.render();
    }
  }
  function eraseEnd() {
    if (!erase) return;
    const ch = [...erase.entries()];
    erase = null;
    if (!ch.length) return;
    const after = ch.map(([o]) => o.data.strokes);
    const apply = (k, strokes) => {
      const [o, info] = ch[k];
      o.data.strokes = strokes;
      if (!strokes.length) {
        const i = objs.indexOf(o);
        if (i >= 0) objs.splice(i, 1);
        o.el.remove();
      } else {
        if (!objs.includes(o)) {
          objs.splice(Math.min(info.index, objs.length), 0, o);
          layer.append(o.el);
          restack();
        }
        o.render();
      }
    };
    rec(
      'Eraser stroke',
      () => ch.forEach((_, k) => apply(k, after[k])),
      () => ch.forEach(([, info], k) => apply(k, info.before))
    );
    emit();
  }
  function placeText(p) {
    const o = S.opts,
      d = {
        html: '',
        text: '',
        color: o.textColor,
        size: o.textSize,
        b: o.t_bold,
        i: o.t_italic,
        u: o.t_underline,
        s: o.t_strike,
        hl: o.hilite,
        bg: o.textBg,
      };
    const ob = new Obj('text', p.x, p.y, 10, 10, d);
    layer.append(ob.el);
    const t = ob.t;
    t.contentEditable = 'true';
    t.dataset.ph = 'Your text…';
    Object.assign(t.style, {
      pointerEvents: 'auto',
      cursor: 'text',
      minWidth: '110px',
      minHeight: '30px',
      outline: 'none',
    });
    tmpObj = ob;
    t.focus();
    paintSel();
    let closed = false;
    const finish = () => {
      if (closed) return;
      closed = true;
      t.removeEventListener('blur', finish);
      t.contentEditable = 'false';
      const html = cleanHtml(t.innerHTML),
        keep = !ob.cancel && t.textContent.trim();
      ob.el.remove();
      tmpObj = null;
      d.html = html;
      d.text = t.textContent;
      if (keep) {
        ob.render();
        addObj(ob, 'Text');
      } else paintSel();
    };
    t.addEventListener('blur', finish);
    t.addEventListener('input', () => paintSel());
    t.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') t.blur();
    });
  }
  cap.addEventListener('pointerdown', onCapDown);
  cap.addEventListener('pointermove', onCapMove);
  cap.addEventListener('pointerup', onCapUp);
  cap.addEventListener('pointercancel', onCapUp);

  /* ---------- selection system: toolbar, handles, lasso, snapping, clipboard ---------- */
  const PALETTE = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#111111', '#ffffff'];
  const TI = {
    rot: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 11-2.6-5.9"/><path d="M20 4v5h-5"/></svg>',
    dup: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/></svg>',
    cut: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L20 4M16 16L4 4"/></svg>',
    paste:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V4a1 1 0 011-1h4a1 1 0 011 1v1"/></svg>',
    front:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
    color:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.2" fill="currentColor"/><circle cx="12" cy="7.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="10" r="1.2" fill="currentColor"/></svg>',
    del: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    emoji:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 007 0M9 9.5h.01M15 9.5h.01"/></svg>',
    crop: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v14a2 2 0 002 2h14M2 6h14a2 2 0 012 2v14"/></svg>',
  };
  let tmpObj = null,
    cropMode = false,
    objClip = [],
    pasteN = 0,
    tf = null;
  const selList = () => objs.filter((o) => selected.has(o.id)).concat(tmpObj ? [tmpObj] : []);
  function selectNone() {
    selected.clear();
    cropMode = false;
    paintSel();
  }
  function selectOnly(o) {
    selected.clear();
    if (o) selected.add(o.id);
    cropMode = false;
    paintSel();
  }
  const cloneData = (d) => {
    const c = { ...d };
    if (d.strokes) c.strokes = d.strokes.map((s) => s.map((p) => [p[0], p[1]]));
    if (d.crop) c.crop = { ...d.crop };
    return c;
  };
  const snapO = (o) => ({ x: o.x, y: o.y, w: o.w, h: o.h, rot: o.rot, op: o.op, data: cloneData(o.data) });
  const restoreO = (o, s) => {
    o.x = s.x;
    o.y = s.y;
    o.w = s.w;
    o.h = s.h;
    o.rot = s.rot;
    o.op = s.op;
    o.data = cloneData(s.data);
    o.render();
  };
  const sigO = (s) =>
    [
      s.x,
      s.y,
      s.w,
      s.h,
      s.rot,
      s.op,
      s.data.x1,
      s.data.y1,
      s.data.x2,
      s.data.y2,
      s.data.color,
      s.data.stroke,
      s.data.fill,
      s.data.hl,
      s.data.size,
      s.data.radius,
      s.data.text,
      s.data.html,
      JSON.stringify(s.data.crop || 0),
    ].join('|');
  function recObj(label, pairs) {
    pairs = pairs.filter(([, b, a]) => sigO(b) !== sigO(a));
    if (!pairs.length) return;
    rec(
      label,
      () => pairs.forEach(([o, , a]) => restoreO(o, a)),
      () => pairs.forEach(([o, b]) => restoreO(o, b))
    );
    paintSel();
  }
  function setArrowPts(o, A, B) {
    const pad = 14;
    o.x = Math.min(A.x, B.x) - pad;
    o.y = Math.min(A.y, B.y) - pad;
    o.w = Math.abs(A.x - B.x) + pad * 2;
    o.h = Math.abs(A.y - B.y) + pad * 2;
    Object.assign(o.data, { x1: A.x - o.x, y1: A.y - o.y, x2: B.x - o.x, y2: B.y - o.y });
    o.rot = 0;
    o.render();
  }
  function rotateBy(o, s0, deg) {
    if (o.type === 'arrow') {
      const cx = s0.x + s0.w / 2,
        cy = s0.y + s0.h / 2,
        a = (deg * Math.PI) / 180,
        r = (x, y) => ({
          x: cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
          y: cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
        });
      setArrowPts(o, r(s0.x + s0.data.x1, s0.y + s0.data.y1), r(s0.x + s0.data.x2, s0.y + s0.data.y2));
    } else {
      o.rot = Math.round(((((s0.rot + deg) % 360) + 540) % 360) - 180);
      o.place();
    }
  }
  function stepRot(list, deg) {
    const before = list.map(snapO);
    list.forEach((o, i) => rotateBy(o, before[i], deg));
    recObj(
      'Rotate',
      list.map((o, i) => [o, before[i], snapO(o)])
    );
  }
  function colorKeys(o) {
    return (
      {
        draw: [['color', 'Ink']],
        arrow: [['color', 'Ink']],
        shape: [
          ['stroke', 'Border'],
          ['fill', 'Fill', true],
        ],
        text: [
          ['color', 'Ink'],
          ['hl', 'Marker', true],
        ],
        sticky: [['color', 'Paper']],
      }[o.type] || []
    );
  }
  function recolor(o, key, v) {
    const b = snapO(o);
    o.data[key] = v;
    if (o.type === 'shape' && key === 'stroke' && !v) o.data.stroke = null;
    o.render();
    recObj('Recolor', [[o, b, snapO(o)]]);
  }
  function dupList(list, off = 16) {
    const made = list.map((o) => {
      const n = new Obj(o.type, o.x + off, o.y + off, o.w, o.h, cloneData(o.data), o.rot);
      n.op = o.op;
      n.place();
      return n;
    });
    if (!made.length) return;
    act(
      'Duplicate',
      () =>
        made.forEach((n) => {
          if (!objs.includes(n)) {
            objs.push(n);
            layer.append(n.el);
          }
        }),
      () =>
        made.forEach((n) => {
          const i = objs.indexOf(n);
          if (i >= 0) objs.splice(i, 1);
          n.el.remove();
        })
    );
    selected.clear();
    made.forEach((n) => selected.add(n.id));
    paintSel();
  }
  function copySel(cut) {
    const l = objs.filter((o) => selected.has(o.id));
    if (!l.length) return;
    objClip = l.map((o) => ({
      type: o.type,
      x: o.x,
      y: o.y,
      w: o.w,
      h: o.h,
      rot: o.rot,
      op: o.op,
      data: cloneData(o.data),
    }));
    pasteN = 0;
    if (cut) deleteSelected();
    else say('Copied ' + l.length + ' object(s)');
  }
  function pasteSel() {
    if (!objClip.length) return;
    pasteN++;
    const off = 18 * pasteN;
    const made = objClip.map((c) => {
      const n = new Obj(c.type, c.x + off, c.y + off, c.w, c.h, cloneData(c.data), c.rot);
      n.op = c.op;
      n.place();
      return n;
    });
    act(
      'Paste',
      () =>
        made.forEach((n) => {
          if (!objs.includes(n)) {
            objs.push(n);
            layer.append(n.el);
          }
        }),
      () =>
        made.forEach((n) => {
          const i = objs.indexOf(n);
          if (i >= 0) objs.splice(i, 1);
          n.el.remove();
        })
    );
    selected.clear();
    made.forEach((n) => selected.add(n.id));
    paintSel();
  }
  function nudgeSel(dx, dy) {
    const l = objs.filter((o) => selected.has(o.id));
    if (!l.length) return;
    const b = l.map(snapO);
    l.forEach((o) => {
      o.x += dx;
      o.y += dy;
      o.place();
    });
    recObj(
      'Nudge',
      l.map((o, i) => [o, b[i], snapO(o)])
    );
  }
  function mkBtn(svg, title, fn, down) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = svg;
    b.title = title;
    b.setAttribute('aria-label', title);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      down && down(e);
    });
    fn &&
      b.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        fn(e);
      });
    return b;
  }
  function closePop() {
    pop.style.display = 'none';
    pop.textContent = '';
  }
  function openPop(build, anchor) {
    pop.textContent = '';
    build(pop);
    pop.style.display = 'block';
    const tb = tbar.getBoundingClientRect();
    const x = Math.max(scrollX + 4, anchor.x - 4),
      y = anchor.y;
    pop.style.left = x + 'px';
    pop.style.top = y + 'px';
  }
  function colorPop(o) {
    const keys = colorKeys(o);
    if (!keys.length) return;
    const a = { x: parseFloat(tbar.style.left), y: parseFloat(tbar.style.top) + 38 };
    openPop(
      (p) =>
        keys.forEach(([key, label, optional]) => {
          const row = document.createElement('div');
          row.className = 'prow';
          const l = document.createElement('span');
          l.textContent = label;
          row.append(l);
          if (optional) {
            const n = document.createElement('button');
            n.type = 'button';
            n.className = 'psw none';
            n.title = 'None';
            n.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              e.stopPropagation();
            });
            n.addEventListener('click', () => {
              recolor(o, key, null);
              closePop();
            });
            row.append(n);
          }
          PALETTE.forEach((c) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'psw';
            b.style.background = c;
            b.title = c;
            b.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              e.stopPropagation();
            });
            b.addEventListener('click', () => {
              recolor(o, key, c);
              closePop();
            });
            row.append(b);
          });
          const cu = document.createElement('input');
          cu.type = 'color';
          cu.className = 'cu';
          cu.setAttribute('aria-label', 'Custom ' + label);
          cu.addEventListener('change', () => {
            recolor(o, key, cu.value);
            closePop();
          });
          row.append(cu);
          p.append(row);
        }),
      a
    );
  }
  const EMOJI_QUICK = [
    '😀',
    '😂',
    '😍',
    '😎',
    '🤔',
    '😮',
    '😢',
    '😡',
    '👍',
    '👎',
    '👏',
    '🙏',
    '🔥',
    '✅',
    '❌',
    '⭐',
    '❤️',
    '💡',
    '⚠️',
    '🎉',
  ];
  function emojiPop() {
    const a = { x: parseFloat(tbar.style.left), y: parseFloat(tbar.style.top) + 38 };
    openPop((p) => {
      const g = document.createElement('div');
      g.className = 'egrid';
      EMOJI_QUICK.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = c;
        b.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
        });
        b.addEventListener('click', () => {
          if (tmpObj) {
            tmpObj.t.focus();
            document.execCommand('insertText', false, c);
          }
          closePop();
        });
        g.append(b);
      });
      p.append(g);
    }, a);
  }
  function paintSel(preview = false) {
    objs.forEach((o) => (o.el.dataset.sel = String(selected.has(o.id))));
    const sel = selList();
    if (!sel.length) {
      selbox.style.display = 'none';
      tbar.style.display = 'none';
      closePop();
      S.selInfo = null;
      emit();
      return;
    }
    const w = (o) => o.el.offsetWidth || o.w,
      h = (o) => o.el.offsetHeight || o.h;
    const x1 = Math.min(...sel.map((o) => o.x)),
      y1 = Math.min(...sel.map((o) => o.y)),
      x2 = Math.max(...sel.map((o) => o.x + w(o))),
      y2 = Math.max(...sel.map((o) => o.y + h(o)));
    const one = sel.length === 1 ? sel[0] : null;
    Object.assign(selbox.style, {
      display: 'block',
      left: x1 + 'px',
      top: y1 + 'px',
      width: x2 - x1 + 'px',
      height: y2 - y1 + 'px',
      transform: one && one.type !== 'arrow' ? `rotate(${one.rot}deg)` : '',
    });
    const showH = (c, on) => selbox.querySelectorAll(c).forEach((n) => (n.style.display = on ? '' : 'none'));
    showH('.nw,.ne,.sw,.se', !!one && !['arrow', 'text'].includes(one.type));
    showH('.n,.s,.e,.w', false);
    showH('.ep', !!one && one.type === 'arrow');
    if (one && one.type === 'arrow') {
      const d = one.data;
      selbox.querySelector('.ep1').style.cssText = `left:${d.x1 - 5}px;top:${d.y1 - 5}px`;
      selbox.querySelector('.ep2').style.cssText = `left:${d.x2 - 5}px;top:${d.y2 - 5}px`;
    }
    /* toolbar */
    tbar.textContent = '';
    const items = [];
    if (tmpObj)
      items.push(
        mkBtn(TI.emoji, 'Insert emoji', () => emojiPop()),
        mkBtn(TI.rot, 'Rotate', null, (e) => rotStart(e)),
        mkBtn(TI.del, 'Discard', () => {
          tmpObj.cancel = true;
          tmpObj.t.blur();
        })
      );
    else if (one) {
      if (colorKeys(one).length) items.push(mkBtn(TI.color, 'Color', () => colorPop(one)));
      if (one.type === 'image')
        items.push(
          mkBtn(TI.crop, cropMode ? 'Finish cropping' : 'Crop', () => {
            cropMode = !cropMode;
            paintSel();
          })
        );
      items.push(
        mkBtn(TI.rot, 'Rotate (drag, or click for 15°)', null, (e) => rotStart(e)),
        mkBtn(TI.dup, 'Duplicate (Ctrl+D)', () => dupList([one])),
        mkBtn(TI.front, 'Bring to front', () => layerCmd(one.id, 'front')),
        mkBtn(TI.del, 'Delete', () => deleteSelected())
      );
    } else
      items.push(
        mkBtn(TI.rot, 'Rotate 15°', () => stepRot(sel, 15)),
        mkBtn(TI.dup, 'Duplicate', () => dupList(sel)),
        mkBtn(TI.cut, 'Cut', () => copySel(true)),
        mkBtn(TI.del, 'Delete', () => deleteSelected())
      );
    tbar.append(...items);
    tbar.style.display = 'flex';
    tbar.style.left = '0px';
    tbar.style.top = '0px';
    const tw = tbar.offsetWidth,
      th = tbar.offsetHeight || 36;
    let ty = y1 - th - 12;
    if (ty < scrollY + 4) ty = y2 + 12;
    tbar.style.left = Math.max(scrollX + 4, (x1 + x2) / 2 - tw / 2) + 'px';
    tbar.style.top = ty + 'px';
    S.selInfo = {
      n: sel.length,
      type: one ? one.type : null,
      op: one ? Math.round(one.op * 100) : 100,
      rot: one ? one.rot : 0,
      crop: cropMode,
    };
    if (!preview) emit();
  }
  /* hit test in each object's own (rotated) frame */
  function hitObj(p) {
    for (let i = objs.length - 1; i >= 0; i--) {
      const o = objs[i],
        w = o.el.offsetWidth || o.w,
        h = o.el.offsetHeight || o.h,
        cx = o.x + w / 2,
        cy = o.y + h / 2,
        a = (-o.rot * Math.PI) / 180,
        dx = p.x - cx,
        dy = p.y - cy;
      const lx = dx * Math.cos(a) - dy * Math.sin(a),
        ly = dx * Math.sin(a) + dy * Math.cos(a),
        pad = ['arrow', 'draw'].includes(o.type) ? 6 : 0;
      if (Math.abs(lx) <= w / 2 + pad && Math.abs(ly) <= h / 2 + pad) return o;
    }
    return null;
  }
  function snapDelta(t, dx, dy) {
    const others = objs.filter((o) => !selected.has(o.id));
    const g = t.sel.map((o, i) => [
      t.before[i].x + dx,
      t.before[i].y + dy,
      o.el.offsetWidth || o.w,
      o.el.offsetHeight || o.h,
    ]);
    const bx = Math.min(...g.map((v) => v[0])),
      by = Math.min(...g.map((v) => v[1])),
      bw = Math.max(...g.map((v) => v[0] + v[2])) - bx,
      bh = Math.max(...g.map((v) => v[1] + v[3])) - by;
    const T = 6;
    let sx = null,
      sy = null,
      gx = null,
      gy = null;
    for (const o of others) {
      const ow = o.el.offsetWidth || o.w,
        oh = o.el.offsetHeight || o.h;
      for (const a of [bx, bx + bw / 2, bx + bw])
        for (const c of [o.x, o.x + ow / 2, o.x + ow]) {
          const d = c - a;
          if (Math.abs(d) <= T && (sx === null || Math.abs(d) < Math.abs(sx))) {
            sx = d;
            gx = c;
          }
        }
      for (const a of [by, by + bh / 2, by + bh])
        for (const c of [o.y, o.y + oh / 2, o.y + oh]) {
          const d = c - a;
          if (Math.abs(d) <= T && (sy === null || Math.abs(d) < Math.abs(sy))) {
            sy = d;
            gy = c;
          }
        }
    }
    guideV.style.display = gx === null ? 'none' : 'block';
    if (gx !== null) {
      guideV.style.left = gx + 'px';
      guideV.style.height = layer.style.height;
    }
    guideH.style.display = gy === null ? 'none' : 'block';
    if (gy !== null) {
      guideH.style.top = gy + 'px';
      guideH.style.width = layer.style.width;
    }
    return { dx: dx + (sx || 0), dy: dy + (sy || 0) };
  }
  const hideGuides = () => {
    guideV.style.display = guideH.style.display = 'none';
  };
  function tfStart(t, e) {
    if (tf) tfEnd();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    tf = t;
    tf.sel = selList().filter((o) => objs.includes(o));
    tf.before = tf.sel.map(snapO);
    addEventListener('pointermove', tfMove, true);
    addEventListener('pointerup', tfEnd, true);
    addEventListener('pointercancel', tfEnd, true);
    e.preventDefault();
    e.stopPropagation();
  }
  function rotStart(e) {
    const l = selList();
    if (!l.length) return;
    if (tmpObj) {
      tf = { k: 'rot', tmp: true, o: tmpObj, p: pt(e), sel: [tmpObj], before: [snapO(tmpObj)] };
      tf.a0 = 0;
      const c = {
        x: tmpObj.x + (tmpObj.el.offsetWidth || tmpObj.w) / 2,
        y: tmpObj.y + (tmpObj.el.offsetHeight || tmpObj.h) / 2,
      };
      tf.c = c;
      tf.a0 = Math.atan2(tf.p.y - c.y, tf.p.x - c.x);
      addEventListener('pointermove', tfMove, true);
      addEventListener('pointerup', tfEnd, true);
      return;
    }
    const o = l[0],
      c = { x: o.x + (o.el.offsetWidth || o.w) / 2, y: o.y + (o.el.offsetHeight || o.h) / 2 },
      p = pt(e);
    tfStart(
      { k: 'rot', o, c, a0: Math.atan2(p.y - c.y, p.x - c.x), p, moved: false, step: e.shiftKey ? -15 : 15 },
      e
    );
  }
  function tfMove(e) {
    if (!tf) return;
    const p = pt(e);
    if (tf.k === 'move') {
      let dx = p.x - tf.p.x,
        dy = p.y - tf.p.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) tf.moved = true;
      if (!e.altKey && S.opts.snap) ({ dx, dy } = snapDelta(tf, dx, dy));
      else hideGuides();
      tf.sel.forEach((o, i) => {
        o.x = tf.before[i].x + dx;
        o.y = tf.before[i].y + dy;
        o.place();
      });
    } else if (tf.k === 'rot') {
      let d = ((Math.atan2(p.y - tf.c.y, p.x - tf.c.x) - tf.a0) * 180) / Math.PI;
      if (Math.abs(d) > 2) tf.moved = true;
      if (tf.moved) {
        if (e.shiftKey) d = Math.round(d / 15) * 15;
        rotateBy(tf.o, tf.before[0], d);
      }
    } else if (tf.k === 'ep') {
      const o = tf.o,
        s0 = tf.before[0],
        A = { x: s0.x + s0.data.x1, y: s0.y + s0.data.y1 },
        B = { x: s0.x + s0.data.x2, y: s0.y + s0.data.y2 };
      let q = { ...p };
      if (e.shiftKey) {
        const f = tf.i === 1 ? B : A,
          ang = Math.round(Math.atan2(q.y - f.y, q.x - f.x) / (Math.PI / 12)) * (Math.PI / 12),
          len = Math.hypot(q.x - f.x, q.y - f.y);
        q = { x: f.x + Math.cos(ang) * len, y: f.y + Math.sin(ang) * len };
      }
      tf.i === 1 ? setArrowPts(o, q, B) : setArrowPts(o, A, q);
    } else if (tf.k === 'size') {
      const o = tf.o,
        s0 = tf.before[0],
        dx = p.x - tf.p.x,
        dy = p.y - tf.p.y,
        west = tf.c.includes('w'),
        north = tf.c.startsWith('n');
      let w = Math.max(8, s0.w + (west ? -dx : dx)),
        h = Math.max(8, s0.h + (north ? -dy : dy));
      if (!(cropMode && o.type === 'image') && (o.type === 'emoji' || e.shiftKey)) {
        const k = Math.max(w / s0.w, h / s0.h);
        w = Math.max(8, s0.w * k);
        h = Math.max(8, s0.h * k);
      }
      const nx = west ? s0.x + s0.w - w : s0.x,
        ny = north ? s0.y + s0.h - h : s0.y;
      if (cropMode && o.type === 'image') {
        const c0 = s0.data.crop || { l: 0, t: 0, r: 0, b: 0 },
          fw = s0.w / (1 - c0.l - c0.r),
          fh = s0.h / (1 - c0.t - c0.b);
        const cr = {
          l: c0.l + (west ? (nx - s0.x) / fw : 0),
          r: c0.r + (!west ? (s0.w - w) / fw : 0),
          t: c0.t + (north ? (ny - s0.y) / fh : 0),
          b: c0.b + (!north ? (s0.h - h) / fh : 0),
        };
        for (const k of ['l', 't', 'r', 'b']) cr[k] = clamp(cr[k], 0, 0.9);
        if (cr.l + cr.r > 0.95 || cr.t + cr.b > 0.95) return;
        o.data.crop = cr;
        o.w = fw * (1 - cr.l - cr.r);
        o.h = fh * (1 - cr.t - cr.b);
        o.x = s0.x + (cr.l - c0.l) * fw;
        o.y = s0.y + (cr.t - c0.t) * fh;
        o.render();
      } else {
        o.w = w;
        o.h = h;
        o.x = nx;
        o.y = ny;
        o.render();
      }
    } else if (tf.k === 'lasso') {
      const x = Math.min(p.x, tf.p.x),
        y = Math.min(p.y, tf.p.y),
        w = Math.abs(p.x - tf.p.x),
        h = Math.abs(p.y - tf.p.y);
      Object.assign(lasso.style, {
        display: 'block',
        left: x + 'px',
        top: y + 'px',
        width: w + 'px',
        height: h + 'px',
      });
      tf.rect = { x, y, w, h };
    }
    if (tf.k !== 'lasso') paintSel(true);
  }
  function tfEnd() {
    removeEventListener('pointermove', tfMove, true);
    removeEventListener('pointerup', tfEnd, true);
    removeEventListener('pointercancel', tfEnd, true);
    const t = tf;
    tf = null;
    if (!t) return;
    hideGuides();
    if (t.k === 'lasso') {
      lasso.style.display = 'none';
      const r = t.rect;
      if (!t.ctrl) selected.clear();
      if (r && (r.w > 3 || r.h > 3))
        objs.forEach((o) => {
          const w = o.el.offsetWidth || o.w,
            h = o.el.offsetHeight || o.h;
          if (o.x < r.x + r.w && o.x + w > r.x && o.y < r.y + r.h && o.y + h > r.y) selected.add(o.id);
        });
      paintSel();
      return;
    }
    if (t.k === 'rot' && !t.moved && !t.tmp) {
      const b = t.before[0];
      restoreO(t.o, b);
      stepRot([t.o], t.step);
      return;
    }
    if (t.tmp) {
      return;
    }
    recObj(
      { move: 'Move', size: cropMode ? 'Crop' : 'Resize', ep: 'Re-aim arrow', rot: 'Rotate' }[t.k] || 'Edit',
      t.sel.map((o, i) => [o, t.before[i], snapO(o)])
    );
    paintSel();
  }
  selbox.addEventListener('pointerdown', (e) => {
    const h = e.composedPath()[0],
      cl = h.classList;
    if (!cl || !cl.contains('h')) return;
    const one = selList()[0];
    if (!one) return;
    if (cl.contains('ep')) tfStart({ k: 'ep', o: one, i: cl.contains('ep1') ? 1 : 2, p: pt(e) }, e);
    else
      tfStart({ k: 'size', o: one, p: pt(e), c: ['nw', 'ne', 'sw', 'se'].find((c) => cl.contains(c)) || 'se' }, e);
  });
  function selPointerDown(e, p) {
    const o = hitObj(p),
      ctrl = e.ctrlKey || e.metaKey;
    closePop();
    if (o) {
      if (ctrl) {
        selected.has(o.id) ? selected.delete(o.id) : selected.add(o.id);
      } else if (!selected.has(o.id)) {
        selected.clear();
        selected.add(o.id);
      }
      cropMode = false;
      paintSel();
      if (selected.has(o.id)) tfStart({ k: 'move', p }, e);
    } else {
      if (!ctrl) selectNone();
      tfStart({ k: 'lasso', p, ctrl, rect: null }, e);
    }
  }

  /* ---------- page-element tools ---------- */
  let hovered = null,
    editing = null,
    styleSel = null,
    styleSession = null,
    moving = null;
  const target = (e) => {
    const t = e.composedPath ? e.composedPath()[0] : e.target;
    return t && t.nodeType === 1 && !isOurs(t) && t !== document.documentElement && t !== document.body ? t : null;
  };
  function showHov(elm, pick) {
    if (!elm) {
      hov.style.display = 'none';
      return;
    }
    const r = elm.getBoundingClientRect();
    hov.classList.toggle('pick', !!pick);
    Object.assign(hov.style, {
      display: 'block',
      left: r.left + 'px',
      top: r.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
    });
  }
  function pageMove(e) {
    if (!PAGE_TOOLS.has(S.tool)) return;
    if (moving) return;
    const t = target(e);
    if (api.labHover && (S.tool === 'tool:fonts' || S.tool === 'tool:measure')) api.labHover(S.tool, t, e);
    if (t !== hovered) {
      hovered = t;
      if (S.tool !== 'tool:text' || !editing) showHov(t);
    }
  }
  const swallow = (e) => {
    if (!PAGE_TOOLS.has(S.tool) || isOurs(e.composedPath()[0])) return;
    if (S.tool === 'tool:move' && (e.type === 'pointerdown' || e.type === 'pointerup')) return;
    if (editing && editing.contains(e.target)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  function pageClick(e) {
    if (!PAGE_TOOLS.has(S.tool)) return;
    const t = target(e);
    if (!t) return;
    if (S.tool === 'tool:text' && editing && editing.contains(t)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const o = S.opts;
    switch (S.tool) {
      case 'tool:hide':
        styleAct('Hide <' + t.tagName.toLowerCase() + '>', t, { display: 'none' });
        showHov(null);
        break;
      case 'tool:paint':
        o.paintMode === 'clear'
          ? styleAct('Clear fill <' + t.tagName.toLowerCase() + '>', t, {
              'background-color': null,
              'background-image': null,
            })
          : styleAct('Fill <' + t.tagName.toLowerCase() + '>', t, {
              'background-color': o.color,
              'background-image': 'none',
            });
        break;
      case 'tool:spot':
        spotToggle(t);
        break;
      case 'tool:style':
        pickStyle(t);
        break;
      case 'tool:text':
        startEdit(t);
        break;
      case 'tool:image':
        if (t.tagName === 'IMG') replaceImage(t);
        else flash('Click an image to replace it');
        break;
      case 'tool:fonts':
      case 'tool:measure':
        api.labClick && api.labClick(S.tool, t);
        break;
      case 'tool:inspect':
        api.onInspect && api.onInspect(t);
        break;
      case 'tool:pick': {
        const cb = api.pickCb;
        api.pickCb = null;
        setTool(null);
        cb && cb(t);
        break;
      }
    }
  }
  for (const ev of [
    'mousedown',
    'mouseup',
    'pointerdown',
    'pointerup',
    'dblclick',
    'contextmenu',
    'auxclick',
    'submit',
  ])
    addEventListener(ev, swallow, true);
  addEventListener('mousemove', pageMove, true);
  addEventListener('click', pageClick, true);
  addEventListener(
    'scroll',
    () => {
      if (hovered && PAGE_TOOLS.has(S.tool)) showHov(hovered);
      if (styleSel) showHov(styleSel, true);
    },
    { passive: true, capture: true }
  );

  /* Live text */
  function startEdit(t) {
    if (editing === t) return;
    stopEdit();
    editing = t;
    const before = t.innerHTML,
      prevCE = t.getAttribute('contenteditable');
    t.setAttribute('contenteditable', 'true');
    t.focus();
    showHov(t, true);
    t.__mxBefore = before;
    t.__mxCE = prevCE;
    say('Editing text — select text and format it in the panel');
  }
  function stopEdit() {
    if (!editing) return;
    const t = editing;
    editing = null;
    const before = t.__mxBefore,
      after = cleanHtml(t.innerHTML),
      ce = t.__mxCE;
    if (ce === null) t.removeAttribute('contenteditable');
    else t.setAttribute('contenteditable', ce);
    if (before !== t.innerHTML) {
      const nowHtml = t.innerHTML,
        previous = htmlEdits.get(t);
      if (nowHtml !== before) {
        t.innerHTML = nowHtml;
        rec(
          'Edit text',
          () => {
            t.innerHTML = nowHtml;
            htmlEdits.set(t, nowHtml);
          },
          () => {
            t.innerHTML = before;
            if (previous != null) htmlEdits.set(t, previous);
            else htmlEdits.delete(t);
          }
        );
        htmlEdits.set(t, nowHtml);
      }
    }
    showHov(null);
    emit();
  }
  function fmt(p) {
    if (!editing) return say('Click a text element on the page first (Edit text, T).');
    editing.focus();
    const x = document.execCommand.bind(document);
    const sz = (d) => {
      S.opts.textSize = clamp(S.opts.textSize + d * 2, 8, 96);
      x('fontSize', false, '7');
      editing.querySelectorAll('font[size="7"]').forEach((f) => {
        const s = document.createElement('span');
        s.style.fontSize = S.opts.textSize + 'px';
        s.innerHTML = f.innerHTML;
        f.replaceWith(s);
      });
    };
    ({
      bold: () => x('bold'),
      italic: () => x('italic'),
      underline: () => x('underline'),
      strike: () => x('strikeThrough'),
      clear: () => x('removeFormat'),
      emoji: () => x('insertText', false, S.opts.emoji),
      size: () => sz(p.d),
    })[p.c]?.();
    emit();
  }
  function applyTextColor(k, v) {
    if (!editing) return;
    editing.focus();
    if (k === 'textColor') document.execCommand('foreColor', false, v || '#000000');
    else document.execCommand('hiliteColor', false, v || 'transparent');
  }

  /* Style editor */
  function pickStyle(t) {
    styleSel = t;
    showHov(t, true);
    const cs = getComputedStyle(t),
      r = t.getBoundingClientRect(),
      px = (v) => Math.round(parseFloat(v) || 0);
    S.selection = {
      label: `${t.tagName.toLowerCase()} · ${Math.round(r.width)} × ${Math.round(r.height)} px`,
      fontSize: px(cs.fontSize),
      borderWidth: px(cs.borderTopWidth),
      radius: px(cs.borderTopLeftRadius),
      padding: px(cs.paddingTop),
      margin: px(cs.marginTop),
      opacity: Math.round(parseFloat(cs.opacity) * 100),
    };
    emit();
  }
  const STYLEMAP = {
    fontSize: (v) => ({ 'font-size': v == null ? null : v + 'px' }),
    color: (v) => ({ color: v }),
    background: (v) => ({ 'background-color': v, 'background-image': v ? 'none' : null }),
    borderWidth: (v) => ({ 'border-width': v == null ? null : v + 'px', 'border-style': v ? 'solid' : null }),
    radius: (v) => ({ 'border-radius': v == null ? null : v + 'px' }),
    borderColor: (v) => ({
      'border-color': v,
      'border-style': v ? 'solid' : null,
      'border-width': v && !S.selection?.borderWidth ? '2px' : undefined,
    }),
    padding: (v) => ({ padding: v == null ? null : v + 'px' }),
    margin: (v) => ({ margin: v == null ? null : v + 'px' }),
    opacity: (v) => ({ opacity: v == null ? null : String(v / 100) }),
    bold: (v) => ({ 'font-weight': v ? '700' : '400' }),
  };
  function selStyle({ k, v, live, commit }) {
    if (!styleSel || !STYLEMAP[k]) return;
    const props = Object.fromEntries(Object.entries(STYLEMAP[k](v)).filter(([, x]) => x !== undefined));
    if (!styleSession)
      styleSession = { elm: styleSel, keys: Object.keys(props), prev: snapshot(styleSel, Object.keys(props)) };
    styleSession.keys = [...new Set([...styleSession.keys, ...Object.keys(props)])];
    for (const key of styleSession.keys)
      if (!(key in styleSession.prev)) styleSession.prev[key] = snapshot(styleSel, [key])[key];
    setProps(styleSel, props);
    if (typeof v === 'number' && S.selection) S.selection[k] = v;
    if (commit || !live) {
      const ss = styleSession;
      styleSession = null;
      const next = {};
      ss.keys.forEach((key) => (next[key] = (mxProps.get(ss.elm) || {})[key] ?? null));
      rec(
        'Style <' + ss.elm.tagName.toLowerCase() + '>',
        () => setProps(ss.elm, next),
        () => setProps(ss.elm, ss.prev)
      );
    }
    showHov(styleSel, true);
    emit();
  }

  /* Spotlight + focus mode */
  const spots = new Set();
  function spotToggle(t) {
    const c = S.opts.spotColor,
      on = spots.has(t);
    styleAct(
      on ? 'Remove spotlight' : 'Spotlight <' + t.tagName.toLowerCase() + '>',
      t,
      on
        ? { outline: null, 'outline-offset': null }
        : {
            outline: (S.opts.spotWidth || 3) + 'px ' + (S.opts.spotDash ? 'dashed ' : 'solid ') + c,
            'outline-offset': '2px',
          }
    );
    const apply = (v) => () => {
      v ? spots.add(t) : spots.delete(t);
      drawFocus();
    };
    const last = H.stack[H.idx - 1],
      r = last.redo,
      u = last.undo;
    last.redo = () => {
      r();
      apply(!on)();
    };
    last.undo = () => {
      u();
      apply(on)();
    };
    apply(!on)();
  }
  function drawFocus() {
    if (!S.opts.focus || !spots.size) {
      focusEl.style.display = 'none';
      return;
    }
    const W = innerWidth,
      Hh = innerHeight;
    let d = `M0 0H${W}V${Hh}H0Z`;
    for (const t of spots) {
      const r = t.getBoundingClientRect();
      d += `M${r.left - 4} ${r.top - 4}h${r.width + 8}v${r.height + 8}h${-r.width - 8}Z`;
    }
    Object.assign(focusEl.style, {
      display: 'block',
      backdropFilter: `blur(${S.opts.focusBlur}px)`,
      webkitBackdropFilter: `blur(${S.opts.focusBlur}px)`,
      clipPath: `path(evenodd, "${d}")`,
      background: 'rgba(0,0,0,.12)',
    });
  }

  /* Layout mover: pick a page element, then move it (Free = offset, In the page = reorder with a landing marker),
   resize with 8 handles (corners scale everything, edges stretch one side), rotate, duplicate, cut, paste, delete. */
  const pbox = mkd('selbox'),
    ptb = mkd('otb'),
    flowMk = mkd('guide');
  pbox.innerHTML = ['nw', 'ne', 'sw', 'se', 'n', 's', 'w', 'e'].map((c) => `<div class="h ${c}"></div>`).join('');
  ptb.setAttribute('role', 'toolbar');
  ptb.setAttribute('aria-label', 'Element tools');
  flowMk.style.background = '#22c55e';
  flowMk.style.zIndex = '8';
  uic.append(pbox, ptb, flowMk);
  let mvSel = null,
    mvClip = null;
  const protectedEl = (n) =>
    !n || n === document.documentElement || n === document.body || n === document.head || isOurs(n);
  const mxv = (n, k) => (mxProps.get(n) || {})[k];
  function pPaint() {
    if (!mvSel || !mvSel.isConnected || S.tool !== 'tool:move') {
      pbox.style.display = 'none';
      ptb.style.display = 'none';
      return;
    }
    const r = mvSel.getBoundingClientRect();
    Object.assign(pbox.style, {
      display: 'block',
      left: r.left + scrollX + 'px',
      top: r.top + scrollY + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
    });
    ptb.textContent = '';
    ptb.append(
      mkBtn(TI.rot, 'Rotate 15° (Shift = back)', (e) => elRot(e.shiftKey ? -15 : 15)),
      mkBtn(TI.dup, 'Duplicate', () => elDup()),
      mkBtn(TI.cut, 'Cut', () => elCut()),
      mkBtn(TI.paste, 'Paste after', () => elPaste(), null),
      mkBtn(TI.del, 'Delete', () => elDel())
    );
    ptb.lastChild.previousSibling && (ptb.children[3].disabled = !mvClip);
    ptb.style.display = 'flex';
    ptb.style.left = '0px';
    ptb.style.top = '0px';
    const tw = ptb.offsetWidth,
      th = ptb.offsetHeight || 36;
    let ty = r.top + scrollY - th - 12;
    if (ty < scrollY + 4) ty = r.bottom + scrollY + 12;
    ptb.style.left = Math.max(scrollX + 4, r.left + scrollX + r.width / 2 - tw / 2) + 'px';
    ptb.style.top = ty + 'px';
  }
  function mvSelect(n) {
    mvSel = n;
    pPaint();
    S.moveSel = n ? label0(n) : null;
    emit();
  }
  const label0 = (n) =>
    n.tagName.toLowerCase() +
    (n.id ? '#' + n.id : '') +
    (typeof n.className === 'string' && n.className.trim() ? '.' + n.className.trim().split(/\s+/)[0] : '');
  const stripIds = (n) => {
    if (n.nodeType === 1) {
      n.removeAttribute('id');
      n.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
    }
    return n;
  };
  function elRot(d) {
    const n = mvSel;
    if (!n) return;
    const cur = parseFloat(mxv(n, 'rotate')) || 0,
      prev = snapshot(n, ['rotate']),
      next = ((cur + d) % 360) + 'deg';
    act(
      'Rotate <' + n.tagName.toLowerCase() + '>',
      () => setProps(n, { rotate: next }),
      () => setProps(n, prev)
    );
    pPaint();
  }
  function elDup() {
    const n = mvSel;
    if (protectedEl(n)) return;
    const c = stripIds(n.cloneNode(true)),
      par = n.parentNode,
      nxt = n.nextSibling;
    act(
      'Duplicate <' + n.tagName.toLowerCase() + '>',
      () => par.insertBefore(c, nxt),
      () => c.remove()
    );
    mvSelect(c);
  }
  function elCut() {
    const n = mvSel;
    if (protectedEl(n)) return;
    mvClip = stripIds(n.cloneNode(true));
    elDel();
  }
  function elPaste() {
    const n = mvSel;
    if (!mvClip || protectedEl(n)) return;
    const c = stripIds(mvClip.cloneNode(true)),
      par = n.parentNode,
      nxt = n.nextSibling;
    act(
      'Paste element',
      () => par.insertBefore(c, nxt),
      () => c.remove()
    );
    mvSelect(c);
  }
  function elDel() {
    const n = mvSel;
    if (protectedEl(n)) return;
    const par = n.parentNode,
      nxt = n.nextSibling;
    act(
      'Delete <' + n.tagName.toLowerCase() + '>',
      () => n.remove(),
      () => par.insertBefore(n, nxt)
    );
    mvSelect(null);
  }
  function flowSibling(e) {
    for (const u of document.elementsFromPoint(e.clientX, e.clientY)) {
      if (isOurs(u) || u === mvSel || mvSel.contains(u)) continue;
      let c = u;
      while (c && c.parentElement !== mvSel.parentElement) c = c.parentElement;
      if (c && c !== mvSel && !isOurs(c)) return c;
    }
    return null;
  }
  function moveDown(e) {
    if (S.tool !== 'tool:move' || e.button !== 0) return;
    const t = target(e);
    if (!t || protectedEl(t)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (mvSel !== t) mvSelect(t);
    const m = (t.style.translate || '0px 0px').split(' ').map(parseFloat);
    moving = {
      t,
      x0: e.clientX,
      y0: e.clientY,
      tx: m[0] || 0,
      ty: m[1] || 0,
      prev: snapshot(t, ['translate']),
      mode: S.opts.moveMode,
      moved: false,
      ref: undefined,
      par: t.parentNode,
      nxt: t.nextSibling,
    };
  }
  function moveMove(e) {
    if (!moving) return;
    const dx = e.clientX - moving.x0,
      dy = e.clientY - moving.y0;
    if (Math.abs(dx) + Math.abs(dy) > 3) moving.moved = true;
    if (!moving.moved) return;
    if (moving.mode === 'flow') {
      const c = flowSibling(e);
      if (!c) {
        flowMk.style.display = 'none';
        moving.ref = undefined;
        return;
      }
      const r = c.getBoundingClientRect(),
        mr = moving.t.getBoundingClientRect(),
        horiz =
          Math.abs(r.top + r.height / 2 - (mr.top + mr.height / 2)) < Math.min(r.height, mr.height) / 2 &&
          r.width < innerWidth * 0.9;
      const after = horiz ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
      moving.ref = after ? c.nextSibling : c;
      flowMk.style.display = 'block';
      if (horiz)
        Object.assign(flowMk.style, {
          left: (after ? r.right : r.left) + scrollX - 1 + 'px',
          top: r.top + scrollY + 'px',
          width: '3px',
          height: r.height + 'px',
        });
      else
        Object.assign(flowMk.style, {
          left: r.left + scrollX + 'px',
          top: (after ? r.bottom : r.top) + scrollY - 1 + 'px',
          width: r.width + 'px',
          height: '3px',
        });
    } else {
      setProps(moving.t, { translate: `${moving.tx + dx}px ${moving.ty + dy}px` });
      pPaint();
    }
  }
  function moveUp(e) {
    if (!moving) return;
    if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
    const m = moving;
    moving = null;
    flowMk.style.display = 'none';
    if (!m.moved) return;
    if (m.mode === 'flow') {
      if (m.ref !== undefined && m.ref !== m.t && m.ref !== m.t.nextSibling) {
        const par = m.t.parentNode,
          nxt = m.ref;
        act(
          'Move <' + m.t.tagName.toLowerCase() + '> in page',
          () => par.insertBefore(m.t, nxt),
          () => m.par.insertBefore(m.t, m.nxt)
        );
      }
      pPaint();
      return;
    }
    const next = { translate: (mxProps.get(m.t) || {}).translate ?? null };
    if (next.translate !== m.prev.translate) {
      rec(
        'Move <' + m.t.tagName.toLowerCase() + '>',
        () => setProps(m.t, next),
        () => setProps(m.t, m.prev)
      );
      emit();
    }
    pPaint();
  }
  addEventListener('pointerdown', moveDown, true);
  addEventListener('pointermove', moveMove, true);
  addEventListener('pointerup', moveUp, true);
  addEventListener('pointercancel', moveUp, true);
  addEventListener('scroll', () => pPaint(), { passive: true });
  addEventListener('resize', () => pPaint());
  /* resize handles */
  let sz = null;
  pbox.addEventListener('pointerdown', (e) => {
    const h = e.composedPath()[0],
      cl = h.classList;
    if (!cl || !cl.contains('h') || !mvSel) return;
    const r = mvSel.getBoundingClientRect(),
      cs = getComputedStyle(mvSel),
      z = parseFloat(mxv(mvSel, 'zoom')) || 1;
    sz = {
      c: ['nw', 'ne', 'sw', 'se', 'n', 's', 'w', 'e'].find((c) => cl.contains(c)),
      x0: e.clientX,
      y0: e.clientY,
      w: r.width,
      h: r.height,
      z,
      el: mvSel,
      prev: snapshot(mvSel, ['zoom', 'width', 'height', 'box-sizing']),
      bs: cs.boxSizing,
    };
    e.preventDefault();
    e.stopPropagation();
    addEventListener('pointermove', szMove, true);
    addEventListener('pointerup', szUp, true);
  });
  function szMove(e) {
    if (!sz) return;
    const dx = e.clientX - sz.x0,
      dy = e.clientY - sz.y0,
      c = sz.c,
      W = c.includes('w') ? -dx : c.includes('e') ? dx : 0,
      Hh = (c.startsWith('n') && c.length === 2) || c === 'n' ? -dy : c.includes('s') ? dy : 0;
    if (c.length === 2) {
      const k = Math.max(0.1, Math.max((sz.w + W) / sz.w, (sz.h + Hh) / sz.h));
      setProps(sz.el, { zoom: String(Math.round(sz.z * k * 100) / 100) });
    } else {
      const props = { 'box-sizing': 'border-box' };
      if (W) props.width = Math.max(8, Math.round((sz.w + W) / sz.z)) + 'px';
      if (Hh) props.height = Math.max(8, Math.round((sz.h + Hh) / sz.z)) + 'px';
      setProps(sz.el, props);
    }
    pPaint();
  }
  function szUp() {
    removeEventListener('pointermove', szMove, true);
    removeEventListener('pointerup', szUp, true);
    if (!sz) return;
    const z = sz;
    sz = null;
    const keys = ['zoom', 'width', 'height', 'box-sizing'],
      next = {};
    keys.forEach((k) => (next[k] = mxv(z.el, k) ?? null));
    if (keys.some((k) => next[k] !== z.prev[k])) {
      rec(
        'Resize <' + z.el.tagName.toLowerCase() + '>',
        () => setProps(z.el, next),
        () => setProps(z.el, z.prev)
      );
      emit();
    }
    pPaint();
  }
  function mvKey(e) {
    const n = mvSel;
    if (!n) return;
    const st = e.shiftKey ? 10 : 1,
      dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0,
      dy = e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0;
    if (e.ctrlKey || e.metaKey) {
      const r = n.getBoundingClientRect(),
        z = parseFloat(mxv(n, 'zoom')) || 1,
        prev = snapshot(n, ['width', 'height', 'box-sizing']),
        props = { 'box-sizing': 'border-box' };
      if (dx) props.width = Math.max(8, Math.round((r.width + dx) / z)) + 'px';
      if (dy) props.height = Math.max(8, Math.round((r.height + dy) / z)) + 'px';
      act(
        'Resize <' + n.tagName.toLowerCase() + '>',
        () => setProps(n, props),
        () => setProps(n, prev)
      );
      pPaint();
      return;
    }
    if (S.opts.moveMode === 'flow') {
      const sib = dx < 0 || dy < 0 ? n.previousElementSibling : n.nextElementSibling;
      if (!sib || isOurs(sib)) return;
      const par = n.parentNode,
        nxt = n.nextSibling,
        ref = dx < 0 || dy < 0 ? sib : sib.nextSibling;
      act(
        'Move <' + n.tagName.toLowerCase() + '> in page',
        () => par.insertBefore(n, ref),
        () => par.insertBefore(n, nxt)
      );
      pPaint();
      return;
    }
    const m = (n.style.translate || '0px 0px').split(' ').map(parseFloat),
      prev = snapshot(n, ['translate']),
      next = { translate: `${(m[0] || 0) + dx}px ${(m[1] || 0) + dy}px` };
    act(
      'Nudge <' + n.tagName.toLowerCase() + '>',
      () => setProps(n, next),
      () => setProps(n, prev)
    );
    pPaint();
  }
  function nudge(dx, dy) {
    if (S.tool !== 'tool:move' || !mvSel) return;
    mvKey({
      key: dx < 0 ? 'ArrowLeft' : dx > 0 ? 'ArrowRight' : dy < 0 ? 'ArrowUp' : 'ArrowDown',
      shiftKey: Math.abs(dx || dy) >= 10,
      ctrlKey: false,
    });
  }
  function mvReset() {
    const n = mvSel;
    if (!n) return say('Pick an element first');
    const keys = ['translate', 'rotate', 'zoom', 'width', 'height', 'box-sizing'],
      prev = snapshot(n, keys),
      next = Object.fromEntries(keys.map((k) => [k, null]));
    if (keys.every((k) => prev[k] === null)) return say('This element has no position or size changes');
    act(
      'Reset <' + n.tagName.toLowerCase() + '>',
      () => setProps(n, next),
      () => setProps(n, prev)
    );
    pPaint();
  }

  /* Image Studio */
  const fileToData = (f) =>
    new Promise((res, rej) => {
      if (!/^image\//.test(f.type) || f.size > 8e6) return rej(new Error('Choose an image under 8 MB'));
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = rej;
      r.readAsDataURL(f);
    });
  function addImage(src) {
    const i = new Image();
    i.onload = () => {
      if (!S.active || closing) return;
      const k = Math.min(1, 360 / i.naturalWidth),
        w = i.naturalWidth * k,
        h = i.naturalHeight * k;
      addObj(
        new Obj('image', scrollX + innerWidth / 2 - w / 2, scrollY + innerHeight / 2 - h / 2, w, h, {
          src,
          radius: S.opts.imageRadius || 0,
        }),
        'Image'
      );
    };
    i.onerror = () => say('That image could not be loaded');
    i.src = src;
  }
  function pickFile(accept, cb) {
    const f = document.createElement('input');
    f.type = 'file';
    f.accept = accept;
    f.onchange = () => f.files[0] && cb(f.files[0]);
    f.click();
  }
  function replaceImage(img) {
    pickFile('image/*', async (f) => {
      try {
        const src = await fileToData(f);
        const oldSrc = img.getAttribute('src'),
          oldSet = img.getAttribute('srcset');
        act(
          'Replace image',
          () => {
            img.removeAttribute('srcset');
            img.src = src;
          },
          () => {
            oldSet ? img.setAttribute('srcset', oldSet) : 0;
            oldSrc === null ? img.removeAttribute('src') : img.setAttribute('src', oldSrc);
          }
        );
      } catch (e) {
        say(e.message);
      }
    });
  }
  addEventListener(
    'paste',
    async (e) => {
      if (S.tool !== 'tool:image') return;
      const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/'));
      if (f) {
        e.preventDefault();
        try {
          addImage(await fileToData(f));
        } catch (er) {
          say(er.message);
        }
      }
    },
    true
  );

  /* Privacy shield: per-category blur; unticking a category and running again lifts that blur */
  const PIIRE =
      /([\w.+-]+@[\w-]+\.[\w.-]+)|(\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){2,7}(?:\s?[A-Z0-9]{1,4})?\b)|(\b(?:\d[ -]?){13,19}\b)|(\+?\d[\d\s().-]{7,}\d)/g,
    PIICAT = [null, 'email', 'iban', 'card', 'phone'],
    AVATAR = /avatar|profile|userpic|gravatar/i,
    anonImgs = new Set();
  function anonymize() {
    const o = S.opts,
      want = { email: o.anonEmail, iban: o.anonIban, card: o.anonIban, phone: o.anonPhone },
      px = 7;
    const lifts = [...document.querySelectorAll('span[data-mx-anon]')]
      .filter((sp) => !isOurs(sp) && !want[sp.dataset.mxAnon])
      .map((sp) => ({ sp, t: document.createTextNode(sp.textContent) }));
    const hits = [],
      w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => {
          const p = n.parentElement;
          PIIRE.lastIndex = 0;
          return p &&
            !isOurs(p) &&
            !p.closest('[data-mx-anon]') &&
            !/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName) &&
            PIIRE.test(n.nodeValue)
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        },
      });
    let n;
    while ((n = w.nextNode())) hits.push(n);
    const jobs = [];
    let added = 0;
    for (const node of hits.slice(0, 2000)) {
      const s0 = node.nodeValue,
        nodes = [];
      let last = 0,
        any = false;
      PIIRE.lastIndex = 0;
      for (const m of s0.matchAll(PIIRE)) {
        const cat = PIICAT[m.slice(1).findIndex(Boolean) + 1];
        if (!want[cat]) continue;
        any = true;
        added++;
        if (m.index > last) nodes.push(document.createTextNode(s0.slice(last, m.index)));
        const sp = document.createElement('span');
        sp.textContent = m[0];
        sp.style.cssText = `filter:blur(${px}px)!important;user-select:none`;
        sp.dataset.mxAnon = cat;
        nodes.push(sp);
        last = m.index + m[0].length;
      }
      if (any) {
        if (last < s0.length) nodes.push(document.createTextNode(s0.slice(last)));
        jobs.push({ node, nodes });
      }
    }
    const imgs = [...document.querySelectorAll('img')].filter(
      (i) => !isOurs(i) && AVATAR.test(i.className + ' ' + i.alt + ' ' + i.src)
    );
    const addImgs = o.anonImg ? imgs.filter((i) => !anonImgs.has(i)) : [],
      liftImgs = !o.anonImg ? [...anonImgs].filter((i) => i.isConnected) : [],
      prevI = addImgs.map((i) => snapshot(i, ['filter']));
    if (!jobs.length && !lifts.length && !addImgs.length && !liftImgs.length)
      return say(
        Object.values(want).some(Boolean) || o.anonImg
          ? 'Nothing new to blur on this page'
          : 'Tick at least one category'
      );
    act(
      'Privacy shield (+' + (added + addImgs.length) + ' / −' + (lifts.length + liftImgs.length) + ')',
      () => {
        jobs.forEach((j) => {
          if (j.node.parentNode) j.node.replaceWith(...j.nodes);
        });
        lifts.forEach((l) => {
          if (l.sp.parentNode) l.sp.replaceWith(l.t);
        });
        addImgs.forEach((i) => {
          setProps(i, { filter: `blur(${px + 3}px)` });
          anonImgs.add(i);
        });
        liftImgs.forEach((i) => {
          setProps(i, { filter: null });
          anonImgs.delete(i);
        });
      },
      () => {
        jobs.forEach((j) => {
          if (j.nodes[0]?.parentNode) {
            j.nodes[0].before(j.node);
            j.nodes.forEach((x) => x.remove());
          }
        });
        lifts.forEach((l) => {
          if (l.t.parentNode) l.t.replaceWith(l.sp);
        });
        addImgs.forEach((i, k) => {
          setProps(i, prevI[k]);
          anonImgs.delete(i);
        });
        liftImgs.forEach((i) => {
          setProps(i, { filter: `blur(${px + 3}px)` });
          anonImgs.add(i);
        });
      }
    );
    say(`Blurred ${added + addImgs.length} · lifted ${lifts.length + liftImgs.length} — Ctrl+Z undoes`);
  }

  /* Notepad */
  let padOn = false;
  listeners.push(() => pad.classList.toggle('light', S.theme === 'light'));
  async function storeGet(k, d) {
    try {
      const r = await chrome.storage.local.get(k);
      return r[k] ?? d;
    } catch (e) {
      return d;
    }
  }
  const storeSet = (k, v) => {
    try {
      return chrome.storage.local.set({ [k]: v });
    } catch (e) {}
  };
  const body = pad.querySelector('.body');
  let padSave;
  pad.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-c],[data-col]') : null;
    if (!t) return;
    const c = t.dataset.c;
    if (c === 'x') return notepad(false);
    body.focus();
    if (t.dataset.col) document.execCommand('foreColor', false, t.dataset.col);
    else if (c === 'todo') document.execCommand('insertHTML', false, '<div>☐ </div>');
    else document.execCommand(c);
  });
  body.addEventListener('click', (e) => {
    const sel = getSelection();
    if (!sel.isCollapsed) return;
    const n = sel.anchorNode;
    if (n?.nodeType === 3 && /^[☐☑]/.test(n.nodeValue) && sel.anchorOffset <= 1) {
      n.nodeValue = (n.nodeValue[0] === '☐' ? '☑' : '☐') + n.nodeValue.slice(1);
    }
  });
  body.addEventListener('input', () => {
    clearTimeout(padSave);
    padSave = setTimeout(() => storeSet('morphix:notes:' + location.origin, cleanHtml(body.innerHTML)), 400);
  });
  body.addEventListener('keydown', (e) => e.stopPropagation());
  pad.querySelector('header').addEventListener('pointerdown', (e) => {
    if (e.target.tagName === 'BUTTON') return;
    const r = pad.getBoundingClientRect(),
      dx = e.clientX - r.left,
      dy = e.clientY - r.top;
    const mv = (ev) => {
      pad.style.left = clamp(ev.clientX - dx, 0, innerWidth - 80) + 'px';
      pad.style.top = clamp(ev.clientY - dy, 0, innerHeight - 40) + 'px';
    };
    const up = () => {
      removeEventListener('pointermove', mv, true);
      removeEventListener('pointerup', up, true);
    };
    addEventListener('pointermove', mv, true);
    addEventListener('pointerup', up, true);
    e.preventDefault();
  });
  async function notepad(on) {
    padOn = on ?? !padOn;
    if (padOn) {
      const text = await storeGet('morphix:notes:' + location.origin, '');
      if (!S.active || !padOn) return;
      body.innerHTML = cleanHtml(text);
      pad.style.display = 'flex';
      pad.classList.toggle('light', S.theme === 'light');
      pad.style.left ||= Math.max(8, innerWidth - 660) + 'px';
      pad.style.top ||= '90px';
      body.focus();
    } else {
      if (padSave) {
        clearTimeout(padSave);
        padSave = null;
        storeSet('morphix:notes:' + location.origin, cleanHtml(body.innerHTML));
      }
      pad.style.display = 'none';
    }
    S.notes = padOn;
    emit();
  }

  /* Shortcuts modal */
  function shortcuts(on) {
    const open = on ?? !modal.classList.contains('on');
    modal.classList.toggle('on', open);
    if (!open) return;
    modal.innerHTML =
      '<div role="dialog" aria-label="Keyboard shortcuts"><h3>Keyboard shortcuts</h3>' +
      window.MorphixPanel.SHORTCUT_GROUPS.map(
        ([g, l]) =>
          `<h4>${esc(g)}</h4><ul>` +
          l.map(([k, n]) => `<li><span>${esc(n)}</span><kbd>${esc(k)}</kbd></li>`).join('') +
          '</ul>'
      ).join('') +
      '</div>';
  }
  modal.addEventListener('click', (e) => {
    if (e.target === modal) shortcuts(false);
  });

  /* ---------- capture / export ---------- */
  async function exportRun() {
    const o = S.opts;
    S.status = 'Capturing…';
    dockHost.style.visibility = 'hidden';
    hov.style.display = 'none';
    selbox.style.visibility = tbar.style.visibility = pbox.style.visibility = ptb.style.visibility = 'hidden';
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      const r = await chrome.runtime.sendMessage({ mx: 'capture' });
      if (!r?.ok) throw new Error(r?.error || 'Capture failed');
      let url = r.dataUrl;
      const fmt = ['png', 'jpeg', 'webp'].includes(o.expFormat) ? o.expFormat : 'png',
        sc = [1, 0.5, 0.25].includes(+o.expScale) ? +o.expScale : 1;
      if (fmt !== 'png' || sc !== 1) {
        const img = await new Promise((res, rej) => {
          const i = new Image();
          i.onload = () => res(i);
          i.onerror = rej;
          i.src = url;
        });
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * sc));
        c.height = Math.max(1, Math.round(img.naturalHeight * sc));
        const g = c.getContext('2d');
        if (fmt === 'jpeg') {
          g.fillStyle = '#fff';
          g.fillRect(0, 0, c.width, c.height);
        }
        g.drawImage(img, 0, 0, c.width, c.height);
        url = c.toDataURL('image/' + fmt, clamp((+o.expQ || 90) / 100, 0.3, 1));
      }
      const a = document.createElement('a');
      a.href = url;
      a.download = 'morphix-' + location.hostname + '-' + Date.now() + '.' + (fmt === 'jpeg' ? 'jpg' : fmt);
      a.click();
      say('Image saved to your downloads');
    } catch (e) {
      say('Could not capture: ' + e.message);
    } finally {
      dockHost.style.visibility = '';
      selbox.style.visibility = tbar.style.visibility = pbox.style.visibility = ptb.style.visibility = '';
    }
  }
  function printRun() {
    const st = document.createElement('style'),
      orient = S.opts.pdfOrient;
    st.textContent =
      '@page{' + (orient === 'portrait' || orient === 'landscape' ? 'size:' + orient + ';' : '') + 'margin:12mm}';
    document.head.append(st);
    setTool(null);
    const done = () => {
      st.remove();
      removeEventListener('afterprint', done);
    };
    addEventListener('afterprint', done);
    setTimeout(() => print(), 60);
  }
  /* page edits, as selector paths */
  function collectEdits(onlyStyle) {
    const out = [];
    for (const el of touched) {
      if (!el.isConnected) continue;
      const p = { ...(mxProps.get(el) || {}) };
      if (onlyStyle) {
        delete p.outline;
        delete p['outline-offset'];
      }
      if (Object.keys(p).length) out.push({ path: pathOf(el), props: p });
    }
    if (!onlyStyle)
      for (const [el, html] of htmlEdits)
        if (el.isConnected) {
          const e = out.find((x) => x.path === pathOf(el));
          e ? (e.html = cleanHtml(html)) : out.push({ path: pathOf(el), props: {}, html: cleanHtml(html) });
        }
    return out;
  }
  // Library changes are independent of page history. Undo only if the stored list is unchanged.
  let libraryUndo = null;
  async function saveLibraryChange(key, value, label) {
    const before = (await chrome.storage.local.get(key))[key];
    await storeSet(key, value);
    libraryUndo = { key, before, after: JSON.stringify(value) };
    S.libraryUndo = label;
    emit();
  }
  async function undoLibrary() {
    if (!libraryUndo) return;
    const { key, before, after } = libraryUndo;
    if (JSON.stringify((await chrome.storage.local.get(key))[key]) !== after)
      return say('This list changed elsewhere. Reopen the library to review it.');
    if (before === undefined) await chrome.storage.local.remove(key);
    else await storeSet(key, before);
    S.libraryUndo = null;
    libraryUndo = null;
    await refreshSessions();
    await refreshLib();
    say('Library change undone');
  }
  function sessionData(inc = { objs: true, edits: true }) {
    return {
      format: 'morphix-session',
      v: 1,
      url: location.href,
      saved: new Date().toISOString(),
      objects: inc.objs ? objs.map((o) => o.json()) : [],
      edits: inc.edits ? collectEdits(false) : [],
    };
  }
  // Keep exported and local copies inside the same limits as the importer.
  function sessionLimit(data, text) {
    if (data.objects.length > MAXOBJ || data.edits.length > 2000)
      return 'A session can hold 500 objects and 2,000 page edits. Reduce the selection and try again.';
    if (new Blob([text]).size > MAXSESSION)
      return 'This session exceeds 5 MB. Remove large images or export fewer edits.';
    return '';
  }
  const safeName = (n) =>
    String(n || '')
      .replace(/[^\w .-]+/g, '')
      .trim()
      .slice(0, 60) || 'morphix-' + location.hostname;
  async function sessSave(p) {
    const o = S.opts,
      data = sessionData({ objs: o.sessObjs !== false, edits: o.sessEdits !== false }),
      n = data.objects.length + data.edits.length;
    if (!n) return say('Nothing to save yet');
    const name = safeName(p.name),
      text = JSON.stringify(data);
    const problem = sessionLimit(data, text);
    if (problem) return say(problem);
    if (p.mode === 'file') {
      const blob = new Blob([text], { type: 'application/json' }),
        a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name + '.morphix';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      S.panel = null;
      return say('Downloaded ' + name + '.morphix');
    }
    if (text.length > 1.5e6) return say('Too large to keep in the extension — download it as a file instead');
    const all = await storeGet('morphix:sessions', {});
    all[location.origin] = [
      { id: 's' + Date.now(), name, time: new Date().toISOString(), count: n, url: location.href, text },
      ...(all[location.origin] || []),
    ];
    try {
      await saveLibraryChange('morphix:sessions', all, 'Save session');
    } catch {
      return say('Storage is full. Download a file or free space in Saved work.');
    }
    S.panel = null;
    await refreshSessions();
    say('Saved “' + name + '” in the extension');
  }
  async function refreshSessions() {
    const all = await storeGet('morphix:sessions', {});
    S.sessions = (all[location.origin] || []).map((x) => ({
      id: x.id,
      name: x.name,
      time: x.time,
      count: x.count,
    }));
    emit();
  }
  async function sessionAct(p) {
    const all = await storeGet('morphix:sessions', {}),
      list = all[location.origin] || [],
      it = list.find((x) => x.id === p.id);
    if (!it) return;
    if (p.a === 'delete') {
      all[location.origin] = list.filter((x) => x !== it);
      await saveLibraryChange('morphix:sessions', all, 'Delete session');
      return refreshSessions();
    }
    importSession(it.text, S.opts.loadMode === 'replace', it.backup);
  }
  const OBJ_TYPES = new Set(['draw', 'shape', 'arrow', 'text', 'emoji', 'sticky', 'image', 'blur']);
  const num = (v, a, b, d = 0) => (Number.isFinite(+v) ? clamp(+v, a, b) : d);
  const colorOk = (v) => v == null || /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]{3,20})$/i.test(String(v));
  function validObj(o) {
    if (!o || !OBJ_TYPES.has(o.type) || typeof o.data !== 'object') return null;
    const d = { ...o.data };
    for (const k of ['color', 'fill', 'stroke', 'bg', 'hl', 'ink']) if (!colorOk(d[k])) return null;
    if (o.type === 'image' && !/^(data:image\/(png|jpe?g|gif|webp);base64,|https:\/\/)/i.test(d.src || ''))
      return null;
    if (o.type === 'blur') {
      d.mode = ['blur', 'frost', 'solid'].includes(d.mode) ? d.mode : 'blur';
      d.shape = Object.hasOwn(V.masks, d.shape) ? d.shape : 'rect';
      d.bw = num(d.bw, 2, 200, 28);
    }
    if (o.type === 'draw' || (o.type === 'blur' && d.shape === 'brush')) {
      if (!Array.isArray(d.strokes) || d.strokes.length > 400) return null;
      d.strokes = d.strokes
        .map((st) =>
          Array.isArray(st) ? st.slice(0, 5000).map((p) => [num(p?.[0], -1e5, 1e5), num(p?.[1], -1e5, 1e5)]) : []
        )
        .filter((st) => st.length);
      d.vw = num(d.vw, 1, 1e4, 10);
      d.vh = num(d.vh, 1, 1e4, 10);
    }
    if (d.html != null) d.html = cleanHtml(d.html);
    if (o.type === 'emoji') d.ch = String(d.ch || '').slice(0, 8);
    for (const k of ['thick', 'sw', 'size', 'px', 'r']) if (d[k] != null) d[k] = num(d[k], 0, 400, 1);
    for (const k of ['x1', 'y1', 'x2', 'y2']) if (d[k] != null) d[k] = num(d[k], -1e5, 1e5);
    if (o.type === 'shape' && !V.byId.has(d.kind)) return null;
    if (o.type === 'arrow') {
      d.kind = Object.hasOwn(V.arrows, d.kind) ? d.kind : 'classic';
      d.headSize = num(d.headSize, 50, 200, 100);
      for (const k of ['x1', 'x2', 'y1', 'y2']) d[k] = num(d[k], -1e5, 1e5);
    }
    if (o.type === 'sticky') {
      if (d.text != null) d.text = String(d.text).slice(0, 5000);
      d.size = num(d.size, 10, 42, 14);
      d.align = ['left', 'center', 'right'].includes(d.align) ? d.align : 'left';
    }
    if (d.crop) {
      const c = d.crop;
      d.crop = { l: num(c.l, 0, 0.9), t: num(c.t, 0, 0.9), r: num(c.r, 0, 0.9), b: num(c.b, 0, 0.9) };
    }
    if (d.radius != null) d.radius = num(d.radius, 0, 50);
    if (d.rad != null) d.rad = num(d.rad, 0, 60);
    const ob = new Obj(
      o.type,
      num(o.x, -1e5, 1e5),
      num(o.y, -1e5, 1e5),
      num(o.w, 1, 1e4, 10),
      num(o.h, 1, 1e4, 10),
      d,
      num(o.rot, -360, 360)
    );
    ob.op = num(o.op, 0.05, 1, 1);
    ob.place();
    return ob;
  }
  function applyEdits(edits) {
    let n = 0;
    const steps = [];
    for (const e of (edits || []).slice(0, 2000)) {
      let el;
      try {
        el = document.querySelector(String(e.path));
      } catch (x) {}
      if (!el || isOurs(el)) continue;
      const props = {};
      for (const [k, v] of Object.entries(e.props || {}))
        if (
          /^(--[\w-]+|zoom|rotate|width|height|box-sizing|display|color|background-color|background-image|font-size|font-weight|border-width|border-style|border-color|border-radius|padding|margin|opacity|translate|filter|visibility|outline|outline-offset)$/.test(
            k
          ) &&
          /^[#\w(),.\s%-]+$/.test(String(v))
        )
          props[k] = String(v);
      const prev = snapshot(el, Object.keys(props)),
        pH = el.innerHTML,
        nH = e.html != null ? cleanHtml(e.html) : null;
      steps.push({ el, props, prev, pH, nH, oldHTML: htmlEdits.get(el) });
      n++;
    }
    if (steps.length)
      act(
        'Apply saved edits (' + n + ')',
        () =>
          steps.forEach((s) => {
            setProps(s.el, s.props);
            if (s.nH != null) {
              s.el.innerHTML = s.nH;
              htmlEdits.set(s.el, s.nH);
            }
          }),
        () =>
          steps.forEach((s) => {
            setProps(s.el, s.prev);
            if (s.nH != null) {
              s.el.innerHTML = s.pH;
              if (s.oldHTML != null) htmlEdits.set(s.el, s.oldHTML);
              else htmlEdits.delete(s.el);
            }
          })
      );
    return n;
  }
  async function importSession(text, replace = false, localBackup = false) {
    try {
      if (text.length > MAXSESSION) throw new Error('File is too large');
      const j = JSON.parse(text);
      if (j.format !== 'morphix-session' || j.v !== 1) throw new Error('Not a Morphix session file');
      let o1;
      try {
        o1 = new URL(j.url).origin;
      } catch (e) {
        o1 = '';
      }
      if (!o1 || o1 !== location.origin)
        return say('This session was saved for ' + j.url + ' — open that page and load it there.');
      if (
        !Array.isArray(j.objects) ||
        !Array.isArray(j.edits) ||
        j.edits.some((e) => !e || typeof e.path !== 'string')
      )
        throw new Error('Invalid session contents');
      const problem = sessionLimit(j, text);
      if (problem) throw new Error(problem);
      const made = j.objects.map(validObj).filter(Boolean);
      if (!made.length && !j.edits.length && !localBackup && !j.settings)
        return say('No supported edits in this session');
      if (made.length + (replace ? 0 : objs.length) > MAXOBJ) throw new Error('Object limit reached');
      if (replace) resetAll();
      let n = 0;
      grouped('Load session', () => {
        if (made.length)
          act(
            'Load objects',
            () =>
              made.forEach((o) => {
                if (!objs.includes(o)) {
                  objs.push(o);
                  layer.append(o.el);
                }
              }),
            () =>
              made.forEach((o) => {
                const i = objs.indexOf(o);
                if (i >= 0) objs.splice(i, 1);
                o.el.remove();
              })
          );
        n = applyEdits(j.edits);
        if (j.settings) changeOptions('Restore tool settings', W.sanitize(j.settings));
        if (localBackup && j.layout) {
          const before = layoutPrefs(),
            { opts, ...layout } = W.preferences(j.layout);
          const apply = (v) => {
            if (closing) return;
            const { dockWidth, ...values } = v;
            Object.assign(S, values);
            setDockWidth(dockWidth);
            persistPrefs();
          };
          if (JSON.stringify(before) !== JSON.stringify(layout))
            act(
              'Restore panel layout',
              () => apply(layout),
              () => apply(before)
            );
        }
      });
      say(
        'Loaded ' +
          made.length +
          ' object(s) and ' +
          n +
          ' page edit(s)' +
          (j.settings ? ' with backup settings' : '')
      );
    } catch (e) {
      say('Could not load: ' + e.message);
    }
  }
  function loadSession() {
    pickFile('.morphix,application/json', async (f) => {
      if (f.size > MAXSESSION) return say('File is too large');
      importSession(await f.text());
    });
  }
  async function refreshLib() {
    S.kits = await storeGet('morphix:kits', []);
    const rules = await storeGet('morphix:rules', {});
    S.rules = (rules[location.origin] || [])
      .filter((r) => r.scope === 'site' || r.path === location.pathname)
      .map((r) => ({ scope: r.scope, count: r.edits.length }));
    emit();
  }
  const KITKEYS = [
    'arrowKind',
    'headSize',
    'arrowDash',
    'inkOpacity',
    'shapeRadius',
    'blurShape',
    'blurMode',
    'blurColor',
    'blurWidth',
    'stickyInk',
    'stickyColor',
    'stickySize',
    'stickyAlign',
    'stickyBold',
    'stickyItalic',
    'color',
    'thick',
    'eraser',
    'textColor',
    'textSize',
    'hilite',
    'shapeKind',
    'fill',
    'stroke',
    'strokeW',
    'blur',
    'blurRadius',
    'emojiSize',
    'spotColor',
    'focusBlur',
  ];
  async function kit(a, p) {
    let kits = await storeGet('morphix:kits', []);
    if (a === 'save') {
      kits = kits
        .filter((k) => k.name !== p.name)
        .concat({ name: String(p.name).slice(0, 40), opts: Object.fromEntries(KITKEYS.map((k) => [k, S.opts[k]])) })
        .slice(-30);
    } else if (a === 'delete') kits = kits.filter((k) => k.name !== p.name);
    else {
      const k = kits.find((x) => x.name === p.name);
      if (k) changeOptions('Apply style kit', W.sanitize(k.opts));
    }
    if (a !== 'apply') await saveLibraryChange('morphix:kits', kits, a === 'save' ? 'Save kit' : 'Delete kit');
    await refreshLib();
  }
  async function saveRule(scope) {
    const edits = collectEdits(true);
    if (!edits.length) return say('Make a hide/style edit first, then save it as a rule.');
    const all = await storeGet('morphix:rules', {});
    const list = (all[location.origin] = [...(all[location.origin] || [])]);
    list.push({ scope, path: scope === 'page' ? location.pathname : null, edits });
    await saveLibraryChange('morphix:rules', all, 'Save rule');
    await refreshLib();
    say('Rule saved (' + scope + '). Grant site access in Settings → Security to replay it automatically.');
  }
  async function deleteRule(i) {
    const all = await storeGet('morphix:rules', {});
    const vis = all[location.origin] || [];
    const shown = vis.filter((r) => r.scope === 'site' || r.path === location.pathname);
    const t = shown[i];
    all[location.origin] = vis.filter((r) => r !== t && JSON.stringify(r) !== JSON.stringify(t));
    await saveLibraryChange('morphix:rules', all, 'Delete rule');
    await refreshLib();
  }
  const layoutPrefs = () => ({
    theme: S.theme,
    dockSide: S.dockSide,
    density: S.density,
    dockWidth: DOCKW,
    paletteWidth: S.paletteWidth,
    tileSize: S.tileSize,
    order: S.order || null,
    view: S.floating ? dockedView : S.view,
  });
  const persistPrefs = () => storeSet('morphix:prefs', { ...layoutPrefs(), opts: { ...savedOptions } });
  function changeOptions(label, patch) {
    const old = Object.fromEntries(Object.keys(patch).map((k) => [k, S.opts[k]]));
    const apply = (values) => {
      Object.assign(S.opts, values);
      drawFocus();
    };
    if (JSON.stringify(old) !== JSON.stringify(patch))
      act(
        label,
        () => apply(patch),
        () => apply(old)
      );
  }
  function resetOptions(id) {
    const keys = W.group[id.split(':').pop()]?.split(' ') || [];
    const patch = Object.fromEntries(keys.map((k) => [k, W.defaults[k]]));
    if (id === 'tool:sticky') S.draft = '';
    changeOptions('Reset tool settings', patch);
    say('Tool defaults restored');
  }
  function settleInputs() {
    if (noteEditor) noteEditor.blur();
    if (tmpObj) tmpObj.t.blur();
    if (editing) stopEdit();
    if (tf) tfEnd();
    if (moving) moveUp();
    if (sz) szUp();
    if (drag) {
      drag.ghost?.el.remove();
      if (erase) eraseEnd();
      drag = null;
    }
    if (styleSession) {
      const a = styleSession;
      styleSession = null;
      const next = snapshot(a.elm, a.keys);
      rec(
        'Edit style',
        () => setProps(a.elm, next),
        () => setProps(a.elm, a.prev)
      );
    }
    if (objSess) {
      const a = objSess;
      objSess = null;
      recObj(
        'Adjust object',
        a.l.map((o, i) => [o, a.before[i], snapO(o)])
      );
    }
  }

  /* ---------- tools & dispatch ---------- */
  function setTool(id) {
    if (id === S.tool) id = null;
    settleInputs();
    hovered = null;
    styleSel = null;
    S.selection = null;
    hov.style.display = 'none';
    if (id === 'tool:notepad') {
      if (S.tool || S.panel) setTool(null);
      notepad();
      return;
    }
    if (id !== 'tool:move') mvSelect(null);
    try {
      api.labLeave && api.labLeave();
    } catch (e) {}
    S.tool = id;
    S.panel = null;
    document.documentElement.classList.toggle('mx-pick', PAGE_TOOLS.has(id) && id !== 'tool:text');
    cap.classList.toggle('on', DRAG_TOOLS.has(id) || id === 'tool:select');
    layer.classList.toggle('showblur', id === 'tool:blurElement' || id === 'tool:select');
    layer.classList.toggle('selmode', id === 'tool:select');
    cap.style.cursor = id === 'tool:eraser' ? 'cell' : id === 'tool:select' ? 'default' : 'crosshair';
    if (id !== 'tool:select') selectNone();
    const t = [...window.MorphixPanel.TOOLS, ...window.MorphixPanel.ADV, ...window.MorphixPanel.LAB].find(
      (r) => r[0] === id
    );
    S.status = t ? t[2] + ' — ' + t[4].split(' — ')[0].slice(0, 70) : '';
    paintSel();
    emit();
  }
  function setPanel(p) {
    if (S.tool) {
      setTool(S.tool);
    }
    S.panel = S.panel === p ? null : p;
    emit();
  }
  function handle(name, p = {}) {
    if (!S.active || closing) return;
    if (Object.hasOwn(api.cmds, name)) {
      api.cmds[name](p);
      return;
    }
    switch (name) {
      case 'tool':
        setTool(p.id);
        break;
      case 'action':
        if (typeof p.id === 'string' && p.id.startsWith('action:bench:')) {
          setTool(null);
          api.bench ? api.bench.open(p.id.slice(13)) : say('Workbench is not available');
          break;
        }
        ({
          'action:undo': undo,
          'action:redo': redo,
          'action:layers': () => setPanel('layers'),
          'action:history': () => setPanel('history'),
          'action:kits': () => {
            setPanel('kits');
            refreshLib();
          },
          'action:rules': () => {
            setPanel('rules');
            refreshLib();
          },
          'action:reset': () => setPanel('reset'),
          'action:exportPng': () => setPanel('exportPng'),
          'action:exportPdf': () => setPanel('exportPdf'),
          'action:saveSession': () => setPanel('saveSession'),
          'action:loadSession': () => {
            setPanel('loadSession');
            refreshSessions();
          },
          'action:shortcuts': () => setPanel('shortcuts'),
          'action:pagelab': () => setPanel('pagelab'),
        })[p.id]?.();
        break;
      case 'styleReset': {
        if (!styleSel) break;
        const allowed =
          'font-size color background-color background-image border-width border-style border-color border-radius padding margin opacity font-weight'.split(
            ' '
          );
        const props = Object.fromEntries(
          Object.keys(mxProps.get(styleSel) || {})
            .filter((k) => allowed.includes(k))
            .map((k) => [k, null])
        );
        if (Object.keys(props).length) {
          styleAct('Reset element styles', styleSel, props);
          pickStyle(styleSel);
        }
        break;
      }
      case 'clearReading':
        S.lastColor = null;
        S.lastFont = null;
        S.fontList = [];
        api.labLeave?.();
        emit();
        break;
      case 'undoLibrary':
        undoLibrary();
        break;
      case 'resetOptions':
        resetOptions(p.id);
        break;
      case 'closeBench':
        api.bench?.close();
        break;
      case 'dashboard':
        chrome.runtime.sendMessage({ mx: 'open', page: 'options.html' });
        break;
      case 'opt':
        if (!Object.hasOwn(W.sanitize({ [p.k]: p.v }), p.k)) break;
        S.opts[p.k] = p.v;
        if (p.k === 'intensity')
          S.opts.focusBlur = { light: 6, medium: 16, strong: 28, soft: 6, balanced: 16, deep: 28 }[p.v];
        if (p.k === 'focus' || p.k === 'focusBlur' || p.k === 'intensity') drawFocus();
        if (p.k === 'textColor' || p.k === 'hilite') applyTextColor(p.k, p.v);
        emit();
        break;
      case 'stickyDraft':
        S.draft = String(p.text || '').slice(0, 5000);
        break;
      case 'editSticky':
        editSticky(selList()[0]);
        break;
      case 'selAct': {
        const l = objs.filter((o) => selected.has(o.id));
        ({
          dup: () => dupList(l),
          del: () => deleteSelected(),
          front: () => l[0] && layerCmd(l[0].id, 'front'),
          back: () => l[0] && layerCmd(l[0].id, 'back'),
          rot: () => stepRot(l, 15),
          cut: () => copySel(true),
          copy: () => copySel(false),
          paste: () => pasteSel(),
          crop: () => {
            cropMode = !cropMode;
            paintSel();
          },
        })[p.a]?.();
        break;
      }
      case 'selSet':
        objSet(p);
        break;
      case 'notesClear': {
        const prev = cleanHtml(body.innerHTML);
        const set = (v) => {
          clearTimeout(padSave);
          body.innerHTML = v;
          storeSet('morphix:notes:' + location.origin, v);
        };
        if (prev) {
          act(
            'Clear notes',
            () => set(''),
            () => set(prev)
          );
          H.stack[H.idx - 1].persistent = true;
        }
        break;
      }
      case 'fmt':
        fmt(p);
        break;
      case 'selStyle':
        selStyle(p);
        break;
      case 'layer':
        layerCmd(p.id, p.a);
        break;
      case 'historyJump':
        jump(p.i);
        break;
      case 'spotClear': {
        const all = [...spots];
        if (all.length) {
          const prev = all.map((t) => snapshot(t, ['outline', 'outline-offset']));
          act(
            'Remove all spotlights',
            () => {
              all.forEach((t) => {
                setProps(t, { outline: null, 'outline-offset': null });
                spots.delete(t);
              });
              drawFocus();
            },
            () => {
              all.forEach((t, i) => {
                setProps(t, prev[i]);
                spots.add(t);
              });
              drawFocus();
            }
          );
        }
        break;
      }
      case 'imagePick':
        pickFile('image/*', async (f) => {
          try {
            addImage(await fileToData(f));
          } catch (e) {
            say(e.message);
          }
        });
        break;
      case 'sessionText':
        if (typeof p.text === 'string') {
          importSession(p.text, (p.mode || S.opts.loadMode) === 'replace');
        }
        break;
      case 'sessSave':
        sessSave(p);
        break;
      case 'sessAct':
        sessionAct(p);
        break;
      case 'exportRun':
        exportRun();
        break;
      case 'printRun':
        printRun();
        break;
      case 'resetRun':
        resetAll();
        S.panel = null;
        emit();
        break;
      case 'hideRestore':
        hideRestore();
        break;
      case 'clearInk':
        clearInk();
        break;
      case 'benchQuick':
        if (api.bench) {
          api.bench.open(p.tab);
          api.bench.quick(p.tab);
        }
        break;
      case 'imageData':
        if (/^data:image\//.test(p.src || '')) addImage(p.src);
        break;
      case 'imageUrl': {
        try {
          const u = new URL(p.url);
          if (u.protocol !== 'https:') throw 0;
          addImage(u.href);
        } catch (e) {
          say('Enter an https:// image URL');
        }
        break;
      }
      case 'anonRun':
        anonymize();
        break;
      case 'theme':
        S.theme = S.theme === 'dark' ? 'light' : 'dark';
        persistPrefs();
        emit();
        break;
      case 'paletteSize': {
        const { tileSize, paletteWidth } = W.preferences(p);
        Object.assign(S, { tileSize, paletteWidth });
        persistPrefs();
        emit();
        break;
      }
      case 'layout': {
        if (p.dockSide && p.dockSide !== S.dockSide) handle('dockSide');
        if (p.width) setDockWidth(p.width);
        if (p.density) S.density = p.density === 'compact' ? 'compact' : 'comfortable';
        if (p.theme) S.theme = p.theme === 'light' ? 'light' : 'dark';
        persistPrefs();
        emit();
        break;
      }
      case 'dockSide':
        S.dockSide = S.dockSide === 'right' ? 'left' : 'right';
        dockHost.style.setProperty(S.dockSide, '0', 'important');
        dockHost.style.setProperty(S.dockSide === 'right' ? 'left' : 'right', 'auto', 'important');
        dockHost.style.setProperty(
          'border-left',
          S.dockSide === 'right' ? '1px solid rgba(120,120,160,.28)' : '0',
          'important'
        );
        dockHost.style.setProperty(
          'border-right',
          S.dockSide === 'left' ? '1px solid rgba(120,120,160,.28)' : '0',
          'important'
        );
        applyDock();
        persistPrefs();
        emit();
        break;
      case 'shortcuts':
        shortcuts();
        break;
      case 'close':
      case 'stop':
        W.confirmExit(L, S.theme, finishEditing, name === 'close' ? 'Close Studio?' : 'Stop editing?');
        break;
      case 'minimize':
        hide();
        break;
      case 'quickstart':
        try {
          chrome.runtime.sendMessage({ mx: 'open', page: 'welcome.html' });
        } catch (e) {}
        break;
      case 'restoreAuto':
        if (autoSaved) {
          const t = autoSaved;
          autoSaved = null;
          S.restore = null;
          importSession(t);
        }
        break;
      case 'discardAuto':
        autoSaved = null;
        S.restore = null;
        try {
          chrome.storage.local.remove(autoKey());
        } catch (e) {}
        emit();
        break;
      case 'kitSave':
        kit('save', p);
        break;
      case 'kitApply':
        kit('apply', p);
        break;
      case 'kitDelete':
        kit('delete', p);
        break;
      case 'ruleSave':
        saveRule(p.scope);
        break;
      case 'ruleDelete':
        deleteRule(p.i);
        break;
      case 'nudge':
        nudge(p.dx, p.dy);
        break;
      case 'mvReset':
        mvReset();
        break;
      case 'mvAct':
        ({ dup: elDup, cut: elCut, paste: elPaste, del: elDel, rot: () => elRot(15) })[p.a]?.();
        break;
      case 'section': {
        if (!['tools', 'advanced', 'lab', 'actions', 'library'].includes(p.id)) break;
        S.collapsed = S.collapsed.includes(p.id) ? S.collapsed.filter((id) => id !== p.id) : [...S.collapsed, p.id];
        emit();
        break;
      }
      case 'float':
        floatToolbar();
        break;
      case 'dock':
        if (S.floating) {
          restoreDock();
          // Reopen Chrome's panel on this click. The page dock works even if the request fails.
          if (returnToNative) chrome.runtime.sendMessage({ mx: 'openPanel' }).catch(() => {});
          show();
        }
        break;
      case 'view':
        S.floating = false;
        S.view = ['list', 'grid', 'compact'].includes(p.view)
          ? p.view
          : S.view === 'list'
            ? 'grid'
            : S.view === 'grid'
              ? 'compact'
              : 'list';
        applyDock();
        persistPrefs();
        emit();
        break;
      case 'esc':
        if (modal.classList.contains('on')) shortcuts(false);
        else if (editing) stopEdit();
        else if (S.tool) setTool(null);
        else if (S.panel) {
          S.panel = null;
          emit();
        }
        break;
    }
  }
  let objSess = null;
  function objSet({ k, v, live, commit }) {
    const l = objs.filter((o) => selected.has(o.id));
    if (!l.length) return;
    if (!objSess) objSess = { l, before: l.map(snapO) };
    l.forEach((o, i) => {
      if (k === 'op') {
        o.op = clamp(v / 100, 0.05, 1);
        o.place();
      } else if (k === 'rot') rotateBy(o, objSess.before[i], v - objSess.before[i].rot);
      else if (k === 'radius' && o.type === 'image') {
        o.data.radius = v;
        o.render();
      }
    });
    if (commit || !live) {
      const ss = objSess;
      objSess = null;
      recObj(
        'Adjust ' + (k === 'op' ? 'opacity' : 'angle'),
        ss.l.map((o, i) => [o, ss.before[i], snapO(o)])
      );
    } else paintSel();
  }
  function hideRestore() {
    const l = [...touched].filter((e) => e.isConnected && mxProps.get(e)?.display === 'none');
    if (!l.length) return say('No hidden blocks');
    const prev = l.map((e) => snapshot(e, ['display']));
    act(
      'Show ' + l.length + ' hidden block(s)',
      () => l.forEach((e) => setProps(e, { display: null })),
      () => l.forEach((e, i) => setProps(e, prev[i]))
    );
  }
  function clearInk() {
    const l = objs.filter((o) => o.type === 'draw');
    if (!l.length) return say('No drawings to clear');
    const idx = l.map((o) => objs.indexOf(o));
    act(
      'Clear all drawings',
      () =>
        l.forEach((o) => {
          const i = objs.indexOf(o);
          if (i >= 0) objs.splice(i, 1);
          o.el.remove();
          selected.delete(o.id);
        }),
      () => {
        l.forEach((o, k) => {
          objs.splice(Math.min(idx[k], objs.length), 0, o);
          layer.append(o.el);
        });
        restack();
      }
    );
    paintSel();
  }
  function activeEdits() {
    let i = H.idx;
    while (i && !H.stack[i - 1].reset) i--;
    return H.stack.slice(i, H.idx).filter((item) => !item.persistent);
  }
  function resetAll() {
    settleInputs();
    if (!H.idx) return say('Nothing to reset');
    const entries = activeEdits();
    if (!entries.length) return say('Nothing to reset');
    // A reset is a normal, reversible history step. It never destroys the redo source.
    act(
      'Reset page',
      () => {
        for (let i = entries.length - 1; i >= 0; i--) entries[i].undo();
      },
      () => entries.forEach((item) => item.redo())
    );
    H.stack[H.idx - 1].reset = true;
    afterHistory();
    say('Page reset · Undo to restore');
  }

  /* keyboard */
  addEventListener(
    'keydown',
    (e) => {
      if (!S.active || closing || !dockHost.isConnected || e.defaultPrevented || L.querySelector('.mx-exit'))
        return;
      const t = e.composedPath()[0],
        typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (
        (typing && isOurs(t)) ||
        dock.activeElement?.matches('input,textarea,select') ||
        L.activeElement?.matches('textarea,input,[contenteditable=true]')
      )
        return;
      if (e.key === 'Escape' && (S.tool || S.panel || modal.classList.contains('on'))) {
        if (editing && typing) {
          stopEdit();
        } else handle('esc');
        e.preventDefault();
        return;
      }
      if (typing || isOurs(t)) {
        if ((e.ctrlKey || e.metaKey) && !typing) {
        } else return;
      }
      const k = e.key.toUpperCase();
      if (tmpObj) return;
      if (S.tool === 'tool:move' && mvSel && e.key.startsWith('Arrow')) {
        e.preventDefault();
        mvKey(e);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && k === 'Z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (k === 'Y' || (k === 'Z' && e.shiftKey))) {
        e.preventDefault();
        redo();
        return;
      }
      const hasSel = selected.size > 0;
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (k === 'C' && hasSel) {
          e.preventDefault();
          copySel(false);
          return;
        }
        if (k === 'X' && hasSel) {
          e.preventDefault();
          copySel(true);
          return;
        }
        if (k === 'D' && hasSel) {
          e.preventDefault();
          dupList(objs.filter((o) => selected.has(o.id)));
          return;
        }
        if (k === 'V' && objClip.length && S.tool !== 'tool:image') {
          e.preventDefault();
          pasteSel();
          return;
        }
        if (k === 'A' && S.tool === 'tool:select') {
          e.preventDefault();
          selected.clear();
          objs.forEach((o) => selected.add(o.id));
          paintSel();
          return;
        }
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && hasSel) {
        e.preventDefault();
        deleteSelected();
        return;
      }
      if (hasSel && e.key.startsWith('Arrow') && S.tool !== 'tool:move') {
        e.preventDefault();
        const st = e.shiftKey ? 10 : 1;
        nudgeSel(
          e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0,
          e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0
        );
        return;
      }
      if (e.key === '?') {
        shortcuts();
        return;
      }
      if (k === 'Y') {
        handle('action', { id: 'action:history' });
        return;
      }
      if (k === 'L') {
        handle('action', { id: 'action:layers' });
        return;
      }
      if (AKEYS[k]) {
        e.preventDefault();
        handle('action', { id: 'action:bench:' + AKEYS[k] });
        return;
      }
      if (KEYS[k]) {
        e.preventDefault();
        handle('tool', { id: KEYS[k] });
      }
    },
    true
  );

  /* ---------- autosave (per page) + restore offer ---------- */
  const autoKey = () => 'morphix:auto:' + location.origin + location.pathname + location.search;
  let autoT,
    autoSaved = null,
    autoWrite = Promise.resolve();
  function autosaveSoon() {
    clearTimeout(autoT);
    if (S.active && !closing && S.opts.autosave)
      autoT = setTimeout(() => {
        autoWrite = autosave();
      }, 700);
  }
  async function autosave() {
    if (S.restore || !S.active || closing || !S.opts.autosave) return;
    try {
      const d = sessionData();
      if (!d.objects.length && !d.edits.length) {
        await chrome.storage.local.remove(autoKey());
        return;
      }
      const txt = JSON.stringify(d);
      if (txt.length <= 2e6) await chrome.storage.local.set({ [autoKey()]: txt });
    } catch (e) {}
  }
  async function checkRestore() {
    const t = await storeGet(autoKey(), null);
    if (typeof t === 'string') {
      try {
        const j = JSON.parse(t);
        autoSaved = t;
        S.restore = { count: (j.objects?.length || 0) + (j.edits?.length || 0) };
      } catch (e) {}
    }
  }

  /* ---------- mount panel ---------- */
  const bridge = { state: S, cmd: handle, onState: (f) => listeners.push(f) };
  let nativePort = null,
    dockedView = 'compact',
    returnToNative = false;
  function restoreDock() {
    if (S.floating) S.view = dockedView;
    S.floating = false;
  }
  function floatToolbar() {
    if (S.floating) return show();
    dockedView = S.view;
    returnToNative = !!nativePort;
    S.floating = true;
    S.view = 'compact';
    nativePort = null;
    show();
    if (returnToNative) chrome.runtime.sendMessage({ mx: 'closePanel' }).catch(() => {});
  }
  chrome.runtime.onConnect?.addListener((port) => {
    if (port.name !== 'morphix-side' || port.sender?.id !== chrome.runtime.id) return;
    restoreDock();
    nativePort = port;
    dockHost.style.setProperty('display', 'none', 'important');
    applyDock();
    emit();
    port.onDisconnect.addListener(() => {
      if (port !== nativePort) return;
      nativePort = null;
      if (S.active && !closing) show();
    });
  });
  function show() {
    S.active = true;
    dockHost.style.setProperty('display', nativePort ? 'none' : 'block', 'important');
    layerHost.style.setProperty('display', 'block', 'important');
    applyDock();
    emit();
  }
  function hide() {
    setTool(null);
    api.bench?.close();
    dockHost.style.setProperty('display', 'none', 'important');
    applyDock();
    emit();
  }
  async function finishEditing(choice) {
    if (!S.active || closing || !['save', 'discard'].includes(choice))
      return { ok: false, error: 'Editor is not ready.' };
    closing = true;
    clearTimeout(autoT);
    try {
      settleInputs();
      await autoWrite;
      if (choice === 'save') {
        const data = { ...sessionData(), settings: { ...S.opts }, layout: layoutPrefs() },
          text = JSON.stringify(data);
        const problem = sessionLimit(data, text);
        if (problem) throw new Error(problem);
        const key = 'morphix:sessions',
          all = (await chrome.storage.local.get(key))[key] || {};
        const list = all[location.origin] || [];
        const date = new Date(),
          record = {
            id: 'backup-' + date.getTime(),
            name: 'Backup · ' + date.toLocaleString(),
            time: date.toISOString(),
            count: data.objects.length + data.edits.length,
            backup: true,
            text,
          };
        all[location.origin] = [record, ...list];
        await chrome.storage.local.set({ [key]: all, 'morphix:prefs': { ...layoutPrefs(), opts: { ...S.opts } } });
        savedOptions = { ...S.opts };
      }
      if (!S.restore) await chrome.storage.local.remove(autoKey());
      // End input first, then unwind local page edits. Explicit library saves stay intact.
      S.active = false;
      restoreDock();
      S.collapsed = [];
      hide();
      shortcuts(false);
      notepad(false);
      for (const item of activeEdits().reverse()) {
        try {
          if (!item.persistent) item.undo();
        } catch {
          /* detached page node */
        }
      }
      api.endTools.forEach((f) => {
        try {
          f();
        } catch {}
      });
      H.stack = [];
      H.idx = 0;
      objs.splice(0).forEach((o) => o.el.remove());
      objClip = [];
      mvClip = null;
      spots.clear();
      drawFocus();
      htmlEdits.clear();
      touched.clear();
      selected.clear();
      S.opts = { ...savedOptions };
      S.draft = '';
      S.status = '';
      libraryUndo = null;
      S.libraryUndo = null;
      S.panel = null;
      api.pickCb = null;
      api.onInspect = null;
      layerHost.style.setProperty('display', 'none', 'important');
      paintSel();
      emit();
      try {
        chrome.runtime.sendMessage({ mx: 'closePanel' }).catch(() => {});
      } catch {}
      return { ok: true };
    } catch (e) {
      autosaveSoon();
      return { ok: false, error: 'Could not finish. ' + e.message };
    } finally {
      closing = false;
      if (S.active) autosaveSoon();
    }
  }
  const logoUrl = chrome.runtime.getURL('icons/icon48.png');
  const mounted = window.MorphixPanel.mount(dock, bridge, { tip: 'left', dockSide: true, canMinimize: true });
  const api = {
    endTools: [],
    uic,
    cap,
    selbox,
    tbar,
    pbox,
    ptb,
    cmds: {},
    S,
    emit,
    say,
    act,
    rec,
    grouped,
    setProps,
    snapshot,
    pathOf,
    isOurs,
    showHov,
    flash,
    cleanHtml,
    setTool,
    handle,
    layer: L,
    dock,
    dockHost,
    touched,
    mxProps,
    pickCb: null,
    onInspect: null,
    bench: null,
    storeGet,
    storeSet,
    clamp,
    esc,
    sub: (f) => listeners.push(f),
    getDockW: () => DOCKW,
    pick(cb) {
      api.pickCb = cb;
      setTool('tool:pick');
    },
  };
  window.__morphix = { show, hide, api, toggle: () => (dockHost.style.display === 'none' ? show() : hide()) };
  chrome.runtime.onMessage.addListener((m, sender, send) => {
    if (sender.id !== chrome.runtime.id) return;
    if (m?.mx === 'finish') {
      finishEditing(m.choice).then(send);
      return true;
    }
    if (m?.mx === 'toolbar') {
      floatToolbar();
      send({ ok: true });
      return;
    }
    if (m?.mx === 'cmd') {
      handle(m.name, m.payload);
      send(JSON.parse(JSON.stringify(S)));
    } else if (m?.mx === 'state') send(JSON.parse(JSON.stringify(S)));
    else if (m?.mx === 'show') {
      show();
      send({ ok: true });
    }
  });
  function applyPreferences(p, initial = false) {
    const { opts, dockWidth, ...layout } = W.preferences(p);
    for (const k of Object.keys(opts)) if (initial || opts[k] !== savedOptions[k]) S.opts[k] = opts[k];
    savedOptions = opts;
    if (S.floating) {
      dockedView = layout.view;
      layout.view = 'compact';
    }
    Object.assign(S, layout);
    setDockWidth(dockWidth);
    drawFocus();
    emit();
  }
  try {
    chrome.storage.onChanged.addListener((ch, area) => {
      if (area === 'local' && ch['morphix:prefs'] && !closing) applyPreferences(ch['morphix:prefs'].newValue);
    });
  } catch {}
  (async () => {
    applyPreferences(await storeGet('morphix:prefs', {}), true);
    await refreshLib();
    await checkRestore();
    applyDock();
    emit();
  })();
})();
