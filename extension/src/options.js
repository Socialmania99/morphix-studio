(() => {
  const $ = id => document.getElementById(id);
  const svg = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    overview: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    design: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>'),
    lock: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
    adv: svg('<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    css: svg('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'), dom: svg('<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>'),
    js: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9v5a2 2 0 01-2 2M14 14c.5 1 3 1 3-.5s-3-1-3-2.5 2.5-1.5 3-.5"/>'), resp: svg('<rect x="3" y="5" width="14" height="11" rx="1.5"/><rect x="13" y="10" width="8" height="10" rx="1.5"/>'),
    dev: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>'), perf: svg('<path d="M4 18a8 8 0 1116 0"/><path d="M12 18l4-6"/>'), vars: svg('<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/>'), evt: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
    shield: svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'), help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17h0"/>'),
    chevR: '<svg class="chev r" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
    chevD: '<svg class="chev d" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>'
  };
  const NAV = [
    {id:'overview', label:'Overview', icon:'overview'},
    {id:'tools', label:'Tools', group:'r', kids:[['tools','All tools & shortcuts']]},
    {id:'design', label:'Design Intelligence', icon:'design', planned:'Inspector, contrast / keyboard / semantic audits, tokens and a responsive lab.'},
    {id:'morphlock', label:'MorphLock - Saved Styles', icon:'lock'},
    {id:'advanced', label:'Advanced', icon:'adv', group:'d', open:true, kids:[
      ['css','CSS Inspector & Editor','css'],['dom','HTML DOM Explorer','dom'],['js','JavaScript Snippets','js'],['resp','Responsive Screen Simulator','resp'],['dev','DevTools Integration','dev'],['perf','Performance & Audit','perf'],['vars','CSS Variables Manager','vars'],['evt','Custom Event Listeners','evt']]},
    {id:'actions', label:'Actions', group:'r', kids:[['actions','Shortcuts & history']]},
    {id:'library', label:'Library', group:'r', kids:[['library','My kits'],['morphlock','Automatic rules']]},
    {id:'layouts', label:'Workspace layouts', group:'r', kids:[['layouts','Layout profiles']]},
  ];
  const NAV2 = [{id:'settings', label:'Settings', icon:'gear'}, {id:'security', label:'Security', icon:'shield'}, {id:'help', label:'Help', icon:'help'}];
  let page = 'overview'; const open = new Set(['advanced']);

  const el = (t, a = {}, ...k) => { const n = document.createElement(t); for (const [x, v] of Object.entries(a)) { if (x === 'class') n.className = v; else if (x === 'html') n.innerHTML = v; else if (x.startsWith('on')) n.addEventListener(x.slice(2), v); else if (v !== false && v != null) n.setAttribute(x, v === true ? '' : v); } n.append(...k.flat(Infinity).filter(c => c != null)); return n; };
  const get = async k => (await chrome.storage.local.get(k))[k];
  const dl = (name, obj) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], {type:'application/json'})); a.download = name; a.click(); };

  function buildNav() {
    const ul = $('nav'); ul.textContent = '';
    for (const n of NAV) {
      const kids = n.kids || [], isOpen = open.has(n.id), cur = page === n.id || kids.some(k => k[0] === page && n.group === 'd' && page === k[0]);
      const b = el('button', {class:'it', 'aria-expanded':kids.length ? String(isOpen) : false, 'aria-current':!kids.length && page === n.id ? 'page' : (n.group === 'd' && kids.some(k => k[0] === page) ? 'page' : false), onclick:() => { if (kids.length) { isOpen ? open.delete(n.id) : open.add(n.id); if (n.group !== 'd' && !isOpen) go(kids[0][0]); else buildNav(); } else go(n.id); }},
        n.icon ? el('span', {html:IC[n.icon]}) : el('span', {html:IC[n.group === 'd' ? 'chevD' : 'chevR']}), el('span', {class:'lb'}, n.label), n.icon && n.group ? el('span', {html:IC.chevD}) : null);
      if (!n.icon) b.firstChild.replaceWith(el('span', {html:IC.chevR}));
      ul.append(el('li', {}, b));
      if (kids.length && isOpen) ul.lastChild.append(el('ul', {class:'sub'}, kids.map(k => el('li', {}, el('button', {class:'it', 'aria-current':page === k[0] && n.group !== 'd' || (n.group === 'd' && page === k[0]) ? 'page' : false, onclick:() => go(k[0])}, k[2] ? el('span', {html:IC[k[2]]}) : null, el('span', {class:'lb'}, k[1]))))));
    }
    const u2 = $('nav2'); u2.textContent = '';
    for (const n of NAV2) u2.append(el('li', {}, el('button', {class:'it', 'aria-current':page === n.id ? 'page' : false, onclick:() => go(n.id)}, el('span', {html:IC[n.icon]}), el('span', {class:'lb'}, n.label))));
  }
  function go(p) { page = p; location.hash = p; buildNav(); render(); $('main').focus({preventScroll:true}); }

  const card = (...k) => el('div', {class:'card'}, k);
  async function render() {
    const m = $('main'); m.textContent = '';
    ({overview, tools, morphlock, library, actions, settings, security, help, design, css, dom, js, resp, dev, perf, vars, evt, layouts})[page]?.(m);
  }
  async function overview(m) {
    const ver = chrome.runtime.getManifest().version;
    m.append(el('h1', {}, 'Morphix Studio'), el('p', {}, 'Your web. Your experience.'),
      card(el('h2', {}, 'Get started'), el('p', {}, 'Open any website, click the Morphix icon and press Start editing (Alt+Shift+M).'), el('div', {class: 'row'}, el('button', {class: 'btn p', onclick: () => chrome.tabs.create({url: chrome.runtime.getURL('src/welcome.html')})}, 'Open Quick start'), el('button', {class: 'btn', onclick: () => go('tools')}, 'See all tools'))),
      card(el('h2', {}, 'Status'), el('p', {}, `Version ${ver} · local-only storage · no account, analytics or remote code.`), el('div', {class: 'row'}, el('button', {class: 'btn', onclick: () => go('security')}, 'Review site access'))));
  }
  function tools(m) {
    const P = window.MorphixPanel, rows = [...P.TOOLS, ...P.ADV, ...P.LAB];
    m.append(el('h1', {}, 'Tools'), card(el('table', {}, el('thead', {}, el('tr', {}, ['Tool', 'Key', 'What it does'].map(h => el('th', {}, h)))), el('tbody', {}, rows.map(r => el('tr', {}, el('td', {}, r[2]), el('td', {}, el('kbd', {}, r[3])), el('td', {}, r[4])))))));
  }
  async function morphlock(m) {
    const all = (await get('morphix:rules')) || {}; const items = Object.entries(all).flatMap(([o, l]) => l.map((r, i) => ({o, r, i})));
    m.append(el('h1', {}, 'MorphLock - Saved Styles'), card(el('p', {}, 'Rules replay your hide and style edits on a site. Automatic replay needs site access (Security). Rules are matched by element position, so a site redesign can make them stop applying.'),
      items.length ? items.map(({o, r, i}) => el('div', {class:'li'}, el('span', {}, `${new URL(o).hostname} · ${r.scope === 'site' ? 'whole site' : r.path} · ${r.edits.length} edit(s)`), el('button', {class:'btn danger', onclick:async () => { all[o].splice(i, 1); await chrome.storage.local.set({'morphix:rules': all}); render(); }}, 'Delete'))) : el('p', {}, 'No rules yet. In the panel open Library → Automatic rules after editing a page.')));
  }
  async function library(m) {
    const kits = (await get('morphix:kits')) || [];
    m.append(el('h1', {}, 'Library'), card(el('h2', {}, 'My kits'), kits.length ? kits.map(k => el('div', {class:'li'}, el('span', {}, k.name), el('button', {class:'btn danger', onclick:async () => { await chrome.storage.local.set({'morphix:kits': kits.filter(x => x !== k)}); render(); }}, 'Delete'))) : el('p', {}, 'No kits yet. Save one from Library → My kits in the panel.')));
  }
  function actions(m) { const P = window.MorphixPanel; m.append(el('h1', {}, 'Actions'), card(el('h2', {}, 'Keyboard shortcuts'), el('table', {}, el('tbody', {}, P.SHORTCUTS.map(([n, k]) => el('tr', {}, el('td', {}, n), el('td', {}, el('kbd', {}, k)))))))); }
  async function settings(m) {
    const prefs = (await get('morphix:prefs')) || {};
    m.append(el('h1', {}, 'Settings'), card(el('h2', {}, 'Appearance'), el('div', {class:'row'}, ['dark', 'light'].map(t => el('button', {class:'btn' + ((prefs.theme || 'dark') === t ? ' p' : ''), onclick:async () => { prefs.theme = t; await chrome.storage.local.set({'morphix:prefs': prefs}); applyTheme(t); render(); }}, t === 'dark' ? 'Dark' : 'Light')))),
      card(el('h2', {}, 'Backup'), el('p', {}, 'Export or import kits, rules and preferences as one JSON file.'), el('div', {class:'row'},
        el('button', {class:'btn', onclick:async () => dl('morphix-backup.json', {format:'morphix-backup', v:1, data:await chrome.storage.local.get(['morphix:prefs', 'morphix:kits', 'morphix:rules'])})}, 'Export backup'),
        el('button', {class:'btn', onclick:() => { const i = el('input', {type:'file', accept:'application/json'}); i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()); if (j.format !== 'morphix-backup' || j.v !== 1 || JSON.stringify(j).length > 5e6) throw 0; const out = {}; for (const k of ['morphix:prefs', 'morphix:kits', 'morphix:rules']) if (j.data?.[k] != null) out[k] = j.data[k]; await chrome.storage.local.set(out); render(); alert('Backup imported.'); } catch (e) { alert('That is not a valid Morphix backup.'); } }; i.click(); }}, 'Import backup'))),
      card(el('h2', {}, 'Erase local data'), el('p', {}, 'Deletes kits, rules, notes and preferences stored by Morphix. Edits already on open pages are not affected.'), el('div', {class:'row'}, el('button', {class:'btn danger', onclick:async e => { if (e.target.dataset.sure) { await chrome.storage.local.clear(); await chrome.storage.local.set({morphixInit:1}); e.target.textContent = 'Erased'; } else { e.target.dataset.sure = '1'; e.target.textContent = 'Click again to confirm'; } }}, 'Erase all local data'))));
  }

  async function blockerCard() {
    const r = await chrome.runtime.sendMessage({mx: 'blockGet'}); const box = el('p', {role: 'status'}, '');
    if (!r?.ok || !Array.isArray(r.catalog)) return card(el('h2', {}, 'Ad & tracker protection'), el('p', {}, 'Unavailable: ' + (r?.error || 'service not ready')));
    let enabled = r.enabled; const sel = new Set(r.lists); const total = () => r.catalog.filter(x => sel.has(x.id)).reduce((n, x) => n + x.count, 0);
    const counter = el('p', {}, ''); const upd = () => counter.textContent = `${sel.size} collection(s) selected · ${total().toLocaleString()} of 30,000 rules`;
    const save = async () => { try { const x = await chrome.runtime.sendMessage({mx: 'blockSet', enabled, lists: [...sel]}); if (!x?.ok) throw new Error(x?.error); box.textContent = enabled ? 'Protection is on.' : 'Protection is off.'; } catch (e) { box.textContent = e.message; } };
    const tog = el('input', {type: 'checkbox', id: 'blk', ...(enabled ? {checked: true} : {})}); tog.onchange = () => { enabled = tog.checked; save(); };
    const groups = {}; r.catalog.forEach(c => (groups[c.group] ||= []).push(c));
    const list = el('div', {}, Object.entries(groups).map(([g, items]) => el('details', {}, el('summary', {}, g.charAt(0).toUpperCase() + g.slice(1) + ` (${items.length})`),
      items.map(c => { const cb = el('input', {type: 'checkbox', ...(sel.has(c.id) ? {checked: true} : {})}); cb.onchange = () => { cb.checked ? sel.add(c.id) : sel.delete(c.id); if (total() > 30000) { sel.delete(c.id); cb.checked = false; box.textContent = 'The 30,000 rule limit would be exceeded.'; } upd(); save(); };
        return el('label', {class: 'li'}, el('span', {}, c.name + ` · ${c.count.toLocaleString()} rules`), cb); }))));
    upd();
    return card(el('h2', {}, 'Ad & tracker protection'), el('label', {class: 'li'}, el('span', {}, 'Block ads and trackers on all websites'), tog), counter, list, box,
      el('p', {class: 'note'}, 'Uses Chrome’s built-in rule engine. Morphix never sees the pages you visit and sends nothing anywhere. List licences are in the third-party folder.'));
  }
  async function security(m) {
    const {origins = []} = await chrome.permissions.getAll(); const box = el('p', {role:'status'}, '');
    const inp = el('input', {type:'text', placeholder:'https://example.com', 'aria-label':'Site origin'});
    m.append(el('h1', {}, 'Security'),
      card(el('h2', {}, 'Site access'), el('p', {}, 'Morphix works only where you act: the toolbar button gives temporary access to the current tab. Grant permanent access to a site only if you want your saved rules to replay automatically there.'),
        origins.length ? origins.map(o => el('div', {class:'li'}, el('span', {}, o), el('button', {class:'btn danger', onclick:async () => { await chrome.runtime.sendMessage({mx:'unregisterSite', origin:o.replace('/*', '')}); render(); }}, 'Revoke'))) : el('p', {}, 'No permanent site access granted.'),
        el('div', {class:'row'}, inp, el('button', {class:'btn p', onclick:async () => { try { const u = new URL(inp.value.trim()); if (!['http:', 'https:'].includes(u.protocol)) throw new Error('Use an http(s) address'); if (!await chrome.permissions.request({origins:[u.origin + '/*']})) throw new Error('Access was not granted'); const r = await chrome.runtime.sendMessage({mx:'siteRestore', origin:u.origin}); if (!r?.ok) throw new Error(r?.error); render(); } catch (e) { box.textContent = e.message || 'Enter a full address such as https://example.com'; } }}, 'Allow automatic rules')), box),
      await blockerCard(),
      card(el('h2', {}, 'What Morphix does not do'), el('p', {class:'note'}, 'No account, no analytics, no remote scripts, no network requests of its own. Incognito is disabled. A website can still observe changes made to its page.')));
  }
  function help(m) { m.append(el('h1', {}, 'Help'), card(el('h2', {}, 'Using the panel'), el('p', {}, 'Click a tool or press its key. Hover any row for a description. Esc finishes the current tool; Ctrl+Z undoes; the ? key shows all shortcuts.'), el('p', {}, 'Edits are visual and local. A website’s own scripts may replace edited elements when the page re-renders; reload the page to start clean.'))); }

  /* ---- advanced pages ---- */
  const kbd = k => el('kbd', {}, k);
  function how(m, title, intro, key, points) {
    m.append(el('h1', {}, title), card(el('p', {}, intro), el('h2', {style: 'margin-top:14px'}, 'How to use'), el('ol', {class: 'steps'}, el('li', {}, 'Open any website and start Morphix Studio (toolbar icon, or Alt+Shift+M).'), el('li', {}, key ? ['Press ', kbd(key), ' or choose it under Advanced in the panel.'] : 'Choose it under Advanced in the panel.'), ...points.map(p => el('li', {}, p)))),
      card(el('p', {class: 'note'}, 'Everything runs locally in the page you opened. Changes you make are reversible with Ctrl+Z and are not saved unless you save a session or rule.')));
  }
  async function auditHistory(m, kind, title, cols) {
    const all = (await get('morphix:audits')) || {}; const rows = Object.entries(all).filter(([, v]) => v[kind]).sort((a, b) => (b[1][kind].time || '').localeCompare(a[1][kind].time || ''));
    m.append(card(el('h2', {}, title), rows.length ? el('table', {}, el('thead', {}, el('tr', {}, ['Site', ...cols.map(c => c[0]), 'When', ''].map(h => el('th', {}, h)))), el('tbody', {}, rows.map(([host, v]) => el('tr', {}, el('td', {}, host), ...cols.map(c => el('td', {}, c[1](v[kind]))), el('td', {}, (v[kind].time || '').slice(0, 16).replace('T', ' ')), el('td', {}, el('button', {class: 'btn danger', onclick: async () => { delete all[host][kind]; if (!Object.keys(all[host]).length) delete all[host]; await chrome.storage.local.set({'morphix:audits': all}); render(); }}, 'Delete')))))) : el('p', {}, 'No results yet. Run it from the Workbench on any page and the latest summary will appear here.')));
  }
  async function design(m) {
    how(m, 'Design Intelligence', 'Scores a page for contrast, accessibility, structure, tap targets and typography, and extracts its colours, fonts, spacing and radii as design tokens you can copy as CSS variables or JSON.', 'D', ['Press “Run audit”. Click any finding to jump to the element and inspect it.', 'Scroll to “Design tokens” and copy them as CSS variables or JSON.']);
    await auditHistory(m, 'design', 'Latest audits', [['Score', r => String(r.score)], ['Errors', r => String(r.errors)], ['Warnings', r => String(r.warnings)]]);
  }
  const css = m => how(m, 'CSS Inspector & Editor', 'Pick any element to see its box model, the stylesheet rules that match it, which declarations win the cascade, and its computed styles. Edit, add or switch off declarations live.', 'X', ['Click “Pick”, then click an element — or choose one in the DOM Explorer.', 'Edit a value and press Enter. Untick a declaration to switch it off. Every edit can be undone.', 'Cross-origin stylesheets cannot be read by any extension; Morphix tells you when some are skipped.']);
  const dom = m => how(m, 'HTML DOM Explorer', 'Browse the page tree, search by CSS selector or text, edit attributes and text, hide or delete nodes, and copy HTML or a selector. Open shadow roots are shown.', 'Z', ['Expand nodes with the arrows; click a row to highlight it on the page.', 'Search with a selector (for example nav a) or plain text, then use ↑ ↓ to step through matches.']);
  const vars = m => how(m, 'CSS Variables Manager', 'Lists every CSS custom property the page defines, shows colour swatches, and lets you override values live to try a new theme. Copy your changes as a :root block.', '', ['Type in the filter box to find a variable, edit its value and press Enter.', 'Use “Add / override variable” to introduce a new property.', 'Changes can be kept in a session or a rule (they are saved with your other edits).']);
  const evt = m => how(m, 'Custom Event Listeners', 'Attach your own listeners to any element, the document or the window and watch a live log of the events. Scan for inline on… handlers. Listeners added by the page itself cannot be listed by extensions, so Morphix lets you observe events instead.', '', ['Choose a target (Pick an element), select event types, then “Start watching”.', 'Interact with the page; use Pause, Clear or Copy JSON on the log.']);
  async function perf(m) {
    how(m, 'Performance & Audit', 'Measures load timings and Core Web Vitals (LCP, CLS, FCP, TTFB, TBT), resource weight by type, third-party hosts, DOM size, and a set of SEO and best-practice checks.', 'P', ['Press “Measure this page”. Reload the page first for the most complete timings.', 'Use “Copy report” to share a plain-text summary.']);
    await auditHistory(m, 'perf', 'Latest measurements', [['Score', r => String(r.score)], ['LCP', r => r.lcp == null ? '—' : Math.round(r.lcp) + ' ms'], ['CLS', r => r.cls == null ? '—' : r.cls.toFixed(3)]]);
  }
  async function js(m) {
    let lib = (await get('morphix:snippets')) || []; lib = Array.isArray(lib) ? lib.filter(s => s && typeof s.id === 'string' && typeof s.code === 'string').slice(0, 50) : [];
    const save = () => chrome.storage.local.set({'morphix:snippets': lib});
    m.append(el('h1', {}, 'JavaScript Snippets'), card(el('p', {}, 'Your snippet library. Run snippets from the Workbench (key W) on any page. Snippets run with the page’s own privileges — only keep code you trust.'),
      el('div', {class: 'row'}, el('button', {class: 'btn p', onclick: async () => { if (lib.length >= 50) return; lib.push({id: 's' + Date.now(), name: 'Untitled', code: '// return a value to see it as output\n'}); await save(); render(); }}, 'New snippet'),
        el('button', {class: 'btn', onclick: () => dl('morphix-snippets.json', {format: 'morphix-snippets', v: 1, snippets: lib})}, 'Export'),
        el('button', {class: 'btn', onclick: () => { const i = el('input', {type: 'file', accept: 'application/json'}); i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()); if (j.format !== 'morphix-snippets' || !Array.isArray(j.snippets)) throw 0; const add = j.snippets.filter(s => s && typeof s.name === 'string' && typeof s.code === 'string').slice(0, 50 - lib.length).map(s => ({id: 's' + Date.now() + Math.random().toString(36).slice(2, 6), name: s.name.slice(0, 60), code: s.code.slice(0, 20000)})); lib.push(...add); await save(); render(); } catch (e) { alert('That is not a Morphix snippets file.'); } }; i.click(); }}, 'Import'))),
      ...lib.map(s => { const n = el('input', {type: 'text', value: s.name, 'aria-label': 'Snippet name', style: 'width:100%;margin-bottom:6px'}), c = el('textarea', {rows: 6, spellcheck: 'false', 'aria-label': 'Snippet code', style: 'width:100%;font:12px ui-monospace,Menlo,Consolas,monospace;background:var(--chip);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px'}); c.value = s.code;
        return card(n, c, el('div', {class: 'row'}, el('button', {class: 'btn p', onclick: async () => { s.name = n.value.slice(0, 60) || 'Untitled'; s.code = c.value.slice(0, 20000); await save(); render(); }}, 'Save'), el('button', {class: 'btn danger', onclick: async () => { lib = lib.filter(x => x !== s); await save(); render(); }}, 'Delete'))); }),
      lib.length ? null : card(el('p', {}, 'No saved snippets yet. The Workbench also includes built-in examples.')));
  }
  async function resp(m) {
    const D = window.MorphixDevices || [], pick = new Set(['se', 'ipadm', 'lap']); const url = el('input', {type: 'text', placeholder: 'https://example.com', 'aria-label': 'Page address', style: 'min-width:320px'}), msg = el('p', {role: 'status'}, '');
    const chips = el('div', {class: 'row'}); const draw = () => { chips.textContent = ''; D.forEach(d => chips.append(el('button', {class: 'btn' + (pick.has(d.id) ? ' p' : ''), 'aria-pressed': String(pick.has(d.id)), onclick: () => { pick.has(d.id) ? pick.delete(d.id) : pick.add(d.id); draw(); }}, `${d.name} ${d.w}×${d.h}`))); }; draw();
    m.append(el('h1', {}, 'Responsive Screen Simulator'), card(el('p', {}, 'Preview any page in real device-size frames side by side. Frames are genuine viewports, so media queries and responsive images behave exactly as on those screens. You can also open it from the Workbench (key R) for the page you are on.'), el('div', {class: 'row'}, url, el('button', {class: 'btn p', onclick: async () => { try { const u = new URL(url.value.trim()); if (!['http:', 'https:'].includes(u.protocol)) throw 0; const r = await chrome.runtime.sendMessage({mx: 'simulate', url: u.href, devices: [...pick]}); if (!r?.ok) throw new Error(r?.error); } catch (e) { msg.textContent = e.message || 'Enter a full http(s) address.'; } }}, 'Open simulator')), chips, msg));
  }
  const dev = m => m.append(el('h1', {}, 'DevTools Integration'), card(el('p', {}, 'Morphix adds a panel and an Elements sidebar pane to Chrome DevTools.'), el('ol', {class: 'steps'}, el('li', {}, 'Open DevTools (F12) on any website.'), el('li', {}, 'In Elements, select a node and open the “Morphix Design” pane in the sidebar: size, font, colours, contrast ratio, touch-target size and accessible name update as you select.'), el('li', {}, 'Open the “Morphix” panel (you may need the » menu) to start Studio on the inspected page or to run and save JavaScript snippets in the page.')), el('p', {class: 'note'}, 'DevTools snippets run synchronously in the inspected page. If you use Chrome 135 or newer you can also run snippets from the Workbench after enabling “Allow user scripts” for Morphix in chrome://extensions.')));

  function orderCard(prefs) {
    const P = window.MorphixPanel, secs = [['tools', 'Tools', P.TOOLS], ['advanced', 'Advanced', P.ADV], ['lab', 'Lab', P.LAB], ['actions', 'Actions', P.ACTIONS], ['library', 'Library', P.LIBRARY]];
    const info = Object.fromEntries(P.ALL.map(r => [r[0], r])); const order = Object.assign(P.defaultOrder(), prefs.order || {});
    const base = id => secs.find(s => s[0] === id)[2].map(r => r[0]); const norm = (id, arr) => [...(arr || []).filter(x => base(id).includes(x)), ...base(id).filter(x => !(arr || []).includes(x))];
    const save = async o2 => { prefs.order = o2; await chrome.storage.local.set({'morphix:prefs': prefs}); render(); };
    const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
    const box = el('div', {class: 'card'}, el('h2', {}, 'Tool order'), el('p', {}, 'Choose the order of the items in the panel. Shuffle for a fresh random order, or move items yourself. Changes apply to open panels immediately.'),
      el('div', {class: 'row'}, el('button', {class: 'btn p', onclick: () => save(Object.fromEntries(secs.map(([id]) => [id, shuffle(norm(id, order[id]))])))}, 'Shuffle all'),
        el('button', {class: 'btn', onclick: () => save(Object.fromEntries(secs.map(([id, , l]) => [id, l.slice().sort((a, b) => a[2].localeCompare(b[2])).map(r => r[0])])))}, 'A–Z'),
        el('button', {class: 'btn', onclick: () => save(P.defaultOrder())}, 'Reset to default')));
    for (const [id, title] of secs) { const ids = norm(id, order[id]); box.append(el('h2', {style: 'margin-top:14px'}, title));
      ids.forEach((x, i) => { const r = info[x]; const mv = d => { const a = ids.slice(), j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; save({...order, [id]: a}); };
        box.append(el('div', {class: 'li'}, el('span', {}, `${i + 1}. ${r[2]}`), el('span', {}, r[3] ? kbd(r[3]) : null, ' ', el('button', {class: 'btn', 'aria-label': 'Move ' + r[2] + ' up', disabled: i === 0, onclick: () => mv(-1)}, '↑'), ' ', el('button', {class: 'btn', 'aria-label': 'Move ' + r[2] + ' down', disabled: i === ids.length - 1, onclick: () => mv(1)}, '↓')))); }); }
    return box;
  }
  async function layouts(m) {
    const prefs = (await get('morphix:prefs')) || {}; let list = (await get('morphix:layouts')) || []; list = Array.isArray(list) ? list.slice(0, 20) : [];
    const side = el('select', {'aria-label': 'Dock side'}, ['right', 'left'].map(v => el('option', {value: v, selected: (prefs.dockSide || 'right') === v}, v === 'right' ? 'Dock right' : 'Dock left'))), width = el('input', {type: 'number', min: 260, max: 420, value: prefs.dockWidth || 300, 'aria-label': 'Panel width', style: 'width:90px'}),
      dens = el('select', {'aria-label': 'Density'}, ['comfortable', 'compact'].map(v => el('option', {value: v, selected: (prefs.density || 'comfortable') === v}, v))), th = el('select', {'aria-label': 'Theme'}, ['dark', 'light'].map(v => el('option', {value: v, selected: (prefs.theme || 'dark') === v}, v))), nm = el('input', {type: 'text', placeholder: 'Layout name', 'aria-label': 'Layout name'}), msg = el('p', {role: 'status'}, '');
    const cur = () => ({dockSide: side.value, dockWidth: Math.min(420, Math.max(260, Math.round(+width.value) || 300)), density: dens.value, theme: th.value});
    const apply = async l => { Object.assign(prefs, l); await chrome.storage.local.set({'morphix:prefs': prefs}); applyTheme(l.theme); msg.textContent = 'Applied. Open Studio on a page to see it (already-open panels pick it up the next time they start).'; };
    m.append(el('h1', {}, 'Workspace layouts'), card(el('h2', {}, 'Current layout'), el('div', {class: 'row'}, side, el('label', {}, 'Width ', width, ' px'), dens, th, el('button', {class: 'btn p', onclick: () => apply(cur())}, 'Apply')), msg),
      card(el('h2', {}, 'Saved layouts'), el('div', {class: 'row'}, nm, el('button', {class: 'btn', onclick: async () => { const n = nm.value.trim().slice(0, 40); if (!n || list.length >= 20) return; list = list.filter(l => l.name !== n).concat({name: n, ...cur()}); await chrome.storage.local.set({'morphix:layouts': list}); render(); }}, 'Save current as…')),
        list.length ? list.map(l => el('div', {class: 'li'}, el('span', {}, `${l.name} · ${l.dockSide} · ${l.dockWidth}px · ${l.density} · ${l.theme}`), el('span', {}, el('button', {class: 'btn', onclick: () => apply(l)}, 'Apply'), ' ', el('button', {class: 'btn danger', onclick: async () => { list = list.filter(x => x !== l); await chrome.storage.local.set({'morphix:layouts': list}); render(); }}, 'Delete')))) : el('p', {}, 'No saved layouts yet.')));
    m.append(orderCard(prefs));
  }
  function applyTheme(t) { document.documentElement.dataset.theme = t === 'light' ? 'light' : 'dark'; }
  $('collapse').onclick = () => document.querySelector('.shell').classList.toggle('min');
  get('morphix:prefs').then(p => applyTheme(p?.theme));
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== page) { page = h === 'quickstart' ? 'overview' : h; buildNav(); render(); } });
  const h = location.hash.slice(1); if (h === 'quickstart') { location.replace('welcome.html'); return; } page = !h ? 'overview' : h; buildNav(); render();
})();
