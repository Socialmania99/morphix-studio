/* Engine tests (jsdom). Run with: npm test */
const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('fs'),
  path = require('path'),
  { JSDOM } = require('jsdom');
const SRC = path.join(__dirname, '..', 'extension', 'src') + path.sep,
  sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const store = {};
let seq = 0;
const reset = () => {
  for (const k of Object.keys(store)) delete store[k];
};
const opened = new Set();
test.beforeEach(reset);
test.afterEach(() => {
  for (const w of opened) w.close();
  opened.clear();
});
function boot(
  html = '<body><h1 id="h">Title</h1><p id="p" class="a">mail jane.doe@example.com · +1 415 555 0134</p><img class="avatar" src="x.png"><div id="box" style="width:100px;height:40px">box</div></body>',
  url = 'https://example.com/page?t=' + ++seq
) {
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true }),
    w = dom.window,
    errs = [];
  opened.add(w);
  const orig = w.Element.prototype.attachShadow;
  w.Element.prototype.attachShadow = function (o) {
    return orig.call(this, { ...o, mode: 'open' });
  };
  w.ResizeObserver = class {
    observe() {}
  };
  w.CSS = { escape: (s) => String(s) };
  w.chrome = {
    runtime: {
      id: 'x',
      onConnect: { addListener: (f) => (w.__connect = f) },
      getURL: (p) => 'chrome-extension://x/' + p,
      sendMessage: async () => ({ ok: false }),
      onMessage: {
        addListener: (f) => {
          w.__onMsg = f;
        },
      },
    },
    storage: {
      local: {
        get: async (k) => {
          const o = {};
          [].concat(k).forEach((x) => {
            if (x in store) o[x] = structuredClone(store[x]);
          });
          return o;
        },
        set: async (v) => Object.assign(store, structuredClone(v)),
        remove: async (k) => {
          delete store[k];
        },
      },
      onChanged: { addListener() {} },
    },
  };
  w.document.execCommand = () => true;
  w.HTMLElement.prototype.setPointerCapture = () => {};
  w.URL.createObjectURL = () => 'blob:x';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = () => {};
  w.addEventListener('error', (e) => errs.push(e.message));
  const run = (f) => w.eval(fs.readFileSync(SRC + f, 'utf8'));
  run('vectors.js');
  run('workspace.js');
  run('panel.js');
  run('studio.js');
  const state = () => {
      let s;
      w.__onMsg({ mx: 'state' }, { id: 'x' }, (r) => {
        s = r;
      });
      return s;
    },
    cmd = (n, p) => {
      let s;
      w.__onMsg({ mx: 'cmd', name: n, payload: p }, { id: 'x' }, (r) => {
        s = r;
      });
      return s;
    };
  const layer = w.document.getElementById('morphix-studio-layer').shadowRoot,
    cap = layer.querySelector('.cap');
  const ptr = (t, x, y) => {
    const e = new w.MouseEvent(t, {
      bubbles: true,
      cancelable: true,
      composed: true,
      clientX: x,
      clientY: y,
      button: 0,
    });
    Object.defineProperty(e, 'pointerId', { value: 1 });
    cap.dispatchEvent(e);
  };
  const key = (k, o = {}) =>
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...o }));
  const click = (el) =>
    el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, composed: true }));
  let blob = null;
  const OB = w.Blob;
  w.Blob = function (p) {
    blob = p[0];
    return new OB(p);
  };
  return {
    w,
    errs,
    state,
    cmd,
    ptr,
    key,
    click,
    layer,
    dock: w.document.getElementById('morphix-studio-dock').shadowRoot,
    doc: w.document,
    blob: () => blob,
  };
}
const strokes = (t) => {
  t.cmd('sessSave', { name: 't', mode: 'file' });
  const o = JSON.parse(t.blob()).objects.find((x) => x.type === 'draw');
  return o && o.data.strokes.map((s) => s.length);
};

