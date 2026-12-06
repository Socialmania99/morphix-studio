<div align="center">
  <img src="docs/assets/logo.png" alt="WebMorph logo" width="96">
  <h1>WebMorph</h1>
  <p><strong>Your Web. Your Experience.</strong></p>
  <p>Personalize the way you browse with flexible website themes, typography, reading tools and optional ad and tracker blocking.</p>
  <p><strong>v0.1.0</strong> · Chrome 122+ · Manifest V3 · Local-first</p>
  <p><a href="https://socialmania99.github.io/webmorph/">Website</a> · <a href="docs/guides.html">User guides</a> · <a href="PRIVACY.md">Privacy policy</a></p>
</div>

## What is WebMorph?

WebMorph is a privacy-first Chrome extension designed to give you greater control over the appearance, readability and visual comfort of the websites you visit. Instead of relying on each website to provide its own dark mode, font settings or reading preferences, WebMorph allows you to create a personalized browsing experience from one unified interface.

Change backgrounds, text and link colours, create gradient themes, adjust typography and reading layouts, reduce visual distractions and optionally filter advertising and tracking requests. Save a different appearance for each website or establish global preferences that can be restored automatically on authorized websites.

WebMorph combines a minimal browser popup with a comprehensive settings dashboard. Frequently used controls are available immediately, while detailed personalization and filtering settings remain organized in their own categories.

## WebMorph at a glance

| Capability | Specification |
| --- | --- |
| Website appearance | Original, Light, Dark and System themes |
| Styling strategies | Adaptive surfaces and Force override |
| Font library | 184 choices, including 180 named families and four default options |
| Gradient editor | Two custom colours, horizontal colour bars and adjustable direction |
| Network filtering | 54 packaged filter collections containing 66,753 rules |
| Settings dashboard | Eight categorized panels |
| Profiles | Website-specific and global preferences |
| Storage | Local browser storage and portable JSON backups |
| Browser | Google Chrome 122 or later, Manifest V3 |
| Accounts and backend | Not required |

## How WebMorph works

WebMorph uses browser-managed stylesheets, local DOM inspection and computed-style analysis to apply your preferences to supported web pages. Its customization engine uses high-priority user-origin CSS to overcome many conflicts with website-owned styles, while its compatibility logic helps adapt dynamically added elements and selected web components.

Settings are stored locally as global defaults or website-specific profiles. When a website has its own saved profile, that profile takes precedence over global defaults. With automatic application enabled and the necessary Chrome permissions granted, WebMorph can restore the saved appearance on future visits and after page refreshes.

Optional advertising and tracker blocking operates separately from appearance customization through Chrome's declarative network request engine. Chrome evaluates enabled filtering rules against matching requests. Cosmetic hiding can additionally hide supported unwanted page elements when website access is granted.

## Product interface

### Minimal extension popup

<img src="docs/assets/popup-preview.png" alt="WebMorph minimal popup" width="360">

The popup provides quick access to the current website, customization on/off, theme selection, a global ad blocker switch, website reload and the full settings dashboard. The interface supports light and dark appearance independently of the selected website theme.

### Comprehensive settings dashboard

<img src="docs/assets/dashboard-preview.png" alt="WebMorph settings dashboard" width="900">

The dashboard organizes advanced options into eight categories, supports settings search and website selection, and includes independent A− and A+ controls for its own text size (80–140%). These interface controls do not change website typography.

## Features in detail

### 1. Website themes and appearance

- **Original:** retain the website's normal theme unless other customizations are enabled.
- **Light:** apply a lighter appearance to supported website surfaces.
- **Dark:** reduce bright backgrounds and adapt text colours for a darker browsing experience.
- **System:** follow the operating system's light or dark preference.
- **Adaptive surfaces:** prioritize compatibility and preserve more of the original design.
- **Force override:** apply more aggressive high-priority styling where standard overrides are insufficient. This can change decorative backgrounds and branding.
- **Custom palette:** independently select background, foreground and hyperlink colours. Custom link colours are preserved; select colours with sufficient contrast.

### 2. Gradient Studio

Create a personalized two-colour background using independently editable gradient stops. The studio includes horizontal hue, saturation and brightness bars, HEX inputs, colour swatches, a live preview, reset controls and a 0–360° angle selector. Contrast estimates help you select readable combinations. Gradients can be saved in website-specific or global profiles; opaque website containers may obscure portions of the background.

### 3. Searchable font library and typography

Choose from 180 named font families and four default options: Original, System sans, Serif and Monospace. Search by font name and preview a sample before selecting a font. The catalogue includes familiar choices such as Arial, Georgia, Inter, Poppins, Roboto and JetBrains Mono, as well as families for different writing systems.

WebMorph uses locally installed fonts with suitable fallbacks. It does not bundle or download all 180 named fonts. Actual availability depends on your computer.

Typography controls include font override, website text scaling from 75–175%, A−/A+ buttons in 5 percentage-point increments, line-height presets, letter spacing and word spacing. The scaling engine measures computed font sizes to support many websites that use fixed-pixel text rather than relative font units.

