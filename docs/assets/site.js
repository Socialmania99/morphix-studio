'use strict';
(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const hamb = $('.hamb'),
    nav = $('#nav'),
    resources = $('.drop');
  function menu(on) {
    nav.classList.toggle('show', on);
    hamb.setAttribute('aria-expanded', String(on));
    if (!on) resources.open = false;
  }
  hamb.onclick = () => menu(!nav.classList.contains('show'));
  document.addEventListener('click', (e) => {
    if (!resources.contains(e.target)) resources.open = false;
    if (!e.target.closest('header')) menu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (resources.open) {
      resources.open = false;
      resources.querySelector('summary').focus();
    } else if (nav.classList.contains('show')) {
      menu(false);
      hamb.focus();
    }
  });
  const input = $('#filter');
  if (input) {
    const chips = all('[data-filter]'),
      entries = all('[data-group]'),
      noun = $('.shapes') ? 'shapes' : 'tools';
    const terms = entries.map((n) => [n.dataset.terms, n.dataset.group, n.textContent].join(' ').toLowerCase());
    let selected = '';
    function update() {
      const q = input.value.trim().toLowerCase().split(/\s+/);
      let count = 0;
      entries.forEach((n, i) => {
        n.hidden = !!((selected && selected !== n.dataset.group) || !q.every((w) => terms[i].includes(w)));
        if (!n.hidden) count++;
      });
      chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === selected)));
      $('#count').textContent = count + ' ' + (count === 1 ? noun.slice(0, -1) : noun);
      $('#empty').hidden = !!count;
    }
    chips.forEach(
      (b) =>
        (b.onclick = () => {
          selected = b.dataset.filter;
          update();
        })
    );
    input.oninput = update;
    $('#empty button').onclick = () => {
      input.value = selected = '';
      update();
      input.focus();
    };
    update();
  }
  const cb = $('.clip');
  if (cb)
    cb.onclick = async () => {
      try {
        await navigator.clipboard.writeText(cb.dataset.copy);
        cb.firstChild.nodeValue = 'Copied ';
        setTimeout(() => (cb.firstChild.nodeValue = cb.dataset.copy + ' '), 1800);
      } catch {
        const r = document.createRange();
        r.selectNodeContents(cb);
        const s = getSelection();
        s.removeAllRanges();
        s.addRange(r);
        $('#copy-status').textContent = 'The address is selected. Press Ctrl+C or ⌘C to copy.';
      }
    };
  const anchors = all('.paper aside a[href^="#"]');
  if (anchors.length) {
    function highlight() {
      let hit = anchors
        .filter((a) => document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top < 150)
        .pop();
      anchors.forEach((a) => a.classList.toggle('active', a === hit));
    }
    window.addEventListener('scroll', highlight, { passive: true });
    highlight();
  }
  if (!$('.edit')) return;
  const text = $('#sampleText'),
    edit = $('.edit'),
    scene = $('.example'),
    box = $('.selection'),
    undo = $('[data-act=undo]'),
    redo = $('[data-act=redo]');
  const initial = {
    title: true,
    art: true,
    details: true,
    text: 'Form in\nmotion.',
    ink: '#12151e',
    paper: '#e9effd',
    typeface: 'DM Sans',
    weight: 'Bold',
    italic: false,
    size: 72,
    align: 'left',
    blur: 0,
    hue: 0,
    x: 0,
    y: 0,
  };
  let s = { ...initial },
    past = [],
    future = [],
    mode = 'type';
  function render() {
    if (text.innerText !== s.text) text.textContent = s.text;
    scene.style.setProperty('--paper', s.paper);
    scene.style.setProperty('--ink', s.ink);
    Object.assign(text.style, {
      fontFamily: s.typeface === 'DM Sans' ? 'DM, sans-serif' : s.typeface,
      fontWeight: s.weight === 'Bold' ? 700 : 400,
      fontStyle: s.typeface === 'Lora' || s.italic ? 'italic' : 'normal',
      fontSize: s.size / 7.5 + 'cqw',
      textAlign: s.align,
    });
    $('.copyblock').style.left = 7 + s.x + '%';
    $('.copyblock').style.top = 27 + s.y + '%';
    $('.art').style.filter = 'hue-rotate(' + s.hue + 'deg) blur(' + s.blur + 'px)';
    box.hidden = !s.title;
    $('.art').hidden = !s.art;
    all('.fakebar,.film,.subtext,.meta').forEach((n) => (n.hidden = !s.details));
    $('#typeface').value = s.typeface;
    $('#weight').value = s.weight;
    $('#size').value = s.size;
    all('[data-key]').forEach((n) => (n.value = s[n.dataset.key]));
    all('[data-layer]').forEach((n) => (n.checked = s[n.dataset.layer]));
    all('[data-align]').forEach((b) => b.setAttribute('aria-pressed', String(s.align === b.dataset.align)));
    all('[data-color]').forEach((b) =>
      b.setAttribute('aria-pressed', String(s[b.parentElement.dataset.paint] === b.dataset.color))
    );
    $('[data-act=italic]').setAttribute('aria-pressed', String(s.italic));
    undo.disabled = !past.length;
    redo.disabled = !future.length;
  }
  function snapshot() {
    past.push({ ...s });
    if (past.length > 80) past.shift();
    future = [];
  }
  function update(patch) {
    snapshot();
    Object.assign(s, patch);
    render();
  }
  function travel(from, to) {
    if (from.length) {
      to.push({ ...s });
      s = from.pop();
      render();
    }
  }
  undo.onclick = () => travel(past, future);
  redo.onclick = () => travel(future, past);
  $('[data-act=reset]').onclick = () => update({ ...initial });
  $('[data-act=dock]').onclick = (e) =>
    e.currentTarget.setAttribute('aria-pressed', String(edit.classList.toggle('floating')));
  function tool(key) {
    mode = key;
    edit.dataset.active = key;
    text.contentEditable = key === 'select' ? 'false' : 'plaintext-only';
    all('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === key)));
    all('[data-well]').forEach((b) => (b.hidden = b.dataset.well !== key));
    if ((key === 'select' || key === 'type') && !s.title) update({ title: true });
    if (key === 'blur' && !s.blur) update({ blur: 7, art: true });
  }
  all('[data-tool]').forEach((b) => (b.onclick = () => tool(b.dataset.tool)));
  all('[data-color]').forEach(
    (b) => (b.onclick = () => update({ [b.parentElement.dataset.paint]: b.dataset.color }))
  );
  all('[data-size]').forEach(
    (b) => (b.onclick = () => update({ size: Math.max(32, Math.min(96, s.size + Number(b.dataset.size))) }))
  );
  all('[data-align]').forEach((b) => (b.onclick = () => update({ align: b.dataset.align })));
  $('[data-act=italic]').onclick = () => update({ italic: !s.italic });
  all('.well select').forEach((n) => (n.onchange = () => update({ [n.id]: n.value })));
  all('[data-layer]').forEach((n) => (n.onchange = () => update({ [n.dataset.layer]: n.checked })));
  all('[data-key]').forEach((n) => {
    let changing = false;
    n.oninput = () => {
      if (!changing) snapshot();
      changing = true;
      s[n.dataset.key] = Number(n.value);
      render();
    };
    n.onchange = n.onblur = () => (changing = false);
  });
  let typing = false;
  text.onfocus = () => {
    if (mode !== 'type' && mode !== 'select') tool('type');
  };
  text.oninput = () => {
    if (!typing) snapshot();
    typing = true;
    const next = text.innerText;
    s.text = next.slice(0, 100);
    if (next.length > 100) text.textContent = s.text;
    undo.disabled = false;
    redo.disabled = true;
  };
  text.onblur = () => {
    typing = false;
    if (!s.text.trim()) {
      s.text = initial.text;
      render();
    }
  };
  text.onkeydown = (e) => {
    if (e.key === 'Escape') text.blur();
    if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      typing = false;
      if (e.shiftKey || e.key.toLowerCase() === 'y') redo.click();
      else undo.click();
    }
  };
  box.addEventListener('pointerdown', (e) => {
    if (mode !== 'select' || e.button !== 0) return;
    e.preventDefault();
    box.setPointerCapture(e.pointerId);
    const start = { ...s },
      r = scene.getBoundingClientRect();
    let moving = false;
    box.onpointermove = (v) => {
      if (v.pointerId !== e.pointerId) return;
      if (!moving) snapshot();
      moving = true;
      s.x = Math.min(37, Math.max(-5, start.x + (100 * (v.clientX - e.clientX)) / r.width));
      s.y = Math.min(13, Math.max(-13, start.y + (100 * (v.clientY - e.clientY)) / r.height));
      render();
    };
    box.onlostpointercapture = () => (box.onpointermove = null);
  });
  render();
  tool('type');
})();
