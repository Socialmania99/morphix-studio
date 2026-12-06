# WebMorph
**Your web. Your experience.**

Local-first Chrome Manifest V3 website personalization, reading comfort, and optional ad/tracker blocking.

**Version:** 0.1.0 — first completed build; not yet a public store release. Chrome 122+.

## What is included
- `extension/`: current Dashboard Font Controls build, including Manifest V3 source, rulesets, tests and original licensing notices.
- `docs/`: original responsive, dependency-free GitHub Pages website, interactive playground, user guides, privacy policy, changelog, developer docs and licenses.
- `scripts/`: project validation and ZIP packaging.
- `.github/`: CI and issue templates.

## Run the extension locally
1. Open `chrome://extensions` in Chrome 122+.
2. Enable Developer mode, click Load unpacked, and select `extension/`.
3. Open a supported website. Use the minimal popup or open the dashboard. Grant optional website permissions only when needed.
4. To update an existing unpacked install, export profiles, replace files in the same directory, reload the extension and refresh the page.

## Preview the website
```sh
python -m http.server 8000 --directory docs
```
Visit http://localhost:8000. The playground only styles its own sample page. No external service or Webflow account is required.

## Test and package
```sh
node --test extension/tests/*.test.cjs
python scripts/validate.py
python scripts/package.py
```
Browser fixtures use Python Playwright and Chromium (`/usr/bin/chromium`); see `extension/tests/`. Native Chrome integration and real network blocking are still acceptance-test gates. `scripts/package.py` creates a private review ZIP, not a public release.

## Publish to GitHub
The repository is [Socialmania99/webmorph](https://github.com/Socialmania99/webmorph), initialized with a README. See [setup instructions](GITHUB_SETUP.md). Keep extension files private until redistribution clearance. After clearing the redistribution obligations, publish GitHub Pages from `main` → `/docs`. The website-only archive may be hosted separately before extension source clearance. Do not replace the user's existing profile/Pages repository.

## Documentation
[User guides](docs/guides.html) · [Privacy policy](docs/privacy.html) · [Developer documentation](docs/developer.html) · [Changelog](CHANGELOG.md) · [Release checklist](RELEASE_CHECKLIST.md) · [Security](SECURITY.md)

## License and release status
Third-party network-filter collections and the accompanying original notices are retained in `extension/third-party/`. No blanket license for all files is assumed. Confirm corresponding source for the compiled rules and all filter-list redistribution obligations before public publication. See [Licenses](docs/licenses.html). The WebMorph site is an original implementation informed by a general modern light SaaS design direction, not a redistributed Webflow template.