test('loads, docks the page and renders every item', async () => {
  const t = boot();
  await sleep(40);
  const P = t.w.MorphixPanel;
  assert.deepEqual(t.errs, []);
  assert.equal(t.state().view, 'compact');
  assert.ok(t.doc.documentElement.classList.contains('mx-docked'));
  assert.ok(t.dock.querySelector('.strip [data-cmd="tool:select"]'));
  t.cmd('view');
  assert.ok(t.doc.documentElement.classList.contains('mx-docked'));
  assert.equal(
    t.dock.querySelectorAll('.row[data-id]').length,
    P.ALL.length + 2,
    'every tool/action row plus the shortcut and close rows'
  );
});
test('keyboard shortcuts are unique', async () => {
  const t = boot();
  await new Promise(setImmediate);
  const keys = [...t.w.MorphixPanel.TOOLS, ...t.w.MorphixPanel.ADV, ...t.w.MorphixPanel.LAB]
    .map((r) => r[3])
    .filter(Boolean);
  assert.equal(new Set(keys).size, keys.length, 'duplicate single-key shortcut');
});
test('hide block can be undone and redone', async () => {
  const t = boot();
  await sleep(30);
  const box = t.doc.getElementById('box');
  t.cmd('tool', { id: 'tool:hide' });
  t.click(box);
  assert.equal(box.style.display, 'none');
  t.cmd('action', { id: 'action:undo' });
  assert.equal(box.style.display, '');
  t.cmd('action', { id: 'action:redo' });
  assert.equal(box.style.display, 'none');
});
test('theme and layout view switch with one command', async () => {
  const t = boot();
  await sleep(30);
  assert.equal(t.state().theme, 'dark');
  assert.equal(t.cmd('theme').theme, 'light');
  assert.equal(t.cmd('theme').theme, 'dark');
  assert.equal(t.cmd('view').view, 'list');
  assert.equal(t.cmd('view').view, 'grid');
  assert.equal(t.cmd('view').view, 'compact');
});
test('close hides the dock and releases the page layout', async () => {
  const t = boot();
  await sleep(30);
  t.cmd('view');
  t.cmd('close');
  assert.ok(t.state().active);
  t.click(t.layer.querySelector('[data-choice=cancel]'));
  assert.ok(t.state().active);
  t.cmd('close');
  t.click(t.layer.querySelector('[data-choice=discard]'));
  await sleep(30);
  assert.equal(t.state().active, false);
  t.key('H');
  assert.equal(t.state().tool, null);
  assert.equal(t.doc.getElementById('morphix-studio-dock').style.display, 'none');
  assert.ok(!t.doc.documentElement.classList.contains('mx-docked'));
  t.w.__morphix.show();
  assert.ok(t.doc.documentElement.classList.contains('mx-docked'));
});
test('eraser splits a stroke instead of deleting it, and undo restores it', async () => {
  const t = boot();
  await sleep(30);
  t.cmd('tool', { id: 'tool:draw' });
  t.ptr('pointerdown', 20, 20);
  for (let i = 1; i < 20; i++) t.ptr('pointermove', 20 + i * 5, 20 + i * 2);
  t.ptr('pointerup', 115, 58);
  const before = strokes(t);
  assert.equal(before.length, 1);
  t.cmd('tool', { id: 'tool:eraser' });
  t.ptr('pointerdown', 67, 36);
  t.ptr('pointerup', 67, 36);
  assert.equal(strokes(t).length, 2, 'stroke split in two');
  t.cmd('action', { id: 'action:undo' });
  assert.deepEqual(strokes(t), before);
});
test('select tool: lasso, duplicate and delete', async () => {
  const t = boot();
  await sleep(30);
  t.cmd('tool', { id: 'tool:emoji' });
  t.ptr('pointerdown', 200, 200);
  t.ptr('pointerup', 200, 200);
  t.cmd('tool', { id: 'tool:sticky' });
  t.ptr('pointerdown', 400, 200);
  t.ptr('pointerup', 400, 200);
  t.cmd('tool', { id: 'tool:select' });
  t.ptr('pointerdown', 50, 100);
  t.ptr('pointermove', 700, 500);
  t.ptr('pointerup', 700, 500);
  assert.equal(t.state().selInfo.n, 2);
  t.key('d', { ctrlKey: true });
  assert.equal(t.state().layers.length, 4);
  t.key('Delete');
  assert.equal(t.state().layers.length, 2);
});
test('privacy shield blurs by category and lifts when unticked', async () => {
  const t = boot();
  await sleep(30);
  t.cmd('tool', { id: 'tool:anonymize' });
  t.cmd('anonRun');
  const cats = () => [...t.doc.querySelectorAll('[data-mx-anon]')].map((e) => e.dataset.mxAnon);
  assert.ok(cats().includes('email') && cats().includes('phone'));
  t.cmd('opt', { k: 'anonEmail', v: false });
  t.cmd('anonRun');
  assert.ok(!cats().includes('email'));
  t.cmd('action', { id: 'action:undo' });
  assert.ok(cats().includes('email'));
  assert.equal(
    t.doc.getElementById('p').textContent.replace(/\s+/g, ' '),
    'mail jane.doe@example.com · +1 415 555 0134'
  );
});
test('sessions round-trip and hostile files are rejected', async () => {
  const t = boot();
  await sleep(30);
  t.cmd('tool', { id: 'tool:paint' });
  t.cmd('opt', { k: 'color', v: '#22c55e' });
  t.click(t.doc.getElementById('h'));
  t.cmd('sessSave', { name: 'a', mode: 'file' });
  const saved = t.blob();
  t.cmd('resetRun');
  assert.equal(t.doc.getElementById('h').style.backgroundColor, '');
  t.cmd('sessionText', { text: saved });
  assert.equal(t.doc.getElementById('h').style.backgroundColor, 'rgb(34, 197, 94)');
  const n = t.state().layers.length;
  t.cmd('sessionText', {
    text: JSON.stringify({
      format: 'morphix-session',
      v: 1,
      url: 'https://example.com/',
      objects: [
        { type: 'image', x: 0, y: 0, w: 10, h: 10, data: { src: 'javascript:alert(1)' } },
        { type: 'text', x: 0, y: 0, w: 10, h: 10, data: { html: '<b>x</b>', color: 'red;evil' } },
      ],
      edits: [],
    }),
  });
  assert.equal(t.state().layers.length, n, 'hostile objects ignored');
  assert.deepEqual(t.errs, []);
});
test('autosave offers a restore on the next visit', async () => {
  reset();
  const url = 'https://example.com/restore?z=1';
  const html = '<body><h1 id="h">T</h1></body>';
  const t = boot(html, url);
  await sleep(30);
  t.cmd('tool', { id: 'tool:paint' });
  t.click(t.doc.getElementById('h'));
  await sleep(900);
  assert.ok(Object.keys(store).some((k) => k.startsWith('morphix:auto:')));
  const t2 = boot(html, url);
  await sleep(80);
  assert.ok(t2.state().restore, 'restore offered');
  t2.cmd('restoreAuto');
  await sleep(30);
  assert.notEqual(t2.doc.getElementById('h').style.backgroundColor, '');
});
test('tool order from preferences is applied to the panel', async () => {
  const t = boot();
  await sleep(30);
  const P = t.w.MorphixPanel,
    order = P.defaultOrder();
  order.tools = order.tools.slice().reverse();
  t.w.__morphix.api.S.order = order;
  t.w.__morphix.api.emit();
  const ids = [...t.dock.querySelectorAll('.sec')[0].querySelectorAll('.row')].map((r) => r.dataset.id);
  assert.deepEqual(ids, Array.from(order.tools));
});

