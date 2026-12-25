# Gracebound — Technical Documentation

Comprehensive technical reference for **Gracebound** (Elden Ring Guide & Build Companion), strictly verified against the workspace source files, compiled assets, and bundled datasets.

---

## 1. Architecture Overview

Gracebound is a **100% static, offline-ready** single-page application authored in **React 19**, **TypeScript 5.8**, and **Tailwind CSS v4**, compiled by **Vite 6** into a classic non-module IIFE bundle.

### Offline & Zero-Backend Design
- **No ES Module Runtime Tags:** `vite.config.ts` compiles `src/main.tsx` with `format: 'iife'`, `name: 'GraceboundApp'`, `inlineDynamicImports: true`, and `cssCodeSplit: false` into `./assets/app.js` and `./assets/app.css`. Because `index.html` contains zero `<script type="module">` tags, browsers can execute it directly over `file://` without CORS restrictions.
- **Zero Runtime Data Fetches:** All game records and tactical metadata are pre-bundled into two global scripts (`window.FAN_API_DATA` and `window.APP_DATA`). `src/services/eldenRingApi.ts` reads exclusively from `window.FAN_API_DATA`—no `fetch()` calls are made at runtime.
- **Graceful Offline Fallbacks:**
  - `index.html` links Google Fonts (`Cinzel`, `Inter`, `JetBrains Mono`) for enhanced typography when online, falling back cleanly to `Georgia`, system sans-serif, and `ui-monospace` offline.
  - Bundled weapon, item, talisman, and boss entries reference remote `eldenring.fanapis.com` image URLs (or `null`); `EntityImage` listens for `onError` and automatically renders category-themed vector emblem fallbacks when offline or missing.
- **Relative Asset Paths:** `base: './'` in `vite.config.ts` and `./` links in `index.html` ensure compatibility with both `file://` and GitHub Pages subpath deployments (`https://jimadw.github.io/Gracebound/`).

### Script & Asset Loading Order (`index.html`)

All local assets carry a `?v=5` cache-busting query string and load in this exact order:

1. `<link rel="icon" type="image/svg+xml" href="./favicon.svg?v=5" />`
2. `<link rel="stylesheet" href="./assets/app.css?v=5" />`
3. `<script src="./data/fanapi-bundle.js?v=5"></script>` → attaches `window.FAN_API_DATA`
4. `<script src="./data/app-data.js?v=5"></script>` → attaches `window.APP_DATA`
5. `<script src="./assets/app.js?v=5"></script>` → executes `GraceboundApp` IIFE and mounts `<App />` into `<div id="root">`

---

## 2. File & Directory Reference

### Root Files
| File | Purpose |
| :--- | :--- |
| `index.html` | Static HTML shell loading stylesheets, global data bundles, and the IIFE app bundle in strict order. |
| `favicon.svg` | Custom SVG favicon. |
| `package.json` | Project metadata, React 19 / Lucide dependencies, Vite 6 / Tailwind v4 / Vitest 3 devDependencies, and npm scripts. |
| `vite.config.ts` | Vite build config outputting `./assets/app.js` (IIFE `GraceboundApp`) and `./assets/app.css` (`cssCodeSplit: false`, `publicDir: false`). |
| `tsconfig.json` | Strict TypeScript configuration (`ES2022`, `react-jsx`, `strict: true`, `noUnusedLocals`, `noUnusedParameters`). |
| `vitest.config.ts` | Vitest configuration using `jsdom` environment, global test APIs, and `vitest.setup.mjs`. |
| `vitest.setup.mjs` | Test setup file registering `@testing-library/jest-dom` matchers. |
| `LICENSE` | MIT License. |

### Static Runtime Output, Data & Maps
| Path | Purpose |
| :--- | :--- |
| `assets/app.js` | Built production IIFE bundle (`GraceboundApp`, ~338 KB). |
| `assets/app.css` | Built production stylesheet (Tailwind v4 + custom CSS rules, ~62 KB). |
| `data/fanapi-bundle.js` | Bundled Elden Ring Fan API dataset assigned to `window.FAN_API_DATA` (~540 KB). |
| `data/app-data.js` | Curated companion metadata (playstyles, boss matchups, map coordinates) assigned to `window.APP_DATA` (~33 KB). |
| `maps/lands-between-map.svg` | Static cartographic SVG map (`viewBox="0 0 1000 750"`, `4:3` aspect ratio). |

