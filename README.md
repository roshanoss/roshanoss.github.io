# Roshan Sharma’s portfolio

A public index of my software projects, engineering writing, open-source contributions, and demos.

- [Visit the portfolio](https://roshanoss.github.io/)
- [Explore projects](https://roshanoss.github.io/work/)
- [Read engineering notes](https://roshanoss.github.io/writing/)
- [Try the demos](https://roshanoss.github.io/demos/)

## Site maintenance

GitHub Pages builds the site from `main` using Jekyll. The published site uses HTML, CSS, and a small script. The shared layout in `_layouts/site.html` owns navigation, theme controls, background, and build-versioned assets. `_layouts/project.html` owns project sections. To preview locally with Jekyll installed, run `jekyll serve`.

To add a project, put its content in `_data/projects.json` and add a `projects/<slug>/index.html` file using the project layout. Project cards, related links, and the sitemap render from these sources. Link to public demos and release downloads from the project record. Use `story` for the user outcome and `flow` for the technical handoffs. For the codebase explorer, add `source` with a public GitHub repository, full commit SHA, and a scope or license label. An optional `doc` path links to deeper architecture notes at the same revision. Omit `source` when there is no public repository to show.

Choose featured projects with `highlight` in the project record. Add writing to `_data/writing.json` with a category and an ISO publication date when known, or an empty date otherwise. The homepage shows four entries and the archive groups them by category. Maintain upstream PR links in `_data/contributions.json`.

## Design

Use the shared system fonts, near-black default, neutral light theme, and persistent theme switch. Keep the landing screen to a short introduction and one primary action. Give each new page one clear purpose and let content scroll naturally on small screens or with larger text. Keep the procedural starfield behind the content and respect reduced-motion preferences.

## Publishing

Treat every tracked file and commit as public. Add only material intended for publication and verify links resolve to the intended public destinations. Keep credentials, personal contact details, unpublished drafts, and private project material outside this repository. Use a GitHub noreply address for public commits if you want your email address kept private.
