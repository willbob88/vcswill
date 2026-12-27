# vcswill.com Owner's Manual & Automation Guide

Welcome! This short, jargon-free guide explains how to run, customize, and maintain **vcswill.com** without needing to write code.

---

## 1. Reviewing & Approving Weekly Curriculum Drafts

Every Monday morning, GitHub runs the **Weekly Curriculum & Skill Explorer** and opens a **Draft Pull Request** ("waiting room") in your repository. **Nothing ever publishes to the live website automatically.**

1. Open your GitHub repo (`github.com/willbob88/vcswill`) and click the **Pull requests** tab.
2. Click the Draft PR titled `Curriculum Draft (YYYY-MM-DD): Proposed Social Studies Additions`.
3. Read the plain-English summary and check off the 4-item Teacher Review Checklist:
   - Grade appropriateness (Grades 6, 8, 9, or 12)
   - Reading level
   - Source authenticity
   - Answer & distractor accuracy
4. Notice the **PR Quiz & Data Sanity Check** green checkmark at the bottom — it automatically verifies there are no syntax bugs, duplicate choices, or missing fields.
5. **To approve & publish:** Click **Ready for review** → **Merge pull request**.
6. **To discard:** Click **Close pull request** (nothing changes on your live site).

---

## 2. Running Any Automation On Demand

You never have to wait for a scheduled day:
1. Go to GitHub → **Actions** tab.
2. Click any workflow on the left:
   - **Weekly Curriculum & Skill Explorer (Draft PR)** — pick a grade (`all`, `6`, `8`, `9`, or `12`) and an optional future `release_date` (`YYYY-MM-DD`), then click **Run workflow**.
   - **Weekly Broken-Link & Asset Health Check** — scans your site and opens a GitHub Issue if any image, script, or link is broken.
   - **Monthly Backup Snapshot Tag** — creates a dated permanent snapshot tag (`backup-YYYY-MM`) on `main`.
   - **PR Quiz & Data Sanity Check** — validates all curriculum, quiz, and deck files.

---

## 3. Editing `site-schedule.json` (Your Single Control File)

Open `site-schedule.json` on GitHub and click the pencil (Edit) icon to adjust schedules in plain English:
- **Turn any feature on/off:** Change `true` to `false` under `"automation"` (`dailyRotation`, `noRepeatShuffle`, `scheduledDrops`, `bossOfTheWeek`, `doubleExpWeekends`, `bonusEvents`, `weeklyFeaturedGoal`, `seasonalVibes`).
- **Schedule a Double EXP Event:** Add an entry under `"scheduledEvents"` with `startDate` and `endDate` (`"YYYY-MM-DD"`) and `multiplier` (`2.0`).
- **Pick a specific Boss of the Week:** Paste a boss ID (e.g. `"char-danis"`) into `"overrideBossId"`, or leave it `""` for automatic weekly rotation.
- **Schedule future curriculum drops:** Add `"releaseDate": "2027-02-10"` to any skill, deck, or question — it stays hidden until midnight on that exact date!

---

## 4. Using Teacher Admin Tools

- **Teacher Control Center:** Press **`Ctrl + Shift + M`** anywhere on vcswill.com (or click **Teacher Hub**). Inside you can:
  - Flip **Focus Lock** ON to temporarily hide the Pet Arena and mute all game audio during silent independent work or assessments (Skills Hub, Study Decks, Project Zero, and GEO Zone stay open!).
  - View the **Question-Level Sticking Point Heatmap** (any question missed `>40%` of the time is flagged red for next-day reteaching).
  - Review **"Stump the Class" Student Bounties**: click **Approve** to publish a student's question into the live Study Deck and automatically award them the rare **Curriculum Architect** badge + `150 XP / 75 Coins`.
  - Click **Export CSV Spreadsheet** to download class active time, accuracy, and completion stats for Google Sheets / Excel.
  - Launch **Projector Class Screen Mode** (`vcswill.com/classroom.html`) for your whiteboard (20m/5m timer, Daily Project Zero routine, Fair Student Randomizer, Live Co-op Raid HP bar, and Live Question Wall).
- **Instant Emoji PIN Reset:** Press **`Ctrl + Shift + T`** (or visit `#teacher-admin`) to reset a student's forgotten 3-Emoji PIN without losing any of their progress.

---

## 5. Rolling Back to a Previous Backup

Every month (and before major updates), your site is tagged with a permanent snapshot (e.g., `backup-2026-12`):
1. On GitHub, click **Tags** (next to Branches) and find the `backup-YYYY-MM` snapshot you want.
2. You can inspect or download any file from that tag, or restore `main` to it cleanly in GitHub Desktop or via:
   ```bash
   git checkout main
   git reset --hard backup-2026-12
   git push --force-with-lease origin main
   ```
   *(GitHub Pages will automatically republish the restored version within ~60 seconds.)*