### Source (`src/`) & Tests
| Path | Purpose |
| :--- | :--- |
| `src/main.tsx` | React 19 `createRoot` entry point importing `App` and `index.css`. |
| `src/App.tsx` | Top-level application state, catalog initialization, mode switching (`wiki` / `advisor` / `rater`), smooth scroll-to-top, and cross-mode handoffs. |
| `src/index.css` | Tailwind v4 entry, CSS custom properties, typography helpers, custom dark controls, scrollbars, animations, and mobile landscape media queries. |
| `src/types/eldenRing.ts` | Core TypeScript types (`StatKey`, `DamageStatKey`, `BuildStats`, `ApiBoss`, `ApiWeapon`, `ApiItem`, `ApiTalisman`, `ApiClass`, `PlaystyleMeta`, `BossMatchupMeta`, `MapPinCoordinate`, `AppMode`). |
| `src/types/globals.d.ts` | Global `Window` interface augmentation for `window.FAN_API_DATA` (`FanApiDataBundle`) and `window.APP_DATA` (`AppDataBundle`). |
| `src/services/cache.ts` | Two-tier in-memory + `localStorage` cache (`er_companion_v1:` prefix) with TTL expiration and quota-eviction fallback. |
| `src/services/eldenRingApi.ts` | Offline data access layer (`searchWiki`, `fetchAllWeapons`, `fetchAllBosses`, `fetchStartingClasses`, `FALLBACK_CLASSES`, featured browse ordering, relevance sorting). |
| `src/engine/eldenRingMechanics.ts` | Rune Level formula, HP/FP/Stamina/Equip Load piecewise estimators, `SOFT_CAPS`, `getSoftCapStatus`, weapon scaling/requirement parsers, and 1H/2H requirement checks. |
| `src/engine/battleAdvisor.ts` | Optimal starting class picker, soft-cap stat allocator (`computeOptimalAllocation`), weapon damage profile inference, and boss matchup evaluator (`evaluateBossMatchups`). |
| `src/engine/buildRater.ts` | Build scoring engine (`rateBuild`), letter grade mapping, actionable suggestions generator, and deterministic auto-optimizer (`computeSuggestedFix`). |
| `src/engine/mapResolver.ts` | Resolves bosses, weapons, and wiki entries to percentage-based (`x`, `y`) `ResolvedMapPin` coordinates. |
| `src/components/TopNav.tsx` | Sticky header (`z-[1000]`), desktop segmented mode switcher, Companion Worlds dropdown (`The Lands Between`), and mobile slide-down drawer. |
| `src/components/common/StateViews.tsx` | Shared dark UI primitives: `CustomSelect`, `WeaponPicker`, `EntityImage`, `ErrorBanner`, and `LoadingGrid`. |
| `src/components/wiki/WikiSearchMode.tsx` | Wiki Search view with debounced search (`180ms`), category pills, quick-search chips, and 2-column master-detail layout. |
| `src/components/wiki/MiniWikiCard.tsx` | Sticky detail inspector for Bosses, Weapons, Items, and Talismans with `Open in Battle Advisor` and `Highlight on Map` triggers. |
| `src/components/advisor/BattleAdvisorMode.tsx` | Battle Advisor configuration bar, Optimal Stat Allocation bars, Combat Loop & Tips panel, Good/Neutral/Bad Boss Matchups tabs, and map integration. |
| `src/components/advisor/LandsBetweenMap.tsx` | `4:3` static map container rendering percentage-positioned boss/weapon markers with pulsing active ring and editorial pin footer. |
| `src/components/rater/BuildRaterMode.tsx` | Starting class & weapon selectors, 2H toggle, requirement check strip, 8 attribute controls, live grade/sub-scores card, Apply Suggested Fix + Undo, and suggestions list. |
| `src/engine/__tests__/*.test.ts` | Unit tests for `eldenRingMechanics`, `battleAdvisor`, and `buildRater`. |
| `src/services/__tests__/cache.test.ts` | Unit tests for `cache.ts` TTL and storage behavior. |
| `src/__tests__/App.integration.test.tsx` | Full React integration tests across Wiki Search, Battle Advisor, and Build Rater flows. |
| `tests/fileProtocol.test.mjs` | JSDOM offline verification ensuring `index.html` has zero ES modules, uses `./` paths with `?v=5`, blocks `fetch()`, and renders cleanly. |

