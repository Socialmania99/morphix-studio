/* Shared preferences, reset groups and exit dialog. Keep free text out of defaults. */
(() => {
  if (window.MorphixWorkspace) return;
  const V = window.MorphixVectors;
  const defaults = {
    color: '#ef4444',
    thick: 4,
    eraser: 24,
    textColor: '#ef4444',
    hilite: null,
    textSize: 16,
    textBg: 'none',
    t_bold: true,
    t_italic: false,
    t_underline: false,
    t_strike: false,
    shapeKind: 'rect',
    fill: null,
    stroke: '#ef4444',
    strokeW: 3,
    emoji: '😋',
    emojiSize: 64,
    spotColor: '#ef4444',
    focus: false,
    intensity: 'balanced',
    focusBlur: 16,
    blur: 12,
    blurRadius: 8,
    moveMode: 'free',
    paintMode: 'paint',
    spotWidth: 3,
    spotDash: false,
    expFormat: 'png',
    expQ: 90,
    expScale: 1,
    pdfOrient: 'auto',
    sessObjs: true,
    sessEdits: true,
    loadMode: 'merge',
    ruleScope: 'page',
    blurShape: 'rect',
    blurWidth: 28,
    inkOpacity: 100,
    arrowDash: false,
    shapeRadius: 3,
    imageRadius: 0,
    anonEmail: true,
    anonPhone: true,
    anonIban: true,
    anonImg: true,
    stickyColor: '#facc15',
    stickyInk: '#111111',
    stickySize: 16,
    stickyBold: false,
    stickyItalic: false,
    stickyAlign: 'left',
    arrowKind: 'classic',
    headSize: 100,
    blurMode: 'blur',
    blurColor: '#111111',
    expMode: 'visible',
    expFrame: false,
    snap: true,
    autosave: true,
  };
  const group = {
    draw: 'color thick inkOpacity',
    paint: 'color paintMode',
    eraser: 'eraser',
    select: 'snap',
    text: 'textColor hilite textSize',
    addtext: 'textColor hilite textSize textBg t_bold t_italic t_underline t_strike',
    arrow: 'color thick inkOpacity arrowDash arrowKind headSize',
    shape: 'shapeKind fill stroke strokeW shapeRadius inkOpacity',
    spot: 'spotColor spotWidth spotDash focus intensity focusBlur',
    emoji: 'emoji emojiSize',
    anonymize: 'anonEmail anonPhone anonIban anonImg',
    blurElement: 'blur blurRadius blurWidth blurShape blurMode blurColor',
    move: 'moveMode',
    image: 'imageRadius',
    sticky: 'stickyColor stickyInk stickySize stickyBold stickyItalic stickyAlign',
    exportPng: 'expMode expFrame expFormat expQ expScale',
    exportPdf: 'pdfOrient',
    rules: 'ruleScope',
    saveSession: 'sessObjs sessEdits',
    loadSession: 'loadMode',
  };
  const ranges = {
    thick: [1, 40],
    eraser: [6, 80],
    textSize: [8, 96],
    strokeW: [1, 20],
    emojiSize: [16, 200],
    focusBlur: [0, 40],
    blur: [2, 60],
    blurRadius: [0, 60],
    spotWidth: [1, 10],
    expQ: [40, 100],
    blurWidth: [6, 140],
    inkOpacity: [10, 100],
    shapeRadius: [0, 40],
    imageRadius: [0, 50],
    stickySize: [10, 42],
    headSize: [50, 200],
  };
  const choices = {
    arrowKind: Object.keys(V.arrows),
    blurShape: Object.keys(V.masks),
    shapeKind: [...V.byId.keys()],
    textBg: ['none', '#ffffff', '#111111'],
    intensity: ['light', 'medium', 'strong', 'soft', 'balanced', 'deep'],
    stickyAlign: ['left', 'center', 'right'],
    blurMode: ['blur', 'frost', 'solid'],
    moveMode: ['free', 'flow'],
    paintMode: ['paint', 'clear'],
    expMode: ['visible', 'full', 'element', 'region'],
    expFormat: ['png', 'jpeg', 'webp'],
    expScale: [1, 0.5, 0.25],
    pdfOrient: ['auto', 'portrait', 'landscape'],
    loadMode: ['merge', 'replace'],
    ruleScope: ['site', 'page'],
  };
  function sanitize(input) {
    const out = {};
    for (const [key, v] of Object.entries(input || {})) {
      if (!Object.hasOwn(defaults, key)) continue;
      const def = defaults[key];
      if (Object.hasOwn(choices, key)) {
        if (choices[key].includes(v)) out[key] = v;
      } else if (typeof def === 'boolean') {
        if (typeof v === 'boolean') out[key] = v;
      } else if (ranges[key]) {
        if (Number.isFinite(v)) out[key] = Math.max(ranges[key][0], Math.min(ranges[key][1], Math.round(v)));
      } else if (key === 'emoji') {
        if (typeof v === 'string' && v.length <= 24) out[key] = v;
      } else if (
        (v === null && ['fill', 'stroke', 'hilite'].includes(key)) ||
        (typeof v === 'string' && /^#[a-f0-9]{6}$/i.test(v))
      )
        out[key] = v;
    }
    return out;
  }
  function preferences(p = {}) {
    const order = {};
    for (const k of ['tools', 'advanced', 'lab', 'actions', 'library'])
      if (Array.isArray(p?.order?.[k]))
        order[k] = [...new Set(p.order[k].filter((x) => typeof x === 'string'))].slice(0, 80);
    return {
      theme: p?.theme === 'light' ? 'light' : 'dark',
      view: ['compact', 'grid', 'list'].includes(p?.view) ? p.view : 'compact',
      paletteWidth: +p?.paletteWidth > 0 ? Math.min(1200, Math.max(158, Math.round(+p.paletteWidth))) : 0,
      tileSize: Math.min(54, Math.max(28, Math.round(+p?.tileSize) || 36)),
      dockSide: p?.dockSide === 'left' ? 'left' : 'right',
      dockWidth: Math.max(260, Math.min(420, Math.round(+p?.dockWidth) || 300)),
      density: p?.density === 'compact' ? 'compact' : 'comfortable',
      order: Object.keys(order).length ? order : null,
      opts: { ...defaults, ...sanitize(p?.opts) },
    };
  }
  // Only the initiating surface owns a modal. A failed save leaves that modal open.
  function confirmExit(parent, theme, finish, title = 'Stop editing?') {
    if (parent.querySelector('.mx-exit')) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'mx-exit';
    dialog.setAttribute('aria-label', title);
    const dark = theme !== 'light';
    dialog.style.cssText =
      'position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(340px,94vw);padding:20px;pointer-events:auto;border:1px solid ' +
      (dark ? '#384448' : '#dcdde3') +
      ';border-radius:14px;background:' +
      (dark ? '#151d21' : '#fff') +
      ';color:' +
      (dark ? '#f7f8fc' : '#171821') +
      ';font:13px/1.5 system-ui,sans-serif;box-shadow:0 16px 50px #0004';
    const heading = document.createElement('strong');
    heading.style.fontSize = '17px';
    heading.textContent = title;
    const prompt = document.createElement('p');
    prompt.textContent =
      'Both options remove the edits from this page. Save a local backup of your tool settings, annotations and supported page edits to reopen later. Saved notes and library items stay on this device.';
    const status = document.createElement('div');
    status.setAttribute('role', 'alert');
    dialog.append(heading, prompt, status);
    let busy = false;
    const dismiss = () => {
      if (dialog.open && dialog.close) dialog.close();
      dialog.remove();
    };
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      if (!busy) dismiss();
    });
    dialog.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape' && !busy) {
        e.preventDefault();
        dismiss();
      }
    });
    for (const [choice, label] of [
      ['save', 'Save backup & exit'],
      ['discard', 'Leave without saving'],
      ['cancel', 'Cancel'],
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.choice = choice;
      b.textContent = label;
      b.style.cssText =
        'display:block;width:100%;height:36px;border:0;margin:7px 0 0;border-radius:7px;cursor:pointer;font:600 13px system-ui;background:' +
        (choice === 'save' ? '#08755f' : choice === 'cancel' ? 'transparent' : '#88889824') +
        ';color:' +
        (choice === 'save' ? 'white' : 'inherit');
      b.onclick = async () => {
        if (busy) return;
        if (choice === 'cancel') return dismiss();
        busy = true;
        status.textContent = choice === 'save' ? 'Saving locally…' : 'Closing…';
        try {
          const r = await finish(choice);
          if (!r?.ok) throw new Error(r?.error || 'The editor did not respond. Please try again.');
          dismiss();
        } catch (e) {
          busy = false;
          status.textContent = e.message;
        }
      };
      dialog.append(b);
    }
    parent.append(dialog);
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
    dialog.lastChild.focus();
  }
  // Local contour artwork, shared by the launcher, tour, dashboard and editor.
  function ribbon() {
    let paths = '';
    for (let i = 0; i < 36; i++) {
      const f = i / 35;
      paths += `<path stroke="hsl(${164 + 66 * f} 86% ${67 + 6 * f}%)" d="M-10 ${86 - 20 * f} C54 ${136 - 55 * f} 62 ${-49 + 148 * f} 128 ${44 + 44 * f} S201 ${-52 + 132 * f} 263 ${36 - 65 * f}"/>`;
    }
    return `<svg aria-hidden="true" class="mx-ribbon" viewBox="0 0 250 110" preserveAspectRatio="none" fill="none" stroke-width=".95">${paths}</svg>`;
  }
  window.MorphixWorkspace = { ribbon, defaults, group, ranges, choices, sanitize, preferences, confirmExit };
})();
