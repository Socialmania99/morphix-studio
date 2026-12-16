/* Replays saved MorphLock rules on sites where the user granted access. Hide/style only; allow-listed properties. */
(async () => {
  /* Website appearance profile (same engine as the popup's theme control). */
  try {
    const st = (await chrome.storage.local.get('morphix:state'))['morphix:state'];
    if (st && st.version === 1 && !st.paused && globalThis.WM) {
      const p = WM.resolve(st, location.hostname);
      if (p.enabled && (p.theme !== 'original' || p.font !== 'original' || p.customPalette || p.size !== 100)) {
        const css = WM.css(p); if (css) { const sh = new CSSStyleSheet(); sh.replaceSync(css); document.adoptedStyleSheets = [...document.adoptedStyleSheets, sh]; }
      }
    }
  } catch (e) {}
  const ALLOW = /^(--[\w-]+|zoom|rotate|width|height|box-sizing|display|color|background-color|background-image|font-size|font-weight|border-width|border-style|border-color|border-radius|padding|margin|opacity|translate|filter|visibility)$/;
  const SAFE = /^[#\w(),.\s%-]+$/;
  const all = (await chrome.storage.local.get('morphix:rules'))['morphix:rules'] || {};
  const rules = (all[location.origin] || []).filter(r => r.scope === 'site' || r.path === location.pathname);
  if (!rules.length) return;
  const apply = () => {
    for (const r of rules) for (const e of (r.edits || []).slice(0, 2000)) {
      let el; try { el = document.querySelector(String(e.path)); } catch (x) {}
      if (!el) continue;
      for (const [k, v] of Object.entries(e.props || {})) if (ALLOW.test(k) && SAFE.test(String(v)) && el.style.getPropertyValue(k) !== String(v)) el.style.setProperty(k, String(v), 'important');
    }
  };
  apply();
  let q = 0; const mo = new MutationObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(apply); });
  mo.observe(document.documentElement, {childList: true, subtree: true});
  setTimeout(() => mo.disconnect(), 10000);
})();