---

## 3. Data Schemas & Exact Dataset Inventory

> **Scope Note:** The current bundled datasets cover **Bosses**, **Weapons**, **Items**, **Talismans**, **Starting Classes**, **Playstyles**, **Boss Matchups**, and **Map Coordinates**. Separate Spells (Sorceries/Incantations) and Ashes of War tables are not part of the current `window.FAN_API_DATA` bundle.

### 3.1 `window.FAN_API_DATA` (`./data/fanapi-bundle.js`)
- **Metadata:** `generatedAt: "2026-12-13T18:55:24.825Z"`, `source: "https://eldenring.fanapis.com/api"`
- **Exact Counts:**
  - `bosses`: **104**
  - `weapons`: **306**
  - `items`: **447**
  - `talismans`: **87**
  - `classes`: **13** (10 retail classes + 3 Network Test classes: *Bloody Wolf*, *Champion*, *Enchanted Knight*; `FALLBACK_CLASSES` in `eldenRingApi.ts` holds the 10 retail classes)
  - **Total Wiki-Searchable Entries:** **944** (`957` including classes)

#### `ApiBoss`
```ts
interface ApiBoss {
  id: string;
  kind: 'bosses';
  name: string;
  image: string | null;
  region: string;
  description: string;
  location: string;
  drops: string[];
  healthPoints: string;
}
```

#### `ApiWeapon`
```ts
interface StatAmount { name: string; amount: number; }
interface WeaponScaling { name: string; scaling: string; }

interface ApiWeapon {
  id: string;
  kind: 'weapons';
  name: string;
  image: string | null;
  description: string;
  category: string;
  weight: number;
  attack: StatAmount[];             // e.g. Phy, Mag, Fire, Ligt, Holy, Crit, Sorc
  defence: StatAmount[];            // e.g. Phy, Mag, Fire, Ligt, Holy, Boost
  scalesWith: WeaponScaling[];      // e.g. { name: "Str", scaling: "E" }
  requiredAttributes: StatAmount[]; // e.g. { name: "Int", amount: 28 }
}
```

#### `ApiItem` & `ApiTalisman`
```ts
interface ApiItem {
  id: string;
  kind: 'items';
  name: string;
  image: string | null;
  description: string;
  type: string;
  effect: string;
}

interface ApiTalisman {
  id: string;
  kind: 'talismans';
  name: string;
  image: string | null;
  description: string;
  effect: string;
}
```

#### `ApiClass`
```ts
interface ApiClass {
  id: string;
  name: string;
  image: string | null;
  description: string;
  level: number;
  stats: Record<'vigor' | 'mind' | 'endurance' | 'strength' | 'dexterity' | 'intelligence' | 'faith' | 'arcane', number>;
}
```

### 3.2 `window.APP_DATA` (`./data/app-data.js`)
- **Exact Counts:**
  - `playstyles`: **5** (`aggressive`, `cautious`, `guard-counter`, `spellblade`, `status-bleed`)
  - `bossMatchups`: **22** major boss tactical profiles
  - `mapCoordinates`:
    - `mapImage`: `"./maps/lands-between-map.svg"`
    - `aspectRatio`: `"4 / 3"`
    - `regions`: **20** named region coordinates (`{ x: number; y: number }`)
    - `bossPins`: **22** boss arena pins (`MapPinCoordinate`)
    - `weaponDropPins`: **20** iconic weapon drop pins (`MapPinCoordinate`)

#### `PlaystyleMeta`
```ts
interface PlaystyleMeta {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  weights: { vigor: number; mind: number; endurance: number; primary: number; secondary: number };
  minTargets: { vigor: number; mind: number; endurance: number };
  preferredArchetypes: string[];
  recommendedTalismans: string[];
  combatLoop: Array<{ phase: string; action: string }>;
  tacticalTips: string[];
}
```

#### `BossMatchupMeta` & `MapPinCoordinate`
```ts
interface BossMatchupMeta {
  name: string;
  aliases: string[];
  region: string;
  weaknesses: string[];
  resistances: string[];
  pace: 'slow' | 'medium' | 'fast';
  poiseProfile: 'low' | 'medium' | 'high';
  favorsPlaystyles: string[];
  punishesPlaystyles: string[];
  tacticalNote: string;
}

interface MapPinCoordinate {
  x: number;      // 0–100 percentage from left
  y: number;      // 0–100 percentage from top
  region: string;
  detail?: string;
}
```

