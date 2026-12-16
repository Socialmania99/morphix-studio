(() => {
  const $ = id => document.getElementById(id), D = window.MorphixDevices || [];
  const okUrl = u => { try { const x = new URL(u); return ['http:', 'https:'].includes(x.protocol) && !x.username && !x.password; } catch (e) { return false; } };
  const P = new URLSearchParams(location.search); let url = okUrl(P.get('u')) ? P.get('u') : '';
  const sel = new Set((P.get('d') || 'se,ipadm,lap').split(',').filter(id => D.some(d => d.id === id))); const custom = []; const rot = new Set();
  const m = /^(\d{3,4})x(\d{3,4})$/.exec(P.get('c') || ''); if (m) { custom.push({id: 'c0', name: 'Custom', w: +m[1], h: +m[2]}); sel.add('c0'); }
  let allowed = false;
  chrome.storage.local.get('morphix:prefs').then(r => { if (r['morphix:prefs']?.theme === 'light') document.documentElement.dataset.theme = 'light'; });
  $('theme').onclick = () => { const l = document.documentElement.dataset.theme === 'light'; document.documentElement.dataset.theme = l ? 'dark' : 'light'; };
  const all = () => [...D, ...custom];
  function chips() { const c = $('chips'); c.textContent = ''; all().forEach(d => { const b = document.createElement('button'); b.className = 'chip'; b.setAttribute('aria-pressed', String(sel.has(d.id))); b.textContent = `${d.name} ${d.w}×${d.h}`; b.onclick = () => { sel.has(d.id) ? sel.delete(d.id) : sel.add(d.id); chips(); render(); }; c.append(b); }); }
  async function ensure() {
    if (!url) return false; const origin = new URL(url).origin;
    try { if (await chrome.permissions.contains({origins: [origin + '/*']})) { const r = await chrome.runtime.sendMessage({mx: 'simAllow', origin}); allowed = !!r?.ok; if (!allowed) throw new Error(r?.error || 'Could not allow framing'); } else allowed = false; }
    catch (e) { allowed = false; $('noticeText').textContent = e.message; }
    $('notice').hidden = allowed; if (!allowed && !$('noticeText').textContent) $('noticeText').textContent = new URL(url).hostname + ' may refuse to be shown in a frame. Allow it so Morphix can lift that restriction for this tab only.'; return allowed;
  }
  $('allow').onclick = async () => { try { const origin = new URL(url).origin; if (!await chrome.permissions.request({origins: [origin + '/*']})) { $('noticeText').textContent = 'Permission was not granted.'; return; } $('noticeText').textContent = ''; await ensure(); render(); } catch (e) { $('noticeText').textContent = e.message; } };
  function render() {
    const st = $('stage'); st.textContent = ''; const list = all().filter(d => sel.has(d.id)); if (!url) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = 'Enter an http(s) address above.'; st.append(p); return; }
    if (!list.length) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = 'Pick at least one device.'; st.append(p); return; }
    const dims = list.map(d => rot.has(d.id) ? {...d, w: d.h, h: d.w} : d), z = $('zoom').value;
    const gap = 22, avW = innerWidth - 52 - gap * (dims.length - 1), avH = innerHeight - 220;
    const s = z === 'fit' ? Math.max(0.2, Math.min(1, avW / dims.reduce((n, d) => n + d.w, 0), avH / Math.max(...dims.map(d => d.h)))) : +z; const sc = Math.floor(s * 100) / 100;
    dims.forEach(d => { const w = document.createElement('div'); w.className = 'dev'; const h = document.createElement('h3'); const t = document.createElement('span'); t.textContent = `${d.name} · ${d.w}×${d.h} · ${Math.round(sc * 100)}%`;
      const r = document.createElement('button'); r.textContent = '⟳'; r.title = 'Rotate'; r.setAttribute('aria-label', 'Rotate ' + d.name); r.onclick = () => { rot.has(d.id) ? rot.delete(d.id) : rot.add(d.id); render(); };
      const o = document.createElement('button'); o.textContent = '↗'; o.title = 'Open in a new tab'; o.setAttribute('aria-label', 'Open in new tab'); o.onclick = () => window.open(url, '_blank', 'noopener');
      h.append(t, r, o); const vp = document.createElement('div'); vp.className = 'vp'; vp.style.width = Math.round(d.w * sc) + 'px'; vp.style.height = Math.round(d.h * sc) + 'px';
      const f = document.createElement('iframe'); f.title = d.name + ' preview'; f.style.width = d.w + 'px'; f.style.height = d.h + 'px'; f.style.transform = `scale(${sc})`; f.src = url; f.referrerPolicy = 'no-referrer'; vp.append(f); w.append(h, vp); st.append(w); });
  }
  $('urlForm').onsubmit = async e => { e.preventDefault(); const v = $('url').value.trim(); if (!okUrl(v)) { $('noticeText').textContent = 'Enter a full http(s) address.'; $('notice').hidden = false; return; } url = v; await ensure(); render(); };
  $('zoom').onchange = render; $('reload').onclick = () => document.querySelectorAll('iframe').forEach(f => { f.src = f.src; }); $('rotateAll').onclick = () => { all().forEach(d => { if (sel.has(d.id)) rot.has(d.id) ? rot.delete(d.id) : rot.add(d.id); }); render(); };
  $('addC').onclick = () => { const w = Math.round(+$('cw').value), h = Math.round(+$('ch').value); if (w < 200 || h < 200 || w > 3000 || h > 3000) return; const id = 'c' + custom.length + 1; custom.push({id, name: 'Custom', w, h}); sel.add(id); chips(); render(); };
  addEventListener('resize', () => { clearTimeout(window.__rt); window.__rt = setTimeout(render, 150); });
  $('url').value = url; chips(); ensure().then(render);
})();
