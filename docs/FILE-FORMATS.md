# File formats

## Session (`.morphix`)

JSON, UTF-8. Produced by *Export session*, consumed by *Import session*.

```json
{
  "format": "morphix-session",
  "v": 1,
  "url": "https://example.com/page",
  "saved": "2026-12-11T10:00:00.000Z",
  "objects": [
    { "type": "arrow", "x": 120, "y": 340, "w": 228, "h": 98, "rot": 0, "op": 1,
      "data": { "x1": 14, "y1": 84, "x2": 214, "y2": 14, "color": "#ef4444", "thick": 4, "dash": false } }
  ],
  "edits": [
    { "path": "#title", "props": { "color": "#22c55e", "font-size": "40px" }, "html": "Optional sanitised inner HTML" }
  ]
}
```

- `objects[].type`: `draw`, `shape`, `arrow`, `text`, `emoji`, `sticky`, `image`, `blur`.
- Coordinates are document pixels. `op` is opacity 0.05–1.
- `edits[].path` is a CSS selector built from ids and `:nth-of-type`; `props` may only use allow-listed CSS properties (colour, size, spacing, display, opacity, translate, rotate, zoom, custom properties…).
- On import: images must be `data:image/(png|jpeg|gif|webp)` or `https:`; colours are pattern-checked; text HTML is sanitised; counts are capped (500 objects, 2000 edits, 5 MB).
- A session saved for another **origin** is refused.

## Exit backups

The exit dialog stores a version 1 session in `morphix:sessions` with optional `settings` and `layout` fields. Older sessions without those fields remain supported. Use the original page for the best selector matches. A missing or different origin prevents restoration. History, script effects, cookies and arbitrary structural changes are outside the session format. Dashboard → Saved work downloads individual sessions.

## Backup (`morphix-backup.json`)

`{ "format": "morphix-backup", "v": 1, "data": { "morphix:prefs": …, "morphix:kits": …, "morphix:rules": … } }`

## Snippets (`morphix-snippets.json`)

`{ "format": "morphix-snippets", "v": 1, "snippets": [ { "name": "…", "code": "…" } ] }` — max 50 snippets, 20,000 characters each.
