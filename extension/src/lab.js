/* Morphix Studio — Lab: Color picker, Font finder, Pixel ruler, Page lab (motion, outline, grayscale, clean view, grid,
   vision simulation), Capture studio (full page / element / region / browser frame) and the Ctrl+K command palette.
   Everything runs locally; page-derived strings are inserted with textContent only. */
(() => {
'use strict';
const M = window.__morphix; if (!M || !M.api || window.__morphixLab) return; window.__morphixLab = true;
const api = M.api, S = api.S, uic = api.uic, clamp = api.clamp;
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const ours = n => api.isOurs(n) || (n && n.id && /^morphix-studio-/.test(n.id));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const css = document.createElement('style');
css.textContent = `.ltip{position:absolute;display:none;z-index:9;max-width:260px;padding:8px 10px;background:#172125;color:#eff7f8;border:1px solid #304249;border-radius:10px;box-shadow:0 8px 22px rgba(0,0,0,.45);font:12px/1.4 system-ui,sans-serif;pointer-events:none}.ltip b{display:block;font-size:13px;margin-bottom:2px}.ltip i{font-style:normal;color:#a0b2ba}
.lbl{position:absolute;display:none;z-index:8;padding:1px 6px;border-radius:5px;background:#0b826a;color:#fff;font:600 11px/1.5 ui-monospace,Menlo,Consolas,monospace;pointer-events:none;white-space:nowrap}.lbl.r{background:#ef4444}
.mline{position:absolute;display:none;z-index:7;background:#ef4444;pointer-events:none}.mbox{position:absolute;display:none;z-index:6;border:1px solid #0b826a;background:rgba(16,154,122,.12);pointer-events:none}.mbox.a{border-color:#22c55e;background:rgba(34,197,94,.12)}
.gridov{position:fixed;inset:0;display:none;pointer-events:none;z-index:1;justify-content:center}.gridov .col{background:rgba(239,68,68,.12);height:100%}
.pal{position:fixed;inset:0;display:none;place-items:start center;padding-top:14vh;background:rgba(10,10,20,.5);pointer-events:auto;z-index:20;font:14px system-ui,sans-serif}.pal.on{display:grid}
.pal .box{width:min(560px,92vw);background:#172125;color:#eff7f8;border:1px solid #304249;border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.6);overflow:hidden}
.pal input{width:100%;padding:16px 18px;border:0;border-bottom:1px solid #304249;background:transparent;color:inherit;font:inherit;font-size:16px;outline:none}.pal ul{list-style:none;margin:0;padding:6px;max-height:50vh;overflow:auto}
.pal li{display:flex;gap:10px;align-items:center;padding:9px 12px;border-radius:9px;cursor:pointer}.pal li[aria-selected=true]{background:#0b826a;color:#fff}.pal li small{margin-left:auto;color:#a0b2ba}.pal li[aria-selected=true] small{color:#dbfff6}.pal li span.g{opacity:.6;font-size:11px;text-transform:uppercase;letter-spacing:.08em;width:64px}
.rgn{position:fixed;display:none;border:2px dashed #0b826a;background:rgba(16,154,122,.15);z-index:6;pointer-events:none}`;
api.layer.append(css);
const tip = mk('div', 'ltip'), lbA = mk('div', 'lbl'), lbB = mk('div', 'lbl r'), lbC = mk('div', 'lbl r'), lbD = mk('div', 'lbl r'), lnH = mk('div', 'mline'), lnV = mk('div', 'mline'), boxA = mk('div', 'mbox a'), boxB = mk('div', 'mbox'), gridov = mk('div', 'gridov'), pal = mk('div', 'pal'), rgn = mk('div', 'rgn');
uic.append(tip, lbA, lbB, lbC, lbD, lnH, lnV, boxA, boxB); api.layer.append(gridov, pal, rgn);
const place = (n, x, y) => { n.style.left = x + 'px'; n.style.top = y + 'px'; };
const R = e => { const r = e.getBoundingClientRect(); return {x:r.left + scrollX, y:r.top + scrollY, w:r.width, h:r.height, r:r.right + scrollX, b:r.bottom + scrollY}; };
const box = (n, r) => { Object.assign(n.style, {display:'block', left:r.x + 'px', top:r.y + 'px', width:r.w + 'px', height:r.h + 'px'}); };
const hideAll = () => { for (const n of [tip, lbA, lbB, lbC, lbD, lnH, lnV, boxA, boxB]) n.style.display = 'none'; };

/* ---------- collections (colours, fonts) ---------- */
const KEY = 'morphix:collect';
async function collect() { const c = await api.storeGet(KEY, {}); return {colors:Array.isArray(c.colors) ? c.colors : [], fonts:Array.isArray(c.fonts) ? c.fonts : []}; }
async function addCollect(kind, item) { const c = await collect(); const list = c[kind]; const k = JSON.stringify(item.key); if (list.some(x => JSON.stringify(x.key) === k)) { api.say('Already in your collection'); return; } list.unshift({...item, page:location.hostname, time:new Date().toISOString()}); c[kind] = list.slice(0, 200); await api.storeSet(KEY, c); S.collect = {colors:c.colors.length, fonts:c.fonts.length}; api.say('Saved to Collections'); }
const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const toRGB = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`; };
function lum([r, g, b]) { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); }
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function colorInfo(h) { const c = toRGB(h); if (!c) return null; return {hex:h.toLowerCase(), rgb:`rgb(${c.join(', ')})`, hsl:hsl(c), onWhite:+ratio(c, [255, 255, 255]).toFixed(2), onBlack:+ratio(c, [0, 0, 0]).toFixed(2)}; }
api.cmds = api.cmds || {};
api.cmds.colorAdd = p => { if (typeof p.hex === 'string' && /^#[0-9a-f]{6}$/i.test(p.hex)) { S.lastColor = colorInfo(p.hex); addCollect('colors', {key:p.hex.toLowerCase(), hex:p.hex.toLowerCase()}); api.emit(); } };
api.cmds.colorElement = () => { api.pick(el => { const cs = getComputedStyle(el), pc = c => { const m = /rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/.exec(c); return m && (m[4] === undefined || +m[4] > 0.05) ? hex(+m[1], +m[2], +m[3]) : null; }; const t = pc(cs.color), b = pc(cs.backgroundColor); if (t) api.cmds.colorAdd({hex:t}); if (b) api.cmds.colorAdd({hex:b}); if (!t && !b) api.say('No solid colour found on that element'); }); };
api.cmds.collectRemove = async p => { const c = await collect(); c[p.kind] = (c[p.kind] || []).filter((_, i) => i !== p.i); await api.storeSet(KEY, c); S.collect = {colors:c.colors.length, fonts:c.fonts.length}; api.emit(); };

/* ---------- font finder ---------- */
const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong']);
let fcv; const fw = (f, g) => { fcv ||= document.createElement('canvas').getContext('2d'); fcv.font = `72px ${f}${g ? ',' + g : ''}`; return fcv.measureText('mmmmmmmmmmlliWWWqgy@&0123').width; };
function fontAvail(name) { if (GENERIC.has(name.toLowerCase())) return true; const q = JSON.stringify(name); return fw(q, 'monospace') !== fw('monospace') || fw(q, 'serif') !== fw('serif') || fw(q, 'sans-serif') !== fw('sans-serif'); }
function renderedFont(el) { const cs = getComputedStyle(el), fams = cs.fontFamily.split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean); const hit = fams.find(f => fontAvail(f)) || fams[0] || 'unknown'; return {family:hit, stack:fams, size:cs.fontSize, weight:cs.fontWeight, style:cs.fontStyle, line:cs.lineHeight, spacing:cs.letterSpacing, color:cs.color}; }
api.labHover = (tool, el, e) => {
  if (tool === 'tool:fonts') { if (!el) { tip.style.display = 'none'; return; } const f = renderedFont(el); tip.textContent = ''; const b = mk('b', '', f.family); tip.append(b, mk('i', '', `${f.size} · weight ${f.weight} · line ${f.line}`)); tip.append(document.createElement('br'), mk('i', '', 'Click to save')); tip.style.display = 'block'; place(tip, clamp(e.clientX + scrollX + 14, 0, scrollX + innerWidth - 270), e.clientY + scrollY + 18); }
  else if (tool === 'tool:measure') measureHover(el);
};
api.labClick = (tool, el) => {
  if (tool === 'tool:fonts') { const f = renderedFont(el); addCollect('fonts', {key:[f.family, f.size, f.weight], family:f.family, size:f.size, weight:f.weight, stack:f.stack.join(', ')}); S.lastFont = {family:f.family, size:f.size, weight:f.weight, line:f.line, stack:f.stack.slice(0, 4).join(', ')}; api.emit(); }
  else if (tool === 'tool:measure') { measureA = measureA === el ? null : el; if (measureA) { box(boxA, R(el)); } else boxA.style.display = 'none'; measureHover(null); }
};
api.cmds.fontsOnPage = () => { const m = new Map(); for (const e of document.body.querySelectorAll('*')) { if (ours(e) || m.size > 60 && !m.has(getComputedStyle(e).fontFamily)) continue; if (![...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue; const f = renderedFont(e); m.set(f.family, (m.get(f.family) || 0) + 1); }
  S.fontList = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([family, n]) => ({family, n})); api.emit(); };

/* ---------- pixel ruler ---------- */
let measureA = null;
function measureHover(el) {
  for (const n of [lbA, lbB, lbC, lbD, lnH, lnV, boxB]) n.style.display = 'none';
  if (!el) { return; } const b = R(el); box(boxB, b); lbA.textContent = `${Math.round(b.w)} × ${Math.round(b.h)}`; lbA.style.display = 'block'; place(lbA, b.x, Math.max(scrollY, b.y - 22));
  if (!measureA || measureA === el || !measureA.isConnected) return; const a = R(measureA), line = (n, x, y, w, h, lb, lx, ly) => { Object.assign(n.style, {display:'block', left:x + 'px', top:y + 'px', width:w + 'px', height:h + 'px'}); lb.textContent = Math.round(Math.max(w, h)) + 'px'; lb.style.display = 'block'; place(lb, lx, ly); };
  const ov = (a1, a2, b1, b2) => [Math.max(a1, b1), Math.min(a2, b2)]; const [x1, x2] = ov(a.x, a.r, b.x, b.r), [y1, y2] = ov(a.y, a.b, b.y, b.b), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  if (a.r <= b.x) line(lnH, a.r, y2 >= y1 ? cy : (a.y + a.h / 2), b.x - a.r, 1, lbB, a.r + (b.x - a.r) / 2 - 14, (y2 >= y1 ? cy : a.y + a.h / 2) + 4);
  else if (b.r <= a.x) line(lnH, b.r, y2 >= y1 ? cy : (b.y + b.h / 2), a.x - b.r, 1, lbB, b.r + (a.x - b.r) / 2 - 14, (y2 >= y1 ? cy : b.y + b.h / 2) + 4);
  if (a.b <= b.y) line(lnV, x2 >= x1 ? cx : (a.x + a.w / 2), a.b, 1, b.y - a.b, lbC, (x2 >= x1 ? cx : a.x + a.w / 2) + 6, a.b + (b.y - a.b) / 2 - 9);
  else if (b.b <= a.y) line(lnV, x2 >= x1 ? cx : (b.x + b.w / 2), b.b, 1, a.y - b.b, lbC, (x2 >= x1 ? cx : b.x + b.w / 2) + 6, b.b + (a.y - b.b) / 2 - 9);
  if (a.r > b.x && b.r > a.x && a.b > b.y && b.b > a.y) { const inside = (b.x >= a.x && b.r <= a.r && b.y >= a.y && b.b <= a.b); lbD.textContent = inside ? `inset ${Math.round(b.x - a.x)}/${Math.round(a.r - b.r)}/${Math.round(b.y - a.y)}/${Math.round(a.b - b.b)}` : 'overlapping'; lbD.style.display = 'block'; place(lbD, b.x, b.b + 4); }
}
api.labLeave = () => { hideAll(); measureA = null; };

/* ---------- Page lab (style sheet + SVG vision filters) ---------- */
const sheet = new CSSStyleSheet(); let svgHost = null; S.lab = {freeze:false, outline:false, gray:false, clean:false, grid:false, cols:12, gutter:16, vision:'none'};
const VISION = {protanopia:'0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0', deuteranopia:'0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0', tritanopia:'0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0', achromatopsia:'0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0 0 0 1 0'};
let hidden = new Set();
function ensureSvg() { if (svgHost) return; svgHost = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svgHost.setAttribute('id', 'morphix-studio-svgdefs'); svgHost.setAttribute('width', '0'); svgHost.setAttribute('height', '0'); svgHost.setAttribute('aria-hidden', 'true'); svgHost.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
  for (const [k, v] of Object.entries(VISION)) { const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter'); f.setAttribute('id', 'mx-v-' + k); f.setAttribute('color-interpolation-filters', 'sRGB'); const m = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix'); m.setAttribute('type', 'matrix'); m.setAttribute('values', v); f.append(m); svgHost.append(f); } document.documentElement.append(svgHost); }
function applyLab() {
  const l = S.lab; let rules = '';
  if (l.freeze) rules += '*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}';
  if (l.outline) rules += 'body *:not([id^=morphix-studio-]){outline:1px solid rgba(236,72,153,.55)!important;outline-offset:-1px}';
  const f = []; if (l.gray) f.push('grayscale(1)'); if (VISION[l.vision]) { ensureSvg(); f.push(`url(#mx-v-${l.vision})`); } else if (l.vision === 'blur') f.push('blur(2px)'); else if (l.vision === 'lowcontrast') f.push('contrast(.55)');
  if (f.length) rules += `html{filter:${f.join(' ')}!important}`;
  for (const e of hidden) e.classList.remove('mx-lab-hide'); hidden = new Set();
  if (l.clean) { let n = 0; for (const e of document.body.querySelectorAll('*')) { if (++n > 4000) break; if (ours(e)) continue; const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') { e.classList.add('mx-lab-hide'); hidden.add(e); } } rules += '.mx-lab-hide{display:none!important}'; }
  sheet.replaceSync(rules); const cur = document.adoptedStyleSheets.filter(s => s !== sheet); document.adoptedStyleSheets = rules ? [...cur, sheet] : cur;
  gridov.style.display = l.grid ? 'flex' : 'none'; if (l.grid) { gridov.textContent = ''; gridov.style.gap = l.gutter + 'px'; gridov.style.padding = '0 ' + l.gutter + 'px'; for (let i = 0; i < l.cols; i++) { const c = mk('div', 'col'); c.style.flex = '1'; gridov.append(c); } }
}
const labDefaults={...S.lab};
function updateLab(next,label){
  const prev={...S.lab};
  const apply=value=>{Object.assign(S.lab,value);applyLab();};
  if(JSON.stringify(next)!==JSON.stringify(prev))api.act(label,()=>apply(next),()=>apply(prev));
}
api.cmds.labSet=p=>{
  if(!Object.hasOwn(S.lab,p.k))return;
  const key=p.k;
  const value=typeof S.lab[key]==='boolean'?!!p.v:typeof S.lab[key]==='number'?(key==='cols'?clamp(+p.v,2,16):clamp(+p.v,0,48)):String(p.v);
  updateLab({...S.lab,[key]:value},'Page lab · '+key);
};
api.cmds.labReset=()=>updateLab(labDefaults,'Reset page lab');
api.endTools.push(()=>{Object.assign(S.lab,labDefaults);applyLab();closePal();rg=null;rgn.style.display='none';});

/* ---------- Capture studio ---------- */
const grab = async () => { const r = await chrome.runtime.sendMessage({mx:'capture'}); if (!r?.ok) throw new Error(r?.error || 'Capture failed'); return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = r.dataUrl; }); };
function concealUi(on) { api.dockHost.style.visibility = on ? 'hidden' : ''; for (const n of [api.selbox, api.tbar, api.pbox, api.ptb]) n.style.visibility = on ? 'hidden' : ''; if (on) api.showHov(null); }
function frameIt(src) { const bar = Math.round(38 * Math.max(1, src.width / 1400)), pad = Math.round(bar * 0.6), c = document.createElement('canvas'); c.width = src.width + pad * 2; c.height = src.height + bar + pad * 2; const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, c.width, c.height); grad.addColorStop(0, '#6c63ff'); grad.addColorStop(1, '#22d3ee'); g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height);
  const r = Math.round(bar * 0.4); g.save(); g.beginPath(); g.roundRect(pad, pad, src.width, src.height + bar, r); g.clip(); g.fillStyle = '#1e1e2e'; g.fillRect(pad, pad, src.width, bar); ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(pad + bar * 0.6 + i * bar * 0.5, pad + bar / 2, bar * 0.14, 0, 7); g.fill(); });
  g.fillStyle = '#9399b2'; g.font = `${Math.round(bar * 0.38)}px system-ui,sans-serif`; g.fillText(location.hostname, pad + bar * 2.4, pad + bar * 0.64); g.drawImage(src, pad, pad + bar); g.restore(); return c; }
