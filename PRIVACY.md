# Privacy Policy

**WebMorph v0.1.0** · December 6, 2026

## Information processed

WebMorph identifies the current website by hostname and inspects page structure, computed styles, document metadata and resource timing as needed to apply customization and provide local diagnostics. Optional network blocking uses browser-managed declarative rules. The extension is not designed to collect passwords, form values, payment details or browsing history.

## Local storage and use

Chrome local storage holds global and website-specific profiles, interface preferences, automation opt-outs, filter selections, blocked and trusted domains and related settings. Session storage tracks injected styles. These preferences may identify configured websites. They are used to apply and restore customization, provide diagnostics, manage backups and filter requests.

WebMorph has no account, backend, remote telemetry or external API dependency. It does not transmit these preferences or diagnostic results to a WebMorph server or sell them. Packaged filters are evaluated by Chrome and are not automatically downloaded from remote sources in this build.

## Permissions

| Permission | Purpose |
| --- | --- |
| storage | Save preferences and temporary stylesheet records. |
| activeTab | Temporary access to the selected website. |
| scripting | Apply and remove customization and run local diagnostics. |
| declarativeNetRequest | Browser-managed network filtering. |
| Optional HTTP/HTTPS host access | Automatic styling and cosmetic hiding on authorized websites. |

## Your controls

Preferences persist until changed, cleared or removed with the extension. You can reset profiles, pause styling, disable blocking, revoke site permissions in Chrome and uninstall WebMorph. Exported JSON backups may contain site identifiers and filter preferences and remain wherever you save them; delete them separately if desired.

## Website hosting

The project website uses static pages and a local interactive demonstration. It contains no third-party analytics scripts or external font requests. GitHub Pages may process hosting data under [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Other websites and Chrome have their own data practices. Blocking does not guarantee anonymity.

## Contact and updates

Contact the maintainer through [the WebMorph repository](https://github.com/Socialmania99/webmorph), using private security reporting if available for sensitive concerns. Do not publish personal information in issue reports. A dedicated support address has not been configured. This policy should be reviewed by the maintainer before public distribution and updated when data handling changes.
