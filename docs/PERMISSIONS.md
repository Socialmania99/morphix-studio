# Permissions explained

| Permission | Why it is needed | When it is used |
|---|---|---|
| `activeTab` | Temporary access to the tab you invoke Morphix on | Popup → Start editing, side panel, screenshots |
| `scripting` | Inject the engine; insert / remove website-theme CSS | On your action |
| `storage` | Save preferences, kits, rules, sessions, notes | Local only |
| `sidePanel` | Native side panel UI | When you open it |
| `declarativeNetRequest` | Ad & tracker rule sets (static, bundled) and the simulator's session rule | When you switch the blocker on, or open the simulator |
| `userScripts` | Run JavaScript snippets you wrote, in the page | Only after you press Run twice (confirm) |
| optional host access (`http://*/*`, `https://*/*`) | Per-site permanent access for Site restore, Auto-replay rules, and framing a site in the simulator | Only if you grant it, one site at a time; revocable in Dashboard → Security |

Other manifest features: `devtools_page` (adds a Morphix panel and an Elements sidebar pane), `incognito: not_allowed`.

Morphix requests **no** `tabs`, `history`, `cookies`, `webRequest`, `debugger` or `downloads` permission.
