<div align="center">

<img src="extension/icons/icon128.png" width="96" alt="Morphix Studio logo">

# Morphix Studio

**Edit, annotate, inspect and capture any web page — privately, on your device.**

[![CI](https://github.com/Socialmania99/morphix-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/Socialmania99/morphix-studio/actions/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-0.1.0-6c63ff)
![Manifest](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4)
![License](https://img.shields.io/badge/license-MIT-green)

[Website](https://socialmania99.github.io/morphix-studio/) · [Guide](https://socialmania99.github.io/morphix-studio/guide.html) · [Docs](docs/ARCHITECTURE.md) · [Privacy](PRIVACY.md) · [Latest release](RELEASE.md) · [Changelog](CHANGELOG.md)

<img src="docs/assets/media/cover.webp" width="720" alt="Morphix Studio panel docked next to a web page">

</div>

> [Interactive demo](https://socialmania99.github.io/morphix-studio/playground.html) · [Installation](https://socialmania99.github.io/morphix-studio/install.html) · [Tool directory](https://socialmania99.github.io/morphix-studio/features.html)

## Update an existing installation

Extract the extension ZIP to the existing unpacked folder with `manifest.json` at its root. In `chrome://extensions`, click **Reload** on Morphix Studio, then refresh any tabs that had the old editor open. For the full source archive, load its `extension/` directory.

## Side panel and compact tools

1. On an ordinary website, open Morphix Studio and press **Start editing**. The editor requests Chrome’s side panel. If that is unavailable, an in-page side dock provides the same editing controls.
2. In **Compact**, drag the mint lower-right corner below the icons. Move sideways to change the grid width and vertically to adjust button size from 28 to 54 px. The icons scale with the buttons and wrap automatically. Chrome controls its own panel width via the browser divider.
3. Double-click the handle or press the adjacent reset button for automatic width and 36 px buttons. With keyboard focus on the handle, use the arrow keys to resize and Enter to reset. These choices are saved locally. The dashboard can store them as part of a layout.
4. Use **Compact**, **List** or **Grid** to change the docked layout. Choose **Float** to detach the tools. Drag the dotted grip left for a long row or right for a narrower stack. Use the mint corner to set a width and icon size. Double-click it to restore automatic sizing.
5. Click a heading in List or Grid or a chevron in Float to fold a section. Use **+ Tools** or the corresponding group name in Compact to reveal it. Folded sections follow this editing session across layouts.
6. Use **Dock to side panel** beside the grip to return to your previous layout. If Chrome cannot reopen the native panel, Morphix docks the controls inside the page. The floating position and size belong to this page.

## Editing and backups

- Choose **Start editing** in the extension popup. Compact mode wraps to fit the space available. Existing users can select it in **Dashboard → Overview → Panel layout**. Tool defaults apply to the editor when saved.
- Use **Select & move** for annotations and **Layout mover** for elements that belong to the website. Double-click a sticky pad to revise its text.
- Both **Stop editing** and **Close Studio** ask before ending the session. Choose **Cancel** to keep editing. **Save backup & exit** saves the current tool settings, layout, annotations and supported page edits locally. **Leave without saving** skips this copy and discards the current recovery draft. Both exit choices remove tracked edits from the page. Previously saved work, preferences and per-site notes are kept.
- To restore, open the original page and choose **Import session** in Morphix. You can also download a copy from **Dashboard → Saved work**. The separate settings backup contains preferences, kits and rules.
- Scripts, external site actions, browser storage changes and arbitrary DOM restructuring cannot reliably be reversed or replayed. Save before navigating. Chrome controls its own native panel close button, which can hide the panel without ending the session. Use the controls inside Morphix for the exit prompt.

## What it is

Morphix Studio is a Manifest V3 Chrome extension that turns any page into a canvas. Nothing leaves your device: there is no account, no analytics, no remote code and no servers.

| | |
|---|---|
| **Tools** | Freehand brush, Color fill, Live text, Layer manager, Select & move (lasso, snapping, clipboard), Hide block, Focus highlight, Emoji stickers, Stroke eraser, Style editor, Arrow marker, Text overlay, Vector shapes |
| **Advanced** | Privacy shield, Image studio, Privacy blur (16 masks), Layout mover, Quick notes, Sticky pad |
| **Lab** | CSS inspector, Color picker, Performance & audit, Pixel ruler, DOM explorer, Accessibility lab, Font finder, Design intelligence, Asset collector, Page lab, Event listeners, SEO & content, JS snippets, Storage inspector, CSS variables, Text swap, Collections, Responsive preview |
| **Actions & Library** | Edit history, Export image (visible / full page / element / region, PNG-JPG-WebP, browser frame), PDF, Undo / Redo, Sessions (`.morphix`), Style kits, Auto-replay rules |
| **Surfaces** | On-page dock, native side panel, toolbar popup, dashboard, DevTools panel + Elements sidebar pane, Ctrl+K command palette, Quick start tour |
| **Look** | One-click light / dark switch, three layouts (list, grid, compact), tool order you can shuffle |

## Install

**From a release (recommended)**
1. Download `Morphix-Studio-Float-v0.1.0-Extension.zip` from the [download page](https://socialmania99.github.io/morphix-studio/install.html) and unzip it.
2. Open `chrome://extensions` and switch on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Pin the extension, open any website and press **Start editing** (or `Alt+Shift+M`).

**From source**
```bash
git clone https://github.com/Socialmania99/morphix-studio.git
cd morphix-studio
# load the extension/ folder with "Load unpacked"
```

Requires Chrome 122+ (Chromium-based browsers with the Side Panel API). Running JS snippets from the Workbench needs Chrome 135+ with *Allow user scripts* switched on; the DevTools → Morphix panel runs them on any version.

## Develop

```bash
npm install        # installs jsdom for the tests
npm run verify     # package checks + 26 regression tests
npm run build:site # regenerates docs/ from tools/build_site.py
npm run package    # writes dist/Morphix-Studio-v0.1.0.zip
```

```
extension/   the Chrome extension (manifest.json, src/, icons/, rulesets/, third-party/)
docs/        GitHub Pages website, architecture, permissions, file formats, testing, releasing
tests/       assertion tests (node:test + jsdom)
tools/       package checker and website generator
brand/       original logo
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Privacy and security

Everything runs locally. Read the full [Privacy Policy](PRIVACY.md) and [Security Policy](SECURITY.md). The extension asks only for `activeTab` access by default; permanent site access is optional and per-site.

## Limitations

Stylesheets from other origins cannot be read by any extension; listeners a page adds itself cannot be listed (Morphix lets you observe events instead); closed shadow roots are invisible. Cosmetic (element-hiding) filter lists are not included; the ad blocker uses network-level rule sets only. The interface is English-only in 0.1.0.

## License

[MIT](LICENSE) for Morphix Studio. Bundled filter lists keep their own licences — see [`extension/third-party`](extension/third-party/).
