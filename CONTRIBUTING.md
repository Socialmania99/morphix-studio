# Contributing

Version 0.1.0 is the first completed build. Version changes require maintainer approval. Record contributions in the changelog. Preserve the local-first architecture, least necessary permissions, reversible style changes, existing stored profiles, and third-party licensing notices. Do not include real user backup files or secrets.

Run `node --test extension/tests/*.test.cjs` and `python scripts/validate.py` before proposing changes. For UI changes, test light/dark appearances, keyboard navigation, narrow viewport, long website names and text-size bounds. Use controlled fixtures and native Chrome testing separately. Document known limitations and never report a test as passed unless it ran.

Website: edit the plain HTML/CSS/JS in `docs/`; use relative links so the site works under a GitHub Pages project path. Do not include remote analytics or unlicensed assets. Keep the privacy policy synchronized with actual data handling.

Public release is gated by `RELEASE_CHECKLIST.md`. Do not publish third-party filter files until source and licensing obligations are resolved.
