# Releasing

1. Update `extension/manifest.json` `version`, `package.json` `version`, `CHANGELOG.md`, and the version strings in `extension/src/panel.js` and `extension/src/popup.html`.
2. `npm run verify` and the manual checklist in [TESTING.md](TESTING.md).
3. `npm run build:site` and commit the regenerated `site/`.
4. Tag and push: `git tag v0.1.0 && git push origin v0.1.0`.
5. The **Release** workflow zips `extension/` and attaches `Morphix-Studio-vX.Y.Z.zip` to a GitHub release.
6. To publish on the Chrome Web Store, upload that zip in the developer dashboard, link the website's Privacy Policy page, and describe each permission using [PERMISSIONS.md](PERMISSIONS.md).

GitHub Pages deploys `site/` automatically from `main` (Settings → Pages → Source: GitHub Actions).
