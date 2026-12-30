/* ==========================================================================
   VERMONT CREATURE SCHOOL — REWARDS, ACCOLADES, ANTI-FARM & BOUNTY ENGINE
   Implements:
     - Bloom's 1.0x–2.5x EXP Multipliers & Domain Creature XP sync
     - Red-Team Patch #1: Diminishing Returns on repeated Level 1-2 Quick Checks
       within 24h (100% -> 50% -> 10%), full reward for higher Bloom or Bounties
     - Red-Team Patch #2: >= 70% accuracy gate for streak bonuses & Mystery Relics
     - Variable-Ratio Mystery Relic drops every 3-5 qualifying activities
     - Halo Gems strictly for high-rigor milestones (Bosses, >=90% Primary Source,
       Project Zero Routines, Question Forge)
     - Ribbons, Domain Medals (Bronze/Silver/Gold/Platinum), and 3D Trophies
     - Red-Team Patch #6: Positive "Needs Work" Bounty Quests (+50 Bonus Coins)
     - Daily 3-Quest Tracker
   ========================================================================== */
import { SS_DOMAINS, getBloomMultiplier } from "./ss-curriculum.js?v=28";
import { evaluateCreatureEvolution, getCreatureDisplayName, evaluateUnlockedSpirits, getActiveSpirit, GEO_BIOME_SKINS, SUBFIELD_RELICS } from "./ss-creatures.js?v=29";

export const AP_APEX_SKINS = [
  { id: "ap-apex-solar", name: "AP Apex Solar Crown Halo", icon: "☀️", color: "#facc15", unlockReq: "Complete 1 AP Stimulus-Based MCQ session with >= 70% accuracy" },
  { id: "ap-apex-obsidian", name: "AP Apex Obsidian Sovereign Aura", icon: "💠", color: "#38bdf8", unlockReq: "Complete 1 timed AP FRQ / SAQ / DBQ / LEQ Rubric Workshop" },
  { id: "ap-apex-celestial", name: "AP Apex Celestial Laurels", icon: "👑", color: "#c084fc", unlockReq: "Study 3+ AP courses or complete 10 AP CED Flashcard reviews" }
];

export const RIBBON_CATALOG = [
  { id: "founders-relic", name: "Founder's Relic", icon: "🏛️", desc: "Carried legacy VCS knowledge into the Social Studies Edition." },
  { id: "first-corroboration", name: "First Corroboration", icon: "🔎", desc: "Solved a Primary Source Detective case with evidence." },
  { id: "geo-cartographer", name: "5-Streak Cartographer", icon: "🧭", desc: "Completed a GEO Zone spatial challenge with >= 70% accuracy." },
  { id: "geo-atlas-pioneer", name: "Atlas Illuminator", icon: "✨", desc: "Permanently illuminated 5+ countries on the GeoZone World Map." },
  { id: "geo-continent-conqueror", name: "Continental Cartographer", icon: "🌍", desc: "Illuminated an entire continent or 25+ world nations in GeoZone." },
  { id: "question-forger", name: "Question Forger", icon: "⚒️", desc: "Transformed a closed fact into an open C3 compelling question." },
  { id: "pz-scholar", name: "Project Zero Scholar", icon: "💡", desc: "Completed a Harvard Project Zero Thinking Routine." },
  { id: "bounty-hunter", name: "Bounty Repair Specialist", icon: "🎯", desc: "Repaired a 'Needs Work' Bounty Quest." },
  { id: "boss-challenger", name: "Disciplinary Challenger", icon: "⚔️", desc: "Defeated a VCS Disciplinary Guardian Boss." },
  { id: "boss-elena-young-crest", name: "Young's Starlight Archivist Crest", icon: "✨", desc: "Defeated VCS Social Studies Teacher Elena Young & her Celestial Starlight-Phoenix." },
  { id: "boss-william-shield-crest", name: "Shield's Twin-Flame Strategist Crest", icon: "🔥", desc: "Defeated VCS Social Studies Teacher William Shield & his Sovereign Shadow-Dragon." },
  { id: "ap-stimulus-scholar", name: "AP Stimulus Analyst", icon: "📜", desc: "Mastered an AP Stimulus-Based MCQ primary source set." },
  { id: "ap-rubric-master", name: "AP Rubric Strategist", icon: "✍️", desc: "Completed a timed AP SAQ / DBQ / LEQ Workshop with College Board rubric self-scoring." },
  { id: "ap-ced-strategist", name: "AP CED FSRS Scholar", icon: "🧠", desc: "Completed spaced-repetition AP CED Key Concept flashcards." },
  { id: "ap-apex-sovereign", name: "AP Apex Sovereign", icon: "🎓", desc: "Unlocked all 3 exclusive AP Apex creature halos." }
];

