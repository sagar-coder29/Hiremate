# HireMate — Book Trusted Local Service Professionals

<p align="center"><a href="https://sagar-coder29.github.io/profile/"><b>🌐 Portfolio · sagar-coder29.github.io/profile</b></a></p>


<p align="center">
  <img src="static/images/logo.png" alt="HireMate Logo" width="140"/>
</p>

<p align="center">
  <strong>Good help is closer than you think.</strong><br>
  A Django marketplace for booking verified electricians, plumbers, carpenters,<br>
  painters, mechanics and more — with a bright, motion-rich consumer experience.
</p>

<p align="center">
  <a href="https://github.com/sagar-coder29/Hiremate/actions/workflows/django.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/sagar-coder29/Hiremate/django.yml?branch=main&label=Django%20CI" alt="Django CI"/>
  </a>
  <img src="https://img.shields.io/badge/Django-4.2%20%E2%80%94%205.0-44B78B" alt="Django"/>
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB" alt="Python"/>
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License"/>
</p>

---

## 🚀 Features

### Core Features
- **User Authentication** — Secure login/registration with dedicated flows for customers and workers
- **Worker Discovery** — Browse, search and filter verified pros by service, state, city, price range and minimum rating
- **Service Tickers & Live Stats** — Animated homepage ticker of all 10 services with live counters
- **Simplified Booking** — Single-page booking with service types filtered to the worker's specialty
- **Real-time Price Calculator** — Rate × hours + platform fee, updated live as you fill the form
- **Pay After Service** — Hassle-free payment; no card needed upfront
- **Rating & Reviews** — 1–5 star ratings after completed jobs
- **Separate Dashboards** — Different experiences for customers and workers

### Booking Enhancements
- **Smart Service Selection** — Only the worker's own specialty sub-services are offered (e.g. Electrician → Wiring, Installation, Repair, Maintenance)
- **Interactive Leaflet Map** — OpenStreetMap-powered location picker with click-to-pin
- **Address Search** — Real-time address suggestions via the Nominatim API
- **Use My Location** — Browser Geolocation API auto-detect
- **Saved Address Auto-Fill** — Pick from previously saved addresses
- **Schedule & Description** — Preferred date/time with a description field

### UI/UX Features ✨ (v4.0 redesign)
- **Ambient Video Hero** — Full-bleed looping video hero with word-by-word headline animation and scroll cue
- **Service Showcase** — Auto-advancing film reel of real work (Carpenter → Painter → Mechanic) with tabs, pause control, keyboard arrows and off-screen pause
- **Service Ticker** — Infinite marquee strip of all services
- **Shared Motion System** — Scroll reveals, card tilts, cursor spotlight, staggered lists and animated counters in `motion.css` + `motion.js`
- **Per-Service Accent Tones** — Every service carries its own color set through `data-service` CSS variables (`--svc`, `--svc-soft`, `--svc-deep`, …)
- **Verified Badges** — Trust badges, availability pills and rating stars on every card
- **Responsive & Accessible** — Layouts verified at 320 / 390 / 768 / 1440 px, honors `prefers-reduced-motion`, keyboard-navigable showcase

### Services Available
Electrician · Plumber · Carpenter · Painter · Cleaner · Mechanic · Gardener · Movers · Pest Control · AC Repair

---

## 🎨 Design System

Global actions use **brand purple**; each service gets its own accent tone so
lists, cards and buttons always feel tied to the work being booked.

### Global Palette
| Role | Color | Hex |
|------|-------|-----|
| Primary (global actions) | Purple | `#7C3AED` |
| Primary Dark | Deep Purple | `#6D28D9` |
| CTA (Find Workers) | Green | `#22C55E` |
| CTA Dark | Deep Green | `#16A34A` |
| Accent | Cyan | `#06B6D4` |
| Background | Off White | `#F8FAFC` |
| Text | Dark Slate | `#1E293B` |

### Per-Service Tone Tokens
| Service | `--svc` | Service | `--svc` |
|---------|---------|---------|---------|
| Electrician | `#CA8A04` | Mechanic | `#2563EB` |
| Plumber | `#0891B2` | Gardener | `#65A30D` |
| Carpenter | `#D97706` | Movers | `#EA580C` |
| Painter | `#16A34A` | Pest Control | `#9333EA` |
| Cleaner | `#0D9488` | AC Repair | `#0284C7` |

