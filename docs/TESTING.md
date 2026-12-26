# Testing

```bash
npm run check   # manifest, referenced files, JS syntax, HTML references, rulesets, no eval
npm test        # 26 regression tests (node:test + jsdom)
npm run verify  # both
```

## What the automated tests cover
Docking and Close, history (undo/redo), theme and layout commands, the stroke-splitting eraser, lasso / duplicate / delete, Privacy shield (blur and lift), session round-trip and hostile-file rejection, autosave + restore, applying a saved tool order, unique shortcuts.

Regression tests also cover dragging, reversible clear, library filtering, rendering and importing each design, formatted sticky input, failed saves, popup state and panel close messaging. Chrome API calls are mocked.

Compact panel tests also cover immediate side panel launch during popup activation, pointer sizing, keyboard adjustment, saved size, reset, search, and switching from floating mode back to the dock.

## Desktop Chrome acceptance checks

1. Load the unpacked package. Open the page editor, draw two shapes, drag one and verify undo and redo. Try the same in the narrow native side panel.
2. Type a sticky note and select Close Studio. Cancel must keep the note editable. Choose Save backup & exit and confirm the side panel closes and the page is restored.
3. Reopen on the same site, import the saved session and verify the note and settings. Use Stop editing in the popup and leave without saving. No extra backup should appear.
4. Close the panel with Chrome’s own button during editing. Confirm the page dock can end the session and that normal page shortcuts work afterward.

5. Resize the Chrome panel by its divider. In Compact mode drag the mint corner horizontally and vertically. Reopen to check persistence, then reset to automatic fit. Try the same at 125% zoom.
6. Choose List and activate Hide block. Click Float and move the grip across a wide window. Check that the tools wrap near the right edge and expand again on the left. Drag the lower-right handle in both directions. Double-click it to reset.
7. Dock, fold all five sections and float again. Check that the toolbar retains five expand controls, help, stop, close and dock. Reopen Tools, draw a shape and re-dock. Confirm the selected layout and remaining collapsed sections. Check the Compact reveal buttons, the tool filter and the keyboard controls.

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