async function finish(canvas) { const o = S.opts, fmt = ['png', 'jpeg', 'webp'].includes(o.expFormat) ? o.expFormat : 'png', sc = [1, .5, .25].includes(+o.expScale) ? +o.expScale : 1; let c = canvas; if (o.expFrame) c = frameIt(c);
  if (sc !== 1) { const d = document.createElement('canvas'); d.width = Math.max(1, Math.round(c.width * sc)); d.height = Math.max(1, Math.round(c.height * sc)); d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); c = d; }
  if (fmt === 'jpeg') { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const g = d.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, d.width, d.height); g.drawImage(c, 0, 0); c = d; }
  const url = c.toDataURL('image/' + fmt, clamp((+o.expQ || 90) / 100, .3, 1)), a = document.createElement('a'); a.href = url; a.download = 'morphix-' + location.hostname + '-' + Date.now() + '.' + (fmt === 'jpeg' ? 'jpg' : fmt); a.click(); }
async function captureFull() {
  const dpr = devicePixelRatio || 1, vh = innerHeight, vw = innerWidth, total = Math.min(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight), 16000), y0 = scrollY, x0 = scrollX;
  api.say('Capturing full page… keep this tab open'); concealUi(true); scrollTo(0, 0); await sleep(350);
  const c = document.createElement('canvas'); c.width = Math.round(vw * dpr); c.height = Math.min(32000, Math.round(total * dpr)); const g = c.getContext('2d'); let first = true;
  try { for (let y = 0; y < total; y += vh) { scrollTo(0, y); await sleep(650); const img = await grab(); const sy = scrollY; g.drawImage(img, 0, Math.round(sy * dpr)); if (first) { first = false; S.lab.clean || (api.cmds.__cleanTmp = true); hidden.clear(); for (const e of document.body.querySelectorAll('*')) { if (ours(e)) continue; const p = getComputedStyle(e).position; if (p === 'fixed') { e.dataset.mxTmp = '1'; e.style.setProperty('visibility', 'hidden', 'important'); } } } if (sy + vh >= total) break; }
    await finish(c); api.say('Full-page image saved'); }
  finally { document.querySelectorAll('[data-mx-tmp]').forEach(e => { e.style.removeProperty('visibility'); e.removeAttribute('data-mx-tmp'); }); concealUi(false); scrollTo(x0, y0); }
}
async function captureRect(rect, label) { concealUi(true); hideAll(); rgn.style.display = 'none'; await sleep(160); try { const img = await grab(), k = img.naturalWidth / innerWidth, c = document.createElement('canvas'); c.width = Math.max(1, Math.round(rect.w * k)); c.height = Math.max(1, Math.round(rect.h * k)); c.getContext('2d').drawImage(img, Math.round(rect.x * k), Math.round(rect.y * k), c.width, c.height, 0, 0, c.width, c.height); await finish(c); api.say(label + ' saved'); } catch (e) { api.say('Could not capture: ' + e.message); } finally { concealUi(false); } }
api.cmds.captureRun = async p => { const mode = p.mode || S.opts.expMode || 'visible';
  try { if (mode === 'full') return await captureFull();
    if (mode === 'element') { api.say('Click the element to capture'); return api.pick(async el => { el.scrollIntoView({block:'center'}); await sleep(250); const r = el.getBoundingClientRect(); await captureRect({x:Math.max(0, r.left), y:Math.max(0, r.top), w:Math.min(r.width, innerWidth - Math.max(0, r.left)), h:Math.min(r.height, innerHeight - Math.max(0, r.top))}, 'Element image'); }); }
    if (mode === 'region') { api.say('Drag a rectangle on the page'); api.setTool('tool:region'); return; }
    concealUi(true); await sleep(120); const img = await grab(); concealUi(false); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); await finish(c); api.say('Image saved'); }
  catch (e) { concealUi(false); api.say('Could not capture: ' + e.message); } };
