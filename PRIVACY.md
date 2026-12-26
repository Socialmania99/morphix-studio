# Privacy Policy — Morphix Studio

**Effective date:** 11 December 2026 · **Applies to:** version 0.1.0

Morphix Studio ("Morphix", "the extension") is a browser extension for editing, annotating, inspecting and capturing web pages. It is built to work **entirely on your device**.

## Summary

- We do **not** collect, transmit, sell or share personal data. The extension has no server, no account system, no analytics, no advertising and no remote code.
- Everything Morphix remembers is stored locally in your browser (`chrome.storage`) and can be erased at any time.
- Morphix only acts on a page when you open it there. Permanent access to a site is optional and per-site.

## What the extension can see

When you start Morphix on a page it can read and change that page's DOM, styles and text in your tab, so that its tools work. Some tools show data that already lives in your browser — for example the **Storage inspector** lists the page's `localStorage`, `sessionStorage` and non-HttpOnly cookies; the **Performance & audit** tool reads timing entries; the **Asset collector** lists the images and fonts a page uses. This information stays in the page you are viewing and in the tool window. It is not saved or sent anywhere unless you copy it yourself.

## What is stored on your device

| Data | Why | Where |
|---|---|---|
| Preferences (theme, layout, panel side, tool settings, tool order) | Remember your setup | `chrome.storage.local` |
| Style kits, auto-replay rules, saved sessions, snippets | Features you create | `chrome.storage.local` |
| Autosave of your edits for a page | Offer to restore them on your next visit. Stored under the page's address (origin, path and query). | `chrome.storage.local` |
| Quick notes (per site), audit score summaries (per hostname), Collections (colours, fonts with the hostname they came from) | Features you use | `chrome.storage.local` |
| Website customization profiles and ad-blocker settings | Popup controls | `chrome.storage.local` |
| Temporary theme CSS for open tabs | Undo a theme when you change it | `chrome.storage.session` (cleared when the browser closes) |

Exit backups stay in local extension storage until removed. They may include the full page address, text, images, settings and supported page changes. Review any exported file before sharing. Leaving without saving removes the current recovery draft and keeps previously saved items and preferences.

Page addresses may contain personal information in their query string. Autosave keys include the query string; they are stored only on your device and you can discard or erase them (Dashboard → Settings → Erase local data).

## Network activity

Morphix itself sends **nothing** to any server. Requests that happen are ones you trigger:

- **Responsive Preview** loads the website you choose in frames, so that site receives the same requests as any visit. After you grant that site's permission, Morphix removes its frame-blocking headers for frames opened from the simulator tab; this rule is session-only.
- **Image studio → image link** loads the `https://` image address you paste.
- **Asset collector** may display thumbnails of images already used by the page.
- **Ad & tracker protection** uses rule sets packaged inside the extension; no lists are downloaded.

## Screenshots and files

Screenshots are produced by the browser on your request (`captureVisibleTab`) and saved as a file download. Morphix does not keep a copy. `.morphix` session files, backups and snippet files are written only when you export them.

## Permissions

`activeTab`, `scripting`, `storage`, `sidePanel`, `declarativeNetRequest`, `userScripts`, and optional access to websites you choose. Each is explained in [docs/PERMISSIONS.md](docs/PERMISSIONS.md). `userScripts` is used only to run JavaScript snippets that you wrote or imported, after you confirm.

## Third parties

Morphix bundles open filter lists (see `extension/third-party/`) under their own licences. No data is shared with their authors.

## Your choices

Remove any item in the dashboard, use **Erase local data**, or uninstall the extension — all data stored by Morphix is then deleted by the browser.

## Children

Morphix is a general-purpose tool and does not knowingly collect information from anyone.

## Changes

Updates to this policy are published with the release that changes behaviour and recorded in the [changelog](CHANGELOG.md). If you distribute a modified build, update this policy to match it.

## Contact

Open an issue on the project's GitHub repository.
