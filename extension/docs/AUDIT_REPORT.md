# WebMorph v0.1.0 — Development audit

Source: Search Contrast Fix ZIP. Version and manifest permissions unchanged.

## Findings and corrections
- Text scale: previous root-only CSS ignored fixed-pixel text. Now measure text-bearing elements before applying user-origin font rules; include nested and dynamically inserted text; restore markers on reset. Base sizes above 128px, pseudo-elements and shadow/iframe text remain unsupported. Scans are debounced and batched, but large-page performance needs benchmarking.
- Custom palette in Original theme previously generated no palette CSS. Now chooses a light/dark palette according to selected background luminance.
- Contrast booster off now omits contrast marker CSS; observer can attach to Document at document_start before the root exists. Observe character data changes too.
- Auto-inject off previously revoked site permission before existing CSS could be cleaned up. Now unregisters future injections while keeping granted permission; UI explains revocation in Chrome. Connected tabs can retain effects until reset/pause/reload.
- Pause/resume explicitly refreshes the current supported tab, rather than relying exclusively on storage-change listeners.
- Status reflects a disabled profile. UI theme toggle respects the effective system theme on first click; site card colors adapt to system dark mode and have explicit readable labels.
- Clarified visual-only media hiding and global defaults vs site overrides.

## Executed verification
Original Node suite: 23/23 pass. Updated Node suite: 26/26 pass. JS syntax checks. Four controlled Chromium scripts: inspector (mock APIs), contrast (mock messaging), link colors (mock messaging), audit (mock messaging; fixed pixel, nested, dynamic text and repeat scale/reset). Native installed extension startup attempt: service worker not observed within six seconds in headless Chromium 144; no native end-to-end pass claimed.

## Remaining issues and limits
Full installed Chrome popup, real host permission prompts, restart and refresh persistence, browser back-forward cache, simultaneous popup writes, permission revocation reconciliation, complex gradients and layered opacity, Shadow DOM, iframes, canvas and website compatibility need further verification. Original site profile snapshots override global defaults; reset site falls back to global. Reading width only targets semantic main/article regions. Focus lane is hover based. Media hiding is visual only. Network diagnostics reflect Resource Timing only, not traffic or request blocking. SEO is a basic five-check indicator. Custom links are preserved even if contrast is poor. No cloud sync or arbitrary scripts. Element Studio not implemented. No universal compatibility or production readiness claim.
