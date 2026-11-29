# vetbux.com

The VetBux landing page: static HTML, no build step.

## Hosting (since 29/11/2026)

- **Cloudflare Worker `vetbux-site`** in the business account (`Vetbuxsupport@gmail.com's Account`).
  Workers Builds deploys every push to `main` (`npx wrangler deploy`); other branches get preview URLs.
- `wrangler.jsonc` serves the repo root as static assets. `.assetsignore` keeps repo files off the site.
- `worker/index.js` runs only for paths with no file (`/` → `index.html`, else 404) and for `*.mp4`
  (HTTP Range → 206, which Safari on iPhone needs to play the video).
- Domains: `vetbux.com` and `www.vetbux.com` are Custom domains on the Worker.
  Zone settings: Always Use HTTPS on; Redirect Rule "Redirect from WWW to root" (301, keeps path and query).
- Test URL: https://vetbux-site.vetbuxsupport.workers.dev

## Rollback to GitHub Pages

GitHub Pages is still configured on this repo (`CNAME` file). To go back:
remove both Custom domains from the Worker, then in DNS add A records for `vetbux.com` →
185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 and CNAME `www` → `guyrotenberg.github.io`
(all DNS only), and delete the www redirect rule.

## Local preview

```bash
npx wrangler dev
```