---

## 4. Core Engines & State

### 4.1 Elden Ring Mechanics (`src/engine/eldenRingMechanics.ts`)

- **Rune Level Formula:**
  $$\text{RL} = \max\left(1,\; \sum_{s \in \text{8 stats}} \text{stat}[s] - 79\right)$$
- **Soft-Cap Table (`SOFT_CAPS`):**

| Attribute | First Milestone (`firstCap`) | Major Soft Cap (`majorCap`) | Hard Practical Cap (`hardPracticalCap`) |
| :--- | :---: | :---: | :---: |
| **Vigor** (`VIG`) | 40 | 60 | 60 |
| **Mind** (`MND`) | 38 | 55 | 60 |
| **Endurance** (`END`) | 25 | 50 | 60 |
| **Strength** (`STR`) | 20 | 55 | 80 |
| **Dexterity** (`DEX`) | 20 | 55 | 80 |
| **Intelligence** (`INT`) | 20 | 50 | 80 |
| **Faith** (`FAI`) | 20 | 50 | 80 |
| **Arcane** (`ARC`) | 45 | 60 | 80 |

- **Soft-Cap Status Tiers (`getSoftCapStatus`):**
  - `value > hardPracticalCap` → `diminishing` (`Over Cap (>X)`)
  - `value >= majorCap` → `softcap` (`Soft Cap (X)`)
  - `value >= firstCap` → `growing` (`Strong (X+)`)
  - otherwise → `base` (`Below X`)
- **Derived Vitals Piecewise Estimators (clamped to `1–99`):**
  - **HP (`estimateHp`):** `≤25`: `round(300 + 500 * ((v-1)/24)^1.5)`; `≤40`: `round(800 + 650 * ((v-25)/15)^1.1)`; `≤60`: `round(1450 + 450 * (1 - (1 - (v-40)/20)^1.2))`; `>60`: `round(1900 + 200 * (1 - (1 - (v-60)/39)^1.2))`. Benchmarks: `40 VIG = 1450`, `60 VIG = 1900`, `99 VIG = 2100`.
  - **FP (`estimateFp`):** `≤15`: `round(50 + 45 * ((m-1)/14))`; `≤35`: `round(95 + 105 * ((m-15)/20))`; `≤60`: `round(200 + 150 * (1 - (1 - (m-35)/25)^1.2))`; `>60`: `round(350 + 100 * ((m-60)/39))`. Benchmarks: `38 MND = 220`, `60 MND = 350`, `99 MND = 450`.
  - **Stamina (`estimateStamina`):** `≤15`: `round(80 + 25 * ((e-1)/14))`; `≤30`: `round(105 + 25 * ((e-15)/15))`; `≤50`: `round(130 + 25 * ((e-30)/20))`; `>50`: `round(155 + 15 * ((e-50)/49))`. Benchmarks: `30 END = 130`, `50 END = 155`, `99 END = 170`.
  - **Max Equip Load (`estimateEquipLoad`):** `≤25`: `45 + 27 * ((e-8)/17)`; `≤60`: `72 + 48 * ((e-25)/35)`; `>60`: `120 + 40 * ((e-60)/39)` (rounded to 1 decimal). Benchmarks: `25 END = 72.0`, `60 END = 120.0`, `99 END = 160.0`.
- **Scaling & Two-Handing (`checkWeaponRequirements`):**
  - Scaling rank map: `S=6, A=5, B=4, C=3, D=2, E=1, '-'=0`.
  - When `twoHanded` is enabled, effective Strength is `Math.floor(stats.strength * 1.5)` and any Strength deficit is calculated as `Math.max(0, Math.ceil(required / 1.5) - actualValue)`.

### 4.2 Build Rater & Apply Suggested Fix (`src/engine/buildRater.ts`)

#### Overall Score & Letter Grades
$$\text{Overall Score} = \text{clamp}_{0..100}\!\left(\text{round}(0.40 \cdot \text{Survivability} + 0.35 \cdot \text{WeaponSynergy} + 0.25 \cdot \text{StatEfficiency})\right)$$

