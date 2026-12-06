# WebMorph v0.1.0 — Minimal Development Edition
Your web. Your experience.

## Installation
Extract the ZIP, open chrome://extensions, enable Developer mode, and Load unpacked the WebMorph folder containing manifest.json. For an existing install, replace the files, reload the extension and refresh websites. Chrome 122 or newer is required. No build step or account is required.

## Home popup
A 360 CSS-pixel-wide popup contains the current website, appearance switch, quick theme, global ad blocker, reload and a settings dashboard shortcut. The blocker uses saved filter choices (recommended collections on first enable). Switching off removes active network rules but retains selections. Refresh affected pages after changes. Appearance pause and ad blocking are independent.

## Settings dashboard
Eight categories: Profiles & reading, Appearance & fonts, Accessibility & automation, Network, Analytics, Ad blocking, Backup & profiles, Privacy & about. Open the dashboard from the website you want to customize; the target selector displays accessible tabs and a Global settings only option. Chrome site permissions are required for persistent customization. Use Apply changes, Reset profile, or the independent blocking settings action. All preferences are local. The dashboard offers 184 font choices (local installed fonts and fallbacks, not bundled fonts), gradients, custom colours, adaptive/force styling, reading controls, diagnostics, backups and packaged network rule collections. Font and gradient options remain available under Appearance & fonts.

## Limitations
This is a development build, not store-ready. No external API, account or backend is used. Ad blocking is not universal and may affect page functionality; trusted-site exclusions and the master switch are available. Cosmetic hiding requires optional site access. Chrome-protected pages cannot be customized. Website-specific profiles take precedence over global defaults. Embedded content, complex gradients and Shadow DOM coverage are limited. Network and SEO diagnostics are local measurements, not visitor counts. Native installed-extension testing is outstanding; browser fixtures mock Chrome APIs. The package retains original rule identifiers and third-party attribution/license material for compatibility and legal compliance. Corresponding source and filter-list license requirements must be resolved before public distribution.

## Tests
Run `node --test tests/*.test.cjs`. Controlled browser fixtures are `tests/*-browser.py` and require Python Playwright and Chromium. See docs/MINIMAL_DASHBOARD.md for this build's verification and docs/DEVELOPMENT_HISTORY.md for earlier milestones. Version stays 0.1.0 until release is approved.

## Dashboard font controls
Use A− / A+ in the dashboard header to change its interface text size. The separate Website text size controls in Profiles & reading adjust the selected website; click Apply changes.
