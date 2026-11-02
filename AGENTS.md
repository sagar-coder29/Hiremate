# HireMate — agent notes

HireMate is a Django marketplace for booking verified local service
professionals. The current UI is a bright, friendly, motion-rich redesign aimed
at a mainstream consumer audience. Do not add labels for a specific age group
in the UI.

## Run locally

From this repository root:

```bash
python3 manage.py migrate
python3 manage.py runserver 127.0.0.1:8000
```

Demo accounts (already seeded):

- Customer: `demo_customer` / `demo1234`
- Worker: `demo_worker` / `demo1234`

The local database is SQLite (`db.sqlite3`). Use `python3 manage.py seed_data`
if demo data is missing.

## Stack

- Django 4.2–5.0 templates, SQLite, no frontend build step
- Plain CSS + vanilla JS (no React/Vue)
- Chart.js and Font Awesome via CDN
- Placeholder videos from Mixkit in `static/videos/`; credits in
  `static/videos/CREDITS.md`
- Local visual QA uses Playwright + installed Google Chrome

## Design system

Keep the existing visual language:

- Brand purple for global actions; each service has a tone exposed through
  `data-service` and `--svc`, `--svc-2`, `--svc-soft`, `--svc-deep`, `--svc-rgb`.
- Bright backgrounds, soft gradients, rounded cards, comfortable spacing.
- Motion should feel premium and purposeful, never scroll-jacking. Respect
  `prefers-reduced-motion`.
- Home showcase: auto-advancing Carpentry → Painting → Mechanic, with a pause
  control, tabs, keyboard arrows and off-screen pause.
- Avoid hard-coded purple in service-specific areas; use the service tokens.

Key files:

- `templates/home.html` — hero, ticker, showcase, services, trust, stats, CTA
- `templates/base.html` — global CSS/JS includes, nav, footer
- `templates/components/worker_card.html` — worker listing card
- `templates/profiles/worker_list.html` — filters + results
- `templates/profiles/worker_detail.html` — profile + booking CTA
- `templates/bookings/create_booking.html` — booking flow
- `templates/accounts/login.html`, `register.html` — split auth layout
- `static/css/style.css` — base UI
- `static/css/motion.css` — shared reveal/nav/tilt/spotlight motion
- `static/css/home-motion.css` — hero, ticker, showcase, CTA video
- `static/css/experience.css` — service tones, worker/auth/dashboard/booking
- `static/js/motion.js`, `showcase.js`, `experience.js`, `main.js`

## Visual review workflow

The review tool captures real browser screenshots and reports layout problems.
Use it as the "eyes" step after UI changes.

```bash
# server should already be running
cd tools/visual-review
npm install        # first time only
npm run review
```

Output goes to `tools/visual-review/artifacts/<timestamp>/`:

- `summary.md` — findings and screenshot list
- `report.json` — machine-readable details
- `*-top.png` — above-the-fold viewport
- `*-full.png` — whole page after reveal animations have fired

Then read the relevant screenshots with the image/read tool, fix the issue, and
run the review again. See `tools/visual-review/README.md` for env options
(`BASE_URL`, `VIEWPORTS`, `STRICT`, etc.).

At minimum, verify 390px mobile, 768px tablet and 1440px desktop. Add 320px for
small-phone stress testing. Check both public and authenticated pages, and test
login → worker → booking when touching auth or booking code.

## Practical guardrails

- Read the existing file before editing; preserve user changes.
- Prefer targeted edits over rewrites.
- Do not commit `tools/visual-review/artifacts/` or `node_modules/`.
- Videos are placeholders; the mechanic clip shows engine repair, not a tyre
  change.
- `hiremate/settings.py` currently contains temporary Cloudflare preview
  (`trycloudflare.com`) CSRF/proxy settings. Review before a production deploy;
  `hiremate/settings_production.py` is the production settings module.
- Check `git status` before and after work. The redesign work is intentionally
  left uncommitted unless the user asks for a commit.
