# kamranaghayev.co

Personal portfolio of Kamran Agayev – Electrical Engineering, hardware and embedded systems.
Plain HTML and CSS with no framework and no build step, hosted on GitHub Pages.

## Structure

```
index.html            Homepage
<project>/index.html  One folder per page (URLs match the previous site)
css/style.css         One stylesheet for all pages
js/card-video.js      Plays the preview clip on a project card on hover
images/               Photos and videos (projects/ = homepage cards, 16:9, 960×540)
assets/               CV (Kamran_Agayev_Resume.pdf)
404.html, CNAME       Error page and custom domain
```

## Common updates

- **CV:** replace `assets/Kamran_Agayev_Resume.pdf` and keep the file name.
- **Card image:** replace `images/projects/<project>.jpg` (16:9, 960×540).
- **Hover clip on a card:** add `images/projects/<project>.mp4` (short, muted, under 1 MB) and a
  `<video class="card__video" …>` right after the card's image, as on the AeroStabilize card.
- **Images on a project page:** put the file in `images/<project>/` and add a
  `<figure class="figure">` to the page. Wrap two figures in `<div class="fig-grid">` to show them
  side by side.
- **New project:** copy a project folder and edit the text, then copy a card in `index.html` and
  update the project count.
- **Link preview:** `images/og-image.jpg` (1200×630) for the homepage; project pages use their
  card image.
- **After changing CSS or JS:** bump the `?v=` number on `css/style.css` and `js/card-video.js` in
  every HTML file (search and replace). Browsers keep these files for up to 4 hours, and the new
  number makes them load the new version right away. For a changed image, use a new file name.

## Preview locally

```powershell
python -m http.server 8000
```

Then open http://localhost:8000.

## Deployment

Every push to `main` is live on https://kamranaghayev.co about a minute later. If a change
to CSS or images does not show up, purge the cache in Cloudflare (Caching → Configuration →
Purge Everything).

- **Domain:** registered at GoDaddy, with its nameservers pointing to Cloudflare.
- **DNS and HTTPS:** Cloudflare (Free plan). Four proxied A records for `@` (185.199.108.153,
  185.199.109.153, 185.199.110.153, 185.199.111.153) and a proxied CNAME `www` → `kamr1n9.github.io`.
  SSL/TLS mode is **Full**, with "Always Use HTTPS" on.
- **GitHub Pages:** custom domain `kamranaghayev.co`. "Enforce HTTPS" stays off there because
  Cloudflare handles HTTPS.
