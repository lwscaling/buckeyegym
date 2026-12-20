# Buckeye Gym

Static website for Buckeye Gym in Tallmadge, Ohio (buckeyegym.com). Plain HTML, CSS and GSAP, no build step.

- `site/`: the whole site (index, floor, rates, coaches, visit, privacy, terms, 404)
- Local preview: `npm run dev`, then http://localhost:8800
- Deploy: `npx wrangler deploy` (Cloudflare Worker `buckeyegym`, static assets from `./site`)

Source of truth for edits: `OS/active/website-skill/2026-12-20/builds/buckeye-gym/_build.py` (regenerates the HTML into v2/), then copy v2 into `site/`.
The previous Next.js version is tagged `nextjs-site-before-static`.

www.buckeyegym.com 301-redirects to buckeyegym.com via the `buckeyegym-www-redirect` Worker (`www-redirect/`, deploy with `cd www-redirect && npx wrangler deploy`).