| Grade | Score Threshold |
| :---: | :--- |
| **S** | `>= 92` |
| **A** | `82 – 91` |
| **B** | `70 – 81` |
| **C** | `58 – 69` |
| **D** | `44 – 57` |
| **F** | `< 44` |

#### Sub-Score Breakdown
1. **Survivability (starts at `100`):**
   - Target Vigor by Rune Level (`getTargetVigorForLevel`): `RL >= 120 → 55`, `>= 95 → 45`, `>= 65 → 40`, `>= 35 → 30`, `< 35 → 22`.
   - Vigor deficit penalty: `-min(68, (targetVig - vigor) * 2.5)`. Severity is `critical` if gap `>= 15`, else `warning`.
   - Recommended Endurance: `min(35, max(15, round(14 + (weapon.weight ?? 6) * 0.9 + (RL >= 100 ? 6 : 0))))`. If `RL >= 50` and `endurance < recommendedEnd - 4`, penalty is `-min(22, (recommendedEnd - endurance) * 1.6)`.
2. **Weapon Synergy (starts at `92`, or `75` if no weapon is selected):**
   - Unmet weapon requirements: `-min(65, 28 + totalDeficit * 3.5)` plus a `critical` suggestion per unmet attribute.
   - Primary scaling check (for `RL >= 40`): desired primary stat is `55` (`RL >= 120`), `40` (`RL >= 80`), or `25` (`RL >= 40`). Shortfall penalty: `-min(30, shortfall * 1.1)`. Bonus: `+8` if `topVal >= 50` and all requirements are met.
   - Off-scaling offensive spread: points invested above `max(classBase, weaponReq)` in offensive stats not listed in `weapon.scalesWith`. If `>= 15`, penalty is `-min(28, offScalingInvested * 0.85)`.
3. **Stat Efficiency (starts at `100`):**
   - Over-cap penalty for any stat exceeding `SOFT_CAPS[stat].hardPracticalCap`: `-min(35, wasted * mult)` where `mult = 2.4` (Vigor), `1.8` (Mind/Endurance), or `1.5` (damage stats).
   - Thin damage spread: if `>= 3` damage stats are `>= 10` above class base at `RL <= 165`, penalty is `-(count - 2) * 12`.
   - High Mind on non-casters: if `INT < 25 && FAI < 25 && mind > 35 && RL <= 150`, penalty is `-min(18, (mind - 28) * 1.1)`.
   - Two-handed STR hint: emits an informational `tip` when `twoHanded && strength > 54 && strength <= 80`.

#### Deterministic Auto-Optimizer (`computeSuggestedFix`)
1. Computes strict per-stat `floors` = `max(startingClass.stats[stat], weaponReq)` (using `ceil(req / 1.5)` for STR when two-handing).
2. Reclaims points above `hardPracticalCap` and points in non-scaling offensive stats down to their floor.
3. Preserves the original Rune Level where possible (trimming non-essential stats above floor if meeting weapon requirements pushed total stats over `originalRL + 79`).
4. If Vigor is still below `min(60, getTargetVigorForLevel(originalRL))`, borrows points from safe donor floors (`mind`, `secondaryStat`, `primaryStat`, `endurance`).
5. Distributes the reclaimed pool in priority order: Vigor target → Endurance target → Primary major cap (`54` if two-handing STR, else `SOFT_CAPS[primary].majorCap`) → Vigor `+5` (max 60) → Mind target (`32` for INT/FAI, `20` otherwise) → Primary target cap (`54` 2H STR / `80`) → Secondary major cap → Endurance 45 → Vigor 60 → Mind 38 → Primary/Secondary 80 → overflow up to `99`.
6. `BuildRaterMode` stores `previousStats` before applying so the user can revert in one click via **Undo**.

### 4.3 Battle Advisor & Boss Matchups (`src/engine/battleAdvisor.ts`)

- **Class Selection (`pickOptimalClassForMainStat`):** Maps `strength → Hero/Vagabond`, `dexterity → Samurai/Warrior/Vagabond`, `intelligence → Astrologer/Prisoner`, `faith → Prophet/Confessor`, `arcane → Bandit/Hero`.
- **Stat Allocation (`computeOptimalAllocation`):**
  - Clamps Target RL to `40–250`.
  - Satisfies weapon minimum requirements first, then builds baseline Vigor (`30–35`), primary stat (`32–42`), and playstyle/RL floors for Vigor, Endurance (adds `+6` if `weapon.weight >= 12` at `RL >= 120`), and Mind.
  - Invests primary stat to its `majorCap`, then loops weighted chunks (`round(weight * 8)`) up to soft ceilings (`VIG 60`, `MND 38` for Spellblade or `26` otherwise, `END 45` for Guard Counter or `34` otherwise, primary `60` for Status/Arcane or `80`, secondary `45`).
  - Handles high-RL overflow (`180–250`) up to practical hard caps (`80/60/50/38/60`) before spilling to `99`.
