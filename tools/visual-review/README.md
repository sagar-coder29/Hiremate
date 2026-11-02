# HireMate visual review

Real-browser visual QA for HireMate. It opens the running Django site in Chrome,
takes screenshots at mobile / tablet / desktop sizes, and reports layout,
console, HTTP and image problems.

The screenshots are **actual browser captures**, not AI-generated mockups.

## Setup

```bash
cd tools/visual-review
npm install
```

The script uses your installed **Google Chrome** by default. If Chrome is not
available, install Playwright's browser once:

```bash
npx playwright install chromium
```

## Run

Start the Django server from the repository root in one terminal:

```bash
python3 manage.py runserver 127.0.0.1:8000
```

Then run the review:

```bash
cd tools/visual-review
npm run review
```

The default pages are: home, find workers, a worker profile, login, both
registration pages, dashboard, bookings and the booking form (the last four use
the demo customer account).

## Output

Every run creates a timestamped folder:

```
tools/visual-review/artifacts/2026-10-27_18-30-00/
├── report.json          # machine-readable results
├── summary.md           # quick human/AI-readable report
├── home__390x844-top.png
├── home__390x844-full.png
└── ...
```

`-top` is the above-the-fold viewport. `-full` is the whole page after a
scroll-through, so reveal animations have fired. Both are safe to inspect with
an image viewer or an AI agent's read/image tool.

## What it checks

- Horizontal page overflow, with the elements causing it
- Console errors and uncaught page errors
- Same-origin HTTP responses with status >= 400
- Broken images
- Demo login success for every viewport
- Full-page and above-the-fold screenshots for every page/viewport

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `BASE_URL` | `http://127.0.0.1:8000` | Site to review, including a tunnel URL |
| `VIEWPORTS` | `390x844,768x1024,1440x900` | Comma-separated `WIDTHxHEIGHT` list |
| `DEMO_USER` | `demo_customer` | Customer account used for authenticated pages |
| `DEMO_PASS` | `demo1234` | Demo password |
| `HEADFUL` | `0` | Set to `1` to watch the browser |
| `OUT_DIR` | timestamped `artifacts/` folder | Custom output directory |
| `STRICT` | `0` | Set to `1` to exit with code 1 when findings exist |

Examples:

```bash
# Also test a very small phone
VIEWPORTS=320x800,390x844,768x1024,1440x900 npm run review

# Review the public Cloudflare preview
BASE_URL=https://your-tunnel.trycloudflare.com npm run review

# Watch the browser while it works
HEADFUL=1 npm run review
```

## AI review loop

This tool is designed to be the "eyes" step of an AI coding loop:

1. Edit the templates/CSS/JS.
2. Run `npm run review` (server must already be running).
3. Read `summary.md`, then inspect the relevant `-top.png` / `-full.png` files
   with the agent's image-reading tool.
4. Fix visual or layout problems.
5. Repeat until the summary is clean and the screenshots look right.

Notes:

- A full-page screenshot is not a substitute for checking a real viewport.
  Inspect `-top` for the hero/above-the-fold experience and `-full` for flow.
- The script scrolls the page before taking the full screenshot to trigger
  IntersectionObserver reveal effects.
- Authenticated captures require the demo data (`seed_data` / demo accounts).
- The report intentionally treats known decorative overflow inside clipped
  containers as non-problems.
- This is visual QA, not a replacement for Django tests.
