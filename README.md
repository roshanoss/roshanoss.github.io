# roshanoss.github.io

Plain HTML and CSS, with a small script for theme and background motion. GitHub Pages serves the repository root from main. There are no build or runtime dependencies.

## Add an entry

1. Copy an existing project folder to projects/your-slug/ and edit its index.html.
2. Add one card to the relevant index and link related entries inline.
3. Put small diagrams alongside the page, with accompanying text or alt text. Use GitHub Releases for genuine release binaries and link to videos on their existing host.
4. Keep slugs stable and retain an HTML redirect if a page moves. Serve the root locally using `python3 -m http.server 8000`.

For a browser demo, publish static assets in its own project Pages repository and link from /demos/. Existing project Pages paths are reserved. Keep private drafts and backend source in their own repos.

## Backend options

Use browser-side processing and IndexedDB for device-local demos. Public read-only data can ship as static JSON. Use a separate service only for shared state, authentication or server-side secrets. Set separate quotas per demo, keep telemetry minimal, and provide sample data if an API is unavailable. Never put secrets in HTML or JavaScript delivered to visitors.

In Settings → Pages, select **Deploy from a branch**, **main**, and **/(root)**.
