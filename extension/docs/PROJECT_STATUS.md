# Product specification and status
WebMorph is a local-first Manifest V3 website personalization engine. No backend, accounts, cloud, remote executable resources, external APIs or analytics. Target premium minimal interface, global/site/element customization, safe reversal, narrow permissions and verified milestones.

Phase 0: initial scope defined; competitor research outstanding. Phase 1: preliminary modular architecture. Phase 2–3: foundation and initial core implemented; browser acceptance pending. Phase 4: Element Studio (selection, stable selectors, preview, history) pending. Phase 5: compatibility diagnostics, responsive profiles, theme studio, accessibility improvements, shortcuts pending. Phase 6–10: security review, full QA, UI polish, store preparation and maintenance pending.

Architecture: popup/options UI -> storage and scripting API -> content script -> generated allowlisted CSS. Service worker initializes state. Dynamic content scripts registered only after optional host consent. Storage schema version 1: global preferences, site snapshots, pause flag. No arbitrary imported CSS or JS. Future work: partial overrides, profile migration, rule conflict detection, robust color adaptation, concurrent storage updates, permission reconciliation and browser integration tests.

Acceptance: actual Chrome installation, application and reset, persistence, permissions, accessibility, performance and regression checks. Do not mark complete before actual execution.

## 0.1.0 inspector UI
Three keyboard-accessible tabs, collapsible sections, compact switches, persistent apply/reset footer, shared theme styling. Existing engine retained. Chrome acceptance testing pending.

## Development version policy

Keep the extension at v0.1.0 throughout development. Track revisions in the changelog; increment only with user approval.

## Development revision — Force Theme Engine (v0.1.0)
- Higher-priority USER origin CSS injected and removed via scripting API, document-scoped and serialized.
- Adaptive surfaces and optional force override; custom palette, reading focus lane, media brightness, letter/word spacing, quiet shadows.
- 14 automated Node tests including mocked stylesheet lifecycle; JavaScript syntax checked. Chromium end-to-end attempt timed out. Live testing pending. No claim of feature exclusivity or universal compatibility.

## Development revision — Contrast Guardian (v0.1.0)
Computed solid-background detection, alpha compositing and contrast repair for dark mode; dynamic DOM observation, cleanup on reset and pause. 17 Node tests passed, controlled Chromium fixture passed (mocked messaging, not full extension integration). Actual reported website URL not supplied; exact-site verification pending.

## Repeat-apply revision
17 Node tests passed, including expanded background replacement assertions. Controlled Chromium contrast and repeated-refresh fixture passed. Full installed Chrome test pending. Version remains 0.1.0.

## Automatic restoration
First Apply requests optional site access and registers persistent document-start injection. Added 3 mocked registration tests; 20 total Node tests passed. Installed Chrome acceptance pending. Version unchanged.

### Link Colour Fix (development, v0.1.0)
Explicit custom link colours override generic contrast correction, including nested link text and role=link elements. The chosen colour is preserved even when contrast is low; select a readable colour. Existing automatic restoration is unchanged.

## Inspector Dashboard build
Version remains 0.1.0. Added local diagnostics, five-tab inspector, search, notices, export and reading controls. Chrome live acceptance pending. Cloud sync and external metrics deliberately excluded.

### Search visibility patch
Explicit theme-aware foreground and background for search input and results; section shortcuts, empty-state feedback and Escape dismissal. Version remains 0.1.0. Unit tests and mocked Chromium inspector tests passed, including light/dark search contrast checks.

## Audit revision
See AUDIT_REPORT.md. 26 Node tests and four controlled Chromium fixture scripts passed; native extension startup timed out. Version 0.1.0 retained.

## Advanced Compatibility & Quality Audit (v0.1.0)
Added optional all-sites automatic registration, same-origin frame handling, shadow component styling and reversible inline conflict correction, document-keyed CSS tracking, rollback, scope drafts, numeric input validation, UI spacing and contrast improvements. Native extension acceptance is still pending. See QUALITY_AUDIT.md.

## Packaged filter collections development build
Version remains 0.1.0. Packaged selectable network block/allow collections, recommended selection, trusted exceptions and rollback. Native browser network interception remains unverified. See third-party notices for provenance and license information.

## Minimal popup and categorized dashboard
Version 0.1.0 unchanged. Quick site customization, theme, global ad blocker, reload, dashboard shortcut; eight dashboard categories, explicit target tab, neutral filter labels, worker-serialized blocker transactions.
