# Vermont Creature School (`vcswill.com`)

A zero-bundler, zero-PII Social Studies Mastery RPG web application hosted on GitHub Pages at **`vcswill.com`**, built exclusively for **Vermont Commons School (VCS)** scholars across **Grades 6–12 & AP Social Studies**.

## Core Architecture
- **Command Hub & Max-Prestige Creature Sanctuary (`js/creature-sanctuary.js`, `js/ss-creatures.js`, `js/ss-rewards.js`):** Creature-first RPG centerpiece featuring Social Studies domain lineages (*Civics, Geography, Economics, History, Inquiry & Civic Action*), interactive pet-care mood reactions, Evolution Tree, Perks & Wardrobe Loadout, 1-click **VCS Showcase / Flex Card**, and **VCS Bragging Rights Trophy Room**.
- **WebGPU / PixiJS v8 Dual-Shader Graphics Engine (`js/graphics/vcsCreatureEngine.js`, `js/graphics/shaders.js`, `js/graphics/globalFXStage.js`, `js/creature-renderer.js`):** 7 dual **WGSL (WebGPU) + GLSL (WebGL2)** shaders powering Tiered Glowing Edge Borders (*Bronze Ember → Silver Frost → Gold Solar → Prismatic Holographic*), Multi-Tier Prestige Auras, Upgrading Sanctuary Pedestals, 3D Orbiting Boss Victory Halo Gems, Ascended ("Shiny") palettes, and Calm FX / `prefers-reduced-motion` support.
- **Premier GeoZone (`js/ss-geo-arena.js`, `js/geo/*`, `geo-zone.js`):** Opens directly on the interactive **World Map** with canonical `ISO-3166-1 Alpha-3` permanent country illumination across Grades 6–12, Heat Maps toggle, 3D Orthographic Globe, FSRS weak-spot queues, and self-healing LKG GeoJSON/flag bundles under `public/data/geo/`.
- **State & Federal Standards Curriculum, Skills Hub, AP Arena & Faculty Bosses (`js/ss-curriculum.js`, `js/ss-content-engine.js`, `js/ss-skills-hub.js`, `js/ss-ap-arena.js`, `js/ss-boss-arena.js`, `data-bosses.js`):**
  - 100% aligned to **Vermont AOE, NCSS C3 Framework, National Geography/Civics/Economics/History Standards, and College Board AP CEDs** via manifest-driven lazy-loaded JSON shards (`public/data/manifest.json`) and a 15-check automated quality gate (`pipeline/validator.js`).
  - Features **Bloom's Revised Taxonomy (Levels 1–6)**, **Harvard Project Zero** thinking routines, FSRS flashcards, timed AP FRQ/DBQ/LEQ rubric workshops with 5s `localStorage` auto-save, and VCS Social Studies Faculty Boss Battles (**William Shield** & **Elena Young**).
- **Zero-PII VCS Auth, Firebase Spark Sync & Classroom Projector Mode (`js/vcs-firebase.js`, `js/v2-teacher-admin.js`, `firestore.rules`, `classroom.html`):** VCS Access Code + Nickname + 3-Emoji PIN sign-in, idempotent `migrateScholarState()` legacy save migration, offline IndexedDB/localStorage sync queue, Teacher Admin Suite, and `classroom.html` Co-op Raid / Question Wall projector screen.

## Verification Commands
- `npm run build` — JS/MJS syntax check, TS type-strip check, ESM `?v=` cache-sync check, `index.html` & `manifest.json` integrity.
- `npm test` — 15-check OER/standards quality gate, live module validator, GeoZone integrity suite, and 5/5 automated smoke tests.
- `node scripts/health-check.mjs` — HTML asset & core configuration verification.
