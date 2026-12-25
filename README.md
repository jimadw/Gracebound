# Gracebound — Elden Ring Guide & Build Companion

> A 100% static, offline-ready Elden Ring guide, tactical boss planner, and build evaluator — zero backend, zero accounts, zero tracking.

**Live Demo:** [https://jimadw.github.io/Gracebound/](https://jimadw.github.io/Gracebound/)

---

## Overview

**Gracebound** is a dark-themed, self-contained companion web application for *Elden Ring* built for instant offline use. All 944 Wiki entries, 13 starting classes, 5 combat playstyles, 22 boss matchup profiles, and Lands Between map coordinates are bundled locally into classic non-module scripts, so the app runs identically whether hosted on GitHub Pages or opened directly from disk (`file://`) by double-clicking `index.html`.

---

## Key Features

### 1. Wiki Search (Elden Ring Codex)
- **Instant Local Search:** Filter **944 bundled entries** across **Bosses (104)**, **Weapons (306)**, **Items (447)**, and **Talismans (87)** with debounced relevance ranking, category pills, and quick-search chips.
- **Rich Mini-Wiki Cards:** Inspect lore descriptions, weapon Attack Power, Guarded Negation, Attribute Scaling, Required Attributes, Boss HP/Locations/Drops, and Talisman/Item effects—complete with category-styled offline image fallbacks.
- **Cross-Mode Actions:** Jump straight from any Wiki entry into **Battle Advisor** or **Highlight on Map** with a single click.

### 2. Battle Advisor & Tactical Planner
- **Configurable Loadout:** Choose from **5 Playstyles** (*Aggressive / Pressure*, *Cautious / Spacing*, *Guard Counter / Tank*, *Spellblade / Hybrid*, *Status / Relentless Proc*), **Main Scaling Stat** (`STR`, `DEX`, `INT`, `FAI`, `ARC`), any of the **306 Equipped Weapons**, and a **Target Rune Level** (`80`, `120`, `150`, `200` presets or custom `40–250` slider).
- **Optimal Stat Allocation:** Recommends the best starting class and distributes points respecting authentic Elden Ring soft caps, weapon requirements, and survivability floors—with a one-click **Send to Build Rater** handoff.
- **Combat Loops & Tactics:** Structured 4-phase combat loops, tactical notes, and recommended talisman loadouts tailored to the active playstyle.
- **Live Boss Matchups:** Dynamically scores **22 major bosses** into **Good**, **Neutral**, and **Bad** tiers based on playstyle rhythm, weapon damage types, and elemental/status weaknesses or resistances.
- **Lands Between Tactical Chart:** Static `4:3` SVG cartographic map (`./maps/lands-between-map.svg`) with percentage-positioned (`%`) pins for boss arenas and 20 iconic weapon drops.

### 3. Build Rater & Soft-Cap Optimizer
- **Interactive Attribute Allocation:** Adjust all 8 attributes via sliders, `±1` steppers, or direct numeric input with strict enforcement of starting class minimums and `99` hard caps.
- **Live Mechanics & Vitals:** Automatic Rune Level calculation (`sum(all 8 stats) - 79`), real-time HP/FP/Stamina/Equip Load estimates, and per-attribute soft-cap status badges.
- **1H / 2H Weapon Requirement Audit:** Toggle **Two-Handing (+50% effective Strength)** to verify weapon requirements and deficits in real time.
- **Score, Grade & Sub-Scores:** Weighted `0–100` score and `S–F` letter grade broken down into **Survivability (40%)**, **Weapon Synergy (35%)**, and **Stat Efficiency (25%)**, paired with prioritized actionable suggestions.
- **One-Click Apply Suggested Fix + Undo:** Deterministically trims over-cap bloat, meets weapon requirements, hits Vigor targets, and funnels surplus points into optimal weapon scaling—with single-click **Undo** and **Reset to Class**.

---

## Offline & Local Usage

### Direct File Open (`file://`)
No server or build step is required to use Gracebound:
1. Download or clone the repository.
2. Double-click `index.html` in your file explorer.
3. The app boots directly in any modern browser with zero `fetch()` or ES module CORS errors.

### Local Development Server & Build
```bash
npm install
npm run dev      # Start Vite dev server
npm test         # Run unit, integration, and file:// offline verification tests
npm run build    # Type-check and rebuild ./assets/app.js and ./assets/app.css
npm run preview  # Preview production build locally
```

---

## Project Structure

```text
ER_advisor/
├── index.html                    # Entry point (classic non-module <script> tags, relative ./ paths)
├── favicon.svg                   # Custom SVG favicon
├── assets/
│   ├── app.js                    # Compiled IIFE bundle (GraceboundApp)
│   └── app.css                   # Compiled Tailwind CSS v4 + custom dark UI styles
├── data/
│   ├── fanapi-bundle.js          # Bundled Elden Ring Fan API catalog (window.FAN_API_DATA)
│   └── app-data.js               # Curated playstyles, boss matchups & map pins (window.APP_DATA)
├── maps/
│   └── lands-between-map.svg     # Static 4:3 cartographic SVG map of The Lands Between
├── src/
│   ├── main.tsx & App.tsx        # React 19 entry point and top-level state orchestration
│   ├── index.css                 # Design tokens, custom controls & landscape responsive rules
│   ├── types/                    # TypeScript interfaces & window global declarations
│   ├── services/                 # Offline catalog search & localStorage TTL cache
│   ├── engine/                   # Elden Ring mechanics, Battle Advisor, Build Rater & Map Resolver
│   └── components/               # TopNav, WikiSearch, BattleAdvisor, LandsBetweenMap & BuildRater
└── tests/
    └── fileProtocol.test.mjs     # JSDOM offline file:// boot & relative path verification
```

For full technical details—including data schemas, exact scoring formulas, soft-cap tables, and maintenance instructions—see [DOCUMENTATION.md](./DOCUMENTATION.md).

---

## Companion Worlds

Explore the other static offline companions in the **Bound** series:

| Companion | World / Game | Status | Live Link |
| :--- | :--- | :--- | :--- |
| **Gracebound** | *Elden Ring* (The Lands Between) | Live | [jimadw.github.io/Gracebound](https://jimadw.github.io/Gracebound/) |
| **Soulbound** | *Dark Souls Trilogy* | Live | [jimadw.github.io/Soulbound](https://jimadw.github.io/Soulbound/) |
| **Shellbound** | *Hollow Knight* | Live | [jimadw.github.io/Shellbound](https://jimadw.github.io/Shellbound/) |
| **Guiltbound** | *Blasphemous 1 & 2* | Live | [jimadw.github.io/Guiltbound](https://jimadw.github.io/Guiltbound/) |

---

## Credits & License

- Game catalog data sourced from the free, open-source [Elden Ring Fan API](https://eldenring.fanapis.com/) and bundled locally for offline operation.
- Released under the [MIT License](./LICENSE).
