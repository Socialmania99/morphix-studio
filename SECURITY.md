# Security Policy

## Supported versions

| Version | Supported |
|---|---|
| 0.1.x | ✅ |

## Reporting a vulnerability

Please **do not** open a public issue. Use GitHub's private vulnerability reporting: *Security → Report a vulnerability* on this repository. Include the Chrome version, steps to reproduce and, if possible, a minimal page. We aim to acknowledge reports within a few days and to ship a fix as soon as practical; this is a volunteer project, so there is no guaranteed response time.

## Security model in brief

- Manifest V3; extension pages run under `script-src 'self'; object-src 'none'; base-uri 'none'`. No `eval` or `new Function` in the extension (checked by `npm run check`).
- The on-page UI lives in closed shadow roots; page-derived text is inserted with `textContent`, never as HTML. Rich text from imports goes through an allow-list sanitiser.
- Session imports are validated: object types, colours, image URLs (`data:image/*` or `https:`), CSS property names and values, and selector syntax are all allow-listed.
- Messages are accepted only from this extension; privileged actions require an extension page (not a content script).
- Access is by `activeTab`; permanent site access is optional, per site, and revocable.
- The Responsive Preview removes frame-blocking headers only for the site you approved and only for frames opened from the extension's own tab (session rule).
- JavaScript snippets run only on request, after a confirm step, via Chrome's `userScripts` API or DevTools.
- Incognito is disabled.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/PERMISSIONS.md](docs/PERMISSIONS.md).