### 4. Reading comfort and accessibility

| Tool | What it does |
| --- | --- |
| Reading width | Set supported content containers to 640, 800 or 1000 px, or retain original width. |
| Line height | Choose original spacing or presets from 1.4 to 2.0. |
| Contrast Guardian | Detect selected bright surfaces and low-contrast foregrounds and apply corrections. |
| Focus mode | Dim surrounding paragraphs while focusing on a paragraph. |
| Reduced motion | Minimize supported CSS animations and transitions. |
| Media brightness | Adjust supported image, video and canvas brightness from 30–100%. |
| Quiet shadows | Reduce distracting decorative shadows. |
| Hide media | Visually hide supported media elements without claiming to block downloads or audio. |

These tools improve control over reading comfort but do not guarantee accessibility compliance on every website.

### 5. Smart website profiles and automation

Save an individual appearance for a particular website, or set a consistent default across authorized websites. Remember changes automatically, enable per-site or optional all-site automatic application, and use individual site exceptions to control where customization runs. Reset profiles to remove saved site overrides, or pause customization globally for recovery. The ad blocker remains independent of the appearance pause switch.

### 6. WebMorph Ad Blocking

Optional browser-managed filtering helps reduce advertising and tracking requests and provides additional control over unwanted domains.

- One-click global blocking switch in the popup.
- 54 selectable packaged filter collections, with 66,753 network rules in the complete catalogue.
- Recommended filter selection, including advertising, privacy and security-oriented rules.
- Regional and annoyance-related network filter collections.
- Third-party-only filtering for applicable custom rules.
- Custom blocked domains and optional navigation blocking.
- Trusted-site exceptions, local filter import and settings export.
- Optional cosmetic hiding of supported advertising elements.
- Saved filter selections retained when blocking is switched off.

The complete catalogue is not enabled simultaneously: Chrome's rule limits and WebMorph's activation safeguards constrain active selections. Blocking does not remove every advertisement, and some rules may interfere with website functionality. Disable blocking or configure trusted-site exceptions when necessary. Packaged filters are not automatically updated from remote sources in this version. Required third-party licensing notices are included with the distributed source.

### 7. Network diagnostics and page analytics

Inspect locally available browser measurements, including resource counts and categories, reported transfer sizes, navigation timing and page load information. Basic SEO and document checks cover metadata, language, viewport, headings, links and images, alongside HTTPS status.

These diagnostics describe the current page using browser APIs. They are not visitor statistics, a comprehensive SEO audit, a complete network interception log or a guarantee of website security. Some resource measurements are unavailable due to browser restrictions.

### 8. Backup, restoration and control

Export website profiles and preferences to JSON, import validated backups, manage saved profiles and delete stored profiles when no longer needed. Backup files remain under your control and may contain website identifiers and filter preferences. WebMorph does not require an online account or cloud synchronization.

## Dashboard categories

| Category | Controls |
| --- | --- |
| Profiles & reading | Profile scope, automatic restoration, reading width, line height, website text size, focus, contrast and media visibility |
| Appearance & fonts | Themes, adaptive/force styling, custom palette, gradients, font search and typography spacing |
| Accessibility & automation | Reduced motion, media brightness, quiet shadows, automatic application and global pause |
| Network | Observed resource statistics and refreshable diagnostics |
| Analytics | Local page timing and basic document checks |
| Ad blocking | Filter collections, network filtering, custom domains, trusted websites and cosmetic hiding |
| Backup & profiles | Saved profiles, JSON import/export and profile deletion |
| Privacy & about | Local data handling, permissions and product information |

## Privacy by design

WebMorph processes website structure, computed styles, document metadata and available resource timing locally to deliver the requested features. Preferences, profiles and blocking selections are stored in Chrome local storage. No WebMorph account, backend, remote telemetry or external API is required for core functionality.

Website access is controlled through Chrome permissions. Automatic styling and cosmetic filtering need optional site access; you can revoke that access through Chrome's extension settings. Reset, pause, disable and backup controls give you control over your preferences. See the [privacy policy](PRIVACY.md) for more information.

## Compatibility and limitations

WebMorph is designed for ordinary HTTP and HTTPS websites where Chrome grants the extension access. Higher-priority styling helps resolve conflicts with website CSS, but cannot bypass browser-protected pages, administrator policies or denied permissions. Embedded frames, complex gradients, canvas-rendered interfaces and some web components may have limited support. Force styling can affect visual indicators or branding, and automatic restoration depends on permissions. Ad filtering coverage and local font availability vary.

## Explore WebMorph

Visit the [WebMorph website](https://socialmania99.github.io/webmorph/) when published for the product overview, interactive appearance demonstration and detailed guides. See the [GitHub repository](https://github.com/Socialmania99/webmorph) for project information.

---

<div align="center"><strong>WebMorph — Your Web. Your Experience.</strong><br>Created by Socialmania99</div>
