# Font Library & Gradient Studio — v0.1.0 development

## Implementation
- 180 allowlisted local font family names plus Original, System sans, Serif and Monospace. Search is case-insensitive; defaults and the selected family remain visible. Font preview and generated CSS use a generic fallback. No font files bundled or remotely fetched; exact availability depends on installed fonts.
- Optional two-stop linear gradient applies to the document root. Body and primary reading surfaces become transparent; Force mode also clears major layout regions. Individual cards/controls and embedded content may cover the background. Shadow components retain their normal palette rather than receiving a duplicate page gradient.
- Colour wheel, hue/saturation/brightness sliders, native colour controls, two stop buttons, presets, validated HEX, reset and angle controls. The gradient preview is local to the popup; Apply changes saves and applies it to the authorized page. Contrast message estimates text contrast at the stops; complex backgrounds and intermediate colours are not certified.
- Existing storage schema remains version 1; new fields are optional, normalized and allowlisted. Old backups remain valid. Manifest version remains 0.1.0. No new permissions or runtime network dependency.

## Verification
- Node unit suite: 33 passed (including three new font/gradient tests).
- Chromium fixture: font-gradient-browser.py exercises 184 choices, search, font preview, gradient stop editing, angle, save and scope restoration, wheel, presets, brightness, reset, layout and actual CSS rendering/removal.
- Chrome APIs are mocked in popup fixtures; native installed extension and cross-site visual coverage remain unverified. Font availability varies by device. No guarantee of readability for arbitrary colour combinations.
