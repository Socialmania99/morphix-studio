# WebMorph 0.1.0 — Foundation preview
Your web. Your experience.

## Install
Extract the ZIP. Open chrome://extensions, enable Developer mode, choose Load unpacked, and select the WebMorph folder containing manifest.json. Pin the extension. Open a normal HTTPS page, open the popup, choose settings and click Apply changes. Use Reset profile or Pause everywhere to restore styling. Enable auto-apply to grant access to the current host and apply on future page loads. Settings offers JSON backup and deletion. No npm install or build is needed.

## Test
Run `node --test tests/*.cjs` with Node 22 or compatible. Run `node --check src/popup.js` (repeat for other JS files). Manual Chrome acceptance: apply dark theme on a normal article, reset, change text scale, reload after enabling auto-apply, disable auto-apply, test a second domain, pause/resume, export/import and reject invalid JSON, check browser protected pages. Verify website controls remain usable.

## Limits
Development preview, not store-ready. Themes are basic CSS palettes and may conflict with site colors; text scaling measures text-bearing elements, including fixed-pixel sizes up to 128 CSS pixels; pseudo-elements and inaccessible content remain unsupported. Reading width targets article/main elements. Only top-level HTTP(S) pages, no iframe or Shadow DOM coverage. Manual access is temporary; automatic access is per scheme/host. Site profiles saved in the popup are complete snapshots, so global defaults do not override them until reset. Resetting a site falls back to global defaults; selecting Original and neutral controls restores that site. Disabling auto-apply stops future injections but already connected pages may keep their styles until reset, pause or reload. Browser permission removal and registration reconciliation need further QA. No Element Studio yet. No claim of universal compatibility.

## Development build: Force Theme Engine
Version remains 0.1.0. Reload the extension and refresh already-open websites after updating. In Style → Appearance, choose Dark, then Adaptive surfaces or Force override, and Apply changes. Force mode uses browser user-origin important rules, recolours arbitrary containers and removes decorative backgrounds. It can change branding, icons, semantic colours and background images; reset or use adaptive mode if needed. Custom palette is optional and may have poor contrast if colours are chosen poorly. Reading focus lane dims non-hovered paragraphs within articles/main. Media brightness, word/letter spacing and quiet shadows are independent controls. No new host permissions or remote services. Chrome 106+ required for document-scoped CSS. Protected pages, closed shadow roots, embedded frames and canvas content are not universally restylable. Existing auto-apply registrations are retained; refresh after updating. Browser test attempted but timed out; real-site validation pending.

## Development revision — Contrast Guardian (v0.1.0)
Dark and dark system themes now detect bright solid backgrounds on arbitrary DOM elements and repair low contrast text using computed foreground/background colours and a 4.5:1 contrast target. The guard runs in bounded batches and rescans after DOM/class/style changes. Reset, pause or theme changes clear temporary markers. Force mode also suppresses decorative background images more broadly (including pseudo-elements); it can affect decorative icons. Adaptive mode preserves background images. Gradient/image backgrounds, opacity, overlapping layers, inaccessible frames and shadow roots are not fully modeled; marked surfaces persist until profile reapplication. Controlled Chromium fixture (mock extension messaging) passed pale notice, table of contents, dark text and dynamic insertion checks. 17 Node tests passed. Real-site and full extension acceptance remain pending.

## Repeat-apply development revision (v0.1.0)
Reuses the existing top-frame content controller before injecting scripts. Explicit Apply and Reset force removal/reinsertion of the tracked USER stylesheet even if CSS matches the session cache. Tested repeated dark/light/original/dark transitions with mocked extension messaging and serialized background requests. Full installed-extension acceptance remains pending. Refresh existing pages after updating to replace old controllers.

## Automatic restoration development revision (v0.1.0)
First Apply now requests optional access to the current scheme/host and registers a persistent document-start content script. Profiles are saved locally and loaded on subsequent navigation, refresh and browser restart. The Content tab shows restoration status and a default-on Remember changes automatically control. Declining access still permits temporary styling; explicit opt-out is retained separately from profiles. Existing registrations are upgraded on Apply. Browser API behavior is covered by mocks, not a full installed-browser test. Refresh pages after updating. Access is scheme/host-specific; new hosts or schemes require approval. Automatic injection starts early but a brief original-style flash is possible.

### Link Colour Fix (development, v0.1.0)
Explicit custom link colours override generic contrast correction, including nested link text and role=link elements. The chosen colour is preserved even when contrast is low; select a readable colour. Existing automatic restoration is unchanged.

### Inspector Dashboard development build (v0.1.0)
Reference-inspired bottom navigation, search, notices, reload, saved JSON export, auto-inject, font override, visual media hiding, contrast booster and current-document diagnostics. Network counts use Resource Timing (limited buffer and cross-origin transfer visibility); SEO checks are five basic document checks, not a search-engine ranking. No cloud sync, external traffic estimates, arbitrary script execution or request blocking. Media hiding does not stop downloads/audio. Existing settings migrate via normalization; contrast correction defaults on.

## Audit build (v0.1.0)
See docs/AUDIT_REPORT.md for findings, fixes, executed tests and remaining limits. Custom palette works in Original mode by choosing a light/dark base from the selected background. Auto-inject opt-out retains previously granted site access for cleanup; revoke manually in Chrome settings if desired.

Latest development revision: Five-tab audit. See docs/FIVE_TAB_AUDIT.md. Version remains 0.1.0.

### Advanced compatibility update
The version remains 0.1.0. Optional all-site automation is available under Scripts; choose Global defaults and Force override to apply a global theme to authorized sites. See `docs/QUALITY_AUDIT.md` for test coverage, limitations and recovery instructions.

### Development update — Popup size fix
Explicit 420 × 580 CSS pixel popup sizing, independent main scrolling, and intrinsic size regression test. Version remains 0.1.0. See docs/POPUP_SIZE_FIX.md.

### Development update — Font Library & Gradient Studio
Version stays 0.1.0. Style → Typography includes 180 named local font families and four defaults, search, and a sample preview. WebMorph does not ship or download font files: unavailable fonts fall back to a generic family. Style → Appearance includes an optional two-stop page background gradient, independent colour selection, wheel and keyboard-accessible HSV sliders, presets, HEX entry, angle and preview. Set a compatible website theme or custom text colour for readability. Force mode clears major layout surfaces to reveal the page background; opaque cards, shadow components and embedded content may retain their own backgrounds. Contrast estimate uses the two colour stops, not the entire composited page. Save with Apply changes. Profiles and JSON backups preserve both gradient and font settings. No new permissions. See docs/FONT_GRADIENT.md for tests and limitations.

## Blocking & colour bars development build
In Style > Appearance, gradient colours now use horizontal hue, saturation and brightness bars. Settings > Ad & tracker blocking (also linked from Network) provides optional local DNR blocking, domain imports, trusted sites, optional navigation blocking, and simple cosmetic filtering. Blocking is off by default and independent of appearance pause. See third-party notices for provenance and license information. New permission: declarativeNetRequest.

## Minimal popup and settings dashboard
Open WebMorph to toggle customization or ad blocking, select a quick theme, reload, or open the settings dashboard. The dashboard targets the website from which it was opened. Select a different accessible tab or Global settings only. Detailed controls are organized into eight categories. Blocking preferences are independent of appearance and persist across browser sessions.
