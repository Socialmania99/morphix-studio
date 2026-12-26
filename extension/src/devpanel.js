(() => {
  const $ = id => document.getElementById(id), dt = chrome.devtools.inspectedWindow;
  const BUILTIN = [
    {id: 'b1', name: 'Images without alt', code: "return [...document.images].filter(i => !i.alt).map(i => i.currentSrc || i.src);"},
    {id: 'b2', name: 'Fonts in use', code: "return [...new Set([...document.querySelectorAll('*')].map(e => getComputedStyle(e).fontFamily))];"},
    {id: 'b3', name: 'Word count', code: "return document.body.innerText.trim().split(/\\s+/).filter(Boolean).length + ' words';"}];
  let lib = [];
  const evalIn = (code, cb) => dt.eval(code, (res, ex) => cb(res, ex));
  evalIn('location.href', (u) => { try { $('host').textContent = new URL(u).hostname; } catch (e) {} });
  function fill() { const p = $('pick'); p.textContent = ''; for (const s of [...BUILTIN, ...lib]) { const o = document.createElement('option'); o.value = s.id; o.textContent = s.name; p.append(o); } p.onchange(); }
  $('pick').onchange = () => { const s = [...BUILTIN, ...lib].find(x => x.id === $('pick').value); if (s) $('code').value = s.code; };
  chrome.storage.local.get('morphix:snippets').then(r => { lib = Array.isArray(r['morphix:snippets']) ? r['morphix:snippets'].filter(s => s && typeof s.code === 'string').slice(0, 50) : []; fill(); });
  $('save').onclick = async () => { if (lib.length >= 50) return; const n = prompt('Snippet name', 'My snippet'); if (!n) return; lib.push({id: 's' + Date.now(), name: n.slice(0, 60), code: $('code').value.slice(0, 20000)}); await chrome.storage.local.set({'morphix:snippets': lib}); fill(); };
  $('run').onclick = () => { const code = $('code').value; if (!code.trim() || code.length > 20000) { $('out').textContent = 'Snippet is empty or too long.'; return; }
    evalIn('(function(){try{var r=(function(){\n' + code + '\n})();return JSON.stringify(r===undefined?null:r,null,1)}catch(e){return "Error: "+(e&&e.message||e)}})()', (res, ex) => { $('out').textContent = ex ? (ex.isException ? ex.value : ex.description || 'Evaluation failed') : String(res); }); };
  $('start').onclick = () => evalIn('location.href', async u => { try { const url = new URL(u); if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Open an ordinary http(s) page.');
      if (!await chrome.permissions.request({origins: [url.origin + '/*']})) throw new Error('Access was not granted.'); const r = await chrome.runtime.sendMessage({mx: 'inject', tabId: dt.tabId}); if (!r?.ok) throw new Error(r?.error || 'Could not start'); $('startMsg').textContent = 'Studio started on the page.'; }
    catch (e) { $('startMsg').textContent = e.message; } });
})();
