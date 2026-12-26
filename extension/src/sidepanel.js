/* Native Chrome panel. Keep each window paired with its own active tab. */
(() => {
  const app = document.getElementById('app'),
    W = window.MorphixWorkspace,
    subs = [];
  let state = { connected: false, theme: 'dark', opts: {}, view: 'compact' },
    tab,
    port,
    revision = 0;
  const push = (patch) => {
    state = { ...state, ...patch };
    document.body.classList.toggle('light', state.theme === 'light');
    subs.forEach((f) => f(state));
  };
  function bind(id) {
    if (port?.tab === id) return;
    port?.connection.disconnect();
    port = null;
    if (id == null || !chrome.tabs.connect) return;
    const connection = chrome.tabs.connect(id, { name: 'morphix-side', frameId: 0 });
    port = { tab: id, connection };
    connection.onDisconnect.addListener(() => {
      if (port?.connection === connection) port = null;
    });
  }
  const active = async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
  const usable = (t) => t && !t.incognito && /^https?:\/\//.test(t.url || '');
  function update(s) {
    const live = !!s && s.active !== false;
    bind(live ? tab?.id : null);
    push({ ...s, connected: live });
  }
  async function refresh() {
    const token = ++revision,
      t = await active();
    if (token !== revision) return;
    if (tab?.id !== t?.id) {
      bind();
      push({ connected: false, host: '', status: '', tool: null, panel: null, restore: null });
    }
    tab = t;
    if (!usable(t)) return update(null);
    let s;
    try {
      s = await chrome.tabs.sendMessage(t.id, { mx: 'state' }, { frameId: 0 });
    } catch {}
    if (token === revision) update(s);
  }
  async function send(name, payload) {
    const id = tab?.id;
    if (!id) return;
    try {
      const s = await chrome.tabs.sendMessage(id, { mx: 'cmd', name, payload }, { frameId: 0 });
      if (tab?.id === id) update(s);
    } catch {
      if (tab?.id === id) update(null);
    }
  }
  async function cmd(name, p = {}) {
    if (name === 'close' || name === 'stop') {
      const id = tab?.id;
      return W.confirmExit(
        document.body,
        state.theme,
        async (choice) => {
          if ((await active())?.id !== id) throw new Error('The active tab changed. Cancel and try again.');
          return chrome.tabs.sendMessage(id, { mx: 'finish', choice }, { frameId: 0 });
        },
        name === 'close' ? 'Close Studio?' : 'Stop editing?'
      );
    }
    if (name === 'connect') {
      try {
        if (!usable(tab)) throw new Error('Open Morphix from the toolbar on a web page first.');
        const granted = await chrome.permissions.request({ origins: [new URL(tab.url).origin + '/*'] });
        if (!granted) throw new Error('Access was not granted.');
        const r = await chrome.runtime.sendMessage({ mx: 'inject', tabId: tab.id });
        if (!r?.ok) throw new Error(r?.error || 'Could not connect');
        return refresh();
      } catch (e) {
        return push({ status: e.message });
      }
    }
    if (name === 'dashboard') return chrome.runtime.openOptionsPage();
    if (name === 'quickstart') return chrome.runtime.sendMessage({ mx: 'open', page: 'welcome.html' });
    if (!state.connected && ['theme', 'view'].includes(name)) {
      const prefs = W.preferences((await chrome.storage.local.get('morphix:prefs'))['morphix:prefs']);
      if (name === 'theme') prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
      else prefs.view = { compact: 'list', list: 'grid', grid: 'compact' }[prefs.view];
      push(prefs);
      return chrome.storage.local.set({ 'morphix:prefs': prefs });
    }
    return send(name, p);
  }
  window.MorphixPanel.mount(
    app,
    {
      get state() {
        return state;
      },
      cmd,
      onState: (f) => subs.push(f),
    },
    { tip: 'below' }
  );
  chrome.runtime.onMessage.addListener((m, sender) => {
    if (!tab || sender.tab?.id !== tab.id) return;
    if (m?.mx === 'state') update(m.state);
    if (m?.mx === 'closePanel') {
      // Native close is handled by the worker. A panel that survived the call can close itself.
      setTimeout(() => {
        if (state.active === false || state.floating) window.close();
      }, 250);
    }
  });
  chrome.tabs.onActivated.addListener(refresh);
  chrome.tabs.onUpdated.addListener((id, info) => {
    if (tab?.id === id && (info.status || info.url)) refresh();
  });
  chrome.storage.local.get('morphix:prefs').then((r) => {
    push(W.preferences(r['morphix:prefs']));
    refresh();
  });
})();