const tool = (t, id) => t.cmd('tool', { id: 'tool:' + id });
const option = (t, k, v) => t.cmd('opt', { k, v });
const gesture = (t, x, y, x2 = x, y2 = y) => {
  t.ptr('pointerdown', x, y);
  t.ptr('pointermove', x2, y2);
  t.ptr('pointerup', x2, y2);
};
const history = (t, id) => t.cmd('action', { id: 'action:' + id });
const finish = (t, choice) => new Promise((resolve) => t.w.__onMsg({ mx: 'finish', choice }, { id: 'x' }, resolve));
const objects = (t) => {
  t.cmd('sessSave', { mode: 'file' });
  return JSON.parse(t.blob()).objects;
};
test('select drag, undo, redo, layer selection and recoverable page reset', async () => {
  reset();
  const t = boot();
  await sleep(30);
  tool(t, 'shape');
  option(t, 'shapeKind', 'cube');
  gesture(t, 90, 110, 180, 220);
  tool(t, 'select');
  gesture(t, 110, 130, 190, 140);
  assert.equal(objects(t)[0].x, 170);
  history(t, 'undo');
  assert.equal(objects(t)[0].x, 90);
  history(t, 'redo');
  assert.equal(objects(t)[0].x, 170);
  t.cmd('layer', { a: 'select', id: t.state().layers[0].id });
  assert.equal(t.state().selInfo.type, 'shape');
  t.cmd('resetRun');
  assert.equal(t.state().layers.length, 0);
  history(t, 'undo');
  assert.equal(objects(t)[0].x, 170);
  history(t, 'redo');
  assert.equal(t.state().layers.length, 0);
  tool(t, 'emoji');
  gesture(t, 140, 240);
  t.cmd('resetRun');
  history(t, 'undo');
  assert.equal(objects(t)[0].type, 'emoji');
  assert.deepEqual(t.errs, []);
});
test('catalog, arrow styles and privacy masks render and survive a session round-trip', async () => {
  reset();
  const t = boot();
  await sleep(30);
  const V = t.w.MorphixVectors;
  assert.equal(V.items.length, 125);
  assert.equal(new Set(V.items.map((x) => x.id)).size, 125);
  assert.equal(V.items.filter((x) => x.group === '3D').length, 20);
  const sample = (type, data) => ({ type, x: 25, y: 40, w: 96, h: 96, data });
  const cases = [
    ...V.items.map((x) => sample('shape', { kind: x.id, sw: 3, stroke: '#222222' })),
    ...Object.keys(V.arrows).map((kind) =>
      sample('arrow', {
        kind,
        headSize: 150,
        color: '#222222',
        thick: 2,
        x1: 1,
        y1: 50,
        x2: 85,
        y2: 42,
        dash: true,
      })
    ),
    ...Object.keys(V.masks).map((shape) =>
      sample('blur', {
        shape,
        mode: 'solid',
        color: '#333333',
        bw: 20,
        px: 8,
        strokes: [
          [
            [1, 2],
            [30, 40],
          ],
        ],
      })
    ),
  ];
  const text = JSON.stringify({
    format: 'morphix-session',
    v: 1,
    url: 'https://example.com/',
    objects: cases,
    edits: [],
  });
  t.cmd('sessionText', { text });
  assert.equal(t.state().layers.length, 153);
  assert.ok(![...t.layer.querySelectorAll('.o svg')].some((e) => /NaN|undefined/.test(e.outerHTML)));
  const saved = objects(t);
  assert.equal(saved.length, cases.length);
  assert.deepEqual(
    saved.map((x) => x.data.kind || x.data.shape),
    cases.map((x) => x.data.kind || x.data.shape)
  );
  assert.equal(saved.find((x) => x.type === 'arrow').data.headSize, 150);
  assert.equal(saved.at(-1).data.mode, 'solid');
  assert.deepEqual(t.errs, []);
});
test('search filters shapes by keyword and category, reset restores defaults', async () => {
  reset();
  const t = boot();
  await sleep(20);
  tool(t, 'shape');
  const q = t.dock.querySelector('[aria-label="Search shapes"]');
  q.value = 'cube';
  q.dispatchEvent(new t.w.Event('input'));
  assert.equal(t.dock.querySelectorAll('[data-shape]').length, 1);
  t.click(t.dock.querySelector('[data-shape=cube]'));
  assert.equal(t.state().opts.shapeKind, 'cube');
  t.cmd('resetOptions', { id: 'tool:shape' });
  assert.equal(t.state().opts.shapeKind, 'rect');
  history(t, 'undo');
  assert.equal(t.state().opts.shapeKind, 'cube');
  const cat = t.dock.querySelector('[aria-label="Shape category"]');
  cat.value = '3D';
  q.value = '';
  cat.dispatchEvent(new t.w.Event('change'));
  assert.equal(t.dock.querySelectorAll('[data-shape]').length, 20);
});
test('stop saves settings and typed sticky text, restores author styles, and reloads on the same site', async () => {
  reset();
  const t = boot('<body><p id="p" style="color:blue;background-color:gold!important">text</p></body>');
  await sleep(30);
  const el = t.doc.querySelector('#p');
  tool(t, 'paint');
  t.click(el);
  tool(t, 'sticky');
  option(t, 'stickySize', 22);
  t.cmd('stickyDraft', { text: '<b>Plain text</b>' });
  gesture(t, 90, 85);
  assert.equal(t.layer.querySelector('.o').textContent, '<b>Plain text</b>');
  assert.equal(t.layer.querySelector('.o b'), null);
  t.cmd('editSticky');
  const editor = t.layer.querySelector('textarea');
  editor.value = 'new text';
  editor.blur();
  history(t, 'undo');
  assert.equal(objects(t)[0].data.text, '<b>Plain text</b>');
  history(t, 'redo');
  t.cmd('stop');
  t.click(t.layer.querySelector('[data-choice=save]'));
  await sleep(50);
  assert.equal(t.state().active, false);
  assert.equal(el.style.backgroundColor, 'gold');
  assert.equal(el.style.getPropertyPriority('background-color'), 'important');
  const session = store['morphix:sessions']['https://example.com'][0];
  assert.ok(session.backup);
  assert.equal(JSON.parse(session.text).settings.stickySize, 22);
  assert.equal(store['morphix:prefs'].opts.stickySize, 22);
  t.w.__morphix.show();
  t.cmd('sessAct', { id: session.id, a: 'load' });
  await sleep(50);
  assert.equal(objects(t)[0].data.text, 'new text');
  assert.deepEqual(t.errs, []);
});
test('discard removes the autosave, leaves explicit saves alone and does not intercept shortcuts', async () => {
  reset();
  const t = boot();
  await sleep(30);
  tool(t, 'hide');
  t.click(t.doc.getElementById('box'));
  option(t, 'thick', 14);
  t.cmd('kitSave', { name: 'Keep me' });
  await sleep(880);
  const key = 'morphix:auto:' + t.w.location.href;
  assert.ok(store[key]);
  assert.ok((await finish(t, 'discard')).ok);
  await sleep(740);
  assert.equal(t.doc.getElementById('box').style.display, '');
  assert.equal(t.state().opts.thick, 4);
  assert.equal(store[key], undefined);
  assert.equal(store['morphix:kits'][0].name, 'Keep me');
  assert.equal(store['morphix:sessions'], undefined);
  t.key('B');
  assert.equal(t.state().tool, null);
  assert.equal(t.state().history.length, 0);
  t.w.__morphix.show();
  t.key('B');
  assert.equal(t.state().tool, 'tool:draw');
});
test('failed backup keeps the current page and editor intact', async () => {
  reset();
  const t = boot();
  await sleep(40);
  tool(t, 'emoji');
  gesture(t, 200, 200);
  t.w.chrome.storage.local.set = async () => {
    throw Error('quota exceeded');
  };
  t.cmd('close');
  t.click(t.layer.querySelector('[data-choice=save]'));
  await sleep(30);
  assert.match(t.layer.querySelector('[role=alert]').textContent, /quota/);
  assert.equal(t.state().layers.length, 1);
  assert.ok(t.state().active);
  t.click(t.layer.querySelector('[data-choice=cancel]'));
  assert.ok(!t.layer.querySelector('dialog'));
  assert.ok((await finish(t, 'discard')).ok);
});
test('replace rejects corrupt input before modifying current work', async () => {
  reset();
  const t = boot();
  await sleep(30);
  tool(t, 'emoji');
  gesture(t, 300, 150);
  for (const text of [
    'oops',
    JSON.stringify({ format: 'morphix-session', v: 1, url: 'https://other.test', objects: [], edits: [] }),
    JSON.stringify({ format: 'morphix-session', v: 1, objects: [], edits: [null] }),
  ]) {
    t.cmd('sessionText', { text, mode: 'replace' });
    assert.equal(t.state().layers.length, 1);
  }
  assert.equal(
    t.w.MorphixWorkspace.sanitize({ color: 'red" onclick="x', shapeKind: 'not-a-shape' }).color,
    undefined
  );
});
test('undo deleted library items without reversing the page', async () => {
  reset();
  const t = boot();
  await sleep(30);
  tool(t, 'emoji');
  gesture(t, 200, 200);
  t.cmd('kitSave', { name: 'Brush' });
  await sleep(30);
  t.cmd('kitDelete', { name: 'Brush' });
  await sleep(30);
  assert.equal(store['morphix:kits'].length, 0);
  t.cmd('undoLibrary');
  await sleep(30);
  assert.equal(store['morphix:kits'][0].name, 'Brush');
  assert.equal(t.state().layers.length, 1);
  assert.deepEqual(t.errs, []);
});

