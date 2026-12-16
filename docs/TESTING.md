# Testing

```bash
npm run check   # manifest, referenced files, JS syntax, HTML references, rulesets, no eval
npm test        # 11 engine tests (node:test + jsdom)
npm run verify  # both
```

## What the automated tests cover
Docking and Close, history (undo/redo), theme and layout commands, the stroke-splitting eraser, lasso / duplicate / delete, Privacy shield (blur and lift), session round-trip and hostile-file rejection, autosave + restore, applying a saved tool order, unique shortcuts.

## What needs a real browser
jsdom has no layout, `translate`, canvas or extension APIs, so these are checked manually in Chrome:

- Layout mover drag and handles, reflow marker
- Workbench tabs, Page lab filters, vision simulation
- Capture studio (full page, element, region, browser frame), EyeDropper
- Side panel open / close, DevTools panel, Responsive simulator
- Ad blocker rule sets, Site restore

Checklist: load `extension/` unpacked → open a content-heavy site → run each Lab tool → toggle light/dark and the three layouts → Close Studio → reopen → reload and test Restore.

## Writing a test
`tests/engine.test.cjs` boots the real `panel.js` + `studio.js` in jsdom with a mocked `chrome` object. Use `boot()`, then `cmd(name, payload)` to drive the engine and `state()` to read it. Synthetic pointer events must be `composed: true` so they cross the shadow boundary.
