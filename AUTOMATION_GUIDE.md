# Vermont Creature School (`vcswill.com` V2) — Plain-English Owner's Manual

This guide explains how to run, customize, and maintain **Vermont Creature School** without needing any coding or terminal commands.

---

## 1. One-Time Firebase Console Setup (5 Minutes — 100% Free Spark Plan)
Your site is already connected to your Firebase project **`vcswill-cloud-save`**. To turn on full Teacher UID security and live student sync:
1. Open the [Firebase Console](https://console.firebase.google.com/) and select **`vcswill-cloud-save`**.
2. **Enable Anonymous Auth (for students) + Google/Email Auth (for you):**
   - Click **Build → Authentication → Sign-in method**.
   - Enable **Anonymous** (lets students save securely with zero PII).
   - Enable **Google** (or **Email/Password**) and add your teacher account (`wshield@vermontcommons.org`).
   - Go to **Authentication → Users**, copy your Teacher **User UID**.
3. **Publish Security Rules (`firestore.rules`):**
   - Click **Build → Firestore Database → Rules**.
   - Copy the entire contents of `firestore.rules` from this GitHub repository, paste your Teacher UID in place of `REPLACE_WITH_YOUR_FIREBASE_TEACHER_UID`, and click **Publish**.

---

## 2. Using the Teacher Command Center (`Ctrl+Shift+T` or `#teacher-admin`)
Press **`Ctrl+Shift+T`** anywhere on `vcswill.com` (or click **🛡️ Teacher Panel** in the footer) and sign in with your Firebase Teacher account:
- **Real-Time Focus Lock:** Flip one switch to hide the Creature Vault/cosmetics and mute game audio across every student Chromebook immediately during silent work or quizzes.
- **First-Time VCS Device Passcode:** Type a school passcode and click **Save** so outside strangers cannot log in (students only enter it once per browser).
- **4-Digit Teacher Seal Code:** Click **Generate New Code** to get a rotating 4-digit classroom code that locks students' Tier 5–6 Pending EXP into unfakeable Mythic credit.
- **Sticking Point Heatmap:** Any question missed by **>40%** of students glows red at the top so you know what to reteach tomorrow.
- **Instant PIN Reset & CSV Export:** Reset any student's forgotten 3-Emoji PIN to `🐢⚡⭐` without losing XP, or export class stats to a spreadsheet in one click.

---

## 3. Hatching a New Subject Creature (Science, Math, or ELA)
Right now, **Spark Serpent** (Science), **Matrix Manticore** (Math), and **Lexicon Lynx** (ELA) appear as glowing **Dormant Eggs / Sealed Rifts**.
- Whenever a colleague wants to join, simply upload a curriculum JSON file at:
  - `data/subjects/science-curriculum.json` (hatches **Spark Serpent**)
  - `data/subjects/math-curriculum.json` (hatches **Matrix Manticore**)
  - `data/subjects/ela-curriculum.json` (hatches **Lexicon Lynx**)
- The Sanctuary detects the file automatically and hatches that creature—no code changes required.

---

## 4. Reviewing Weekly Automated Curriculum Draft Pull Requests
Every week, GitHub Actions runs **Weekly Curriculum & Skill Explorer** and opens a **Draft Pull Request** (waiting room) with new Public-Domain/OER items across Grades 6, 8, 9, and 12.
- **To publish:** Open the Pull Request on GitHub → review the checklist → click **Ready for review** → **Merge pull request**.
- **To discard:** Click **Close pull request** (nothing touches your live site).
- **To run anytime on demand:** Go to **GitHub → Actions → Weekly Curriculum & Skill Explorer → Run workflow**.

---

## 5. Editing Schedules & Rolling Back Safely
- **Schedules & Events:** Edit `site-schedule.json` directly in GitHub's web editor to change Boss of the Week, Double EXP dates, or seasonal dates. (Never put secret passcodes in `site-schedule.json`—those live safely inside Firestore!)
- **Emergency Rollback:** Every major update is tagged on GitHub (including `backup-pre-creature-school-v2` and monthly `backup-YYYY-MM` tags). To restore an older snapshot, open **GitHub → Releases / Tags**, pick the tag date, and revert `main` to that commit.
