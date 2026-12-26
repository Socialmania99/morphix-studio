# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/) and the project uses [Semantic Versioning](https://semver.org/).

[View the Float release and installation guide](RELEASE.md)

## Floating toolbar and layout controls — 2026-12-26

- Added direct Compact, List, Grid and Float controls. Dock restores the last side layout.
- The floating toolbar wraps as you move it. Drag the lower-right corner to adjust width and icon size. Use the arrow keys on either handle for keyboard access.
- Tools, Advanced, Lab, Actions and Library can fold independently. The current tool, folded groups and history stay with the page while switching layouts.
- Kept the extension at version 0.1.0 with the same permissions.

## Side panel redesign — 2026-12-26

- Start editing opens the native side panel. The in-page editor docks at the side by default. A floating toolbar remains available from the popup.
- Drag the compact tool grid by its corner, use the keyboard or adjust it in Workspace layouts. Resize settings persist locally.
- Added tool search, session activity and quick access to the compact layout.
- Redesigned the popup, dashboard, panels, Workbench, simulator, DevTools pane, setup tour and page controls with a consistent graphite and mint interface.
- Retained version 0.1.0, original logo and existing permissions.

## Development update — 2026-12-26

- Added a shared save, discard and cancel prompt to Stop editing and Close Studio. A storage failure keeps the editor open.
- Fixed selection and drag handling. Added reversible page reset, tool defaults and more undo controls.
- Added a searchable library of 125 vector designs including 20 shaded 3D illustrations, 12 arrow styles, 16 privacy masks and formatted sticky text.
- Added a compact toolbar that wraps in narrow panels and a full-page dashboard for editor defaults, site controls and saved work.
- Updated packaging, CI, the guide and regression coverage. The extension version remains 0.1.0 and permissions are unchanged.

## [0.1.0] — 2026-12-11

First public release.

### Editing
- Freehand brush, Color fill, Live text, Layer manager, Select & move, Hide block, Focus highlight, Emoji stickers, Stroke eraser, Style editor, Arrow marker, Text overlay, Vector shapes.
- Objects stay selected with a floating toolbar (colour, rotate, duplicate, to front, delete), square handles, arrow end handles; lasso select, snapping guides, nudge, copy / cut / paste / duplicate, opacity and angle, picture crop.
- The eraser cuts strokes at the eraser edge instead of deleting them. Every change is one undoable history step.

### Advanced
- Privacy shield (per-category blur that can be lifted), Privacy blur (rectangle, circle, triangle, brush), Image studio, Layout mover (Free / In the page, eight handles), Quick notes, Sticky pad.

### Lab
- CSS inspector, DOM explorer, CSS variables, Event listeners, Performance & audit, Design intelligence, JS snippets, Responsive preview.
- Color picker (EyeDropper), Font finder, Pixel ruler, Accessibility lab (tab order, headings, landmarks, alt text, colour-blindness and low-vision simulation), Asset collector, Page lab (freeze motion, outline, grayscale, clean view, column grid), SEO & content, Storage inspector, Text swap, Collections.
- Ctrl+K command palette.

### Capture and library
- Export image: visible area, full page, element or region; PNG / JPG / WebP; optional browser frame; PDF via print.
- Sessions (`.morphix`) saved in the extension or as a file; style kits; auto-replay rules; per-page autosave with restore.

### Surfaces
- On-page docked panel, native side panel, toolbar popup (website customization, website theme, ad blocker, site restore), dashboard, DevTools panel and Elements sidebar pane, Quick start tour.
- One-click light / dark theme; list, grid and compact layouts; tool order editor.
- Ad and tracker blocking with 54 bundled rule collections (declarativeNetRequest).

### Notes
- Chrome 122+. Incognito is disabled. English only.