export const TROPHY_CATALOG = [
  { id: "geo-grandmaster", name: "GEO Zone Grandmaster", icon: "🌍", desc: "Unlock 3 GEO Zone Biome Skins or complete 5 GEO rounds." },
  { id: "constitutional-architect", name: "Constitutional Architect", icon: "⚖️", desc: "Reach 280+ XP in Civics & complete a Civics Primary Source or Routine." },
  { id: "silk-road-master", name: "Master of the Silk Road", icon: "🐫", desc: "Reach 280+ XP in World History to 1500s." },
  { id: "faculty-conqueror", name: "VCS Faculty Conqueror", icon: "🏆", desc: "Defeat 3 or more Disciplinary Guardian Bosses." },
  { id: "bloom-climber", name: "Bloom's Mythic Climber", icon: "🔺", desc: "Complete activities across Bloom Levels 1 through 5+." },
  { id: "archivist-sovereign", name: "Archivist Sovereign", icon: "💎", desc: "Earn 5 or more rare Halo Gems." },
  { id: "ap-apex-master", name: "AP Apex Mastery Crest", icon: "🎓", desc: "Earn Stimulus MCQ, FRQ Workshop, and CED FSRS mastery in the AP Arena." }
];

export const CORE_DOMAIN_MAP = {
  geo: "Geography",
  civics: "Civics & Government",
  world_early: "History",
  world_modern: "History",
  us_conflict: "History",
  econ_inquiry: "Economics"
};

function gradeRank(g) {
  const s = String(g || "6").toUpperCase();
  if (s === "AP") return 13;
  const n = Number(s);
  return Number.isFinite(n) ? n : 6;
}

/**
 * Prevents lower-grade XP farming to beat upper-grade/AP bosses:
 * If a student plays content strictly >= 2 grades below their enrolled grade/AP track,
 * grade-weighted boss mastery credit scales down (0.35x) while still awarding standard study XP.
 */
export function computeGradeWeightFactor(studentGrade, activityGrade) {
  if (!activityGrade || String(activityGrade) === "All") return 1.0;
  const sRank = gradeRank(studentGrade);
  const aRank = gradeRank(activityGrade);
  const gap = sRank - aRank;
  if (gap >= 3) return 0.3;
  if (gap >= 2) return 0.5;
  if (gap < 0) return 1.15; /* Bonus rigor for stretching upward */
  return 1.0;
}

/**
 * Computes Unified "Pathway to Mastery" metrics for ANY Grade (6-12, AP):
 *  - Domain Mastery across the 5 Core Social Studies Domains
 *  - Bloom's Evolution Tier (1-6)
 *  - Creature Evolutions (Stages 1-5 + AP Apex Skins)
 *  - Grade-Weighted Boss Readiness (0-100%, anti-lower-grade farming)
 */
export function getPathwayToMastery(profile) {
  const grade = String(profile?.grade || "6");
  const coreDomains = ["History", "Geography", "Civics & Government", "Economics", "Inquiry & Skills"];
  const coreStats = profile?.coreDomainStats || {};
  const legacyStats = profile?.domainStats || {};

  let masteredDomains = 0;
  let totalCorePct = 0;
  const domainBreakdown = coreDomains.map((name) => {
    const cs = coreStats[name] || { right: 0, wrong: 0, xp: 0, highestBloom: 1 };
    let xp = cs.xp || 0;
    let highestBloom = cs.highestBloom || 1;
    /* Bridge legacy domainStats so returning VCS students see full credit immediately */
    if (name === "Geography") {
      xp = Math.max(xp, profile?.creatures?.geo?.xp || 0);
      highestBloom = Math.max(highestBloom, legacyStats.geo?.highestBloom || 1);
    } else if (name === "Civics & Government") {
      xp = Math.max(xp, profile?.creatures?.civics?.xp || 0);
      highestBloom = Math.max(highestBloom, legacyStats.civics?.highestBloom || 1);
    } else if (name === "History") {
      xp = Math.max(xp, (profile?.creatures?.world_early?.xp || 0) + (profile?.creatures?.world_modern?.xp || 0) + (profile?.creatures?.us_conflict?.xp || 0));
      highestBloom = Math.max(highestBloom, legacyStats.world_early?.highestBloom || 1, legacyStats.world_modern?.highestBloom || 1, legacyStats.us_conflict?.highestBloom || 1);
    } else if (name === "Economics" || name === "Inquiry & Skills") {
      xp = Math.max(xp, Math.round((profile?.creatures?.econ_inquiry?.xp || 0) * 0.6));
      highestBloom = Math.max(highestBloom, legacyStats.econ_inquiry?.highestBloom || 1);
    }
    const pct = Math.min(100, Math.round((xp / 280) * 100));
    if (pct >= 70) masteredDomains += 1;
    totalCorePct += pct;
    return { name, xp, pct, highestBloom };
  });

  const domainMasteryPct = Math.round(totalCorePct / coreDomains.length);
  const highestBloomTier = Math.max(
    1,
    ...domainBreakdown.map((d) => d.highestBloom),
    ...Object.values(legacyStats).map((s) => Number(s?.highestBloom) || 1)
  );
  const stages = Object.values(profile?.creatures || {}).map((c) => Number(c?.stage) || 1);
  const maxCreatureStage = stages.length ? Math.max(...stages) : 1;
  const totalStageSteps = stages.reduce((acc, s) => acc + s, 0);
  const creatureEvoPct = Math.min(100, Math.round((totalStageSteps / (Math.max(1, stages.length) * 5)) * 100));

  /* Grade-Weighted Boss Readiness: strictly derived from current-grade mastery + AP progress */
  const gStat = profile?.gradeMastery?.[grade] || { weightedXp: 0, right: 0, wrong: 0, activities: 0 };
  const targetBossXp = grade === "AP" ? 260 : gradeRank(grade) >= 11 ? 220 : gradeRank(grade) >= 9 ? 180 : 120;
  /* Returning VCS students who have XP in their legacy grade retain partial readiness credit */
  const legacyFloor = (!gStat.weightedXp && profile?.xp > 0 && ["6", "8", "9", "12"].includes(grade))
    ? Math.min(targetBossXp * 0.65, Math.round(profile.xp * 0.4))
    : 0;
  const effectiveGradeXp = Math.round((gStat.weightedXp || 0) + legacyFloor);
  const bossReadinessPct = Math.min(100, Math.round((effectiveGradeXp / targetBossXp) * 100));

  const overallPct = Math.round(
    domainMasteryPct * 0.35 +
    (highestBloomTier / 6) * 100 * 0.2 +
    creatureEvoPct * 0.2 +
    bossReadinessPct * 0.25
  );

  return {
    grade,
    overallPct,
    domainMasteryPct,
    masteredDomains,
    domainBreakdown,
    highestBloomTier,
    maxCreatureStage,
    creatureEvoPct,
    effectiveGradeXp,
    targetBossXp,
    bossReadinessPct,
    apApexCount: (profile?.apProgress?.apexSkins || []).length
  };
}

