(() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    LABELS = ['Welcome', 'Workspace', 'Tools', 'Access', 'Launch'];
  let step = 0,
    prefs = { view: 'compact', theme: 'dark', dockSide: 'right', density: 'comfortable' },
    blocking = false,
    finished = false;
  const el = (t, a = {}, ...k) => {
    const n = document.createElement(t);
    for (const [x, v] of Object.entries(a)) {
      if (x === 'class') n.className = v;
      else if (x.startsWith('on')) n.addEventListener(x.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(x, v === true ? '' : v);
    }
    n.append(...k.flat().filter((c) => c != null));
    return n;
  };
  const save = () => chrome.storage.local.set({ 'morphix:prefs': prefs });
  const applyTheme = () => {
    document.documentElement.dataset.theme = prefs.theme === 'light' ? 'light' : 'dark';
  };
  function choices(name, opts, key, after) {
    const box = el('div', { class: 'choices', role: 'group', 'aria-label': name });
    opts.forEach(([v, t]) =>
      box.append(
        el(
          'button',
          {
            type: 'button',
            'aria-pressed': String(prefs[key] === v),
            onclick: async () => {
              prefs[key] = v;
              await save();
              applyTheme();
              if (after) after();
              draw();
            },
          },
          t
        )
      )
    );
    return [el('p', { class: 'group' }, name), box];
  }
  document.querySelector('header').insertAdjacentHTML('beforeend', window.MorphixWorkspace.ribbon());
  const STEPS = [
    {
      t: 'Set up Morphix Studio',
      d: 'Morphix Studio lets you edit, annotate and personalize any website — privately, on your device. This short tour sets up your workspace.',
      c: () =>
        el(
          'ul',
          { class: 'plain' },
          el('li', {}, 'Edit text, hide elements, draw, add arrows, shapes and emoji.'),
          el('li', {}, 'Inspect styles, browse the DOM and audit design and performance.'),
          el('li', {}, 'Nothing is uploaded: no account, no analytics.')
        ),
    },
    {
      t: 'Choose your workspace',
      d: 'You can change these any time in the dashboard under Settings and Workspace layouts.',
      c: () => [
        ...choices(
          'Theme',
          [
            ['dark', 'Dark'],
            ['light', 'Light'],
          ],
          'theme'
        ),
        ...choices(
          'Layout',
          [
            ['compact', 'Compact'],
            ['list', 'List'],
            ['grid', 'Grid'],
          ],
          'view'
        ),
        ...choices(
          'In-page dock side',
          [
            ['right', 'Right'],
            ['left', 'Left'],
          ],
          'dockSide'
        ),
        ...choices(
          'Density',
          [
            ['comfortable', 'Comfortable'],
            ['compact', 'Compact'],
          ],
          'density'
        ),
      ],
    },
    {
      t: 'Your first edit',
      d: 'Open any website, press Start editing in the toolbar popup, then choose a tool in the side panel. Drag the corner below the icons to change their size. Press Esc to finish a tool.',
      c: () =>
        el(
          'ul',
          { class: 'keys' },
          ...[
            ['Hide block', 'H'],
            ['Live text', 'T'],
            ['Freehand brush', 'B'],
            ['Focus highlight', 'S'],
            ['Design intelligence', 'D'],
            ['CSS inspector', 'X'],
            ['Undo / redo', 'Ctrl+Z / Y'],
            ['Shortcut sheet', '?'],
          ].map(([n, k]) => el('li', {}, el('span', {}, n), el('kbd', {}, k)))
        ),
    },
    {
      t: 'You stay in control',
      d: 'Morphix only runs on a page when you open it there. Optionally, turn on ad and tracker protection now — it uses Chrome’s built-in rules and never sees what you browse.',
      c: () => [
        ...[
          el('p', { class: 'group' }, 'Ad & tracker protection'),
          el(
            'div',
            { class: 'choices', role: 'group', 'aria-label': 'Ad and tracker protection' },
            [
              [false, 'Keep off'],
              [true, 'Turn on'],
            ].map(([v, t]) =>
              el(
                'button',
                { type: 'button', 'aria-pressed': String(blocking === v), onclick: () => setBlocking(v) },
                t
              )
            )
          ),
        ],
        el(
          'ul',
          { class: 'plain' },
          el('li', {}, 'Saved rules replay automatically only on sites you allow in Settings → Security.'),
          el('li', {}, 'Incognito windows are never touched.')
        ),
      ],
    },
    {
      t: 'You’re ready',
      d: 'Your website settings have not been changed.',
      c: () =>
        el(
          'p',
          {},
          el(
            'a',
            {
              href: '#',
              onclick: (e) => {
                e.preventDefault();
                chrome.runtime.openOptionsPage();
              },
            },
            'Open settings dashboard'
          )
        ),
    },
  ];
  async function setBlocking(v) {
    try {
      const b = await chrome.runtime.sendMessage({ mx: 'blockGet' });
      const r = await chrome.runtime.sendMessage({ mx: 'blockSet', enabled: v, lists: b.lists });
      if (!r?.ok) throw new Error(r?.error);
      blocking = v;
      $('status').textContent = v ? 'Protection is on.' : 'Protection is off.';
    } catch (e) {
      $('status').textContent = e.message || 'Could not change protection.';
    }
    draw();
  }
  function draw() {
    const s = finished ? STEPS[STEPS.length - 1] : STEPS[step],
      nav = $('steps');
    nav.textContent = '';
    LABELS.forEach((l, i) =>
      nav.append(
        el('button', {
          type: 'button',
          'aria-label': `Step ${i + 1}: ${l}`,
          'aria-current': i === step ? 'step' : false,
          onclick: () => {
            finished = false;
            step = i;
            $('status').textContent = '';
            draw();
          },
        })
      )
    );
    $('eyebrow').textContent = `${step + 1} / ${STEPS.length} · ${LABELS[step].toUpperCase()}`;
    $('heading').textContent = s.t;
    $('description').textContent = s.d;
    const c = $('content');
    c.textContent = '';
    const out = s.c();
    (Array.isArray(out) ? out : [out]).forEach((n) => c.append(n));
    const last = finished || step === STEPS.length - 1;
    $('back').disabled = step === 0 && !finished;
    $('back').hidden = false;
    $('skip').hidden = last;
    $('next').hidden = last;
    $('close-tour').hidden = !last;
    $('next').textContent = step === STEPS.length - 2 ? 'Finish' : 'Continue';
  }
  const done = (msg) => {
    chrome.storage.local.set({ 'morphix:onboarding': { done: true, at: new Date().toISOString() } });
    if (msg) $('status').textContent = msg;
  };
  $('next').onclick = () => {
    $('status').textContent = '';
    if (step < STEPS.length - 1) step++;
    if (step === STEPS.length - 1) done('Setup saved. You can close this tab and open Morphix on a website.');
    draw();
    $('heading').focus();
  };
  $('back').onclick = () => {
    $('status').textContent = '';
    if (finished) finished = false;
    else if (step > 0) step--;
    draw();
  };
  $('skip').onclick = () => {
    finished = true;
    done('Tour skipped. You can reopen Quick start anytime.');
    draw();
    $('heading').focus();
  };
  $('close-tour').onclick = () => {
    chrome.tabs
      .getCurrent()
      .then((t) => t && chrome.tabs.remove(t.id))
      .catch(() => window.close());
  };
  Promise.all([
    chrome.storage.local.get('morphix:prefs'),
    chrome.runtime.sendMessage({ mx: 'blockGet' }).catch(() => null),
  ]).then(([r, b]) => {
    Object.assign(prefs, r['morphix:prefs'] || {});
    blocking = !!b?.enabled;
    applyTheme();
    draw();
  });
  draw();
})();
