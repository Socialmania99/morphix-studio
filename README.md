<div align="center">

<img src="extension/icons/icon128.png" width="96" alt="Morphix Studio logo">

# Morphix Studio

**Edit, annotate, inspect and capture any web page — privately, on your device.**

[![CI](https://github.com/YOUR-USERNAME/morphix-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR-USERNAME/morphix-studio/actions/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-0.1.0-6c63ff)
![Manifest](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4)
![License](https://img.shields.io/badge/license-MIT-green)

[Website](https://YOUR-USERNAME.github.io/morphix-studio/) · [Guide](site/guide.html) · [Docs](docs/ARCHITECTURE.md) · [Privacy](PRIVACY.md) · [Changelog](CHANGELOG.md)

<img src="site/assets/img/hero_dark.webp" width="720" alt="Morphix Studio panel docked next to a web page">

</div>

> Replace `YOUR-USERNAME` in this file, in `site/assets/js/site.js` and in `tools/build_site.py` with your GitHub user or organisation name.

## What it is

Morphix Studio is a Manifest V3 Chrome extension that turns any page into a canvas. Nothing leaves your device: there is no account, no analytics, no remote code and no servers.

| | |
|---|---|
| **Tools** | Freehand brush, Color fill, Live text, Layer manager, Select & move (lasso, snapping, clipboard), Hide block, Focus highlight, Emoji stickers, Stroke eraser, Style editor, Arrow marker, Text overlay, Vector shapes |
| **Advanced** | Privacy shield, Image studio, Privacy blur (4 shapes), Layout mover, Quick notes, Sticky pad |
| **Lab** | CSS inspector, Color picker, Performance & audit, Pixel ruler, DOM explorer, Accessibility lab, Font finder, Design intelligence, Asset collector, Page lab, Event listeners, SEO & content, JS snippets, Storage inspector, CSS variables, Text swap, Collections, Responsive preview |
| **Actions & Library** | Edit history, Export image (visible / full page / element / region, PNG-JPG-WebP, browser frame), PDF, Undo / Redo, Sessions (`.morphix`), Style kits, Auto-replay rules |
| **Surfaces** | On-page dock, native side panel, toolbar popup, dashboard, DevTools panel + Elements sidebar pane, Ctrl+K command palette, Quick start tour |
| **Look** | One-click light / dark switch, three layouts (list, grid, compact), tool order you can shuffle |

## Install

**From a release (recommended)**
1. Download `Morphix-Studio-v0.1.0.zip` from the [Releases](../../releases) page and unzip it.
2. Open `chrome://extensions` and switch on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Pin the extension, open any website and press **Start editing** (or `Alt+Shift+M`).

**From source**
```bash
git clone https://github.com/YOUR-USERNAME/morphix-studio.git
cd morphix-studio
# load the extension/ folder with "Load unpacked"
```

Requires Chrome 122+ (Chromium-based browsers with the Side Panel API). Running JS snippets from the Workbench needs Chrome 135+ with *Allow user scripts* switched on; the DevTools → Morphix panel runs them on any version.

## Develop

```bash
npm install        # installs jsdom for the tests
npm run verify     # package checks + 11 engine tests
npm run build:site # regenerates site/ from tools/build_site.py
npm run package    # writes dist/Morphix-Studio-v0.1.0.zip
```

```
extension/   the Chrome extension (manifest.json, src/, icons/, rulesets/, third-party/)
site/        the website (GitHub Pages)
docs/        architecture, permissions, file formats, testing, releasing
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
