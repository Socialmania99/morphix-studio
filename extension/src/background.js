/* Morphix Studio — service worker. Listeners are registered synchronously at top level. */
importScripts('core.js');
const EXT = chrome.runtime.getURL('');
const okUrl = u => { try { const x = new URL(u); return ['http:', 'https:'].includes(x.protocol) && !x.username && !x.password; } catch (e) { return false; } };
const fromExtensionPage = s => typeof s.url === 'string' && s.url.startsWith(EXT+'src/');
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);


/* ---------- ad & tracker blocking (static DNR rulesets, all start disabled) ---------- */
const BLK = 'morphix:blocking', STATE = 'morphix:state';
const catalog = async () => (await fetch(chrome.runtime.getURL('rulesets/catalog.json'))).json();
const recommended = cat => cat.filter(x => x.recommended).map(x => x.id);
async function blockingGet() {
  const cat = await catalog(); const s = (await chrome.storage.local.get(BLK))[BLK] || {};
  return {enabled: s.enabled === true, lists: Array.isArray(s.lists) ? s.lists : recommended(cat), catalog: cat};
}
async function blockingApply(enabled, lists) {
  const cat = await catalog(), known = new Set(cat.map(x => x.id)), ids = enabled ? [...new Set(lists)].filter(x => known.has(x)) : [];
  const total = cat.filter(x => ids.includes(x.id)).reduce((n, x) => n + x.count, 0);
  if (ids.length > 50 || total > 30000) throw new Error('Select at most 50 collections and 30,000 rules in total.');
  const d = chrome.declarativeNetRequest, cur = await d.getEnabledRulesets();
  const enableRulesetIds = ids.filter(x => !cur.includes(x)), disableRulesetIds = cur.filter(x => !ids.includes(x));
  if (enableRulesetIds.length || disableRulesetIds.length) await d.updateEnabledRulesets({enableRulesetIds, disableRulesetIds});
  await chrome.storage.local.set({[BLK]: {enabled: !!enabled, lists: lists.filter(x => known.has(x))}});
  return {enabled: !!enabled, active: ids.length, rules: total};
}
/* ---------- website appearance profile (core.js) ---------- */
const THEMES = ['original', 'light', 'dark', 'system'];
async function getState() { const s = (await chrome.storage.local.get(STATE))[STATE]; return s && s.version === 1 ? s : {version: 1, global: {}, sites: {}, paused: false}; }
function profileFor(state, host) { return WM.resolve(state, host); }
async function paintTab(tabId, host, state) {
  const key = 'css:' + tabId, old = (await chrome.storage.session.get(key))[key];
  const p = profileFor(state, host); const css = state.paused || !p.enabled ? '' : WM.css(p) || '';
  if (old && old !== css) { try { await chrome.scripting.removeCSS({target: {tabId}, css: old, origin: 'USER'}); } catch (e) {} }
  if (css && css !== old) await chrome.scripting.insertCSS({target: {tabId}, css, origin: 'USER'});
  if (css) await chrome.storage.session.set({[key]: css}); else await chrome.storage.session.remove(key);
  return {themed: !!css};
}

chrome.runtime.onInstalled.addListener(async d => {
  const {morphixInit} = await chrome.storage.local.get('morphixInit');
  if (!morphixInit) await chrome.storage.local.set({morphixInit: 1, 'morphix:prefs': {theme: 'dark'}});
  if (d.reason === 'install') chrome.tabs.create({url: chrome.runtime.getURL('src/welcome.html')});
});