const DAY_MS = 86400000;

export function ensureDailyQuests(profile) {
  const today = new Date().toISOString().slice(0, 10);
  if (!profile.dailyQuests || profile.dailyQuests.date !== today) {
    profile.dailyQuests = {
      date: today,
      completedIds: [],
      counts: { quickChecks: 0, geoRounds: 0, primaryOrRoutine: 0 },
      allBonusClaimed: false
    };
  }
  return profile.dailyQuests;
}

export function getDailyQuestList(profile) {
  const dq = ensureDailyQuests(profile);
  const c = dq.counts || {};
  const geoSlot = profile?.creatures?.geo;
  const geoName = geoSlot?.customName || getCreatureDisplayName("geo", geoSlot);
  return [
    {
      id: "dq-1",
      title: "Standards Quiz & Flashcard Warmup",
      desc: "Complete 1 Standards Quiz or FSRS Flashcard session",
      done: (c.quickChecks || 0) >= 1,
      reward: "+30 Coins",
      actionTab: "missions",
      actionMode: "quickcheck"
    },
    {
      id: "dq-2",
      title: "GeoZone World Map Expedition",
      desc: `Complete 1 GeoZone challenge to illuminate nations & train ${geoName}`,
      done: (c.geoRounds || 0) >= 1,
      reward: "+35 Coins",
      actionTab: "geo",
      actionMode: "worldmap"
    },
    {
      id: "dq-3",
      title: "Primary Source & Project Zero Inquiry",
      desc: "Finish 1 Primary Source Case, Question Forge, or Project Zero routine",
      done: (c.primaryOrRoutine || 0) >= 1,
      reward: "+40 Coins + Halo Gem",
      actionTab: "missions",
      actionMode: "primary"
    }
  ];
}

/**
 * Red-Team Patch #1: Diminishing returns on repeating the exact same Level 1-2 Quick Check within 24h.
 */
export function computeDiminishingFactor(profile, activityKey, bloomLevel, isBounty) {
  if (isBounty || Number(bloomLevel) >= 3) return { factor: 1.0, runCount24h: 0, note: null };
  profile.studyProgress = profile.studyProgress || { deckBuckets: {}, recentRuns: {}, savedRoutines: [], forgedQuestions: [] };
  profile.studyProgress.recentRuns = profile.studyProgress.recentRuns || {};
  const now = Date.now();
  const prev = (profile.studyProgress.recentRuns[activityKey] || []).filter((ts) => now - ts < DAY_MS);
  const runNumber = prev.length + 1;
  prev.push(now);
  profile.studyProgress.recentRuns[activityKey] = prev.slice(-10);

  if (runNumber === 1) return { factor: 1.0, runCount24h: 1, note: null };
  if (runNumber === 2) return { factor: 0.5, runCount24h: 2, note: "Repeat Recall (50% reward) — climb Bloom's Pyramid or switch domains for 100%+!" };
  return { factor: 0.1, runCount24h: runNumber, note: "Recall Spam Guard (10% reward) — try Primary Source Detective or a Bounty Quest for full rewards!" };
}

/**
 * Computes automated "Needs Work" Bounty Quests (Red-Team Patch #6).
 */
export function getNeedsWorkBounties(profile) {
  const bounties = [];
  const now = Date.now();
  const STALE_MS = 14 * DAY_MS;

  SS_DOMAINS.forEach((d) => {
    const st = profile?.domainStats?.[d.id] || {};
    const total = (st.right || 0) + (st.wrong || 0);
    const acc = total > 0 ? Math.round((st.right / total) * 100) : null;
    const lastTs = st.lastStudiedAt ? new Date(st.lastStudiedAt).getTime() : 0;
    const isStale = lastTs > 0 && (now - lastTs > STALE_MS);

    if (acc !== null && acc < 70) {
      bounties.push({
        domainId: d.id,
        domainName: d.name,
        icon: d.icon,
        reason: `${acc}% accuracy — Launch 3-Minute Targeted Repair Quest`,
        bonusCoins: 50,
        targetMode: d.id === "geo" ? "geo" : "primary",
        priority: 1
      });
    } else if (isStale) {
      bounties.push({
        domainId: d.id,
        domainName: d.name,
        icon: d.icon,
        reason: `Untouched for 14+ days — Refresh Mastery`,
        bonusCoins: 50,
        targetMode: d.id === "geo" ? "geo" : "quickcheck",
        priority: 2
      });
    } else if (total === 0) {
      bounties.push({
        domainId: d.id,
        domainName: d.name,
        icon: d.icon,
        reason: `Uncharted Domain — Complete Starter Reconnaissance`,
        bonusCoins: 50,
        targetMode: d.id === "geo" ? "geo" : "quickcheck",
        priority: 3
      });
    }
  });

  return bounties.sort((a, b) => a.priority - b.priority);
}

