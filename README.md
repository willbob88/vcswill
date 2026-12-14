# Grades 6–12 Social Studies Skills & Mythic Pet Arena (`vcswill`)

A two-part website hosted on GitHub Pages at **`vcswill.com`**:
1. **Minimalist Skills Hub (`index.html`)** — Grades 6–12 **Academic Reading**, **Academic Writing**, and **Academic Thinking** (*Questioning, Analyzing, Assessing*) aligned to the **NCSS C3 Framework (D1–D4)**, **Revised Bloom's Taxonomy (6 Levels)**, and **Historical Thinking Skills & Prompt Stems**.
2. **Mythic Pet Arena (`pets.html`)** — A playful retro-arcade companion game where each of the 6 mythical creatures represents a core school topic (**Sphinx** = History & Social Studies, **Kitsune** = English & ELA, **Griffin** = Mathematics, **Quetzal** = Science, **Thunderbird** = World Languages & Culture, **Ember Wyrm** = Arts, Design & Inquiry). Students raise their pet across the school year by logging grades/points (with a +15% Topic Match XP bonus) and completing built-in Grades 6–12 Skill Trials across all subjects, unlocking evolutions, subject-skill moves, cosmetic looks, 6 subject bosses, and classmate sparring via shareable Battle Codes.

---

### How to Edit Skills (`index.html`)
1. Open **`index.html`** on GitHub and click the **pencil icon** (Edit).
2. Search (`Ctrl+F` / `Cmd+F`) for any grade (`GRADE 6`–`GRADE 12`) and edit or copy any `<details class="skill-item" ...>` block.
3. Valid filter values:
   - `data-bloom`: `remember`, `understand`, `apply`, `analyze`, `evaluate`, `create`
   - `data-area`: `causation`, `comparison`, `ccot`, `claim-testing`, `prompt-stems`, `inquiry`

---

### How to Tune the Pet Game (`pets/pet-data.js`)
- **Adjust XP / Grade Pacing:** Edit `GAME_CONFIG` at the very top of **`pets/pet-data.js`** (`levelThresholds`, `topicMatchMultiplier`, `letterGrades`, `rubricScores`, `trialRewards`).
- **Add New Skill Trial Questions:** Copy any question object inside `TRIAL_QUESTIONS` in **`pets/pet-data.js`** (`band: "6-8"` or `"9-12"`, `topic: "history" | "english" | "math" | "science" | "languages" | "arts"`).
- **Chromebook Backups:** Pets auto-save in the browser (`localStorage`), and students can click **Save / Load Code** to copy a `VCS-SAVE-...` backup into a personal Google Doc when switching devices. No accounts, servers, or personal data are stored online.
