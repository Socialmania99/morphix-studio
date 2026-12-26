(() => {
  const $ = (id) => document.getElementById(id);
  let tab = null;
  const okUrl = (u) => {
    try {
      const x = new URL(u);
      return ['http:', 'https:'].includes(x.protocol) && !x.username && !x.password;
    } catch (e) {
      return false;
    }
  };
  const say = (t) => ($('msg').textContent = t);
  function show(which) {
    for (const n of ['page', 'history', 'saves']) {
      $('p-' + n).hidden = n !== which;
      $('t-' + n).setAttribute('aria-selected', String(n === which));
    }
    if (which === 'history') loadHistory();
    if (which === 'saves') loadSaves();
  }
  for (const n of ['page', 'history', 'saves']) $('t-' + n).onclick = () => show(n);
  $('goSaves').onclick = () => show('saves');

  async function init() {
    [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const ok = tab && okUrl(tab.url) && !tab.incognito;
    $('host').textContent = ok ? new URL(tab.url).hostname : 'Not available on this page';
    for (const id of ['side', 'enabled', 'siteTheme', 'reload', 'restore']) $(id).disabled = !ok;
    if (!ok) {
      $('siteStatus').textContent = 'Unavailable on this page';
      say('Open an ordinary http(s) website to start. Incognito and browser pages are not supported.');
    } else {
      const s = await state();
      $('start').disabled = false;
      $('start').dataset.active = String(!!s?.active);
      if (s?.active) {
        $('start').textContent = 'Stop editing';
        $('resume').hidden = false;
      }
      const r = await chrome.runtime.sendMessage({ mx: 'siteGet', host: new URL(tab.url).hostname });
      if (r?.ok) {
        $('enabled').checked = r.enabled;
        $('siteTheme').value = r.theme;
        $('siteStatus').textContent = r.theme === 'original' ? 'Original appearance' : 'Theme: ' + r.theme;
      }
    }
    const b = await chrome.runtime.sendMessage({ mx: 'blockGet' });
    if (b?.ok) {
      $('block').checked = b.enabled;
      $('block').disabled = false;
      $('blockInfo').textContent = b.enabled ? 'On · all websites' : 'Off · all websites';
    }
    const th = (await chrome.storage.local.get('morphix:prefs'))['morphix:prefs']?.theme;
    document.documentElement.dataset.theme = th === 'light' ? 'light' : 'dark';
  }
  async function site(patch) {
    try {
      const r = await chrome.runtime.sendMessage({ mx: 'siteSet', tabId: tab.id, ...patch });
      if (!r?.ok) throw new Error(r?.error || 'Could not apply');
      $('siteStatus').textContent = r.themed ? 'Appearance applied' : 'Original appearance';
      say('');
    } catch (e) {
      say(e.message);
    }
  }
  $('enabled').onchange = (e) => site({ enabled: e.target.checked });
  $('siteTheme').onchange = (e) => site({ theme: e.target.value });
  $('block').onchange = async (e) => {
    try {
      const b = await chrome.runtime.sendMessage({ mx: 'blockGet' });
      const r = await chrome.runtime.sendMessage({ mx: 'blockSet', enabled: e.target.checked, lists: b.lists });
      if (!r?.ok) throw new Error(r?.error);
      $('blockInfo').textContent = (r.enabled ? 'On' : 'Off') + ' · all websites';
      say(r.enabled ? r.active + ' protection lists active.' : '');
    } catch (er) {
      e.target.checked = !e.target.checked;
      say(er.message);
    }
  };
  $('theme').onclick = async () => {
    const p = (await chrome.storage.local.get('morphix:prefs'))['morphix:prefs'] || {};
    p.theme = p.theme === 'light' ? 'dark' : 'light';
    await chrome.storage.local.set({ 'morphix:prefs': p });
    document.documentElement.dataset.theme = p.theme;
  };
  $('quick').onclick = () => {
    chrome.runtime.sendMessage({ mx: 'open', page: 'welcome.html' });
    window.close();
  };
  $('reload').onclick = async () => {
    const reload = () => {
      chrome.tabs.reload(tab.id);
      window.close();
    };
    if (!(await state())?.active) return reload();
    window.MorphixWorkspace.confirmExit(
      document.body,
      document.documentElement.dataset.theme,
      async (choice) => {
        const r = await chrome.tabs.sendMessage(tab.id, { mx: 'finish', choice }, { frameId: 0 });
        if (r?.ok) reload();
        return r;
      },
      'Stop editing and reload?'
    );
  };
  $('restore').onclick = async () => {
    try {
      const origin = new URL(tab.url).origin;
      if (!(await chrome.permissions.request({ origins: [origin + '/*'] })))
        throw new Error('Access was not granted.');
      const r = await chrome.runtime.sendMessage({ mx: 'siteRestore', origin });
      if (!r?.ok) throw new Error(r?.error);
      say('Saved appearance and rules will be reapplied on ' + new URL(origin).hostname + '.');
    } catch (e) {
      say(e.message);
    }
  };
  async function inject() {
    const r = await chrome.runtime.sendMessage({ mx: 'inject', tabId: tab.id });
    if (!r?.ok) throw new Error(r?.error || 'Could not start');
  }
  $('resume').onclick = async () => {
    try {
      if (!(await state())?.active) await inject();
      await chrome.tabs.sendMessage(tab.id, { mx: 'toolbar' }, { frameId: 0 });
      window.close();
    } catch (e) {
      say(e.message);
    }
  };
  $('start').onclick = async () => {
    // Open on the original click, while Chrome still grants user activation.
    if ($('start').dataset.active !== 'true') return openPanel();
    window.MorphixWorkspace.confirmExit(document.body, document.documentElement.dataset.theme, async (choice) => {
      const r = await chrome.tabs.sendMessage(tab.id, { mx: 'finish', choice }, { frameId: 0 });
      if (r?.ok) window.close();
      return r;
    });
  };
  async function openPanel() {
    // Launch both operations in this event turn. A native panel can dismiss the popup.
    const native = async () => {
      try {
        await chrome.sidePanel.open({ tabId: tab.id });
      } catch {
        /* The page engine still provides the same side dock. */
      }
    };
    try {
      await Promise.all([inject(), native()]);
      window.close();
    } catch (e) {
      say(e.message);
    }
  }
  $('side').onclick = openPanel;
  $('dash').onclick = () => {
    chrome.runtime.openOptionsPage();
    window.close();
  };

  async function state() {
    try {
      return await chrome.tabs.sendMessage(tab.id, { mx: 'state' });
    } catch (e) {
      return null;
    }
  }
  async function loadHistory() {
    const ol = $('hist');
    ol.textContent = '';
    const s = tab && (await state());
    if (!s || !s.history?.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = s ? 'No changes yet.' : 'Start editing to see your changes here.';
      ol.append(li);
      return;
    }
    s.history.forEach((h, i) => {
      const li = document.createElement('li');
      if (h.undone) li.className = 'undone';
      const n = document.createElement('i');
      n.textContent = i + 1;
      li.append(n, h.label);
      ol.append(li);
    });
  }
  async function loadSaves() {
    const r = await chrome.storage.local.get(['morphix:kits', 'morphix:rules']);
    const kits = r['morphix:kits'] || [],
      rules = r['morphix:rules'] || {};
    const fill = (ul, items, none) => {
      ul.textContent = '';
      if (!items.length) {
        const li = document.createElement('li');
        li.className = 'empty';
        li.textContent = none;
        ul.append(li);
      }
      items.forEach((t) => {
        const li = document.createElement('li');
        li.textContent = t;
        ul.append(li);
      });
    };
    fill(
      $('kits'),
      kits.map((k) => k.name),
      'No kits saved yet.'
    );
    fill(
      $('rules'),
      Object.entries(rules).flatMap(([o, l]) =>
        l.map((x) => `${new URL(o).hostname} · ${x.scope} · ${x.edits.length} edit(s)`)
      ),
      'No rules saved yet.'
    );
  }
  $('saveS').onclick = async () => {
    try {
      await inject();
      await chrome.tabs.sendMessage(tab.id, { mx: 'cmd', name: 'action', payload: { id: 'action:saveSession' } });
      window.close();
    } catch (e) {
      alert('Start editing on this page first.');
    }
  };
  $('loadS').onclick = () => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = '.morphix,application/json';
    i.onchange = async () => {
      try {
        const text = await i.files[0].text();
        await inject();
        await chrome.tabs.sendMessage(tab.id, { mx: 'cmd', name: 'sessionText', payload: { text } });
        window.close();
      } catch (e) {
        alert('Start editing on this page first.');
      }
    };
    i.click();
  };
  document.querySelector('.cover').insertAdjacentHTML('beforeend', window.MorphixWorkspace.ribbon());
  init();
})();
