/* ==========================================================================
   VCS BOSS TOWER — VERMONT COMMONS SCHOOL FACULTY & STAFF ROSTER (21 BOSSES)
   Organized into 4 Progressive Tiers. Clean modular array so additional
   faculty/staff bosses can be added or edited in seconds.
   Each boss includes elemental palette, custom mythical beast silhouette,
   orbiting charm motif, dialogue quips, HP/ATK tuning, and loot rewards.
   ========================================================================== */
window.VCS_BOSS_DATA = (function () {
  "use strict";

  var TIERS = [
    { tier: 1, name: "Tier 1 — The Campus Gatekeepers", subtitle: "Foundations & Operations", unlockAt: 0,  accent: "#facc15" },
    { tier: 2, name: "Tier 2 — The Guild Masters",      subtitle: "Arts, Math, Science & Humanities", unlockAt: 3, accent: "#38bdf8" },
    { tier: 3, name: "Tier 3 — The Lorekeepers",        subtitle: "Social Studies Elite", unlockAt: 8,  accent: "#f97316" },
    { tier: 4, name: "Tier 4 — The High Council",       subtitle: "Final Bosses of Vermont Commons", unlockAt: 13, accent: "#ec4899" }
  ];

  var BOSSES = [
    /* ======================================================================
       TIER 1 — THE CAMPUS GATEKEEPERS (Foundations & Operations)
       ====================================================================== */
    {
      id: "char-danis", num: 1, tier: 1,
      name: "Char Danis",
      title: "Guardian of the Front Desk",
      element: "Arcane Gold",
      beastName: "Luminous Griffin-Owl",
      silhouette: "griffin",
      charm: "star-crystal",
      maxHp: 560, atk: 18, coins: 65, xp: 60,
      domains: ["skills", "pz", "decks", "geo"],
      pal: { primary: "#f59e0b", secondary: "#fde047", dark: "#451a03", aura: "#fbbf24", eye: "#fef08a", beam: "#fde047" },
      quips: {
        intro: "Hold it! Nobody passes the Front Desk without signing in—and proving your skills!",
        playerCrit: "Whoa—sharp check-in! My Luminous Griffin-Owl felt that blast!",
        bossAttack: "Unexcused guess! Luminous Griffin-Owl, launch the Golden Hall Pass Beam!",
        defeat: "Signed in and cleared! Welcome into the VCS Tower—go show the Guild Masters what you've got!"
      }
    },
    {
      id: "chance-cardamone-knewstub", num: 2, tier: 1,
      name: "Chance Cardamone-Knewstub",
      title: "Warden of the Campus & Grounds",
      element: "Earth & Iron",
      beastName: "Runic Stone Stag",
      silhouette: "stag",
      charm: "rune-stone",
      maxHp: 600, atk: 19, coins: 70, xp: 65,
      domains: ["geo", "skills", "decks"],
      pal: { primary: "#10b981", secondary: "#94a3b8", dark: "#064e3b", aura: "#34d399", eye: "#a7f3d0", beam: "#34d399" },
      quips: {
        intro: "These campus grounds are built on solid rock. Let's test your foundation!",
        playerCrit: "Solid strike! Even my Runic Stone Stag rattled on its hooves!",
        bossAttack: "Careful where you step! Runic Stone Stag, unleash Iron Antler Quake!",
        defeat: "Rock-solid mastery! The campus gates swing wide open for you."
      }
    },
    {
      id: "katherine-bailey", num: 3, tier: 1,
      name: "Katherine Bailey",
      title: "Keeper of the Scrolls & Schedules",
      element: "Chronos Cyan",
      beastName: "Astral Hourglass Fox",
      silhouette: "fox",
      charm: "hourglass",
      maxHp: 620, atk: 20, coins: 70, xp: 65,
      domains: ["skills", "pz", "decks"],
      pal: { primary: "#06b6d4", secondary: "#38bdf8", dark: "#083344", aura: "#22d3ee", eye: "#67e8f9", beam: "#38bdf8" },
      quips: {
        intro: "Every bell, scroll, and calendar aligns right here. Are you on schedule?",
        playerCrit: "Right on the dot! You just bent the Astral Hourglass!",
        bossAttack: "Clock's ticking! Astral Hourglass Fox, cast Temporal Ripple!",
        defeat: "Flawless timing! I'll stamp your schedule for the upper floors."
      }
    },
    {
      id: "linda-bursell", num: 4, tier: 1,
      name: "Linda Bursell",
      title: "Vault-Keeper of the Commons",
      element: "Solar Amber",
      beastName: "Gilded Dragonet",
      silhouette: "dragon",
      charm: "solar-coin",
      maxHp: 650, atk: 20, coins: 80, xp: 70,
      domains: ["decks", "skills", "geo"],
      pal: { primary: "#d97706", secondary: "#fbbf24", dark: "#431407", aura: "#f59e0b", eye: "#fde047", beam: "#f59e0b" },
      quips: {
        intro: "Every Star Coin in the Commons Vault is accounted for. Prove you've earned yours!",
        playerCrit: "High-value answer! My Gilded Dragonet nearly dropped its treasure!",
        bossAttack: "Budget shortfall! Gilded Dragonet, breathe Solar Bullion Flame!",
        defeat: "Balanced to the penny! Take your hard-earned Coins from the Vault!"
      }
    },
    {
      id: "sharon-panitch", num: 5, tier: 1,
      name: "Sharon Panitch",
      title: "Herald of the Commons",
      element: "Radiant Violet",
      beastName: "Starlight Phoenix",
      silhouette: "phoenix",
      charm: "crescent-moon",
      maxHp: 680, atk: 21, coins: 80, xp: 75,
      domains: ["pz", "skills", "decks"],
      pal: { primary: "#a855f7", secondary: "#e879f9", dark: "#3b0764", aura: "#c084fc", eye: "#f5d0fe", beam: "#d946ef" },
      quips: {
        intro: "Headline news across the Commons: a brave challenger steps into the spotlight!",
        playerCrit: "Stop the presses! That critical strike lit up my Starlight Phoenix!",
        bossAttack: "Read the fine print! Starlight Phoenix, ignite Radiant Announcement!",
        defeat: "Front-page victory! The whole Commons will hear of your brilliance!"
      }
    },
    {
      id: "kat-nelson", num: 6, tier: 1,
      name: "Kat Nelson",
      title: "Oracle of Admissions & Pathways",
      element: "Compass Teal",
      beastName: "Celestial Lynx",
      silhouette: "feline",
      charm: "compass-sigil",
      maxHp: 720, atk: 22, coins: 85, xp: 80,
      domains: ["geo", "pz", "skills"],
      pal: { primary: "#0d9488", secondary: "#2dd4bf", dark: "#042f2e", aura: "#14b8a6", eye: "#99f6e4", beam: "#2dd4bf" },
      quips: {
        intro: "Every Vermont Commons journey starts with curiosity. Show me your compass!",
        playerCrit: "What a discovery! My Celestial Lynx sees greatness in your path!",
        bossAttack: "Wrong turn on the trail! Celestial Lynx, strike with Pathway Flare!",
        defeat: "Admitted to the Guild Masters' floor with highest honors!"
      }
    },

    /* ======================================================================
       TIER 2 — THE GUILD MASTERS (Arts, Math, Science & Humanities)
       ====================================================================== */
    {
      id: "mary-thompson", num: 7, tier: 2,
      name: "Mary Thompson",
      title: "Archmage of the Canvas",
      element: "Prismatic Chroma",
      beastName: "Iridescent Winged Kitsune",
      silhouette: "fox",
      charm: "prism-gem",
      maxHp: 780, atk: 23, coins: 95, xp: 85,
      domains: ["pz", "skills", "geo"],
      pal: { primary: "#ec4899", secondary: "#38bdf8", dark: "#500724", aura: "#f472b6", eye: "#fde047", beam: "#f472b6" },
      quips: {
        intro: "Step into the studio—every detail, line, and perspective tells a story!",
        playerCrit: "Masterpiece stroke! You shattered my Iridescent Kitsune's spectrum!",
        bossAttack: "Needs stronger composition! Winged Kitsune, unleash Chroma Wash!",
        defeat: "Gallery-worthy brilliance! You've painted your way past the Archmage!"
      }
    },
    {
      id: "jonah-boucher", num: 8, tier: 2,
      name: "Jonah Boucher",
      title: "Grand Architect of Numbers",
      element: "Geometric Cobalt",
      beastName: "Crystalline Prism Wolf",
      silhouette: "wolf",
      charm: "prism-gem",
      maxHp: 820, atk: 24, coins: 95, xp: 85,
      domains: ["skills", "decks", "geo"],
      pal: { primary: "#2563eb", secondary: "#60a5fa", dark: "#172554", aura: "#3b82f6", eye: "#bae6fd", beam: "#60a5fa" },
      quips: {
        intro: "Logic, proof, and precision—let's see if your reasoning holds under pressure!",
        playerCrit: "Q.E.D.! That critical hit split my Crystalline Prism Wolf right in two!",
        bossAttack: "Check your proof! Prism Wolf, fire Geometric Vector Beam!",
        defeat: "Airtight logic! Every angle of your argument checked out."
      }
    },
    {
      id: "tonya-waldron", num: 9, tier: 2,
      name: "Tonya Waldron",
      title: "Sovereign of Equations",
      element: "Electric Indigo",
      beastName: "Fractal Thunder Hawk",
      silhouette: "phoenix",
      charm: "lightning-rune",
      maxHp: 840, atk: 24, coins: 100, xp: 90,
      domains: ["skills", "pz", "decks"],
      pal: { primary: "#6366f1", secondary: "#a5b4fc", dark: "#1e1b4b", aura: "#818cf8", eye: "#fde047", beam: "#818cf8" },
      quips: {
        intro: "Solve for X—and don't guess! My Fractal Thunder Hawk spots every shortcut.",
        playerCrit: "Exponential power! You just overloaded the Fractal Thunder Hawk!",
        bossAttack: "Unbalanced equation! Thunder Hawk, strike with Indigo Lightning!",
        defeat: "Balanced to perfection! Your reasoning multiplied cleanly to victory!"
      }
    },
    {
      id: "peter-goff", num: 10, tier: 2,
      name: "Peter Goff",
      title: "Alchemist of the Natural World",
      element: "Bio-Emerald",
      beastName: "Verdant Forest Wyvern",
      silhouette: "dragon",
      charm: "leaf-sigil",
      maxHp: 860, atk: 25, coins: 100, xp: 90,
      domains: ["geo", "skills", "pz"],
      pal: { primary: "#16a34a", secondary: "#84cc16", dark: "#052e16", aura: "#22c55e", eye: "#bef264", beam: "#4ade80" },
      quips: {
        intro: "Observe the evidence like a field scientist—hypothesis, test, conclude!",
        playerCrit: "Catalytic breakthrough! My Verdant Forest Wyvern felt that reaction!",
        bossAttack: "False hypothesis! Forest Wyvern, sweep with Emerald Canopy Gale!",
        defeat: "Peer-reviewed victory! Your curiosity thrives in every ecosystem!"
      }
    },
    {
      id: "kristofer-mohlman", num: 11, tier: 2,
      name: "Kristofer Mohlman",
      title: "Master of Matter & Logic",
      element: "Plasma Silver",
      beastName: "Quantum Frost Panther",
      silhouette: "feline",
      charm: "star-crystal",
      maxHp: 880, atk: 25, coins: 105, xp: 95,
      domains: ["skills", "pz", "decks"],
      pal: { primary: "#94a3b8", secondary: "#38bdf8", dark: "#0f172a", aura: "#cbd5e1", eye: "#7dd3fc", beam: "#e2e8f0" },
      quips: {
        intro: "Force, energy, and cold hard logic—can your mind outpace quantum speed?",
        playerCrit: "Superconducting strike! My Quantum Frost Panther phased backward!",
        bossAttack: "Conservation of error! Frost Panther, launch Plasma Subzero Wave!",
        defeat: "Pure kinetic mastery! Zero friction between your evidence and your claim."
      }
    },
    {
      id: "jennifer-cohen", num: 12, tier: 2,
      name: "Jennifer Cohen",
      title: "Weaver of Rhetoric & Verse",
      element: "Ink & Moonfire",
      beastName: "Ethereal Raven-Serpent",
      silhouette: "serpent",
      charm: "crescent-moon",
      maxHp: 900, atk: 26, coins: 105, xp: 95,
      domains: ["skills", "pz", "decks"],
      pal: { primary: "#8b5cf6", secondary: "#c4b5fd", dark: "#2e1065", aura: "#a78bfa", eye: "#38bdf8", beam: "#c084fc" },
      quips: {
        intro: "Every word carries weight. Let's hear the craft behind your claim!",
        playerCrit: "Poetic justice! My Ethereal Raven-Serpent recoiled from that precision!",
        bossAttack: "Vague phrasing! Raven-Serpent, coil with Moonfire Ink!",
        defeat: "Eloquent and undeniable! You've mastered the rhythm of strong writing."
      }
    },
    {
      id: "ryan-houck", num: 13, tier: 2,
      name: "Ryan Houck",
      title: "Chronicler of Stories",
      element: "Quill & Ember",
      beastName: "Flame-Maned Pegasus",
      silhouette: "pegasus",
      charm: "ember-quill",
      maxHp: 920, atk: 26, coins: 110, xp: 100,
      domains: ["skills", "pz", "decks"],
      pal: { primary: "#ea580c", secondary: "#fb923c", dark: "#431407", aura: "#f97316", eye: "#fef08a", beam: "#fb923c" },
      quips: {
        intro: "Every great hero needs an unforgettable chapter—write yours right now!",
        playerCrit: "Plot twist! My Flame-Maned Pegasus didn't see that critical turn coming!",
        bossAttack: "Unresolved tension! Flame-Maned Pegasus, swoop with Ember Quill!",
        defeat: "What a climax! That victory belongs straight in the Commons Chronicles!"
      }
    },
    {
      id: "ines-de-haro", num: 14, tier: 2,
      name: "Inés de Haro",
      title: "Envoy of World Voices",
      element: "Sunburst Crimson",
      beastName: "Solar-Winged Jaguar",
      silhouette: "feline",
      charm: "sun-disc",
      maxHp: 940, atk: 26, coins: 110, xp: 100,
      domains: ["geo", "decks", "pz"],
      pal: { primary: "#e11d48", secondary: "#fbbf24", dark: "#4c0519", aura: "#f43f5e", eye: "#fde047", beam: "#fb7185" },
      quips: {
        intro: "¡Bienvenidos al combate! Let's test your global voice across borders and cultures!",
        playerCrit: "¡Magnífico! My Solar-Winged Jaguar roars with respect!",
        bossAttack: "¡Cuidado! Solar-Winged Jaguar, unleash Sunburst Roar!",
        defeat: "¡Victoria brillante! You speak the language of a true global scholar!"
      }
    },
    {
      id: "molly-johnsen", num: 15, tier: 2,
      name: "Molly Johnsen",
      title: "Guide of the Commons",
      element: "Aurora Rose",
      beastName: "Floating Nebula Deer",
      silhouette: "stag",
      charm: "star-crystal",
      maxHp: 960, atk: 27, coins: 115, xp: 105,
      domains: ["pz", "skills", "decks"],
      pal: { primary: "#f43f5e", secondary: "#f9a8d4", dark: "#4c0519", aura: "#fb7185", eye: "#fde68a", beam: "#f472b6" },
      quips: {
        intro: "Take a steady breath, focus your mind, and trust what you've practiced!",
        playerCrit: "Radiant focus! My Floating Nebula Deer shimmered with starlight!",
        bossAttack: "Pause and reflect! Nebula Deer, weave Aurora Veil!",
        defeat: "Steady, thoughtful, and resilient—you're ready for the Social Studies Lorekeepers!"
      }
    },

    /* ======================================================================
       TIER 3 — THE LOREKEEPERS (Social Studies Elite)
       ====================================================================== */
    {
      id: "mark-cline-lucey", num: 16, tier: 3,
      name: "Mark Cline Lucey",
      title: "Sage of the Civic Archive",
      element: "Obsidian & Gold",
      beastName: "Armored Rune-Bear",
      silhouette: "bear",
      charm: "rune-stone",
      maxHp: 1100, atk: 28, coins: 135, xp: 120,
      domains: ["skills", "decks", "pz", "geo"],
      pal: { primary: "#eab308", secondary: "#475569", dark: "#0f172a", aura: "#facc15", eye: "#fde047", beam: "#facc15" },
      quips: {
        intro: "Cite your primary sources and defend the common good—the Civic Archive is open!",
        playerCrit: "Constitutional precision! You cracked my Armored Rune-Bear's shield!",
        bossAttack: "Where's the corroboration?! Rune-Bear, slam with Obsidian Gavel!",
        defeat: "Your evidence stands the test of civic scrutiny—press onward to the Seer!"
      }
    },
    {
      id: "kathryn-mcdermott", num: 17, tier: 3,
      name: "Kathryn McDermott",
      title: "Seer of World Histories",
      element: "Ancient Bronze",
      beastName: "Astral Time-Sphinx",
      silhouette: "sphinx",
      charm: "hourglass",
      maxHp: 1160, atk: 29, coins: 145, xp: 130,
      domains: ["geo", "decks", "skills", "pz"],
      pal: { primary: "#b45309", secondary: "#fcd34d", dark: "#291404", aura: "#d97706", eye: "#38bdf8", beam: "#fbbf24" },
      quips: {
        intro: "Empires rise and trade routes shift—answer the riddle of historical causation!",
        playerCrit: "Historic turning point! My Astral Time-Sphinx bows to your insight!",
        bossAttack: "Beware anachronism! Time-Sphinx, unleash Bronze Era Storm!",
        defeat: "You read the arc of history like a true scholar. Now face the Arena Master!"
      }
    },
    {
      id: "william-shield", num: 18, tier: 3,
      name: "William Shield",
      title: "The Arena Master & Strategist",
      element: "Wildfire & Steel",
      beastName: "Sovereign Shadow-Dragon",
      silhouette: "dragon",
      charm: "flame-sigil",
      twinFlameEyes: true,
      maxHp: 1250, atk: 30, coins: 165, xp: 145,
      domains: ["skills", "pz", "decks", "geo"],
      pal: { primary: "#ef4444", secondary: "#f97316", dark: "#18181b", aura: "#dc2626", eye: "#fef08a", beam: "#ff5500" },
      quips: {
        intro: "I built this Arena—every footnote, fallacy trap, and map pin! Show me everything you've learned!",
        playerCrit: "BOOM!! That critical counter hit my Sovereign Shadow-Dragon right between the flames!",
        bossAttack: "Fallacy detected! Sovereign Shadow-Dragon, unleash Twin-Flame Steel Inferno!",
        defeat: "LEGENDARY! You out-strategized the Arena Master—now ascend to the High Council!"
      }
    },

    /* ======================================================================
       TIER 4 — THE HIGH COUNCIL (Final Bosses)
       ====================================================================== */
    {
      id: "tim-harger", num: 19, tier: 4,
      name: "Tim Harger",
      title: "Dean of the Gauntlet",
      element: "Storm & Lightning",
      beastName: "Tempest Griffin",
      silhouette: "griffin",
      charm: "lightning-rune",
      maxHp: 1380, atk: 31, coins: 190, xp: 170,
      domains: ["skills", "pz", "decks", "geo"],
      pal: { primary: "#0ea5e9", secondary: "#fde047", dark: "#0c1e35", aura: "#38bdf8", eye: "#fef08a", beam: "#38bdf8" },
      quips: {
        intro: "You've reached the High Council spire. Can your discipline weather the storm?",
        playerCrit: "Thunderous counter! My Tempest Griffin staggered in midair!",
        bossAttack: "Hold your ground! Tempest Griffin, dive with Cyclonic Lightning!",
        defeat: "Storm weathered and conquered! Only two High Council titans remain!"
      }
    },
    {
      id: "jasmine-easter", num: 20, tier: 4,
      name: "Jasmine Easter",
      title: "High Commander of the Commons",
      element: "Supernova Violet",
      beastName: "Crowned Astral Chimera",
      silhouette: "chimera",
      charm: "crown-sigil",
      maxHp: 1480, atk: 32, coins: 220, xp: 195,
      domains: ["skills", "pz", "decks", "geo"],
      pal: { primary: "#9333ea", secondary: "#f43f5e", dark: "#1e0738", aura: "#c084fc", eye: "#fde047", beam: "#e879f9" },
      quips: {
        intro: "Excellence, empathy, and fierce intellect—show the High Commander your full power!",
        playerCrit: "Supernova impact! My Crowned Astral Chimera blazes at full intensity!",
        bossAttack: "Command override! Astral Chimera, unleash Violet Nova Surge!",
        defeat: "Unstoppable mastery! The throne room of the Grand Sovereign awaits you!"
      }
    },
    {
      id: "dr-dexter-mahaffey", num: 21, tier: 4,
      name: "Dr. Dexter Mahaffey",
      title: "FINAL BOSS: Grand Sovereign of Vermont Commons",
      element: "Prismatic Cosmic Fire",
      beastName: "Three-Winged Celestial Leviathan",
      silhouette: "leviathan",
      charm: "prismatic-orb",
      prismatic: true,
      twinFlameEyes: true,
      maxHp: 1680, atk: 34, coins: 320, xp: 260,
      domains: ["skills", "pz", "decks", "geo"],
      pal: { primary: "#fde047", secondary: "#ec4899", dark: "#0f0728", aura: "#38bdf8", eye: "#ffffff", beam: "#fde047" },
      quips: {
        intro: "Welcome to the Summit of Vermont Commons. Let all your reading, writing, geography, and wisdom shine as one!",
        playerCrit: "EXTRAORDINARY! You shook all three celestial wings of the Cosmic Leviathan!",
        bossAttack: "Witness the pinnacle of the Commons! Celestial Leviathan, cast Prismatic Starfire!",
        defeat: "CROWNED CHAMPION OF VERMONT COMMONS! Your scholarship now echoes across the entire VCS Tower!"
      }
    }
  ];

  var byId = {};
  BOSSES.forEach(function (b) { byId[b.id] = b; });

  return {
    TIERS: TIERS,
    BOSSES: BOSSES,
    byId: byId
  };
})();