Each tone also sets `--svc-2` (gradient partner), `--svc-soft` (tint) and
`--svc-deep` (pressed/hover) via `[data-service]` in `static/css/experience.css`.

### CSS Architecture
| File | Purpose |
|------|---------|
| `static/css/style.css` | Base UI — tokens, buttons, forms, nav, cards, tables |
| `static/css/motion.css` | Shared reveal / tilt / spotlight / nav motion |
| `static/css/home-motion.css` | Hero, ticker, showcase, CTA video styling |
| `static/css/experience.css` | Service tones, worker/auth/dashboard/booking screens |

### JS Modules
| File | Purpose |
|------|---------|
| `static/js/main.js` | Nav, filters, charts, booking helpers |
| `static/js/motion.js` | Reveal-on-scroll, counters, tilt, spotlight |
| `static/js/showcase.js` | Auto-advancing video showcase (tabs, pause, keys) |
| `static/js/experience.js` | Auth/booking page touches |

---

## 📸 Screenshots

### Home — Ambient Video Hero
![Home Page Hero](static/images/screenshots/home-hero.png)
*Video hero with verified-pro eyebrow pill, staggered headline and animated stat counters*

### Worker Listing
![Workers](static/images/screenshots/workers.png)
*Service chips, search, filters and color-coded worker cards with verified badges*

### Worker Profile
![Worker Detail](static/images/screenshots/worker-detail.png)
*Profile header with rating history, verified status and availability*

### Booking
![Booking](static/images/screenshots/booking.png)
*Specialty-filtered service types and a live price summary with Pay After Service*

### Login
![Login](static/images/screenshots/login.png)
*Split-screen auth layout with demo account shortcuts*

### Register
![Register](static/images/screenshots/register.png)
*Customer / Worker registration with a one-minute signup promise*

---

## 🎬 Showcase Films

