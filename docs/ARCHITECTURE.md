# Architecture

Morphix Studio is a Manifest V3 extension written in plain JavaScript. There is no bundler: the files in `extension/src` are what Chrome runs.

## Modules

| File | Runs in | Role |
|---|---|---|
| `background.js` | service worker | Injects the engine on user action, screenshot capture, ad-blocker rulesets, website theme CSS, snippet runner (`userScripts`), simulator header rule, side-panel close |
| `studio.js` | page (isolated world) | The engine: history, overlay objects, selection, tools, layout mover, sessions, autosave, docking |
| `vectors.js` | editor and extension pages | Local SVG designs, arrow paths, mask geometry and search terms |
| `workspace.js` | editor and extension pages | Validated preferences, reset groups and exit confirmation |
| `panel.js` | page dock + side panel | Shared UI: items, option cards, layouts (list / grid / compact), theme, tool order |
| `bench.js`, `bench-more.js`, `bench-lab.js` | page | The Workbench window and its tabs |
| `lab.js` | page | Colour picker, font finder, pixel ruler, Page lab, capture studio, command palette |
| `core.js` | worker, page | Website theme engine used by the popup and by auto-replay |
| `autorun.js` | page (opt-in sites) | Replays saved rules and theme profiles on sites you allowed |
| `popup.*`, `sidepanel.*`, `options.*`, `welcome.*`, `sim.*`, `devtools.*`, `devpanel.*` | extension pages | Toolbar popup, side panel, dashboard, tour, responsive simulator, DevTools panel |

## Injection model

Nothing runs on a page by default. When you press **Start editing**, the background worker calls `chrome.scripting.executeScript` with: `vectors.js`, `workspace.js`, `panel.js`, `studio.js`, `devices.js`, `bench.js`, `bench-more.js`, `lab.js`, `bench-lab.js`. Re-injecting only shows the existing dock (`window.__morphix.show()`).

The engine creates three hosts, each with a **closed shadow root**: the dock (`#morphix-studio-dock`), the object layer (`#morphix-studio-layer`) and the Workbench (`#morphix-studio-bench`). Page code cannot reach into them, and page CSS cannot restyle them.

## Side panel and layout state

Popup activation requests the native panel in the same event turn as injection. The editor supplies a side dock until the native panel connects through its tab-specific port. Disconnecting the port while editing restores the dock. Explicit floating mode is temporary. The native panel’s outer size stays under browser control.

Compact mode uses a responsive grid. The corner handle captures a pointer and previews the width and button size locally. On release the `paletteSize` command validates and stores `paletteWidth` (0 for automatic fit) and `tileSize` (28–54 px) in `morphix:prefs`. Arrow keys and dashboard layouts use the same values.

## Engine essentials

- **History:** tracked changes go through `act(label, redo, undo)` or `rec(...)`. `grouped()` merges several into one step.
- **Overlay objects:** drawings, shapes, arrows, text, emoji, stickers, images and blur areas are `Obj` instances positioned in document coordinates inside the layer. Selection, handles, the floating toolbar, lasso and snapping live in `studio.js`.
- **Page edits:** inline styles are applied with `!important` through `setProps()`, tracked per element so they can be saved into sessions and rules as selector paths.
- **Docking:** the page is reflowed with a class on `<html>` that reserves the panel width; fixed and sticky elements under the panel are shifted.
- **Command registry:** `api.cmds` lets modules (e.g. `lab.js`) register commands that the panel calls through the same `cmd(name, payload)` channel.

## Ending a session

The page engine manages the session. The popup, dock and side panel share the same exit choices. Saving must finish before cleanup. A failed save or cancellation leaves editing active. Successful exit clears the recovery draft, rolls back tracked changes, releases editor input and requests panel closure through the worker. When Chrome hides its panel directly, the page dock can resume the session.

## Messaging

All messages carry `mx: '<type>'`. The service worker accepts them only if `sender.id` is this extension; privileged types additionally require an **extension page** as sender (URL under this extension’s `src/`, including dashboard tabs).

| Type | From | Purpose |
|---|---|---|
| `inject` | popup, side panel, DevTools panel | Inject the engine into a tab |
| `capture` | page | `captureVisibleTab` for the sender's tab |
| `closePanel` | page | Close the side panel when Studio closes |
| `runSnippet` | page | Run a user snippet via `userScripts` |
| `simulate`, `simAllow` | page / simulator | Open the simulator; add a session rule for the approved host |
| `blockGet`, `blockSet` | extension pages | Ad-blocker rulesets |
| `siteGet`, `siteSet`, `siteRestore` | popup, dashboard | Website theme and site restore |
| `state` (broadcast) | page → side panel | Engine state snapshots |
| `cmd`, `state`, `show` | side panel → page | Drive the engine in the active tab |

## Storage keys (`chrome.storage.local`)

`morphix:prefs`, `morphix:kits`, `morphix:rules`, `morphix:sessions`, `morphix:snippets`, `morphix:audits`, `morphix:collect`, `morphix:layouts`, `morphix:blocking`, `morphix:state`, `morphix:onboarding`, `morphix:notes:<origin>`, `morphix:auto:<url>`. Session storage: `css:<tabId>`.

## Security notes

See [PERMISSIONS.md](PERMISSIONS.md) and [../SECURITY.md](../SECURITY.md). Highlights: strict extension-page CSP, closed shadow roots, `textContent` for page-derived strings, allow-list validation for every import, no `eval`.