test('Chrome side panel and popup wait for a decision, close only the active window and stop the real engine', async () => {
  const t = boot();
  await sleep(45);
  const vm = require('node:vm'),
    calls = [],
    channels = [],
    tab = { id: 12, windowId: 3, url: t.w.location.href, active: true };
  let worker;
  const ignore = { addListener() {} };
  const runtime = {
    id: 'x',
    getURL: t.w.chrome.runtime.getURL,
    onMessage: { addListener: (f) => (worker = f) },
    onInstalled: ignore,
    onStartup: ignore,
  };
  const api = { runtime, sidePanel: { close: async (opt) => calls.push({ ...opt }) }, storage: t.w.chrome.storage };
  vm.runInNewContext(fs.readFileSync(SRC + 'background.js', 'utf8'), { chrome: api, URL, importScripts() {} });
  const outbound = async (m) => {
    const sender = { id: 'x', tab };
    channels.forEach((f) => f(m, sender));
    if (m.mx === 'closePanel') return new Promise((res) => worker(m, sender, res));
  };
  t.w.chrome.runtime.sendMessage = outbound;
  const sendMessage = (id, m) =>
    new Promise((res) => {
      assert.equal(id, tab.id);
      t.w.__onMsg(m, { id: 'x' }, res);
    });
  const makePage = (file) => {
    const w = new JSDOM(fs.readFileSync(SRC + file + '.html', 'utf8'), {
      url: 'chrome-extension://x/src/' + file + '.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    }).window;
    w.close = () => {
      w.ended = true;
    };
    w.chrome = {
      storage: api.storage,
      runtime: {
        ...runtime,
        onMessage: { addListener: (f) => channels.push(f) },
        sendMessage: async () => ({ ok: true, theme: 'original', lists: [] }),
      },
      sidePanel: api.sidePanel,
      tabs: { query: async () => [tab], sendMessage, onActivated: ignore, onUpdated: ignore },
    };
    for (const f of ['vectors', 'workspace', ...(file === 'sidepanel' ? ['panel'] : []), file])
      w.eval(fs.readFileSync(SRC + f + '.js', 'utf8'));
    return w;
  };
  const side = makePage('sidepanel');
  await sleep(70);
  const click = (w, selector) => w.document.querySelector(selector).click();
  click(side, '.mx-bottom [aria-label="Close Studio"]');
  assert.ok(side.document.querySelector('dialog'));
  assert.equal(calls.length, 0);
  click(side, '[data-choice=cancel]');
  assert.equal(t.state().active, true);
  click(side, '.mx-bottom [aria-label="Close Studio"]');
  click(side, '[data-choice=save]');
  await sleep(70);
  assert.equal(t.state().active, false);
  assert.deepEqual(calls, [{ windowId: 3 }]);
  assert.ok(store['morphix:sessions']);
  t.w.__morphix.show();
  const popup = makePage('popup');
  await sleep(50);
  assert.equal(popup.document.getElementById('start').textContent, 'Stop editing');
  click(popup, '#start');
  await sleep(40);
  assert.ok(popup.document.querySelector('dialog'));
  assert.equal(calls.length, 1);
  click(popup, '[data-choice=discard]');
  await sleep(50);
  assert.ok(popup.ended);
  assert.equal(t.state().active, false);
  assert.equal(calls.length, 2);
});

test('compact panel drag changes width and button size, remembers the size and resets', async () => {
  const t = boot();
  await sleep(45);
  const handle = t.dock.querySelector('.mx-resize');
  const pad = t.dock.querySelector('.mx-pad');
  Object.defineProperty(pad, 'offsetWidth', { get: () => 320 });
  Object.defineProperty(pad.parentNode, 'clientWidth', { get: () => 320 });
  const pointer = (name, x, y) => {
    const e = new t.w.MouseEvent(name, { clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true });
    Object.defineProperty(e, 'pointerId', { value: 2 });
    handle.dispatchEvent(e);
  };
  pointer('pointerdown', 300, 200);
  pointer('pointermove', 230, 240);
  pointer('pointerup', 230, 240);
  await sleep(20);
  assert.equal(t.state().paletteWidth, 250);
  assert.equal(t.state().tileSize, 46);
  assert.equal(store['morphix:prefs'].paletteWidth, 250);
  assert.equal(pad.style.width, '250px');
  assert.equal(t.dock.querySelectorAll('.mx-palette button').length, 28);
  const next = boot();
  await sleep(40);
  assert.equal(next.state().tileSize, 46);
  assert.equal(next.state().paletteWidth, 250);
  const grip = next.dock.querySelector('.mx-resize');
  grip.dispatchEvent(new next.w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  assert.equal(next.state().tileSize, 48);
  next.click(next.dock.querySelector('.mx-reset'));
  assert.equal(next.state().tileSize, 36);
  assert.equal(next.state().paletteWidth, 0);
});
test('compact tool search and explicit floating mode preserve all editor tools', async () => {
  const t = boot();
  await sleep(45);
  const q = t.dock.querySelector('.mx-find');
  q.value = 'Vector shapes';
  q.dispatchEvent(new t.w.Event('input'));
  t.click(t.dock.querySelector('.mx-found button'));
  assert.equal(t.state().tool, 'tool:shape');
  assert.equal(q.value, '');
  t.w.__onMsg({ mx: 'toolbar' }, { id: 'x' }, () => {});
  assert.ok(t.dock.querySelector('.mxp.floating'));
  assert.ok(!t.doc.documentElement.classList.contains('mx-docked'));
  assert.equal(t.dock.querySelectorAll('.strip [data-cmd]').length, 29);
  t.cmd('view');
  t.cmd('view');
  t.cmd('view');
  assert.ok(t.doc.documentElement.classList.contains('mx-docked'));
  assert.equal(t.dock.querySelectorAll('.mx-palette button').length, 28);
});
test('Start editing requests a native side panel within the click and injects the engine', async () => {
  const w = new JSDOM(fs.readFileSync(SRC + 'popup.html', 'utf8'), {
    url: 'chrome-extension://x/src/popup.html',
    runScripts: 'outside-only',
  }).window;
  opened.add(w);
  const requests = [];
  const tab = { id: 34, url: 'https://example.org/' };
  w.chrome = {
    storage: { local: { get: async () => ({}) } },
    runtime: {
      sendMessage: async (m) => {
        if (m.mx === 'inject') requests.push(['inject', m.tabId]);
        return { ok: true, theme: 'original' };
      },
    },
    tabs: { query: async () => [tab], sendMessage: async () => null },
    sidePanel: { open: async (o) => requests.push(['panel', o.tabId]) },
  };
  for (const f of ['vectors', 'workspace', 'popup']) w.eval(fs.readFileSync(SRC + f + '.js', 'utf8'));
  await sleep(15);
  w.document.querySelector('#start').click();
  assert.deepEqual(requests, [
    ['inject', 34],
    ['panel', 34],
  ]);
  await sleep(10);
});

test('section visibility, selected tool and history follow the editor between layouts', async () => {
  const t = boot();
  await sleep(45);
  const get = (q) => t.dock.querySelector(q);
  get('[data-mode=list]').click();
  get('[data-id="tool:hide"]').click();
  t.click(t.doc.getElementById('box'));
  const history = t.state().undoN;
  assert.ok(history);
  const sections = Array.from(t.dock.querySelectorAll('[data-section]'));
  sections.forEach((b) => b.click());
  get('[data-mode=float]').click();
  assert.equal(t.state().floating, true);
  assert.equal(t.state().tool, 'tool:hide');
  assert.equal(t.dock.querySelectorAll('.strip [data-group]:not([hidden])').length, 0);
  assert.equal(t.dock.querySelectorAll('.strip [data-fold-group][aria-expanded=false]').length, 5);
  for (const name of ['Dock to side panel', 'Stop editing', 'Close Studio', 'Shortcut sheet'])
    assert.ok(get('.strip [aria-label="' + name + '"]:not([hidden])'));
  get('[data-fold-group=tools]').click();
  assert.equal(get('[data-cmd="tool:hide"]').hidden, false);
  t.cmd('theme');
  assert.equal(store['morphix:prefs'].view, 'list');
  get('.dock-btn').click();
  assert.equal(t.state().view, 'list');
  assert.equal(t.state().undoN, history);
  assert.equal(t.dock.querySelectorAll('.sec.closed').length, 4);
  get('[data-mode=grid]').click();
  assert.equal(t.state().view, 'grid');
  get('[data-mode=compact]').click();
  assert.equal(get('.mx-palette [data-cmd="tool:sticky"]').hidden, true);
  get('[data-reveal=advanced]').click();
  assert.equal(get('.mx-palette [data-cmd="tool:sticky"]').hidden, false);
  assert.deepEqual(t.errs, []);
});

test('native panel detach, stale disconnect and re-dock leave one visible editor', async () => {
  const t = boot();
  await sleep(40);
  const messages = [];
  t.w.chrome.runtime.sendMessage = async (m) => {
    messages.push(m.mx);
    return { ok: true };
  };
  const host = t.doc.getElementById('morphix-studio-dock');
  let disconnected;
  const pair = () =>
    t.w.__connect({
      name: 'morphix-side',
      sender: { id: 'x' },
      onDisconnect: {
        addListener: (f) => {
          disconnected = f;
        },
      },
    });
  pair();
  assert.equal(host.style.display, 'none');
  t.cmd('view', { view: 'grid' });
  t.cmd('float');
  assert.ok(messages.includes('closePanel'));
  disconnected();
  assert.equal(t.state().floating, true);
  assert.equal(host.style.display, 'block');
  t.dock.querySelector('.dock-btn').click();
  assert.ok(messages.includes('openPanel'));
  assert.equal(t.state().view, 'grid');
  assert.ok(t.doc.documentElement.classList.contains('mx-docked'));
  pair();
  assert.equal(host.style.display, 'none');
  assert.ok(!t.doc.documentElement.classList.contains('mx-docked'));
  disconnected();
  assert.ok(t.doc.documentElement.classList.contains('mx-docked'));
  assert.equal(t.state().active, true);
  assert.deepEqual(t.errs, []);
});

test('floating grip and corner support keyboard placement, sizing, reset and viewport bounds', async () => {
  const t = boot();
  await sleep(40);
  t.cmd('float');
  const q = (s) => t.dock.querySelector(s),
    root = q('.mxp.floating');
  const key = (sel, key) =>
    q(sel).dispatchEvent(new t.w.KeyboardEvent('keydown', { bubbles: true, key, cancelable: true }));
  // jsdom has no layout engine. Reflect the assigned position and available width for each key press.
  root.getBoundingClientRect = () => ({
    x: parseFloat(root.style.left), y: parseFloat(root.style.top), width: parseFloat(root.style.maxWidth),
  });
  const initial = Number.parseFloat(root.style.left);
  key('.grip', 'ArrowLeft');
  assert.equal(Number.parseFloat(root.style.left), initial - 12);
  const width = root.style.maxWidth;
  key('.float-corner', 'ArrowLeft');
  assert.notEqual(root.style.maxWidth, width);
  key('.float-corner', 'ArrowDown');
  assert.equal(root.style.getPropertyValue('--float-tile'), '31px');
  key('.float-corner', 'Enter');
  assert.equal(root.style.getPropertyValue('--float-tile'), '28px');
  assert.equal(root.style.maxWidth, width);
  t.w.innerWidth = 320;
  t.w.dispatchEvent(new t.w.Event('resize'));
  assert.ok(parseFloat(root.style.left) + parseFloat(root.style.maxWidth) <= 310);
  assert.deepEqual(t.errs, []);
});
