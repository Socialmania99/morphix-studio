# Guide

Install the extension, try your first edit and learn how to save your work.

## Install

1. Download `Morphix-Studio-Float-v0.1.0-Extension.zip` from the [download page](install.html) and unzip it (or clone the repository and use its `extension/` folder).
2. Open `chrome://extensions` and switch on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Pin Morphix from the puzzle-piece menu so the icon is always visible.

**Requirements:** Chrome 122 or newer. Incognito windows are not supported. Running JavaScript snippets from the Workbench needs Chrome 135+ with *Allow user scripts* enabled for Morphix (Details page); the DevTools → Morphix panel works on any version.

## Your first edit

1. Open any website and click the Morphix icon, then **Start editing** (or press `Alt+Shift+M`).
2. Chrome opens the side panel. Use Find a tool in Compact mode or hover over an icon for its name.
3. Press `H`, click a block — it disappears. Press `Ctrl+Z` — it comes back.
4. Press `B`, drag on the page to draw, then `Esc` to finish.
5. Press `Y` to open the history and jump to any step.

The first time you install, the **Quick start** tour opens automatically; you can reopen it from the popup or the Studio menu.

## The panel

- **Layouts** — choose Compact, Grid or List. The compact toolbar wraps on narrow displays. Hover over icons for their names. Set your default in Dashboard → Overview.
- **Light / dark:** one click on the sun / moon button. Your choice is remembered everywhere.
- **Tool options** — open a tool to adjust settings or reset its defaults. Use Undo and Redo for page changes.
- **Position** — use Chrome’s divider for the outer panel. Click **Float** in any side layout. Drag the dotted grip toward the right edge to wrap the tools into rows. Move left to expand the toolbar. Drag the mint corner sideways to set the width, or vertically to scale the icons. Double-click the corner to reset.
- **Fold sections** — click a heading in List or Grid or a chevron in Float. In Compact, select a hidden group by name to bring it back. Folding all groups keeps the exit and dock controls available.
- **Resize compact tools** — drag the mint lower-right corner under the icons. Move sideways to set grid width or vertically to change button size. Double-click to reset. Arrow keys resize the focused handle and Enter resets it. Workspace layouts also stores these settings.
- **Side panel** — Start editing requests Chrome’s native panel. If unavailable, the editor docks beside the page. Use the dock icon beside the grip to return to your previous panel layout.
- **Command palette:** press `Ctrl+K` with Studio open to search and run any tool or action.
- **Tool order:** Dashboard → Workspace layouts → Tool order lets you shuffle, sort A–Z or arrange items by hand.
- **Stop editing** and **Close Studio** ask before ending the session. Cancel keeps the editor open. Save backup & exit keeps a local copy of your settings, layout, annotations and supported page edits. Leave without saving skips this backup and clears the recovery draft. Both exit choices remove tracked edits from the page.
- **Restore** — return to the original page and open Import session. You can download individual backups in Dashboard → Saved work. Existing preferences, saved items and site notes survive exit.
- Use the controls inside Morphix for the prompt. Closing Chrome’s native panel can hide the panel while leaving the session active. Save before navigating. Script effects, cookies and structural page changes may persist or fall outside a backup.

## Editing tools

| Tool | Key | Tips |
|---|---|---|
| Freehand brush | `B` | Colour, width, opacity. “Clear all drawings” removes every stroke. |
| Color fill | `G` | Switch to *Clear fill* to remove a background. |
| Live text | `T` | Click a text block, select words, then bold / italic / colour / marker. |
| Layer manager | `L` | Top row is the front. Reorder with the arrows. |
| Select & move | `V` | See below. |
| Hide block | `H` | *Show hidden blocks* brings them all back. |
| Focus highlight | `S` | Ring an element; turn on *Dim the rest* to blur everything else. |
| Emoji stickers | `J` | Search by group; size slider. |
| Stroke eraser | `E` | Rubbing cuts strokes at the eraser edge. |
| Style editor | `C` | Edit colour, size, outline, spacing, opacity of any element. |
| Arrow marker | `A` | Pick one of 12 styles and drag. Reposition the square end handles to aim. |
| Text overlay | `N` | Click to place, type, click elsewhere to confirm. |
| Vector shapes | `U` | Search 125 designs by name or keyword, or filter by category. Select a shape and drag to draw. Hold `Shift` for equal sides. |

### Select & move

Things you add become objects. Click one to select it: a floating toolbar appears with **colour, rotate, duplicate, bring to front, delete** (and *crop* for pictures). Drag the square handles to resize; drag the arrow’s end squares to re-aim it.

- `Ctrl`+click adds to the selection; drag on empty space to **lasso** several objects.
- Hold `Alt` while dragging to switch off **snapping**; the red guides show when edges and centres line up.
- Arrow keys nudge by 1 px (`Shift` = 10 px). `Ctrl+C / X / V / D` copy, cut, paste and duplicate. `Del` deletes.
- The tool card has opacity and angle sliders, plus crop and rounding for pictures.

## Advanced tools

- **Privacy shield (`Q`)** — tick e-mails, phone numbers, bank & card numbers and profile pictures, press **Apply**. Untick a category and apply again to lift just that blur. Names are not detected; use Privacy blur for those.
- **Privacy blur (`F`)** — choose from 16 masks including freehand brush. Adjust the effect or use an opaque cover. Inspect any exported image before sharing.
- **Image studio (`I`)** — drag a picture onto the drop zone, paste a link, or press `Ctrl+V`. Click an image already on the page to replace it. Added pictures can be cropped from their toolbar.
- **Layout mover (`M`)** — *Free* moves a block without touching the rest of the page; *In the page* reorders it among its siblings, with a green marker where it will land. Eight handles: corners scale everything (text and images), edges stretch one side. Arrows nudge, `Ctrl`+arrows resize.
- **Quick notes (`O`)** are stored per site. Enter and format text in **Sticky pad (`K`)** and place it on the page. Double-click with Select & move to edit it. Save a session to keep it.

