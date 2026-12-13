# Gracebound — Elden Ring Guide & Build Companion

A 100% static, offline-ready, English-only Elden Ring companion web application with **no backend, no online database, no user accounts, and no tracking**. Works both by double-clicking `index.html` directly (`file://`) and when hosted on GitHub Pages.

## Features

- **Wiki Search**: Instant search across bundled Elden Ring Fan API entries (**Bosses**, **Weapons**, **Items**, and **Talismans**) with category filter pills, rich Mini-Wiki detail cards (stats, scaling, drops, effects, and graceful offline image fallbacks), and one-click actions to open an entry in Battle Advisor or highlight its location on the map.
- **Battle Advisor**: Configure **Playstyle**, **Main Scaling Stat**, **Equipped Weapon**, and **Target Rune Level** (`80`, `120`, `150`, `200`, or custom `40–250`) to generate optimal soft-cap stat allocations, structured combat loops & tactical tips, categorized **Good / Neutral / Bad** boss matchups, and percentage-based (`%`) highlight pins on a static Lands Between cartographic map.
- **Build Rater**: Interactive attribute editor enforcing authentic Elden Ring starting class minimums and `99` hard caps, automatic Rune Level calculation, soft-cap indicators, one-handed / two-handed (`+50% STR`) weapon requirement checks, an Overall Score & Letter Grade (`S–F`) with **Survivability**, **Weapon Synergy**, and **Stat Efficiency** sub-scores, actionable suggestions, and one-click **Apply Suggested Fix** with **Undo**.

## Usage

- **Offline / Direct Open**: Double-click `index.html` in your file explorer to open the app directly in any modern browser.
- **GitHub Pages**: Push this repository to GitHub and enable **Settings → Pages → Deploy from a branch (`main` / root)**. All asset paths are relative (`./...`), so subpath deployments (`https://<username>.github.io/<repo>/`) work out of the box.

## Development

```bash
npm install
npm test
npm run build
```

`npm run build` compiles TypeScript and updates the classic non-module static bundle in `./assets/app.js` and `./assets/app.css`.

## Credits

Game data sourced from the free, open-source [Elden Ring Fan API](https://eldenring.fanapis.com/) and bundled locally for instant offline use.