export function getDomainMedal(domainStat) {
  const st = domainStat || {};
  const total = (st.right || 0) + (st.wrong || 0);
  const acc = total > 0 ? Math.round((st.right / total) * 100) : 0;
  const acts = st.activitiesCompleted || 0;
  if (acts >= 8 && acc >= 88) return { tier: "Platinum", icon: "💠", color: "#38bdf8" };
  if (acts >= 5 && acc >= 80) return { tier: "Gold", icon: "🥇", color: "#facc15" };
  if (acts >= 3 && acc >= 70) return { tier: "Silver", icon: "🥈", color: "#cbd5e1" };
  if (acts >= 1) return { tier: "Bronze", icon: "🥉", color: "#f59e0b" };
  return { tier: "Unranked", icon: "○", color: "#64748b" };
}

/**
 * Red-Team Patch #1 (Cross-Tagged Anti-Double-Dipping):
 * Tracks 24h completion by unique question_id (NOT domain tab) so answering an
 * interdisciplinary question under world_early and again under geo within 24h
 * applies diminishing returns (100% -> 50% -> 10%).
 */
export function computeQuestionAntiDoubleDip(profile, questionIds = [], isBounty = false) {
  if (isBounty || !Array.isArray(questionIds) || !questionIds.length) {
    return { factor: 1.0, note: null };
  }
  profile.studyProgress = profile.studyProgress || { deckBuckets: {}, recentRuns: {}, recentQuestionRuns: {}, savedRoutines: [], forgedQuestions: [] };
  profile.studyProgress.recentQuestionRuns = profile.studyProgress.recentQuestionRuns || {};
  const now = Date.now();
  let sumFactors = 0;
  let repeatCount = 0;
  for (const qId of questionIds) {
    const prev = (profile.studyProgress.recentQuestionRuns[qId] || []).filter((ts) => now - ts < DAY_MS);
    const runNum = prev.length + 1;
    prev.push(now);
    profile.studyProgress.recentQuestionRuns[qId] = prev.slice(-5);
    if (runNum === 1) sumFactors += 1.0;
    else if (runNum === 2) { sumFactors += 0.5; repeatCount += 1; }
    else { sumFactors += 0.1; repeatCount += 1; }
  }
  const avgFactor = Number((sumFactors / questionIds.length).toFixed(2));
  return {
    factor: avgFactor,
    note: repeatCount > 0 ? `Anti-Double-Dip Guard (${Math.round(avgFactor * 100)}% EXP) — ${repeatCount} question(s) already answered in the last 24h.` : null
  };
}

/**
 * Unified Activity Completion Reward Processor.
 * Updates Primary + Secondary (25% Splash) Creature XP, 10 Subfield Relic Meters,
 * Equipped Relic (+5% EXP), Challenge Mode (+25% EXP), Anti-Double-Dipping,
 * Biome Unlocks, Currencies, Mystery Relics, Halo Gems, Accolades & Daily Quests.
 */