chrome.runtime.onMessage.addListener((m, sender, send) => {
  if (sender.id !== chrome.runtime.id || !m || typeof m.mx !== 'string') return;
  const run = async () => {
    switch (m.mx) {
      case 'inject': {
        if (!fromExtensionPage(sender)) throw new Error('Not allowed');
        const tab = await chrome.tabs.get(m.tabId);
        if (!okUrl(tab.url) || tab.incognito) throw new Error('Choose an ordinary http(s) tab.');
        await chrome.scripting.executeScript({target: {tabId: tab.id, frameIds: [0]}, files: ['src/vectors.js', 'src/workspace.js', 'src/panel.js', 'src/studio.js', 'src/devices.js', 'src/bench.js', 'src/bench-more.js', 'src/lab.js', 'src/bench-lab.js']});
        return {ok: true};
      }
      case 'capture': {
        if (!sender.tab) throw new Error('No tab');
        const dataUrl = await chrome.tabs.captureVisibleTab(sender.tab.windowId, {format: 'png'});
        return {ok: true, dataUrl};
      }
      case 'openPanel': {
        if (!sender.tab?.active) return {ok:false};
        try { await chrome.sidePanel.open({tabId:sender.tab.id}); return {ok:true}; }
        catch { return {ok:false}; }
      }
      case 'closePanel': {
        if (!sender.tab?.active) return {ok:false};
        // A manifest-wide panel belongs to the window.
        const {windowId,id:tabId} = sender.tab;
        try { await chrome.sidePanel.close({windowId}); return {ok:true}; }
        catch { try { await chrome.sidePanel.close({tabId}); return {ok:true}; } catch { return {ok:false}; } }
      }
      case 'open': {
        if (sender.tab || fromExtensionPage(sender)) { const p = String(m.page || ''); if (/^[\w-]+\.html(#[\w-]*)?$/.test(p)) await chrome.tabs.create({url: chrome.runtime.getURL('src/' + p)}); }
        return {ok: true};
      }
      case 'registerSite': {
        if (!fromExtensionPage(sender)) throw new Error('Not allowed');
        const u = new URL(m.origin); if (!['http:', 'https:'].includes(u.protocol)) throw new Error('Only http(s) sites');
        const pattern = u.origin + '/*';
        if (!(await chrome.permissions.contains({origins: [pattern]}))) throw new Error('Site access has not been granted');
        const id = 'mx-' + hash(u.origin);
        const have = await chrome.scripting.getRegisteredContentScripts({ids: [id]});
        if (!have.length) await chrome.scripting.registerContentScripts([{id, matches: [pattern], js: ['src/core.js', 'src/autorun.js'], runAt: 'document_start', persistAcrossSessions: true}]);
        return {ok: true};
      }
      case 'unregisterSite': {
        if (!fromExtensionPage(sender)) throw new Error('Not allowed');
        const u = new URL(m.origin); const id = 'mx-' + hash(u.origin);
        try { await chrome.scripting.unregisterContentScripts({ids: [id]}); } catch (e) {}
        await chrome.permissions.remove({origins: [u.origin + '/*']});
        return {ok: true};
      }
      case 'blockGet': { if (!fromExtensionPage(sender)) throw new Error('Not allowed'); return {ok: true, ...(await blockingGet())}; }
      case 'blockSet': { if (!fromExtensionPage(sender)) throw new Error('Not allowed'); const r = await blockingApply(m.enabled === true, Array.isArray(m.lists) ? m.lists.filter(x => typeof x === 'string').slice(0, 60) : []); return {ok: true, ...r}; }
      case 'siteGet': {
        if (!fromExtensionPage(sender)) throw new Error('Not allowed'); const host = String(m.host || ''); const st = await getState(); const p = host ? profileFor(st, host) : null;
        return {ok: true, enabled: p ? p.enabled : true, theme: p ? p.theme : 'original', paused: st.paused};
      }
      case 'siteSet': {
        if (!fromExtensionPage(sender)) throw new Error('Not allowed');
        const tab = await chrome.tabs.get(m.tabId); if (!okUrl(tab.url) || tab.incognito) throw new Error('Choose an ordinary http(s) tab.');
        const host = new URL(tab.url).hostname, st = await getState(), cur = st.sites[host] || {};
        const patch = {}; if (typeof m.enabled === 'boolean') patch.enabled = m.enabled; if (THEMES.includes(m.theme)) patch.theme = m.theme;
        st.sites[host] = WM.normalize({...WM.normalize(st.global), ...cur, ...patch});
        await chrome.storage.local.set({[STATE]: st}); const r = await paintTab(tab.id, host, st); return {ok: true, ...r};
      }
      case 'siteRestore': {
        if (!fromExtensionPage(sender)) throw new Error('Not allowed');
        const u = new URL(m.origin); const pattern = u.origin + '/*';
        if (!(await chrome.permissions.contains({origins: [pattern]}))) throw new Error('Site access has not been granted');
        const id = 'mx-' + hash(u.origin), have = await chrome.scripting.getRegisteredContentScripts({ids: [id]});
        if (!have.length) await chrome.scripting.registerContentScripts([{id, matches: [pattern], js: ['src/core.js', 'src/autorun.js'], runAt: 'document_start', persistAcrossSessions: true}]);
        return {ok: true};
      }
      case 'runSnippet': {
        if (!sender.tab || !okUrl(sender.tab.url) || sender.tab.incognito) throw new Error('Not available on this page');
        const code = typeof m.code === 'string' ? m.code : ''; if (!code.trim() || code.length > 20000) throw new Error('Snippet is empty or longer than 20,000 characters');
        if (!chrome.userScripts || typeof chrome.userScripts.execute !== 'function') throw new Error('Running snippets needs Chrome 135 or newer. In chrome://extensions open Morphix Studio → Details and turn on “Allow user scripts”. You can also run snippets from the DevTools → Morphix panel on any version.');
        const wrapped = '(function(){try{var __r=(function(){\n' + code + '\n})();if(__r&&typeof __r.then==="function"){return __r.then(function(v){return JSON.stringify(v===undefined?null:v,null,1)},function(e){return "Error: "+(e&&e.message||e)})}return JSON.stringify(__r===undefined?null:__r,null,1)}catch(e){return "Error: "+(e&&e.message||e)}})()';
        let res; try { res = await chrome.userScripts.execute({js: [{code: wrapped}], target: {tabId: sender.tab.id}, world: 'MAIN'}); }
        catch (e) { throw new Error(/user ?script/i.test(e.message) ? 'Turn on “Allow user scripts” for Morphix Studio in chrome://extensions → Details, then try again.' : e.message); }
        const r = res && res[0]; if (r && r.error) throw new Error(String(r.error)); let out = r && r.result; if (out === undefined || out === null) out = 'null'; out = String(out); return {ok: true, result: out.length > 20000 ? out.slice(0, 20000) + '\n… (truncated)' : out};
      }
      case 'simulate': {
        if (!(sender.tab || fromExtensionPage(sender))) throw new Error('Not allowed'); if (!okUrl(m.url)) throw new Error('Choose an ordinary http(s) page');
        const q = new URLSearchParams({u: m.url}); if (Array.isArray(m.devices)) q.set('d', m.devices.filter(x => /^[a-z0-9]{1,8}$/.test(x)).join(',')); if (Array.isArray(m.custom) && m.custom.length === 2 && m.custom.every(n => Number.isFinite(n) && n >= 200 && n <= 3000)) q.set('c', m.custom.join('x'));
        await chrome.tabs.create({url: chrome.runtime.getURL('src/sim.html?' + q)}); return {ok: true};
      }
      case 'simAllow': {
        if (!fromExtensionPage(sender)) throw new Error('Not allowed'); const u = new URL(m.origin); if (!['http:', 'https:'].includes(u.protocol)) throw new Error('Only http(s) sites');
        if (!(await chrome.permissions.contains({origins: [u.origin + '/*']}))) throw new Error('Permission for this site has not been granted');
        const id = 7000 + (parseInt(hash(u.hostname), 36) % 900);
        await chrome.declarativeNetRequest.updateSessionRules({removeRuleIds: [id], addRules: [{id, priority: 1, action: {type: 'modifyHeaders', responseHeaders: [{header: 'x-frame-options', operation: 'remove'}, {header: 'content-security-policy', operation: 'remove'}]}, condition: {requestDomains: [u.hostname], resourceTypes: ['sub_frame'], initiatorDomains: [chrome.runtime.id]}}]});
        return {ok: true};
      }
      default: return null;
    }
  };
  if (!['inject', 'capture', 'openPanel', 'closePanel', 'open', 'registerSite', 'unregisterSite', 'blockGet', 'blockSet', 'siteGet', 'siteSet', 'siteRestore', 'runSnippet', 'simulate', 'simAllow'].includes(m.mx)) return;
  run().then(send, e => send({ok: false, error: e.message}));
  return true;
});

chrome.runtime.onStartup.addListener(async () => { try { const b = await blockingGet(); await blockingApply(b.enabled, b.lists); } catch (e) {} });