## The Lab

Open any Lab tool from the panel, or press `Ctrl+K`. Most open in the **Workbench**, a window you can drag and resize.

- **CSS inspector (`X`)** — click an element for its box model, the rules that match it (with struck-through overridden declarations) and computed styles. Edit a value and press `Enter`; untick to switch a declaration off.
- **DOM explorer (`Z`)** — expand the tree, search by selector or text, edit attributes, hide or delete nodes.
- **Design intelligence (`D`)** — run the audit; click a finding to jump to the element. Copy the extracted tokens as CSS variables.
- **Accessibility lab** — toggle tab-order, heading, landmark and alt-text overlays; simulate protanopia, deuteranopia, tritanopia, no colour, low vision.
- **Color picker** — *From screen* uses Chrome’s EyeDropper; *From element* reads text and background colours. Saved colours go to **Collections**.
- **Font finder** — hover text to see the font that really renders; click to save it.
- **Pixel ruler** — hover for size; click one element, then hover another to see the gaps.
- **Page lab** — freeze motion, outline every element, grayscale, clean view (hides fixed and sticky bars), column grid.
- **Performance & audit (`P`)**, **SEO & content**, **Asset collector**, **Storage inspector**, **CSS variables**, **Event listeners**, **Text swap**, **JS snippets (`W`)** and **Responsive preview (`R`)** — each has a short hint inside its window.

## Capture and export

**Actions → Export image** has four modes: *Visible*, *Full page* (scrolls and stitches — keep the tab open), *Element* (click one) and *Region* (drag). Choose PNG, JPG or WebP, quality, size and an optional browser frame. **Save as PDF** opens the print dialog.

## Sessions, kits and rules

- **Autosave** keeps your edits per page. Next visit, the panel offers **Restore** or **Discard**.
- **Export session** saves your edits in the extension or downloads a `.morphix` file. **Import session** merges it in or replaces the page’s edits. A file saved for another site must be opened on that site.
- **Style kits** store tool settings (colours, widths, fonts, blur) under a name.
- **Auto-replay rules** save hide and style edits for *this page* or the *whole site*. To replay them automatically you must allow the site in Dashboard → Security (or *Site restore* in the popup).

## Popup features

The toolbar popup has **Start editing** or **Stop editing**, **Custom appearance** (apply a saved look), **Page theme** (original, light, dark or system), an **Ad blocker** switch (54 rule collections) and **Site restore**.

## Keyboard shortcuts

| Keys | Action |
|---|---|
| `Alt+Shift+M` | Open Morphix on the current tab |
| `Ctrl+K` | Command palette |
| `B` `G` `T` `L` `V` `H` `S` `J` `E` `C` `A` `N` `U` | Tools: brush, fill, live text, layers, select, hide, focus, emoji, eraser, style, arrow, text overlay, shapes |
| `Q` `I` `F` `M` `O` `K` | Privacy shield, images, blur, layout mover, notes, sticky pad |
| `X` `Z` `D` `P` `W` `R` | CSS inspector, DOM explorer, design audit, performance, snippets, responsive |
| `Y` | Edit history |
| `Esc` | Leave the current tool |
| `Ctrl+Z` / `Ctrl+Y` | Undo / redo |
| `Ctrl+Click`, drag on empty space | Add to selection, lasso |
| `Del`, arrows, `Alt` | Delete, nudge (`Shift` = faster), no snapping |
| `Ctrl+C / X / V / D / A` | Copy, cut, paste, duplicate, select all |
| `?` | Shortcut sheet |

## Recipes

**Annotate a screenshot.** Open the page → Arrow marker and Text overlay to point things out → Export image (Full page, optional browser frame).

**Redact before sharing.** Privacy shield → Apply → Privacy blur for names and anything else → Export image.

**Check a page’s accessibility.** Design intelligence → Run audit → click each finding → Accessibility lab for tab order and colour-blindness simulation.

**Grab a brand’s colours and fonts.** Color picker → From screen; Font finder → click headings; open Collections → Copy as CSS variables.

**Compare breakpoints.** Responsive preview → choose devices → Open previews. Media queries respond as on those screens.

**Make a clean mock-up.** Text swap to replace names and prices; Page lab → Clean view; Export image with the browser frame.

## Troubleshooting

- **The panel does not appear.** Click the Morphix icon on the tab and press *Start editing*. Browser pages (`chrome://`), the Web Store and PDFs cannot be edited.
- **The side panel says “Connect to this page”.** Start from the popup, or press *Connect* and allow access to this site.
- **Full-page capture has repeated headers or gaps.** Fixed bars are hidden after the first slice; very long pages are capped at 16,000 px. Use *Clean view* first.
- **EyeDropper is missing.** Use *From element*; the EyeDropper API needs a recent Chrome.
- **Snippets will not run.** Turn on *Allow user scripts* for Morphix in `chrome://extensions` (Chrome 135+), or use DevTools → Morphix.
- **Some CSS rules are missing in the inspector.** Cross-origin stylesheets cannot be read by extensions.
- **An edit disappeared.** A site’s own scripts may re-render the element. Use Autosave’s *Restore*, or re-apply a session.
- **Still stuck?** See [Support](support.html) or open an issue.
