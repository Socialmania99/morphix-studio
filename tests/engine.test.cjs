/* Engine tests (jsdom). Run with: npm test */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), {JSDOM} = require('jsdom');
const SRC = path.join(__dirname, '..', 'extension', 'src') + path.sep, sleep = ms => new Promise(r => setTimeout(r, ms));
const store = {}; let seq = 0; const reset = () => { for (const k of Object.keys(store)) delete store[k]; };
function boot(html = '<body><h1 id="h">Title</h1><p id="p" class="a">mail jane.doe@example.com · +1 415 555 0134</p><img class="avatar" src="x.png"><div id="box" style="width:100px;height:40px">box</div></body>', url = 'https://example.com/page?t=' + (++seq)) {
  const dom = new JSDOM(html, {url, runScripts: 'outside-only', pretendToBeVisual: true}), w = dom.window, errs = [];
  const orig = w.Element.prototype.attachShadow; w.Element.prototype.attachShadow = function (o) { return orig.call(this, {...o, mode: 'open'}); };
  w.ResizeObserver = class { observe() {} }; w.CSS = {escape: s => String(s)};
  w.chrome = {runtime: {id: 'x', getURL: p => 'chrome-extension://x/' + p, sendMessage: async () => ({ok: false}), onMessage: {addListener: f => { w.__onMsg = f; }}},
    storage: {local: {get: async k => { const o = {}; [].concat(k).forEach(x => { if (x in store) o[x] = store[x]; }); return o; }, set: async v => Object.assign(store, v), remove: async k => { delete store[k]; }}, onChanged: {addListener() {}}}};
  w.document.execCommand = () => true; w.HTMLElement.prototype.setPointerCapture = () => {}; w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {}; w.HTMLAnchorElement.prototype.click = () => {};
  w.addEventListener('error', e => errs.push(e.message)); const run = f => w.eval(fs.readFileSync(SRC + f, 'utf8')); run('panel.js'); run('studio.js');
  const state = () => { let s; w.__onMsg({mx: 'state'}, {id: 'x'}, r => { s = r; }); return s; }, cmd = (n, p) => { let s; w.__onMsg({mx: 'cmd', name: n, payload: p}, {id: 'x'}, r => { s = r; }); return s; };
  const layer = w.document.getElementById('morphix-studio-layer').shadowRoot, cap = layer.querySelector('.cap');
  const ptr = (t, x, y) => { const e = new w.MouseEvent(t, {bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, button: 0}); Object.defineProperty(e, 'pointerId', {value: 1}); cap.dispatchEvent(e); };
  const key = (k, o = {}) => w.dispatchEvent(new w.KeyboardEvent('keydown', {key: k, bubbles: true, cancelable: true, ...o}));
  const click = el => el.dispatchEvent(new w.MouseEvent('click', {bubbles: true, cancelable: true, composed: true}));
  let blob = null; const OB = w.Blob; w.Blob = function (p) { blob = p[0]; return new OB(p); };
  return {w, errs, state, cmd, ptr, key, click, layer, dock: w.document.getElementById('morphix-studio-dock').shadowRoot, doc: w.document, blob: () => blob};
}
const strokes = t => { t.cmd('sessSave', {name: 't', mode: 'file'}); const o = JSON.parse(t.blob()).objects.find(x => x.type === 'draw'); return o && o.data.strokes.map(s => s.length); };

