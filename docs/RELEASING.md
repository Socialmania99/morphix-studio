# Preparing a release

## Float development build

Use the first heading in [the release page](../RELEASE.md) as the GitHub title and the rest as the description. The [full notes](../RELEASE_NOTES.md) are also available offline.

- Suggested manual tag — `float-0.1.0-20261226`. Confirm that it is unused and points to the reviewed commit. Keep the manifest at 0.1.0 for this build.
- Mark this development build as a pre-release. The release kit contains the extension, offline preview, complete source, release notes and checksums.
- For a manual release, attach the five files listed under Downloads. The source ZIP includes the extension under `extension/`. The extension ZIP has `manifest.json` at its root.
- The website is served from the docs folder. See [Website setup](../WEBSITE.md) for deployment options.

## Build checks

1. Run `npm ci`, then `npm run verify` and the desktop checks in [Testing](TESTING.md).
2. Run `npm run build:site` and commit the generated pages in `docs/` with the Markdown sources.
3. Run `npm run package`. For this manual release, copy the ZIP from `dist/Morphix-Studio-v0.1.0.zip` to `Morphix-Studio-Float-v0.1.0-Extension.zip`. Regenerate checksums if you rebuild any files.

## Automated releases

The existing Release workflow runs on tags beginning with `v`. It creates a release with generated notes and attaches the extension ZIP under its default build name. The manual Float tag above keeps that workflow separate.

For a Chrome Web Store submission, use the extension ZIP and review the [permission explanations](PERMISSIONS.md) and [privacy policy](../PRIVACY.md).