- **Boss Matchup Evaluation (`evaluateBossMatchups`):**
  - Infers a set of damage/status tags (`Physical`, `Magic`, `Fire`, `Lightning`, `Holy`, `Slash`, `Pierce`, `Strike`, `Poise`, `Bleed`, `Frost`) from the weapon's attack stats, category, name/description keywords, `mainStat`, and `playstyleId`.
  - Scores each of the **22** `BossMatchupMeta` entries:
    - Favored playstyle: `+2.0`
    - Punished playstyle: `-2.5`
    - Matching weaknesses: `+min(2.5, hitCount * 1.15)`
    - Matching resistances: `-3.0` for severe primary mismatch (INT vs Magic-resistant, FAI vs Holy+Fire-resistant, or Status/Bleed vs Bleed-immune), otherwise `-hitCount * 1.25`
  - **Tier Classification:** `score >= 1.5` → **Good**, `score <= -1.2` → **Bad**, otherwise **Neutral**.

### 4.4 Map Pin Resolver (`src/engine/mapResolver.ts`)
- Matches boss names (exact or substring) against `window.APP_DATA.mapCoordinates.bossPins`, falling back to region name matching in `regions`.
- Matches weapon names against `weaponDropPins`.
- Matches items/talismans by scanning `name + description` for any of the 20 region keys.

### 4.5 Application State & `localStorage` Caching
- **React Session State (`src/App.tsx`):**
  - Default mode: `'wiki'`
  - Default Battle Advisor state: `playstyleId = 'aggressive'`, `mainStat = 'dexterity'`, `targetLevel = 120`, `advisorWeapon = Uchigatana` (once catalog loads)
  - Default Build Rater state: `raterClass = Samurai`, `raterWeapon = Uchigatana`, `DEFAULT_RATER_STATS = { vigor: 40, mind: 18, endurance: 24, strength: 18, dexterity: 45, intelligence: 9, faith: 8, arcane: 8 }` (RL 91)
  - Note: Active build/advisor edits live in React memory for the current session (resetting to defaults on page reload).
- **`localStorage` Cache (`src/services/cache.ts`):**
  - Key prefix: `er_companion_v1:`
  - Envelope format: `{ value: T, timestamp: number, ttl: number }`
  - Default TTL: `24 hours`; Wiki search query cache (`local-wiki:<category>:<query>`) TTL: `30 minutes` (`SEARCH_CACHE_TTL_MS`).
  - Dual-layer lookup: checks in-memory `Map` first, then `window.localStorage`. Automatically evicts expired envelopes and, on storage quota errors, evicts the oldest one-third of `er_companion_v1:` keys before retrying.

---

## 5. UI, Design System & Responsiveness

### Color & Elevation Tokens (`src/index.css`)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0b0a09` | Page canvas + warm obsidian radial backdrop (`.er-backdrop`) |
| `--bg-surface` | `#13110f` | Primary cards and panels (`.er-surface`) |
| `--bg-elevated` | `#1a1714` | Hover states, secondary buttons, elevated chips (`.er-elevated`) |
| `--bg-well` | `#0f0d0b` | Recessed inputs, dropdown triggers, scrollbar tracks |
| `--gold-antique` | `#c5a059` | Primary brand accent, borders, icons |
| `--gold-bright` | `#e2c484` | Highlighted headings, active badges, slider thumbs |
| `--gold-muted` | `#8f723c` | Subtle accent details |
| `--border-hairline` | `rgba(197, 160, 89, 0.2)` | Card frames & section dividers |
| `--border-hairline-strong` | `rgba(197, 160, 89, 0.45)` | Active/focused interactive borders |
| `--ink-primary` | `#efe8db` | Primary warm parchment text |
| `--ink-secondary` | `#a89f91` | Secondary labels and descriptions |
| `--ink-muted` | `#787064` | Placeholders, captions, disabled text |