export function recordActivityCompletion(profile, {
  domainId = "geo",
  coreDomain = null,
  activityKey = "general",
  activityType = "quickcheck", /* quickcheck | deck | primary | qforge | routine | geo | boss | ap_mcq | ap_frq | ap_deck */
  activityGrade = null,
  courseId = null,
  standardsAlignments = null,
  bloomLevel = 1,
  c3Dimension = "D2",
  rightCount = 0,
  totalCount = 1,
  baseXp = 45,
  baseCoins = 25,
  isBounty = false,
  biomeUnlock = null,
  secondaryDomains = [],
  subfieldTags = [],
  questionIds = [],
  challengeMode = false,
  completedContinents = []
}) {
  const dId = profile.creatures?.[domainId] ? domainId : "geo";
  const acc = totalCount > 0 ? Math.round((rightCount / totalCount) * 100) : 100;
  const qualified = acc >= 70;

  /* Anti-Farm + Cross-Tagged Anti-Double-Dipping (Red-Team Patch #1) */
  const qDim = questionIds.length
    ? computeQuestionAntiDoubleDip(profile, questionIds, isBounty)
    : { factor: 1.0, note: null };
  const actDim = (activityType === "quickcheck" && !questionIds.length)
    ? computeDiminishingFactor(profile, activityKey, bloomLevel, isBounty)
    : { factor: 1.0, runCount24h: 1, note: null };
  const effFactor = Math.min(qDim.factor, actDim.factor);
  const gradeWeight = computeGradeWeightFactor(profile.grade, activityGrade || profile.grade);
  let dimNote = qDim.note || actDim.note;
  if (!dimNote && gradeWeight < 0.9) {
    dimNote = `Lower-grade content earns ${Math.round(gradeWeight * 100)}% Grade-Weighted Boss Mastery — practice Grade ${profile.grade} or AP for 100%!`;
  }

  const bloomMult = getBloomMultiplier(bloomLevel);
  let doubleExpUsed = false;
  let xpMult = bloomMult * effFactor;

  /* Red-Team Patch #2: Challenge Mode (+25% Bonus EXP) */
  if (challengeMode && qualified) {
    xpMult *= 1.25;
  }

  /* Equipped Subfield Relic (+5% EXP bonus when subfield matches!) */
  const activeRelicId = profile.creatures?.[dId]?.equippedRelic || profile.creatures?.[profile.activeCreatureId]?.equippedRelic || null;
  let relicBonusApplied = false;
  if (activeRelicId && Array.isArray(subfieldTags) && subfieldTags.includes(activeRelicId)) {
    xpMult *= 1.05;
    relicBonusApplied = true;
  }

  /* Active Summoned Gate-Key Familiar Passive Bonus */
  const activeSpirit = getActiveSpirit(profile);
  const spBonus = activeSpirit?.bonus || null;
  let spiritBonusApplied = null;
  if (qualified && spBonus) {
    if (spBonus.kind === "domain_xp" && spBonus.domain === dId) {
      xpMult *= (1 + (spBonus.pct || 5) / 100);
      spiritBonusApplied = `${activeSpirit.name} (+${spBonus.pct}% EXP)`;
    } else if (spBonus.kind === "activity_xp" && Array.isArray(spBonus.types) && spBonus.types.includes(activityType)) {
      xpMult *= (1 + (spBonus.pct || 5) / 100);
      spiritBonusApplied = `${activeSpirit.name} (+${spBonus.pct}% EXP)`;
    } else if (spBonus.kind === "bloom_xp" && Number(bloomLevel) >= (spBonus.minBloom || 4)) {
      xpMult *= (1 + (spBonus.pct || 8) / 100);
      spiritBonusApplied = `${activeSpirit.name} (+${spBonus.pct}% Bloom EXP)`;
    }
  }

  if ((profile.perks?.doubleExp || 0) > 0 && qualified) {
    xpMult *= 2;
    profile.perks.doubleExp -= 1;
    doubleExpUsed = true;
  }

  let earnedXp = Math.max(5, Math.round(baseXp * xpMult));
  let earnedCoins = Math.max(2, Math.round(baseCoins * effFactor));

  /* Bounty Bonus (+50 Coins, +35 extra if Bounty Charm owned) */
  if (isBounty && qualified) {
    earnedCoins += 50;
    if ((profile.perks?.bountyCharm || 0) > 0) {
      earnedCoins += 35;
      profile.perks.bountyCharm -= 1;
    }
  }

  /* Terrapin-Atlas Stage 3+ Passive Perk: Trade Wind (+10% Coins in GEO Zone on qualified runs) */
  if (activityType === "geo" && qualified && (profile.creatures?.geo?.stage || 1) >= 3) {
    earnedCoins = Math.round(earnedCoins * 1.1);
  }

  /* Active Gate-Key Familiar Coin Bonus (e.g. Aera-Puff +5% Coins) */
  if (qualified && spBonus?.kind === "streak_coins") {
    earnedCoins = Math.round(earnedCoins * (1 + (spBonus.pct || 5) / 100));
    spiritBonusApplied = `${activeSpirit.name} (+${spBonus.pct}% Coins)`;
  }

  /* Preserve standard 6-12 XP balance even for AP Arena (AP milestones unlock Apex skins/halos) */
  if (activityType.startsWith("ap_")) {
    earnedXp = Math.min(135, earnedXp);
  }

  /* Clamp single-flush delta to respect Firestore rules */
  earnedXp = Math.min(240, earnedXp);
  earnedCoins = Math.min(145, earnedCoins);

  /* Update global & domain stats */
  profile.xp = (profile.xp || 0) + earnedXp;
  profile.coins = (profile.coins || 0) + earnedCoins;
  profile.activeMinutes = (profile.activeMinutes || 0) + 3;
  profile.accuracyHistory = profile.accuracyHistory || { right: 0, wrong: 0 };
  profile.accuracyHistory.right += rightCount;
  profile.accuracyHistory.wrong += Math.max(0, totalCount - rightCount);

  const dStat = profile.domainStats[dId];
  dStat.right += rightCount;
  dStat.wrong += Math.max(0, totalCount - rightCount);
  dStat.activitiesCompleted += 1;
  dStat.lastStudiedAt = new Date().toISOString();
  if (bloomLevel > (dStat.highestBloom || 1)) dStat.highestBloom = bloomLevel;
  if (c3Dimension && dStat.c3Progress && dStat.c3Progress[c3Dimension] !== undefined) {
    dStat.c3Progress[c3Dimension] += 1;
  }
  if (activityType === "primary" || activityType === "ap_mcq") dStat.primarySourcesDone += 1;
  if (activityType === "routine") dStat.routinesDone += 1;
  if (activityType === "qforge" || activityType === "ap_frq") dStat.questionsForged += 1;
  if (activityType === "geo") dStat.geoRoundsDone += 1;

  /* 5 Core Social Studies Domain Mastery tracking */
  const resolvedCore = coreDomain || (activityType === "routine" || activityType === "qforge" ? "Inquiry & Skills" : CORE_DOMAIN_MAP[dId] || "History");
  profile.coreDomainStats = profile.coreDomainStats || {};
  const cs = profile.coreDomainStats[resolvedCore] || { right: 0, wrong: 0, xp: 0, highestBloom: 1 };
  cs.right += rightCount;
  cs.wrong += Math.max(0, totalCount - rightCount);
  cs.xp += earnedXp;
  if (bloomLevel > (cs.highestBloom || 1)) cs.highestBloom = bloomLevel;
  profile.coreDomainStats[resolvedCore] = cs;

  /* Grade-Weighted Mastery tracking (anti-lower-grade boss farming) */
  const enrolledGrade = String(profile.grade || "6").toUpperCase();
  profile.gradeMastery = profile.gradeMastery || {};
  const gm = profile.gradeMastery[enrolledGrade] || { weightedXp: 0, right: 0, wrong: 0, activities: 0 };
  gm.weightedXp += Math.round(earnedXp * gradeWeight);
  gm.right += rightCount;
  gm.wrong += Math.max(0, totalCount - rightCount);
  gm.activities += 1;
  profile.gradeMastery[enrolledGrade] = gm;

  /* Standards Mastery tracking across ALL frameworks */
  if (standardsAlignments && typeof standardsAlignments === "object" && qualified) {
    profile.standardsMastery = profile.standardsMastery || {};
    for (const [fw, val] of Object.entries(standardsAlignments)) {
      if (fw === "overlay_standards" && val && typeof val === "object") {
        for (const ovCodes of Object.values(val)) {
          for (const code of Array.isArray(ovCodes) ? ovCodes : []) {
            profile.standardsMastery[code] = (profile.standardsMastery[code] || 0) + 1;
          }
        }
      } else if (Array.isArray(val)) {
        for (const code of val) {
          profile.standardsMastery[code] = (profile.standardsMastery[code] || 0) + 1;
        }
      }
    }
  }

  /* AP Arena Progression & Exclusive AP Apex Halos/Skins */
  const unlockedApexSkins = [];
  if (activityType.startsWith("ap_")) {
    profile.apProgress = profile.apProgress || {
      mcqRight: 0, mcqTotal: 0, frqsCompleted: 0, coursesStudied: [], fsrsCards: {}, apexSkins: [], equippedApexSkin: null
    };
    profile.apProgress.coursesStudied = Array.isArray(profile.apProgress.coursesStudied) ? profile.apProgress.coursesStudied : [];
    profile.apProgress.apexSkins = Array.isArray(profile.apProgress.apexSkins) ? profile.apProgress.apexSkins : [];
    if (courseId && !profile.apProgress.coursesStudied.includes(courseId)) {
      profile.apProgress.coursesStudied.push(courseId);
    }
    if (activityType === "ap_mcq") {
      profile.apProgress.mcqRight += rightCount;
      profile.apProgress.mcqTotal += totalCount;
      if (qualified && !profile.apProgress.apexSkins.includes("ap-apex-solar")) {
        profile.apProgress.apexSkins.push("ap-apex-solar");
        unlockedApexSkins.push("AP Apex Solar Crown Halo");
      }
    }
    if (activityType === "ap_frq") {
      profile.apProgress.frqsCompleted += 1;
      if (!profile.apProgress.apexSkins.includes("ap-apex-obsidian")) {
        profile.apProgress.apexSkins.push("ap-apex-obsidian");
        unlockedApexSkins.push("AP Apex Obsidian Sovereign Aura");
      }
    }
    const fsrsReviewed = Object.keys(profile.apProgress.fsrsCards || {}).length;
    if ((profile.apProgress.coursesStudied.length >= 3 || fsrsReviewed >= 5) && !profile.apProgress.apexSkins.includes("ap-apex-celestial")) {
      profile.apProgress.apexSkins.push("ap-apex-celestial");
      unlockedApexSkins.push("AP Apex Celestial Laurels");
    }
  }

  /* Feed 100% EXP to Primary Domain Creature */
  const cSlot = profile.creatures[dId];
  const prevStage = cSlot.stage || 1;
  cSlot.xp = (cSlot.xp || 0) + earnedXp;
  const evo = evaluateCreatureEvolution(dId, cSlot, dStat);
  cSlot.stage = evo.stage;
  const evolved = evo.stage > prevStage;

  /* Red-Team Patch #3: Cross-Domain 25% Splash EXP to Secondary Domain Creatures */
  const splashAwards = [];
  const splashXp = Math.max(1, Math.round(earnedXp * 0.25));
  const uniqueSecondary = Array.from(new Set((secondaryDomains || []).filter((sd) => sd && sd !== dId && profile.creatures?.[sd])));
  for (const sd of uniqueSecondary) {
    const sSlot = profile.creatures[sd];
    sSlot.xp = (sSlot.xp || 0) + splashXp;
    const sEvo = evaluateCreatureEvolution(sd, sSlot, profile.domainStats[sd]);
    sSlot.stage = sEvo.stage;
    splashAwards.push({ domainId: sd, xp: splashXp });
  }

  /* 10 Subfield Relic Mastery Meters (0 -> 100%, auto-unlocks Relic at 100%) */
  profile.accolades.subfieldMeters = profile.accolades.subfieldMeters || {};
  profile.accolades.unlockedRelics = Array.isArray(profile.accolades.unlockedRelics) ? profile.accolades.unlockedRelics : [];
  const newlyUnlockedRelics = [];
  const uniqueSubfields = Array.from(new Set(subfieldTags || []));
  for (const sf of uniqueSubfields) {
    const rMeta = SUBFIELD_RELICS.find((r) => r.id === sf);
    if (!rMeta) continue;
    const prevMeter = Number(profile.accolades.subfieldMeters[sf]) || 0;
    const gain = qualified ? 25 : 10;
    const nextMeter = Math.min(100, prevMeter + gain);
    profile.accolades.subfieldMeters[sf] = nextMeter;
    if (nextMeter >= 100 && !profile.accolades.unlockedRelics.includes(sf)) {
      profile.accolades.unlockedRelics.push(sf);
      newlyUnlockedRelics.push(rMeta.relicName);
    }
  }

  /* GEO Zone Biome Skin Unlock */
  let unlockedBiomeName = null;
  if (dId === "geo" && biomeUnlock && qualified) {
    cSlot.unlockedBiomes = Array.isArray(cSlot.unlockedBiomes) ? cSlot.unlockedBiomes : ["default"];
    if (!cSlot.unlockedBiomes.includes(biomeUnlock)) {
      cSlot.unlockedBiomes.push(biomeUnlock);
      const bObj = GEO_BIOME_SKINS.find((b) => b.id === biomeUnlock);
      unlockedBiomeName = bObj ? bObj.name : biomeUnlock;
    }
  }

  /* Halo Gem Award (STRICTLY for high-rigor milestones) */
  let earnedHalo = false;
  const qualifiesHalo = (
    activityType === "boss"
    || (activityType === "primary" && acc >= 90)
    || (activityType === "ap_mcq" && acc >= 80)
    || activityType === "ap_frq"
    || activityType === "routine"
    || activityType === "qforge"
  );
  if (qualifiesHalo) {
    profile.halos = Array.isArray(profile.halos) ? profile.halos : [];
    const haloKey = `${activityType}-${activityKey}-${new Date().toISOString().slice(0, 10)}`;
    if (!profile.halos.some((h) => h.id === haloKey)) {
      const domainObj = SS_DOMAINS.find((x) => x.id === dId);
      const isElenaBoss = activityType === "boss" && String(activityKey).includes("elena-young");
      const isShieldBoss = activityType === "boss" && String(activityKey).includes("william-shield");
      const haloLabel = isElenaBoss
        ? "Elena Young's Starlight Inquiry Halo"
        : isShieldBoss
          ? "William Shield's Twin-Flame Arena Halo"
          : activityType.startsWith("ap_")
            ? "AP Apex Halo Gem"
            : activityType === "boss"
              ? "VCS Faculty Boss Gem"
              : activityType === "primary"
                ? "Primary Source Gem"
                : "Inquiry Mastery Gem";
      const haloColor = isElenaBoss
        ? "#38bdf8"
        : isShieldBoss
          ? "#f97316"
          : activityType.startsWith("ap_")
            ? "#facc15"
            : (domainObj ? domainObj.color : "#fde047");
      profile.halos.push({
        id: haloKey,
        domainId: dId,
        label: haloLabel,
        color: haloColor,
        ts: new Date().toISOString()
      });
      earnedHalo = true;
    }
  }

  /* Variable-Ratio Mystery Relic Drop (every 3-5 qualifying activities, >=70% acc) */
  let mysteryRelic = null;
  if (qualified) {
    profile.accolades.relicProgress = (profile.accolades.relicProgress || 0) + 1;
    const threshold = 3 + ((profile.xp || 0) % 3); /* 3, 4, or 5 */
    if (profile.accolades.relicProgress >= threshold) {
      profile.accolades.relicProgress = 0;
      const catalog = (typeof window !== "undefined" ? window.VCS_CREATURE_ENGINE?.SHOP_CATALOG : []) || [];
      const unownedCommon = catalog.filter((it) => it.category !== "perk" && (it.rarity === "Common" || it.rarity === "Rare") && !(profile.ownedCosmetics || []).includes(it.id));
      if (unownedCommon.length && Math.random() < 0.55) {
        const prize = unownedCommon[Math.floor(Math.random() * unownedCommon.length)];
        profile.ownedCosmetics.push(prize.id);
        mysteryRelic = { type: "cosmetic", title: `Mystery Relic: ${prize.name}!`, icon: prize.icon, desc: prize.desc };
      } else {
        const coinRoom = Math.max(0, 145 - earnedCoins);
        const bonusGold = Math.min(45, coinRoom);
        if (bonusGold > 0) {
          profile.coins += bonusGold;
          earnedCoins += bonusGold;
        }
        mysteryRelic = { type: "coins", title: `Mystery Relic: Archival Gold Pouch (+${bonusGold || 45} Coins)!`, icon: "🎁", desc: "Variable-ratio reward for sustained accuracy!" };
      }
    }
  }

  /* Ribbons & Trophies */
  const newRibbons = [];
  const grantRibbon = (rid) => {
    if (!profile.accolades.ribbons.includes(rid)) {
      profile.accolades.ribbons.push(rid);
      const rObj = RIBBON_CATALOG.find((x) => x.id === rid);
      if (rObj) newRibbons.push(rObj.name);
    }
  };
  if (activityType === "primary" && qualified) grantRibbon("first-corroboration");
  if (activityType === "geo" && qualified) grantRibbon("geo-cartographer");
  const litTotal = Math.max(
    (profile.studyProgress?.geoZoneMastery?.illuminatedCountries || []).length,
    (profile.studyProgress?.geoMastered || []).length
  );
  if (litTotal >= 5) grantRibbon("geo-atlas-pioneer");
  if (litTotal >= 25 || (Array.isArray(completedContinents) && completedContinents.length > 0)) {
    grantRibbon("geo-continent-conqueror");
  }
  if (activityType === "qforge") grantRibbon("question-forger");
  if (activityType === "routine") grantRibbon("pz-scholar");
  if (isBounty && qualified) grantRibbon("bounty-hunter");
  if (activityType === "boss") grantRibbon("boss-challenger");
  if ((profile.bossProgress?.defeated || []).includes("elena-young")) {
    grantRibbon("boss-elena-young-crest");
    profile.halos = Array.isArray(profile.halos) ? profile.halos : [];
    if (!profile.halos.some((h) => h && (h.id === "boss-halo-elena-young" || h.bossId === "elena-young"))) {
      profile.halos.push({
        id: "boss-halo-elena-young",
        bossId: "elena-young",
        name: "Elena Young's Starlight Orbiting Gem",
        color: "#38bdf8",
        accent: "#c084fc",
        tier: "faculty"
      });
    }
  }
  if ((profile.bossProgress?.defeated || []).includes("william-shield")) {
    grantRibbon("boss-william-shield-crest");
    profile.halos = Array.isArray(profile.halos) ? profile.halos : [];
    if (!profile.halos.some((h) => h && (h.id === "boss-halo-william-shield" || h.bossId === "william-shield"))) {
      profile.halos.push({
        id: "boss-halo-william-shield",
        bossId: "william-shield",
        name: "William Shield's Wildfire Orbiting Gem",
        color: "#f97316",
        accent: "#ef4444",
        tier: "faculty"
      });
    }
  }
  if (activityType === "ap_mcq" && qualified) grantRibbon("ap-stimulus-scholar");
  if (activityType === "ap_frq") grantRibbon("ap-rubric-master");
  if (activityType === "ap_deck") grantRibbon("ap-ced-strategist");
  if ((profile.apProgress?.apexSkins?.length || 0) >= 3) grantRibbon("ap-apex-sovereign");

  /* Domain Medal Update */
  profile.accolades.medals[dId] = getDomainMedal(dStat).tier;

  /* Trophies */
  const grantTrophy = (tid) => {
    if (!profile.accolades.trophies.includes(tid)) profile.accolades.trophies.push(tid);
  };
  if ((profile.creatures.geo.unlockedBiomes?.length || 1) >= 3 || profile.domainStats.geo.geoRoundsDone >= 5 || litTotal >= 10) grantTrophy("geo-grandmaster");
  if (profile.creatures.civics.xp >= 280) grantTrophy("constitutional-architect");
  if (profile.creatures.world_early.xp >= 280) grantTrophy("silk-road-master");
  if ((profile.bossProgress?.defeated?.length || 0) >= 3) grantTrophy("faculty-conqueror");
  if (Object.values(profile.domainStats).some((s) => (s.highestBloom || 1) >= 5)) grantTrophy("bloom-climber");
  if ((profile.halos?.length || 0) >= 5) grantTrophy("archivist-sovereign");
  if ((profile.apProgress?.mcqTotal || 0) >= 1 && (profile.apProgress?.frqsCompleted || 0) >= 1) grantTrophy("ap-apex-master");

  /* Daily Quests Update */
  const dq = ensureDailyQuests(profile);
  if (activityType === "quickcheck" || activityType === "deck" || activityType === "ap_deck") dq.counts.quickChecks = (dq.counts.quickChecks || 0) + 1;
  if (activityType === "geo") dq.counts.geoRounds = (dq.counts.geoRounds || 0) + 1;
  if (activityType === "primary" || activityType === "qforge" || activityType === "routine" || activityType === "ap_mcq" || activityType === "ap_frq") {
    dq.counts.primaryOrRoutine = (dq.counts.primaryOrRoutine || 0) + 1;
  }
  const dqList = getDailyQuestList(profile);
  if (dqList.every((q) => q.done) && !dq.allBonusClaimed) {
    dq.allBonusClaimed = true;
    const dqBonus = Math.min(60, Math.max(0, 145 - earnedCoins));
    if (dqBonus > 0) {
      profile.coins += dqBonus;
      earnedCoins += dqBonus;
    }
  }

  /* Gate-Key Magical Spirit Bestiary Auto-Unlock Check */
  const spiritEval = evaluateUnlockedSpirits(profile, { persist: true });

  return {
    earnedXp,
    earnedCoins,
    acc,
    qualified,
    bloomMult,
    gradeWeight,
    doubleExpUsed,
    diminishingNote: dimNote,
    evolved,
    newStage: cSlot.stage,
    canChooseBranch: evo.canChooseBranch,
    unlockedBiomeName,
    unlockedApexSkins,
    earnedHalo,
    mysteryRelic,
    newRibbons,
    splashAwards,
    newlyUnlockedRelics,
    relicBonusApplied,
    newlyUnlockedSpirits: spiritEval.newlyUnlocked,
    spiritBonusApplied
  };
}
