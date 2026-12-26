# Morphix Studio v0.1.0 — Release notes

**26 December 2026 · Floating toolbar update · Development build**

Morphix Studio now lets you move between a docked side panel and a floating toolbar without losing your active tool, edit history or folded sections. This update keeps the extension at **v0.1.0** and adds no new permissions.

## What’s new in the Float build

- **Switch layouts directly.** Choose **Compact**, **List** or **Grid** in the side panel. Select **Float** to move the tools onto the page. Use **Dock to side panel** beside the dotted grip to return to your previous layout.
- **Wrap tools as you move.** Drag the grip toward the right edge to stack icons into rows. Move it left to spread them into a single row when space allows.
- **Resize with the mouse or keyboard.** Drag the mint lower-right corner sideways to change width or vertically to scale icons. Double-click the corner to reset. With the grip or corner focused, use the arrow keys to move or resize. Press Enter on the corner to reset.
- **Fold sections independently.** Collapse Tools, Advanced, Lab, Actions or Library using section headings or toolbar chevrons. Compact shows buttons for reopening hidden groups. Dock, shortcuts, Stop editing and Close Studio remain available even when all five groups are folded.

## Other improvements included in this build

- **Editor and dashboard.** The redesigned popup, side panel and full-page dashboard share a graphite and mint theme. Compact adds tool search, quick access and session activity. The dashboard brings together editor defaults, layouts, site controls and saved work.
- **Selection and recovery.** Fixed dragging with **Select & move**. Page reset can now be undone, and more tools offer a reset to defaults. Use **Layout mover** to reposition elements that belong to the website.
- **Annotations.** Search 125 vector designs, including 20 shaded 3D illustrations. Choose from 12 arrow styles and 16 privacy masks. Sticky pads support typed, formatted text.
- **Exiting safely.** Both **Stop editing** and **Close Studio** offer **Save backup & exit**, **Leave without saving** and **Cancel**. A failed backup leaves the editor open. A successful backup stores settings and supported edits locally. Reopen the original page and choose **Import session** to restore them.

## Compatibility and verification

- Requires Chrome 122 or later. Chrome controls the native panel width through its divider. The mint corner resizes the tools inside the panel.
- If Chrome cannot open its native panel, Morphix docks the editor beside the page. Compact sizing is saved locally. Floating position and size apply to the current page.
- All 26 automated tests passed. Chromium checks covered dragging, wrapping, resizing, folding and re-docking. Native Chrome side-panel calls were simulated during testing.

## Install or update

Extract `Morphix-Studio-Float-v0.1.0-Extension.zip`. Open `chrome://extensions`, enable **Developer mode**, select **Load unpacked** and choose the folder containing `manifest.json`.

If you updated the files in an existing unpacked installation, click **Reload** on the Morphix Studio card and refresh your editing tabs. Open a regular website and select **Start editing**.