test('loads, docks the page and renders every item', async () => {
  const t = boot(); await sleep(40); const P = t.w.MorphixPanel;
  assert.deepEqual(t.errs, []); assert.ok(t.doc.documentElement.classList.contains('mx-docked'));
  assert.equal(t.dock.querySelectorAll('.row[data-id]').length, P.ALL.length + 2, 'every tool/action row plus the shortcut and close rows');
});
test('keyboard shortcuts are unique', () => {
  const t = boot(), keys = [...t.w.MorphixPanel.TOOLS, ...t.w.MorphixPanel.ADV, ...t.w.MorphixPanel.LAB].map(r => r[3]).filter(Boolean);
  assert.equal(new Set(keys).size, keys.length, 'duplicate single-key shortcut');
});
test('hide block can be undone and redone', async () => {
  const t = boot(); await sleep(30); const box = t.doc.getElementById('box'); t.cmd('tool', {id: 'tool:hide'}); t.click(box);
  assert.equal(box.style.display, 'none'); t.cmd('action', {id: 'action:undo'}); assert.equal(box.style.display, ''); t.cmd('action', {id: 'action:redo'}); assert.equal(box.style.display, 'none');
});
test('theme and layout view switch with one command', async () => {
  const t = boot(); await sleep(30); assert.equal(t.state().theme, 'dark'); assert.equal(t.cmd('theme').theme, 'light'); assert.equal(t.cmd('theme').theme, 'dark');
  assert.equal(t.cmd('view').view, 'grid'); assert.equal(t.cmd('view').view, 'compact'); assert.equal(t.cmd('view').view, 'list');
});
test('close hides the dock and releases the page layout', async () => {
  const t = boot(); await sleep(30); t.cmd('close'); assert.equal(t.doc.getElementById('morphix-studio-dock').style.display, 'none'); assert.ok(!t.doc.documentElement.classList.contains('mx-docked'));
  t.w.__morphix.show(); assert.ok(t.doc.documentElement.classList.contains('mx-docked'));
});
test('eraser splits a stroke instead of deleting it, and undo restores it', async () => {
  const t = boot(); await sleep(30); t.cmd('tool', {id: 'tool:draw'}); t.ptr('pointerdown', 20, 20); for (let i = 1; i < 20; i++) t.ptr('pointermove', 20 + i * 5, 20 + i * 2); t.ptr('pointerup', 115, 58);
  const before = strokes(t); assert.equal(before.length, 1); t.cmd('tool', {id: 'tool:eraser'}); t.ptr('pointerdown', 67, 36); t.ptr('pointerup', 67, 36);
  assert.equal(strokes(t).length, 2, 'stroke split in two'); t.cmd('action', {id: 'action:undo'}); assert.deepEqual(strokes(t), before);
});
test('select tool: lasso, duplicate and delete', async () => {
  const t = boot(); await sleep(30); t.cmd('tool', {id: 'tool:emoji'}); t.ptr('pointerdown', 200, 200); t.ptr('pointerup', 200, 200); t.cmd('tool', {id: 'tool:sticky'}); t.ptr('pointerdown', 400, 200); t.ptr('pointerup', 400, 200);
  t.cmd('tool', {id: 'tool:select'}); t.ptr('pointerdown', 50, 100); t.ptr('pointermove', 700, 500); t.ptr('pointerup', 700, 500); assert.equal(t.state().selInfo.n, 2);
  t.key('d', {ctrlKey: true}); assert.equal(t.state().layers.length, 4); t.key('Delete'); assert.equal(t.state().layers.length, 2);
});
test('privacy shield blurs by category and lifts when unticked', async () => {
  const t = boot(); await sleep(30); t.cmd('tool', {id: 'tool:anonymize'}); t.cmd('anonRun'); const cats = () => [...t.doc.querySelectorAll('[data-mx-anon]')].map(e => e.dataset.mxAnon);
  assert.ok(cats().includes('email') && cats().includes('phone')); t.cmd('opt', {k: 'anonEmail', v: false}); t.cmd('anonRun'); assert.ok(!cats().includes('email'));
  t.cmd('action', {id: 'action:undo'}); assert.ok(cats().includes('email')); assert.equal(t.doc.getElementById('p').textContent.replace(/\s+/g, ' '), 'mail jane.doe@example.com · +1 415 555 0134');
});
test('sessions round-trip and hostile files are rejected', async () => {
  const t = boot(); await sleep(30); t.cmd('tool', {id: 'tool:paint'}); t.cmd('opt', {k: 'color', v: '#22c55e'}); t.click(t.doc.getElementById('h')); t.cmd('sessSave', {name: 'a', mode: 'file'}); const saved = t.blob();
  t.cmd('resetRun'); assert.equal(t.doc.getElementById('h').style.backgroundColor, ''); t.cmd('sessionText', {text: saved}); assert.equal(t.doc.getElementById('h').style.backgroundColor, 'rgb(34, 197, 94)');
  const n = t.state().layers.length; t.cmd('sessionText', {text: JSON.stringify({format: 'morphix-session', v: 1, url: 'https://example.com/', objects: [{type: 'image', x: 0, y: 0, w: 10, h: 10, data: {src: 'javascript:alert(1)'}}, {type: 'text', x: 0, y: 0, w: 10, h: 10, data: {html: '<b>x</b>', color: 'red;evil'}}], edits: []})});
  assert.equal(t.state().layers.length, n, 'hostile objects ignored'); assert.deepEqual(t.errs, []);
});
test('autosave offers a restore on the next visit', async () => {
  reset(); const url = 'https://example.com/restore?z=1'; const html = '<body><h1 id="h">T</h1></body>'; const t = boot(html, url); await sleep(30); t.cmd('tool', {id: 'tool:paint'}); t.click(t.doc.getElementById('h')); await sleep(900);
  assert.ok(Object.keys(store).some(k => k.startsWith('morphix:auto:'))); const t2 = boot(html, url); await sleep(80); assert.ok(t2.state().restore, 'restore offered'); t2.cmd('restoreAuto'); await sleep(30); assert.notEqual(t2.doc.getElementById('h').style.backgroundColor, '');
});
test('tool order from preferences is applied to the panel', async () => {
  const t = boot(); await sleep(30); const P = t.w.MorphixPanel, order = P.defaultOrder(); order.tools = order.tools.slice().reverse(); t.w.__morphix.api.S.order = order; t.w.__morphix.api.emit();
  const ids = [...t.dock.querySelectorAll('.sec')[0].querySelectorAll('.row')].map(r => r.dataset.id); assert.deepEqual(ids, Array.from(order.tools));
});
