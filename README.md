# Netta Maresky — Marketing Portfolio

A static website: plain HTML, CSS and a small script (`dc.js`). No build step is needed.

## Files

- `index.html`: home page
- `skinfield.html`, `sosa.html`, `nanobebe.html`: marketing projects
- `wix.html`, `bit.html`: microcopy case studies
- `dc.js`: runs the tabs and before/after switches
- `images/`: screenshots

## Publish with GitHub Pages

1. Create a new repository on github.com (for example `portfolio`).
2. Upload every file in this folder to it, keeping the `images` folder.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, then choose **main** and **/ (root)** and click **Save**.
4. After a minute or two the site is live at `https://<username>.github.io/portfolio/`.

## Preview locally

Opening `index.html` straight from the folder may show a blank page in some browsers. Run a local server instead:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
