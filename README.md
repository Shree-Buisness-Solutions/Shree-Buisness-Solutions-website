# Shree Building Solutions — Website

Static marketing site for **Shree Building Solutions**: industrial epoxy/PU flooring and waterproofing, Jaipur.
Live domain: https://shreebuildingsolutions.in

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies to install.

---

## Run locally

Requires **Node.js 18+** (no `npm install` needed).

```bash
npm run dev
```

Then open **http://localhost:3000**

Use a different port:

```powershell
# PowerShell
$env:PORT=4000; npm run dev
```

```bash
# cmd
set PORT=4000 && npm run dev
```

Alternatives (any static server works):

```bash
npx serve .
python -m http.server 8000
```

> Don't open `index.html` by double-clicking it. Paths start with `/` (e.g. `/css/styles.css`), so the site must be served over http.

---

## Push to GitHub

```bash
git add .
git commit -m "Website: coat-by-coat design with monsoon hero"
git push
```

---

## Deploy on Vercel

1. Vercel → **Add New → Project** → import `Shree-Buisness-Solutions/Shree-Buisness-Solutions-website`.
2. Framework preset: **Other**
3. Build command: *leave empty* · Output directory: `./` (root) · Install command: *leave empty*
4. Deploy.
5. Project → **Settings → Domains** → add `shreebuildingsolutions.in` (and `www.`), then set the DNS records Vercel shows at your domain registrar.

Every `git push` to `main` redeploys automatically.

`vercel.json` already sets clean URLs, long caching for images, and basic security headers.

---

## Blog

Posts are written in the **admin app** (separate repo, deployed at `admin.shreebuildingsolutions.in`) and stored in Cloudinary.
This site reads them from the admin's public API:

- `vercel.json` rewrites `/api/blog/*` → `https://admin.shreebuildingsolutions.in/api/public/*`
- `/blog` and `/blog/<slug>` are filled in on the server by `api/render-blog.mjs` and `api/render-post.mjs`, using `templates/*.html`. Each article gets its own title, description, canonical and schema.
- `/sitemap.xml` is built by `api/sitemap.mjs` from the published posts, so new articles appear in it automatically. Don't add a static `sitemap.xml`: it would override this one.
- The home page shows the 3 latest posts in "Notes from the site". The section stays hidden until the first post is published.

Locally, `npm run dev` forwards `/api/blog/*` to `ADMIN_API_URL` (default `http://localhost:3001`). Run the admin app at the same time:

```bash
# admin repo
npm run dev        # http://localhost:3001
# this repo
npm run dev        # http://localhost:3000/blog
```

---

## Analytics

The Google tag (`GTM-5QPCRX95`) is in the `<head>` of `index.html`, `404.html` and both files in `templates/`. Keep exactly one per page.
`js/track.js` sends these events: `whatsapp_click`, `phone_click`, `email_click`, `directions_click`, `enquiry_form_submit` (with service and city). Never send names, phone numbers or message text.

---

## Project structure

```
index.html            home page
templates/blog.html   /blog: list of articles
templates/post.html   /blog/<slug>: one article
api/                  Vercel functions: blog list, article page, sitemap
lib/blog-server.mjs   blog API access, article meta tags and schema
404.html              not-found page
css/styles.css        all styles (light theme, responsive, scroll animations)
css/blog.css          blog list, article page, home "Notes from the site" strip
js/hero.js            hero animation: roof waterproofing + floor laying in the rain
js/main.js            menu, scroll reveals, flooring layer stack, waterproofing
                      scene, resin shader, clients filter, WhatsApp form
js/blog.js            blog interactions and home strip
js/blog-render.mjs    blog markup shared by browser and server
js/track.js           sends lead clicks to Google Analytics
assets/img/           project photos (.webp at 720/1400 px + .jpg fallback)
assets/favicon.svg
scripts/dev.mjs       local dev server (Node built-ins only)
package.json          npm run dev
vercel.json           Vercel config
robots.txt            crawler rules and sitemap link
llms.txt              business summary for AI assistants
```

---

## Editing content

| What | Where |
|---|---|
| Phone / WhatsApp number (`9982155510`) | `index.html` (search the number) and `WA` in `js/main.js` |
| Email, office address | `index.html`: contact section and footer |
| Clients list | `CLIENTS` array in `js/main.js` |
| Client sector filters | `TYPES` in `js/main.js` |
| Flooring layers (epoxy / PU) | `STACKS` in `js/main.js` |
| Channel partners & logos | `index.html`, `.partner-grid` + footer; logos in `assets/img/partner-*.png` |
| Site logo | `assets/sbs-logo.svg` |
| Client names in the moving strip | `index.html`, `.marquee` (each name appears twice) |
| Sectors ("Solutions for") | `index.html`, `.sector-grid` |
| Gallery photos | `index.html`, `.gallery`; image files in `assets/img/` |

### Adding a photo

Export it at 1400 px and 720 px wide as `.webp` plus one `.jpg`, put the files in `assets/img/`, then copy an existing `<figure class="g ...">` block in the gallery and change the file names and alt text.

---

## Contact on the site

- Phone / WhatsApp: **+91 99821 55510**
- Email: sales.sbsolutionsjpr@gmail.com
- Office: 727, Pink Shiv Sai Residency, B2, Ashok Chowk, Adarsh Nagar, Jaipur