/* region drag uses the capture layer */
let rg = null; api.cap.addEventListener('pointerdown', e => { if (S.tool !== 'tool:region' || e.button !== 0) return; rg = {x:e.clientX, y:e.clientY}; try { api.cap.setPointerCapture(e.pointerId); } catch (er) {} });
api.cap.addEventListener('pointermove', e => { if (!rg) return; Object.assign(rgn.style, {display:'block', left:Math.min(rg.x, e.clientX) + 'px', top:Math.min(rg.y, e.clientY) + 'px', width:Math.abs(e.clientX - rg.x) + 'px', height:Math.abs(e.clientY - rg.y) + 'px'}); });
api.cap.addEventListener('pointerup', async e => { if (!rg) return; const r = {x:Math.min(rg.x, e.clientX), y:Math.min(rg.y, e.clientY), w:Math.abs(e.clientX - rg.x), h:Math.abs(e.clientY - rg.y)}; rg = null; api.setTool(null); if (r.w > 8 && r.h > 8) await captureRect(r, 'Region image'); else rgn.style.display = 'none'; });

/* ---------- command palette (Ctrl+K) ---------- */
pal.innerHTML = '<div class="box" role="dialog" aria-label="Command palette"><input type="text" placeholder="Type a tool or action…" aria-label="Search commands" autocomplete="off"><ul role="listbox"></ul></div>';
const pin = pal.querySelector('input'), pul = pal.querySelector('ul'); let items = [], shown = [], sel = 0;
function buildItems() { const P = window.MorphixPanel; items = []; for (const [sec, list] of [['Tool', P.TOOLS], ['Adv', P.ADV], ['Lab', P.LAB], ['Action', P.ACTIONS], ['Library', P.LIBRARY]]) for (const r of list) items.push({name:r[2], key:r[3], group:sec, run:() => api.handle(r[0].startsWith('tool:') ? 'tool' : 'action', {id:r[0]})});
  items.push({name:'Switch light / dark theme', key:'', group:'View', run:() => api.handle('theme')}, {name:'Cycle panel layout (list / grid / compact)', key:'', group:'View', run:() => api.handle('view')}, {name:'Move panel to other side', key:'', group:'View', run:() => api.handle('dockSide')}, {name:'Open keyboard shortcuts', key:'?', group:'View', run:() => api.handle('shortcuts')}, {name:'Close Studio', key:'', group:'View', run:() => api.handle('close')}); }
