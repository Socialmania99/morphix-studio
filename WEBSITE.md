# Morphix Studio website

The complete public site is in `docs/`. Open `docs/index.html` locally or serve that directory as static files. The published project address is configured as [socialmania99.github.io/morphix-studio](https://socialmania99.github.io/morphix-studio/).

## GitHub Pages

The full repository includes a Pages workflow. Select **GitHub Actions** in the repository's **Settings → Pages**. The workflow publishes the checked-in `docs/` folder on changes to that folder on `main`. It can also be run from the Actions tab.

If you are using the website-only archive, extract it at the repository root so the entry file is `docs/index.html`. Choose **Deploy from a branch**, then **main** and **/docs**. Use one publishing method for the site.

## Maintain the site

- Run `npm run build:site` with Python 3.10+ and Node 20+ to refresh the checked-in HTML. No server or package install is needed for visitors.
- Edit the homepage, installation steps, user guide and FAQ under `tools/web/`. Shared page layout, navigation, links and metadata live in `tools/build_site.py`. Styles and interactions live in `docs/assets/site.css` and `docs/assets/site.js`.
- The tool and shape directories are generated from the local extension. The demo runs the editor in sandboxed sample pages with browser APIs simulated. Use the installed extension for real capture and browser actions.
- Keep the current binary in `docs/downloads/`. For a future release, rebuild with `npm run package`, copy the resulting ZIP to the matching download location, update the release information and rebuild the site. The install page shows the checksum of that file.
- Run `python3 tools/check_site.py` to check links, resources, section anchors and the packaged extension against the source. Run `npm run verify` for the extension checks.
- Keep the original Markdown material in `docs/` alongside generated HTML. The build is designed for the Socialmania99/morphix-studio project URL. Update the project constants, public URLs and issue links for forks.

## Assets

The site serves its fonts, logo and original 3D illustration locally. The DM Sans and Lora licenses are in `docs/assets/fonts/`. The social card is pre-rendered in `docs/assets/media/cover.webp`. Edit `tools/web/cover.svg` to change the layout of the social card and render it to WebP separately from the HTML build. There are no analytics scripts or external font requests.
