# Contributing to WebMorph

Thank you for helping improve WebMorph. Contributions that improve reliability, accessibility, privacy, compatibility and usability are welcome.

## How to contribute

1. Check existing issues before reporting a problem or suggesting a feature.
2. Fork the repository and create a focused branch.
3. Make the change and include relevant tests and documentation.
4. Submit a pull request explaining the change, its purpose and verification results.

## Contribution guidelines

- Preserve local-first processing, minimal permissions and reversible customization.
- Maintain compatibility with saved profiles and existing settings.
- Use clear naming, accessible controls and consistent interface styling.
- Avoid unnecessary dependencies, remote executable code and tracking services.
- Preserve third-party copyright notices and comply with applicable licenses.
- Do not commit personal backups, credentials or sensitive browsing information.
- Record user-facing changes in CHANGELOG.md. Version changes require maintainer approval.

## Testing changes

Run the following commands from the repository root:

```sh
node --test extension/tests/*.test.cjs
python scripts/validate.py
```

For interface changes, check light and dark modes, keyboard navigation, narrow layouts and text scaling. For customization or filtering changes, check application, restoration and permission handling in Chrome. Distinguish simulated browser tests from native extension tests.

Website changes belong in `docs/`. Use relative links and keep user guides and privacy information consistent with actual behavior.
