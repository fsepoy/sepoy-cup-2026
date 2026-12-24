<div align="center">

<img src="public/assets/trophies/trophy-cup.png" alt="The Sepoy Cup" width="120" />

# 🏆 Sepoy Cup

**The family football gaming tournament**

[![Live Site](https://img.shields.io/badge/🌐_Live_Site-fsepoy.github.io-1a2e5a?style=for-the-badge&labelColor=0d1b35&color=d4a574)](https://fsepoy.github.io/sepoy-cup-2026)
[![Deploy](https://img.shields.io/github/actions/workflow/status/fsepoy/sepoy-cup-2026/deploy.yml?style=for-the-badge&label=Deploy&labelColor=0d1b35&color=3a8a5a)](https://github.com/fsepoy/sepoy-cup-2026/actions)
[![Tests](https://img.shields.io/badge/Tests-Vitest-1a2e5a?style=for-the-badge&labelColor=0d1b35&color=d4a574)](https://vitest.dev)

*Now playing: **Edition II** · Winter 2026*

</div>

---

## 👋 Welcome

The Sepoy Cup is our family's football video game tournament. Six nations are drawn into two groups, the top two of each group reach the semi-finals, and the winner of the Final takes the Legacy Cup.

This repository holds the tournament website: live group tables and fixtures, the knockout bracket, the champion's certificate, and a private admin page for entering scores. It is reused for every edition.

---

## 📜 History

The first Sepoy Cup was played in the summer of 2026, alongside the FIFA World Cup. It introduced the format, the rules and the Legacy Cup, and Belgium became its first champion. [Read about the edition that started it all](docs/archive/2026-summer/README.md).

Every new tournament is a new edition, numbered in order.

| Edition | When | Champion |
|---|---|---|
| [I](docs/archive/2026-summer/README.md) | Summer 2026 | 🇧🇪 Belgium |
| [II](docs/editions/2026-winter.md) | Winter 2026 | *to be played* |

---

## ✨ Features

| Feature | Description |
|---|---|
| 🏟️ **Group Standings** | Auto-calculated tables for Groups A & B — points, goal difference, then tie-break matches |
| ⚽ **Fixtures & Results** | All matches, including tie-breaks and penalty scores, shown as they're entered |
| 🗂️ **Knockout Bracket** | Auto-seeded semi-finals from group standings, with animated reveal |
| 🥇 **Champion Section** | Confetti celebration + champion banner when the tournament ends |
| 📜 **Certificate Generator** | Download a printable PNG champion's certificate |
| 🏛️ **Hall of Champions** | Every edition and its winner, with past editions open to view |
| 🔐 **Admin Panel** | Secure score entry via GitHub PAT — no backend needed |
| 🌙 **Light / Dark Theme** | Matches the tournament pack in light; elegant dark inversion with a click |
| 📱 **Fully Responsive** | Works on desktop, tablet, and mobile |
| ⚡ **Zero Backend** | Static site — data lives in a public GitHub JSON file |

---

## 🏟️ Tournament

6 nations in 2 groups of 3 → 2 semi-finals → 3rd place play-off → Final. The full rules are in [tournament-governance.md](tournament-governance.md).

---

## 📚 Documents, archive and tournament pack

| What | Where |
|---|---|
| Rules for every edition | [tournament-governance.md](tournament-governance.md) |
| Current edition: teams and results | [docs/editions/](docs/editions/2026-winter.md) |
| Past editions: results, players, screenshots | [docs/archive/](docs/archive/README.md) |
| Printable tournament pack: certificate, bracket, sheet, rules, trophy artwork | [assets/tournament-pack/](assets/README.md) |
| Design and branding | [branding.md](branding.md) |

**Certificates** come in two forms:
- **From the site:** once the Final is played, the champion section offers a certificate download with the champion, edition and year filled in.
- **From the pack:** a printable [certificate design](assets/tournament-pack/2026/sepoy-cup-2026-certificate.png). The year is part of the artwork, so each new year needs a new pack.

**Archiving:** when an edition ends, its record moves from `docs/editions/` to `docs/archive/<year>-<season>/`, and its final data file is kept unchanged in the data repo.

---

## 🔁 Starting a new edition

1. Add a data file to [`sepoy-cup-data`](https://github.com/fsepoy/sepoy-cup-data) at `<year>/<game>/<season>-<year>-data.json`, with the new teams and fixtures, the `year`, the `game`, and `edition` set to the previous number plus one.
2. Add an entry for it in `editions.json` in the same repo and set `current` to its number. No code change is needed.
3. Add any new flags to `public/assets/flags/` and register them in `src/lib/assets.js`.
4. Archive the finished edition ([how](docs/archive/README.md)) and add `docs/editions/<year>-<season>.md`.
5. For a new year, add a new pack under [`assets/tournament-pack/`](assets/README.md).

---

## 🏗️ Architecture

```
┌─────────────────────────────────────┐     ┌──────────────────────────────────┐
│   fsepoy/sepoy-cup-2026             │     │   fsepoy/sepoy-cup-data          │
│   (this repo)                       │     │                                  │
│                                     │     │   <year>/<game>/*.json           │
│   Vite app  ──────────── reads ──────────▶│   (teams, fixtures, scores)      │
│                                     │     │                                  │
│   Admin panel ──── writes via ──────────▶│   GitHub Contents API            │
│                    PAT              │     │   (PAT-gated, committed as JSON) │
│                                     │     └──────────────────────────────────┘
│   GitHub Actions → gh-pages branch  │
└─────────────────────────────────────┘
           │
           ▼
   https://fsepoy.github.io/sepoy-cup-2026
```

**Key decisions:**
- 🚫 No backend, no database, no server costs
- 📦 Data versioned in git, one file per edition
- 🔑 PAT stored in `localStorage` only — never in source code
- 🛡️ All JSON data sanitised with `escapeHtml()` before rendering

---

## 🛠️ Tech Stack

| Layer | Choice |
|---|---|
| ⚡ Build | [Vite 6](https://vitejs.dev) — vanilla JS, no framework |
| 🎬 Animations | [GSAP 3](https://gsap.com) — scroll triggers, trophy float, confetti |
| 🖼️ Certificate | [html2canvas](https://html2canvas.hertzen.com) — PNG export |
| 🎨 Styling | Custom CSS with design tokens (`--color-navy`, `--color-gold`, …) |
| 🧪 Testing | [Vitest](https://vitest.dev) — 28 unit tests |
| 🌐 Hosting | GitHub Pages (`gh-pages` branch) |
| 📡 Data API | GitHub Contents API (read raw · write via PAT) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- GitHub CLI (`gh`) authenticated as `fsepoy`
- A GitHub PAT with `repo` scope (for admin score entry)

### Install & Run

```bash
# Clone the repo
git clone https://github.com/fsepoy/sepoy-cup-2026.git
cd sepoy-cup-2026

# Install dependencies
npm install

# Start dev server
npm run dev
# → http://localhost:5173/sepoy-cup-2026/
```

### Available Commands

| Command | Action |
|---|---|
| `npm run dev` | Start local dev server |
| `npm run build` | Production build to `dist/` |
| `npm run test` | Run Vitest unit tests |
| `npm run preview` | Preview production build locally |

---

## 🔐 Admin Panel

The admin panel (`/admin.html`) is used to enter match scores. It is **not linked** from the public site.

1. Navigate to `https://fsepoy.github.io/sepoy-cup-2026/admin.html`
2. Enter your GitHub PAT in the PAT section and click **Save to Browser**
3. Enter home/away scores for any fixture
4. Click **Save Score** — the JSON is committed to `sepoy-cup-data` automatically

> ⚠️ The PAT is stored only in your browser's `localStorage`. It is never transmitted anywhere except the GitHub API `Authorization` header.

---

## 📁 Project Structure

```
sepoy-cup-2026/
├── 📄 index.html              Public tournament site
├── 📄 admin.html              Admin score entry (not linked publicly)
├── 📄 vite.config.js
├── 📁 public/assets/          Served by the site
│   ├── 📁 flags/
│   └── 📁 trophies/
├── 📁 assets/                 Print and design originals
├── 📁 docs/                   Edition records, archive, screenshots
├── 📁 src/
│   ├── 📄 main.js             Public site entry point
│   ├── 📄 admin.js            Admin entry point
│   ├── 🎨 style.css           Design system tokens + theme variables
│   ├── 📁 components/
│   │   ├── hero.js            Trophy + title hero section
│   │   ├── groups.js          Group standings tables
│   │   ├── fixtures.js        Match cards + results
│   │   ├── bracket.js         Knockout bracket (SVG)
│   │   ├── champion.js        Champion reveal + confetti
│   │   ├── certificate.js     PNG certificate generator
│   │   ├── hall.js            Hall of Champions
│   │   ├── theme-toggle.js    🌙/☀️ floating toggle button
│   │   └── admin/             Admin panel components
│   └── 📁 lib/
│       ├── data.js            Fetch + validate tournament JSON
│       ├── editions.js        Edition list (editions.json)
│       ├── standings.js       Group table calculation (pure)
│       ├── knockout.js        Bracket seeding + resolution
│       ├── github.js          GitHub Contents API wrapper
│       ├── result.js          Who won a match (goals, then penalties)
│       ├── assets.js          Asset registry
│       ├── theme.js           Theme init / toggle / storage
│       └── utils.js           escapeHtml() XSS guard
├── 📁 .github/workflows/
│   └── deploy.yml             Auto-deploy to GitHub Pages on push
├── 📄 CLAUDE.md               Project docs for Claude Code
├── 📄 branding.md             Design system reference
├── 📄 tournament-governance.md Tournament rules
└── 📄 handover.md             Living session handover doc
```

---

## 🎨 Design System

The app uses the **Sepoy Cup** tournament pack aesthetic (see [branding.md](branding.md)):

```css
--color-navy:        #1a2e5a   /* Primary navy */
--color-gold:        #d4a574   /* Warm gold */
--color-gold-bright: #f0c060   /* Gold headings */
--color-cream:       #f5f1e8   /* Light background */
```

**Fonts:** [Bebas Neue](https://fonts.google.com/specimen/Bebas+Neue) (display) + [Inter](https://fonts.google.com/specimen/Inter) (body)

**Theme switching** is instant via CSS custom properties on `data-theme="light|dark"`.

---

## 🗂️ Data Repository

Match data lives in a separate public repo: [`fsepoy/sepoy-cup-data`](https://github.com/fsepoy/sepoy-cup-data)

```
sepoy-cup-data/
├── editions.json                       ← list of editions, and which is current
└── <year>/
    └── <game>/
        └── <season>-<year>-data.json   ← one per edition: teams, fixtures, scores
```

```json
{
  "current": 2,
  "editions": [
    { "edition": 1, "label": "Summer 2026", "champion": "Belgium", "path": "2026/fc24/summer-2026-data.json" },
    { "edition": 2, "label": "Winter 2026", "champion": null, "path": "2026/fc26/winter-2026-data.json" }
  ]
}
```

The admin panel writes only to the current edition's file. A `champion` of `null` is worked out from that edition's scores. Until `editions.json` exists, the app uses the same list built into `src/lib/editions.js`.

---

## 🧪 Tests

```bash
npm run test
```

31 unit tests covering:
- ✅ Standings calculation and tie-break rules
- ✅ Knockout seeding from group standings
- ✅ Data validation
- ✅ Edition list validation
- ✅ Bracket resolution from fixture data

---

## 🔒 Security

| Concern | Mitigation |
|---|---|
| PAT exposure | Never in source code — `localStorage` only, passed as parameter |
| XSS | `escapeHtml()` applied to all JSON data rendered via `innerHTML` |
| Admin access | Not linked from public site; PAT required to commit any changes |
| Supply chain | Pinned `package-lock.json`; minimal, well-known dependencies |

---

## 📡 Deployment

Pushes to `main` auto-deploy via GitHub Actions:

```
push to main → npm ci → vite build → peaceiris/actions-gh-pages → gh-pages branch
```

Live at: **https://fsepoy.github.io/sepoy-cup-2026**

---

## 📸 Screenshots

<div align="center">

### 🌟 Light Theme

![Public Site — Light](docs/screenshots/full-page-light.png)

### 🌙 Dark Theme

![Public Site — Dark](docs/screenshots/full-page-dark.png)

### 🔐 Admin Panel

| Light | Dark |
|---|---|
| ![Admin Light](docs/screenshots/full-page-light-admin.png) | ![Admin Dark](docs/screenshots/full-page-dark-admin.png) |

</div>

---

<div align="center">

Made with ⚽ + ❤️ for the family · Sepoy Cup

*May the best team win* 🏆

---

<img src="docs/screenshots/claude-icon-small.png" alt="Claude Code" height="16" style="vertical-align:middle;opacity:0.6;" /> <span style="color:#9ca3af;font-size:13px;">Vibe coded with Claude Code</span>

</div>
