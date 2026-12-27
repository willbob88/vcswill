# AGENT_RULES.md — Non-Negotiable Engineering Guardrails for vcswill.com V2

Re-read this file before making changes in any phase:

1. **Branch Isolation:** NEVER edit or commit directly to `main`. All V2 work lives exclusively on `feature/vermont-creature-school-v2` until the teacher explicitly approves merging.
2. **100% Free Firebase Spark Plan:** Use the existing `vcswill-cloud-save` Firebase project (Cloud Firestore + Firebase Auth + `firestore.rules`). NEVER introduce Supabase, Firebase Cloud Functions, or Blaze-plan billing dependencies.
3. **Firestore Quota Protection:** Use Single-Document Aggregation (`classRaids/{id}`, `questionWall/{roomId}`, `liveConfig/global`, `students/{id}`) and debounced writes (`>= 3s`) to stay far below 50k reads / 20k writes per day.
4. **Teacher UID Security (Zero Hardcoded Passcodes):** Lock Teacher Admin mutations, `liveConfig/global`, and `teacherSealed` fields strictly to the authenticated Firebase Teacher UID in `firestore.rules`. Never expose secret passcodes in public JSON or client code.
5. **Zero-PII Student Auth & Anti-Cheat:** Bind student sessions via Firebase Anonymous Auth + salted SHA-256 hash of `Nickname + 3-Emoji PIN` (masked as `***` on screen). Enforce bounded XP (`<= 250`) and Coin (`<= 150`) deltas per write in `firestore.rules` and log anomalies silently for the teacher.
6. **60fps Chromebook Graphics & Haptics Preservation:** Preserve and elevate GPU-composited animations, particles, Halo Gems, Flame Auras, screen-shake, Web Audio chimes, and Reduced Motion support. Zero broken Unicode glyphs (`✦`, `✗`, `&#10007;` are forbidden).
7. **Ruthless Decluttering:** Keep the old Pet Farm and redundant split headers removed. Everything flows cleanly through the Creature Sanctuary.
8. **Human-in-the-Loop Automation:** Automated GitHub Actions may NEVER publish curriculum directly to live files; all proposed items must land in `data/drafts/` via a Draft Pull Request with a teacher review checklist.
9. **Zero Day-1 Lockout:** Every legacy skill, quiz, deck, GEO mission, and Project Zero routine remains playable via `data/v2-curriculum-bank.json` with Tier 1 unlocked immediately and a Diagnostic Skip Trial available.