The homepage rotates short clips of real work. Placeholder footage is from
[Mixkit](https://mixkit.co) (free license); credits and processing notes live in
[`static/videos/CREDITS.md`](static/videos/CREDITS.md).

| Carpenter | Painter | Mechanic |
|-----------|---------|----------|
| ![Carpenter still](static/images/posters/carpenter-poster.jpg) | ![Painter still](static/images/posters/painter-poster.jpg) | ![Mechanic still](static/images/posters/mechanic-poster.jpg) |

---

## 📊 Analytics

The home page stats section uses **Chart.js** for:
- **Monthly Bookings** — bar chart comparing last year vs this year
- **Service Distribution** — doughnut chart of popular services
- **Customer Satisfaction** — circular progress indicator
- **Live Counters** — animated worker/service/state numbers

---

## 🛠️ Tech Stack

### Backend
- **Django 4.2–5.0** with templates engine
- **SQLite** (development), PostgreSQL-ready (see `hiremate/settings_production.py`)
- **Django Auth**, Razorpay-ready payment scaffolding

### Frontend
- **HTML5, CSS3, vanilla JavaScript** — no frontend build step
- **Chart.js** — charts and data visualization
- **Font Awesome 6** — icons
- **Google Fonts** — typography

### Maps & Location
- **Leaflet.js** — interactive location picking
- **OpenStreetMap** — free map tiles
- **Nominatim API** — address search and reverse geocoding
- **Geolocation API** — browser location detection

### Quality Tooling
- **Playwright + Google Chrome** (repo-local, `tools/visual-review/`) — real-browser visual QA with screenshots, overflow/console/HTTP checks. See [`tools/visual-review/README.md`](tools/visual-review/README.md).
- **Django CI** — GitHub Actions workflow running tests across Python versions

---

## 📁 Project Structure

```
HireMate/
├── accounts/            # Auth, customer & worker registration, profiles
├── bookings/            # Booking flow, pricing, payments, location
├── profiles/            # Worker discovery (listing, detail, filters)
├── ratings/             # Rating & review system
├── templates/           # Django templates (home, auth, workers, bookings)
├── static/
│   ├── css/             # style / motion / home-motion / experience
│   ├── js/              # main / motion / showcase / experience
│   ├── images/          # logo, favicons, posters, screenshots
│   └── videos/          # placeholder showcase films (+ CREDITS.md)
├── tools/
│   └── visual-review/   # Playwright-powered visual QA harness
├── hiremate/            # Project settings (base + production)
└── manage.py
```

---

## ⚙️ Installation

### Prerequisites
- Python 3.10+
- pip

### Local Setup

```bash
# Clone the repository
git clone https://github.com/sagar-coder29/Hiremate.git
cd Hiremate

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Seed demo data (demo accounts + sample workers)
python manage.py seed_data

# Start the development server
python manage.py runserver 127.0.0.1:8000
```

Open http://127.0.0.1:8000 in your browser.

### Optional: visual review

```bash
cd tools/visual-review
npm install
npm run review   # server must be running; screenshots → artifacts/<timestamp>/
```

---

## 🔐 Demo Credentials

Seeded via `python manage.py seed_data`.

### Customer Account
- **Username:** `demo_customer`
- **Password:** `demo1234`

### Worker Account
- **Username:** `demo_worker`
- **Password:** `demo1234`

<details>
<summary>Additional seeded accounts</summary>

Extra sample workers use `worker1234` and sample customers use `customer1234`
as their passwords (usernames are visible on the login helper / admin).
</details>

---

## 🚀 Deployment

### PythonAnywhere (Recommended)

1. Create an account at [pythonanywhere.com](https://pythonanywhere.com)
2. Open a Bash console and clone the repo:
   ```bash
   git clone https://github.com/sagar-coder29/Hiremate.git
   ```
3. Create a virtualenv and install:
   ```bash
   cd Hiremate
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
4. Run migrations and collect static:
   ```bash
   python manage.py migrate
   python manage.py collectstatic
   ```
5. Configure the web app in the dashboard and point static files to `/home/<username>/Hiremate/static`

> ⚠️ `hiremate/settings.py` also has `hiremate/settings_production.py` for
> production deployments. The dev settings currently contain temporary
> Cloudflare preview tunnel settings (CSRF/proxy) that should be removed
> before a production deploy.

---

## 🌐 Live Demo

**Live URL:** https://sagar-coder29.pythonanywhere.com

---

## 📝 Recent Updates

### v4.0 (November 2026) — Motion-rich redesign
- **Ambient video hero** with staggered word-by-word headline and scroll cue
- **Service showcase** — auto-advancing Carpenter → Painter → Mechanic films with tabs, pause control and keyboard arrows
- **Service ticker** marquee with per-service icons
- **New per-service accent tone system** (`data-service` CSS variables) replacing hard-coded purples in service contexts
- **Shared motion layer** (`motion.css`/`motion.js`) — reveals, tilts, spotlight, counters; respects `prefers-reduced-motion`
- **Bright, friendly visual language** — soft gradients, rounded cards, comfortable spacing
- **`tools/visual-review`** — Playwright-based real-browser QA harness
- Placeholder **showcase films** (Mixkit, free license) with `CREDITS.md`

### v3.1 (April 2026)
- Simplified single-page booking, smart service selection
- Interactive map location picking and address auto-detect

### v3.0 (April 2026)
- Glassmorphism UI pass, trust section, verified badges

### v2.x (March 2026)
- Chart.js analytics, address auto-fill, multi-slot scheduling, Google OAuth

### v1.0 (Initial Release)
- Auth, worker listing, bookings and ratings

---

## 🧪 Tests & CI

- GitHub Actions workflow (`.github/workflows/django.yml`) runs the Django test
  suite across multiple Python versions on every push/PR.
- Booking, payment and location flows have dedicated tests.

---

## 📝 License

This project is open source and available under the MIT License.

---

## 👨‍💻 Author

**Sagar Kumar Jha**
- GitHub: [@sagar-coder29](https://github.com/sagar-coder29)

---

## 🙏 Acknowledgments

- [Django](https://www.djangoproject.com/) — backend framework
- [Chart.js](https://www.chartjs.org/) — data visualization
- [Leaflet](https://leafletjs.com/) + [OpenStreetMap](https://www.openstreetmap.org/) — maps and geocoding
- [Font Awesome](https://fontawesome.com) — icons
- [Mixkit](https://mixkit.co) — placeholder showcase footage

⭐ If you found this project useful, please give it a star!
