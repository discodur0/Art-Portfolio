# Art portfolio template

A minimal, no-build portfolio for GitHub Pages: a three-column grid of square crops, a full-screen viewer with keyboard arrows, and a Work dropdown with a page per medium, plus Bio and Contact pages.

## Edit your content
- **Name, browser tab text and social links (Bluesky, Instagram, GitHub):** `SITE` at the top of `works.js`
- **Mediums (Work dropdown):** each folder inside `work/` is a page, e.g. `work/paintings/`, `work/drawings/`, `work/prints/`. To add one, create a folder, drop your images in it, and add a matching entry under `GALLERIES` in `works.js` (the key must equal the folder name). The order in `works.js` is the dropdown order. "All work" shows every medium together.
- **Artworks:** inside a medium, add a line per image with `file`, `title`, `year` and `medium`. GitHub Pages can’t list a folder’s contents, so each image has to be listed in `works.js`. Images are cropped to squares in the grid and shown in full in the viewer.
- **Bio photo:** replace `images/bio.svg` with your photo (or change the `src` in the Bio section of `index.html`) and update its `alt` text.
- **Pages:** each `<section class="view" data-title="...">` in `index.html` is a page, and its title becomes a link in the header and footer. To add a page (for example CV or Shop), copy a section, give it a new `id` and `data-title`, and it appears in the menus automatically.
- **Colors and font:** variables at the top of `style.css`.

Tip: export images at about 1600 px on the long edge (JPG or WebP, under 500 KB each) so the page loads quickly.

## Publish on GitHub Pages
1. Create a repository (name it `yourusername.github.io` for a root URL, or any name for `yourusername.github.io/name`).
2. Upload all files in this folder to the repository root.
3. Go to **Settings → Pages**, set **Source** to “Deploy from a branch”, choose `main` and `/ (root)`, then save.
4. Your site is live in a minute or two.

To preview locally, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Link previews
When your URL is shared (Discord, Bluesky, iMessage, and so on), the title, description and image come from the `<meta>` tags in the `<head>` of `index.html`, not from `works.js`. Edit `og:title`, `og:description`, `og:url` and `og:image` there. The image should be a JPG or PNG around 1200 × 630 px, and its address must be the full `https://` URL. Sites cache previews, so a change may take a while to appear for links that were already shared.

## If an image doesn’t show
1. **Capital letters in the name.** GitHub Pages is case-sensitive: `Photo.JPG` and `photo.jpg` are different files. The name in `works.js` must match the file exactly. Lowercase names are safest.
2. **Unsupported format.** Use JPG, PNG, WebP or GIF. iPhone `.heic` files won’t display in browsers.
3. **Wrong folder.** The file must be in `work/<folder>/`, and the folder name must match the key in `GALLERIES`.
4. **Not uploaded.** Check the file is in your GitHub repository.

To see which one failed, open the browser console (F12) and look for “Image failed to load”.

## Contact form (messages to your email)
GitHub Pages can’t send email by itself, so the form uses [Web3Forms](https://web3forms.com), which is free for personal sites.
1. On web3forms.com, enter the email address that should receive messages. They email you an **access key**.
2. In `works.js`, paste it into `formKey` and set `email` to your address (shown only if sending fails).
3. Push the site and send yourself a test message.

The access key is meant to be public, so it’s fine in your repository. The form has a hidden spam trap, and Web3Forms adds its own spam filtering. Replace `images/contact.svg` with your photo and update the form’s intro text in the Contact section of `index.html`. If you prefer another service such as Formspree, change the form’s `action` URL and remove the access-key lines.
