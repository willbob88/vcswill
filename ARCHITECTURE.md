# ARCHITECTURE.md — Vermont Creature School (`vcswill.com` V2 — Firebase Edition)

## 1. Core Mythos & World Design
- **Academy:** Vermont Creature School stands against **"The Static"** — a creeping fog of forgetting that erases human memory, geography, and critical thinking.
- **Creatures:** Students bond with subject-specific anime/fantasy creatures that evolve across **5 EXP Stages** (`Hatchling -> Apprentice -> Guardian -> Ascendant -> Mythic`) and branch at Stage 3+ into **Sage/Oracle**, **Vanguard/Striker**, or **Architect/Tactician** forms based on play history.
  - **Social Studies:** **Sovereign Sphinx** (Geography -> GEO Zone, World History, Civics, Primary Source Analysis)
  - **The Sanctum / Strategy (Executive Functioning):** **Focus Fox** (Harvard Project Zero Routines, Question Generation, Planning & Reflection)
  - **Dormant Eggs / Sealed Rifts (Plugin Architecture):**
    - Science: **Spark Serpent** (`data/subjects/science-curriculum.json`)
    - Mathematics: **Matrix Manticore** (`data/subjects/math-curriculum.json`)
    - ELA: **Lexicon Lynx** (`data/subjects/ela-curriculum.json`)
    - Dropping any valid JSON into `data/subjects/` automatically hatches that creature without editing core code.
- **Trial Grandmasters:** 21 Vermont Commons School faculty/staff (`data-bosses.js`) test whether a student's creature is ready to carry a relic of knowledge into the next tier.

## 2. Adaptive Aesthetic Themes
- **Grades 6–8 (`vibrant-arcane`):** Bright neon auras, energetic particle trails, playful creature idle animations.
- **Grades 9–12 (`obsidian-vanguard`):** Sleek dark-mode HUD, crisp tactical typography, mythic silhouettes (inspired by *Hades* / *Persona* / *Elden Ring*).
- Auto-selected by grade level on login; manually toggleable anytime in Settings.

## 3. Firebase Spark-Tier Architecture (100% Free Plan)
Project: `vcswill-cloud-save` (Cloud Firestore + Firebase Auth + Security Rules; zero Cloud Functions required).
- **`students/{studentId}`**: 1 doc per student (`displayName`, `pinHash`, `ownerUid`, `grade`, `theme`, `xp`, `coins`, `streak`, `creatures`, `halos`, `flameAura`, `masteredNodes`, `pendingXp`, `anomalies[]`, `updatedAt`). Debounced writes (3s) + offline persistence.
- **`classRaids/{campaignId}`**: 1 shared aggregated doc per 6-week unit campaign (`bossId`, `maxHp`, `currentHp`, `staticFogPct`, `totalHits`, `unlockedPerk`). Atomic `increment()` damage.
- **`questionWall/{roomId}`**: 1 aggregated doc per room containing active questions + upvote counts.
- **`submissions/{submissionId}`**: Tier 5–6 capstone theses/inquiries & Stump-the-Class bounties (`selfRubric`, `peerReviews[]`, `teacherSealed`, `sealCodeUsed`).
- **`liveConfig/global`**: 1 doc synced via `onSnapshot` (`focusLock`, `devicePasscodeHash`, `rosterModeEnabled`, `allowedNicknames[]`, `activeTeacherSealHash`, `doubleExpActive`, `bossOfTheWeekId`).

## 4. Bloom's Revised Taxonomy Skill Trees & Combat
- **6 Tiers:** 1 Remember (Spark) -> 2 Understand (Awaken) -> 3 Apply (Forge) -> 4 Analyze (Ascend) -> 5 Evaluate (Sovereign) -> 6 Create (Mythic).
- **Prerequisites:** `>= 80%` mastery unlocks dependent nodes; **5-Question 1-Life Diagnostic Skip Trial** lets advanced students leapfrog Tiers 1–2.
- **Tiers 5–6 Hybrid Verification:** Self-audit rubric (immediate Pending EXP) -> 2-classmate Peer-Review Guild Gate (+Scribe coins) -> 4-digit Teacher Seal Code.
- **Dual Prestige:** Crown Gems / Orbiting Halo Gems (Mastery) + Flame Aura (Grit & Growth via streaks & Redemption Quests).

## 5. Key File Map
- `index.html`: Unified Vermont Creature School SPA (Hero Flying Turtle Entry Gate + Creature Sanctuary + Domain Skill Trees + Boss Combat + GEO Zone + Hall of Legends + Creature Vault + Teacher Admin).
- `pets.html`: Compatibility redirect shim to `index.html#sanctuary`.
- `classroom.html`: High-contrast Projector "Class Screen" Mode.
- `firestore.rules`: Deployable Spark-tier Firestore Security Rules.
- `js/vcs-firebase.js`: Firebase Auth (Anonymous + Teacher), Firestore sync, offline persistence, anti-cheat anomaly logger, Save Crystal export/import.
- `js/creature-renderer.js`: 60fps Canvas/SVG Flying Turtle emblem, 5-stage evolving creatures, 3 Stage-3+ branches, orbiting Halo Gems, Flame Aura, screen-shake, and Static fog shader.
- `js/creature-combat.js`: Subject-integrated RPG Boss Combat (Primary Source Evidence Cards, GEO Artillery, Thesis Forging, Focus Fox tactical synergy, Wager Trials).
- `js/creature-sanctuary.js`: Main Sanctuary controller, Entry Gate, Bloom's Skill Trees, Hall of Legends, Creature Vault, Codex of Mastery, Live Question Wall, Co-op Raids, and Teacher Admin Panel.
- `data/v2-curriculum-bank.json`: Migrated Bloom's-tagged bank of all existing skills, decks, EXP questions, GEO missions, and PZ routines.
