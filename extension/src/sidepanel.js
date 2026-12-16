/* Side panel: same panel UI as the on-page dock, driven through the tab's engine. */
(() => {
  const app = document.getElementById('app');
  const okUrl = u => { try { const x = new URL(u); return ['http:', 'https:'].includes(x.protocol) && !x.username && !x.password; } catch (e) { return false; } };
  let tab = null, state = {connected: false, theme: 'dark', opts: {}, status: ''};
  const subs = [];
  const push = s => { state = {...state, ...s}; document.body.classList.toggle('light', state.theme === 'light'); subs.forEach(f => f(state)); };

  async function activeTab() { const [t] = await chrome.tabs.query({active: true, lastFocusedWindow: true}); return t || null; }
  async function refresh() {
    tab = await activeTab();
    if (!tab || !okUrl(tab.url) || tab.incognito) return push({connected: false, status: '', host: ''});
    push({host: new URL(tab.url).hostname});
    try { push({...(await chrome.tabs.sendMessage(tab.id, {mx: 'state'})), connected: true}); }
    catch (e) { push({connected: false}); }
  }
  async function send(name, payload) {
    if (!tab) tab = await activeTab();
    try { const s = await chrome.tabs.sendMessage(tab.id, {mx: 'cmd', name, payload}); push({...s, connected: true}); }
    catch (e) { push({connected: false, status: 'Not connected to this page'}); }
  }
  const readText = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsText(f); });
  const readData = f => new Promise((res, rej) => { if (!/^image\//.test(f.type) || f.size > 8e6) return rej(new Error('Choose an image under 8 MB')); const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
  function pick(accept, cb) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => i.files[0] && cb(i.files[0]); i.click(); }

  async function closePanel() {
    try { const w = await chrome.windows.getCurrent(); if (chrome.sidePanel && typeof chrome.sidePanel.close === 'function') { await chrome.sidePanel.close({windowId: w.id}); return; } } catch (e) {}
    try { window.close(); } catch (e) {}
    try { const t = tab || await activeTab(); if (t) { await chrome.sidePanel.setOptions({tabId: t.id, enabled: false}); setTimeout(() => chrome.sidePanel.setOptions({tabId: t.id, enabled: true, path: 'src/sidepanel.html'}), 500); } } catch (e) {}
  }
  async function cmd(name, p = {}) {
    if (name === 'close' || name === 'minimize') { try { await send('close'); } catch (e) {} return closePanel(); }
    if (name === 'connect') {
      try {
        if (!tab || !okUrl(tab.url)) throw new Error('Open an ordinary http(s) page first.');
        const granted = await chrome.permissions.request({origins: [new URL(tab.url).origin + '/*']});
        if (!granted) throw new Error('Access was not granted.');
        const r = await chrome.runtime.sendMessage({mx: 'inject', tabId: tab.id}); if (!r?.ok) throw new Error(r?.error || 'Could not connect');
        return refresh();
      } catch (e) { return push({status: e.message}); }
    }
    if (name === 'tool' && p.id === 'tool:anonymize') return send(name, p);
    if (name === 'dockSide') return;
    if (name === 'quickstart') return chrome.runtime.sendMessage({mx: 'open', page: 'welcome.html'});
    if (name === 'view' && !state.connected) { const view = state.view === 'list' ? 'grid' : state.view === 'grid' ? 'compact' : 'list'; push({view}); const pr = (await chrome.storage.local.get('morphix:prefs'))['morphix:prefs'] || {}; return chrome.storage.local.set({'morphix:prefs': {...pr, view}}); }
    if (name === 'theme' && !state.connected) { const theme = state.theme === 'dark' ? 'light' : 'dark'; push({theme}); return chrome.storage.local.set({'morphix:prefs': {theme}}); }
    return send(name, p);
  }

  const bridge = {get state() { return state; }, cmd, onState: f => subs.push(f)};
  window.MorphixPanel.mount(app, bridge, {tip: 'below'});

  chrome.runtime.onMessage.addListener((m, sender) => { if (m?.mx === 'state' && sender.tab && tab && sender.tab.id === tab.id) push({...m.state, connected: true}); });
  chrome.runtime.onMessage.addListener(m => { if (m?.mx === 'closePanel') window.close(); });
  chrome.tabs.onActivated.addListener(refresh);
  chrome.tabs.onUpdated.addListener((id, info) => { if (tab && id === tab.id && (info.status === 'loading' || info.url)) refresh(); });
  chrome.storage.local.get('morphix:prefs').then(r => { const p = r['morphix:prefs']; if (p?.theme) push({theme: p.theme}); if (p?.order) push({order: p.order}); if (p?.view) push({view: p.view}); refresh(); });
})();