### Typography & Custom Dark UI Controls
- **Fonts:** `.font-display` (`Cinzel`), body (`Inter`), `.font-mono-num` (`JetBrains Mono` with `tabular-nums`).
- **Custom Controls:**
  - `CustomSelect`: Accessible `role="combobox"` / `role="listbox"` with ArrowUp/ArrowDown/Enter/Space/Escape keyboard navigation and click-outside dismissal.
  - `WeaponPicker`: Searchable dropdown surfacing 12 featured weapons first when empty, capped at 60 visible items with inline top-2 scaling badges.
  - `.er-slider`: Custom antique-gold square-thumb range input (`14×14px` `#d8b772` thumb).
  - `.er-num-input`: Hides native browser spin buttons (`-webkit-inner-spin-button`, `appearance: textfield`).
  - Custom two-handing checkbox in `BuildRaterMode` (`sr-only` input + styled antique-gold check box).
  - Custom warm dark scrollbars (`7px` width, `#0f0d0b` track, `#332c24` thumb) and `.pin-pulse` keyframe animation for active map pins.

### Navigation & Responsive Layout Rules
- **Sticky Header (`TopNav.tsx`):** `sticky top-0 z-[1000]` with translucent backdrop blur (`supports-[backdrop-filter]`).
  - **Desktop / Tablet (`>= 768px`):** 3-column segmented `role="tablist"` mode switcher (`md:grid md:min-w-[430px]`).
  - **Companion Worlds Switcher:** Editorial `"The Lands Between"` dropdown (`lg:flex`, `z-[1010]`) linking to **Shellbound**, **Guiltbound**, and **Soulbound**; also embedded inside the mobile drawer.
  - **Mobile (`< 768px`):** Compact active-mode pill + `44×44px` accessible hamburger button toggling a slide-down drawer (`#mobile-nav-drawer`, `max-height: 65vh`, `overscroll-behavior: contain`) with backdrop overlay.
- **Mobile Landscape / Short Viewport (`@media (max-height: 500px) and (orientation: landscape)`):**
  - Tightens header padding (`.er-header-inner`) and hides `.er-brand-subtitle`.
  - Forces balanced 2-column grids (`.er-landscape-2col`, `.er-landscape-controls`) and single-column inner card stacks (`.er-landscape-stack`) while constraining dropdown height to `60vh`.

---

## 6. Maintenance, Testing & Deployment Guide

### Updating Data Bundles Safely
1. **Updating `data/fanapi-bundle.js`:**
   - Preserve the top-level `window.FAN_API_DATA = { generatedAt, source, bosses, weapons, items, talismans, classes };` assignment.
   - Ensure every entry includes the required `kind` discriminator (`'bosses' | 'weapons' | 'items' | 'talismans'`) and numeric `weight` / `amount` fields.
2. **Updating `data/app-data.js`:**
   - Preserve `window.APP_DATA = { playstyles, bossMatchups, mapCoordinates };`.
   - Keep `mapCoordinates` `x` and `y` values strictly within `0–100` (percentage coordinates mapped onto the `4:3` `lands-between-map.svg`).
   - When adding a new boss to `bossMatchups`, add a matching coordinate key in `mapCoordinates.bossPins` so the **Map** button appears automatically.
3. **Cache-Busting (`?v=5`):**
   - If you bump the `?v=` query parameter in `index.html` after rebuilding assets or updating data files, also update the expected version string in `tests/fileProtocol.test.mjs`.

### Building & Verifying
```bash
npm test         # Runs all 6 test suites (mechanics, advisor, rater, cache, App integration, file:// JSDOM)
npm run build    # Runs `tsc -b && vite build` to regenerate ./assets/app.js and ./assets/app.css
```

### Deploying to GitHub Pages
1. Run `npm test` and `npm run build` so `./assets/app.js` and `./assets/app.css` reflect the latest `src/` changes.
2. Commit the updated `assets/` (and any `data/` or `index.html` changes) to your repository branch.
3. In GitHub: **Settings → Pages → Build and deployment → Deploy from a branch** (`main` / `/(root)`).
4. Because all paths are relative (`./assets/...`, `./data/...`, `./maps/...`), the site serves cleanly at `https://jimadw.github.io/Gracebound/` with no extra routing or base-path configuration.
