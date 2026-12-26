# Morphix Studio v0.1.0 — Floating toolbar and resizable side panel

**Development preview · 26 December 2026 · Chrome 122+ · Manifest V3**

Switch from the side panel to a floating toolbar without losing your active tool, folded sections or edit history. Drag the dotted grip toward the right edge to wrap the icons into rows, or move left to spread them out. Select **Dock to side panel** to return to your previous layout.

## What changed

- **Choose a layout in one click.** Start in the side panel and switch between Compact, List, Grid and Float. The Compact view includes tool search, shortcuts and session activity.
- **Resize with the mouse or keyboard.** Drag the mint corner sideways to change width or vertically to scale the icons. Double-click to reset. With the handle focused, use the arrow keys to resize and Enter to reset.
- **Fold individual sections.** Tools, Advanced, Lab, Actions and Library can collapse independently. Help, Stop editing, Close Studio and the dock control remain accessible when every group is folded in Float.
- **Find settings faster.** The redesigned dashboard groups editor defaults, layouts, site controls and saved work. The popup, editor and dashboard share a graphite and mint theme.

## Editing and recovery

- Fixed dragging in **Select & move** for annotations. Use **Layout mover** to reposition existing webpage elements.
- Added undo for page reset and more controls for restoring tool defaults.
- Search 125 vector designs, including 20 shaded 3D illustrations. Choose from 12 arrow styles and 16 privacy masks. Sticky pads support formatted text.
- **Stop editing** and **Close Studio** now offer **Save backup & exit**, **Leave without saving** and **Cancel**. If saving fails, the editor stays open. To restore a backup, reopen the original page and choose **Import session**.

## Downloads

| File | Use |
| --- | --- |
| `Morphix-Studio-Float-v0.1.0-Extension.zip` | Install or update the Chrome extension |
| `Morphix-Studio-Float-Preview.html` | Try the interface offline with demo data |
| `Morphix-Studio-v0.1.0-Release-Source.zip` | Get the full project, tests, website and GitHub workflows |
| `Morphix-Studio-v0.1.0-Release-Notes.md` | Read the detailed release notes offline |
| `SHA256SUMS.txt` | Verify the four downloads |

## Install or update

1. Extract the **Extension** ZIP into a folder you plan to keep.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`.
4. Open a regular website, click Morphix Studio and choose **Start editing**.

**Already using an unpacked build?** Save any active edits first. Replace the files in the existing extension folder, click **Reload** on its Chrome extensions card and refresh the tabs you were editing.

## Compatibility and testing

The extension remains at **v0.1.0** with no new permissions. Chrome controls the outer side panel width. Use the mint corner for the tools inside it. If the native panel cannot open, Morphix docks inside the page. Floating position and size apply to the current page.

All **26 automated tests passed**. Chromium checks covered wrapping, resizing, folding and docking. Native Chrome side-panel calls were simulated. The offline preview uses sample content and cannot perform browser-only actions.
