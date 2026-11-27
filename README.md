# Art portfolio template

A static, no-build portfolio for GitHub Pages: filterable gallery, full-screen viewer with keyboard arrows, light and dark themes.

## Edit your content
- **Name and tagline:** `SITE` at the top of `works.js`
- **Artworks:** the `WORKS` list in `works.js`. Drop images in `images/` and add an entry per piece. Categories become filter buttons automatically.
- **About and Contact:** the two sections in `index.html`. Also update `<title>` and the meta description.
- **Colors and font:** variables at the top of `style.css`.

Tip: export images at about 1600 px on the long edge (JPG or WebP, under 500 KB each) so the page loads quickly.

## Publish on GitHub Pages
1. Create a repository (name it `yourusername.github.io` for a root URL, or any name for `yourusername.github.io/name`).
2. Upload all files in this folder to the repository root.
3. Go to **Settings → Pages**, set **Source** to “Deploy from a branch”, choose `main` and `/ (root)`, then save.
4. Your site is live in a minute or two.

To preview locally, run `python3 -m http.server` in this folder and open http://localhost:8000.