function drawPal() { const q = pin.value.trim().toLowerCase(); shown = items.filter(i => !q || i.name.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)).slice(0, 30); sel = clamp(sel, 0, Math.max(0, shown.length - 1)); pul.textContent = '';
  shown.forEach((i, k) => { const li = mk('li'); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(k === sel)); li.append(mk('span', 'g', i.group), mk('span', '', i.name), mk('small', '', i.key || '')); li.addEventListener('click', () => runPal(k)); li.addEventListener('mousemove', () => { if (sel !== k) { sel = k; drawPal(); } }); pul.append(li); }); if (!shown.length) pul.append(mk('li', '', 'No matches')); }
function runPal(k) { const i = shown[k]; closePal(); if (i) setTimeout(i.run, 20); }
function openPal() { if (!items.length) buildItems(); pal.classList.add('on'); pin.value = ''; sel = 0; drawPal(); pin.focus(); }
function closePal() { pal.classList.remove('on'); }
pin.addEventListener('input', () => { sel = 0; drawPal(); });
pin.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { closePal(); } else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); drawPal(); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); drawPal(); } else if (e.key === 'Enter') { e.preventDefault(); runPal(sel); } });
pal.addEventListener('pointerdown', e => { if (e.target === pal) closePal(); });
api.cmds.palette = () => (pal.classList.contains('on') ? closePal() : openPal());
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && S.active && !api.layer.querySelector('.mx-exit') && !api.dock.activeElement?.matches('input,textarea')) { e.preventDefault(); e.stopPropagation(); api.cmds.palette(); } }, true);
collect().then(c => { S.collect = {colors:c.colors.length, fonts:c.fonts.length}; });
window.__morphixLabApi = {collect, addCollect, colorInfo, renderedFont, fontAvail, applyLab};
})();
