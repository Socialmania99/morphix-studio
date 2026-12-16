# Contributing to Morphix Studio

Thanks for helping! This project is small on purpose: plain JavaScript, no build step for the extension, and no runtime dependencies.

## Getting set up

```bash
git clone https://github.com/YOUR-USERNAME/morphix-studio.git && cd morphix-studio
npm install
npm run verify
```
Load `extension/` in Chrome (`chrome://extensions` → Developer mode → Load unpacked) and reload the extension after changes.

## Ground rules

1. **Privacy first.** No network calls, analytics, remote code or new data collection. Anything new that stores data must be documented in `PRIVACY.md`.
2. **No `eval`, no `innerHTML` with page-derived text.** Use `textContent` or the helpers in `panel.js` / `bench.js`.
3. **Every change is undoable** when it edits a page: route it through `act()` / `rec()` in `studio.js`.
4. **Validate imports.** Anything read from a file or the page must be allow-listed.
5. **Accessible by default:** keyboard reachable, labelled, visible focus, respects reduced motion.
6. Keep the extension free of build tooling; keep dev tooling in `tools/` and `tests/`.

## Pull requests

- One topic per PR; describe the user-visible change and how you tested it.
- Add or update a test in `tests/engine.test.cjs` for engine changes.
- Run `npm run verify` and make sure it passes.
- Update `CHANGELOG.md` under *Unreleased*.
- If you change what the extension stores or requests, update `PRIVACY.md`, `docs/PERMISSIONS.md` and the website pages (`tools/build_site.py`).

## Reporting bugs and ideas

Use the issue templates. For security problems, see [SECURITY.md](SECURITY.md).

## Code of conduct

Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md).
