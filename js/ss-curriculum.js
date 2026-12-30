/* ==========================================================================
   VERMONT CREATURE SCHOOL — SOCIAL STUDIES CURRICULUM & INQUIRY ENGINE (V2)
   6 Core Social Studies Domains · Full Grade 6, 8, 9, 12 Coverage
   - 48 Unique, Non-Repeating Quick Checks (8 per domain, grade-calibrated)
   - 6 Study Decks (48 active-retrieval flashcards, 8 per domain)
   - 18 Multi-Source Primary Source Detective Cases (3 per domain, Bloom 3-4)
   - 12 Question Forge Prompts (2 per domain, Bloom 4-6)
   - 6 Harvard Project Zero Thinking Routines (all 5 core scaffolds)
   - 16 GEO Zone Spatial Challenges (Pin-Drop, Trade-Routes, Timeline, Clues)
   Every item tagged with domain_id, topic_id, grade_band, bloom_level,
   c3_dimension, historical_thinking, and verified OER/Public-Domain provenance.
   ========================================================================== */

export const SS_DOMAINS = [
  {
    id: "geo",
    shortName: "Geography",
    name: "Geography & Spatial Systems",
    icon: "🧭",
    color: "#2dd4bf",
    accent: "#0f766e",
    standardsAlignment: "NCSS C3 D2.Geo · National Geography Standards (NGS 1–18) · Vermont AOE Geography",
    gradeBands: ["6", "7", "8", "9", "10", "11", "12", "Universal"],
    geoLinked: true,
    topics: [
      { id: "geo-maps", name: "Map Skills & Projections" },
      { id: "geo-landforms", name: "Physical Geography & Landforms" },
      { id: "geo-hei", name: "Climate & Human-Environment Interaction" },
      { id: "geo-migration", name: "Migration & Demographics" },
      { id: "geo-borders", name: "Geopolitics & Borders" },
      { id: "geo-trade", name: "Global Trade Networks" },
      { id: "geo-urban", name: "Urbanization" },
      { id: "geo-vermont", name: "Vermont & New England Local Geography" }
    ]
  },
  {
    id: "civics",
    shortName: "Civics",
    name: "Civics, Governance & Constitutional Law",
    icon: "⚖️",
    color: "#60a5fa",
    accent: "#1d4ed8",
    standardsAlignment: "NCSS C3 D2.Civ · National Civics Standards (NSCG I–V) · Vermont AOE Civics",
    gradeBands: ["6", "7", "8", "9", "10", "11", "12", "Universal"],
    geoLinked: false,
    topics: [
      { id: "civ-democracy", name: "Foundations of Democracy" },
      { id: "civ-constitution", name: "Constitutional Principles" },
      { id: "civ-branches", name: "Branches & Checks/Balances" },
      { id: "civ-comparative", name: "Comparative Government Systems" },
      { id: "civ-rights", name: "Rights & Responsibilities" },
      { id: "civ-action", name: "Civic Participation & Advocacy" },
      { id: "civ-justice", name: "Law & Justice Systems" },
      { id: "civ-intl", name: "International Organizations" }
    ]
  },
  {
    id: "world_early",
    shortName: "World to 1500s",
    name: "World History — Ancient & Medieval Eras (to 1500)",
    icon: "🏺",
    color: "#f59e0b",
    accent: "#b45309",
    standardsAlignment: "NCSS C3 D2.His · National History Standards (NCHS WH 1–5) · Vermont AOE History",
    gradeBands: ["6", "7", "8", "9", "Universal"],
    geoLinked: false,
    topics: [
      { id: "we-rivers", name: "Early Civilizations & River Valleys" },
      { id: "we-classical", name: "Classical Empires" },
      { id: "we-religions", name: "World Religions & Ethical Systems" },
      { id: "we-islamic", name: "Islamic Golden Age & Caliphates" },
      { id: "we-silkroad", name: "The Silk Road" },
      { id: "we-mongols", name: "The Mongol Empire" },
      { id: "we-china", name: "Imperial China (Tang / Song / Ming)" },
      { id: "we-medieval", name: "Medieval Europe & Feudalism" }
    ]
  },
  {
    id: "world_modern",
    shortName: "Modern World",
    name: "Modern Global History & Geopolitics (1500–Present)",
    icon: "⛵",
    color: "#c084fc",
    accent: "#7e22ce",
    standardsAlignment: "NCSS C3 D2.His · National History Standards (NCHS WH 6–9) · AP World/Euro CED",
    gradeBands: ["9", "10", "11", "12", "Universal"],
    geoLinked: false,
    topics: [
      { id: "wm-web", name: "The Human Web & Global Convergence" },
      { id: "wm-columbian", name: "Columbian Exchange" },
      { id: "wm-gunpowder", name: "Maritime & Gunpowder Empires" },
      { id: "wm-slave-trade", name: "Transatlantic Slave Trade" },
      { id: "wm-enlightenment", name: "Scientific Revolution & Enlightenment" },
      { id: "wm-revolutions", name: "Atlantic Revolutions" },
      { id: "wm-industrial", name: "Industrialization & Global Interdependence" }
    ]
  },
  {
    id: "us_conflict",
    shortName: "U.S. History",
    name: "U.S. History & Constitutional Inquiry",
    icon: "📜",
    color: "#fb7185",
    accent: "#be123c",
    standardsAlignment: "NCSS C3 D2.His · National U.S. History Standards (NCHS US 1–10) · Vermont AOE History",
    gradeBands: ["8", "11", "12", "Universal"],
    geoLinked: false,
    topics: [
      { id: "us-colonial", name: "Colonial America & Indigenous Nations" },
      { id: "us-revolution", name: "American Revolution & Founding Charters" },
      { id: "us-republic", name: "Early Republic & Federalism" },
      { id: "us-abolition", name: "Slavery, Abolition & Constitutional Debates" },
      { id: "us-civilwar", name: "Civil War & Reconstruction Amendments" },
      { id: "us-industrial", name: "Industrialization, Progressivism & Reform" },
      { id: "us-media", name: "Media Literacy, Primary Sourcing & Public Opinion" },
      { id: "us-diplomacy", name: "Constitutional Powers, Diplomacy & Civic Memory" }
    ]
  },
  {
    id: "econ_inquiry",
    shortName: "Econ & C3 Inquiry",
    name: "Economics, Trade & C3 Civic Inquiry",
    icon: "💎",
    color: "#38bdf8",
    accent: "#0369a1",
    standardsAlignment: "NCSS C3 D1/D2.Eco/D4 · National Economics Standards (NCEE 1–20) · Vermont AOE Economics",
    gradeBands: ["6", "7", "8", "9", "10", "11", "12", "Universal"],
    geoLinked: false,
    topics: [
      { id: "ei-scarcity", name: "Scarcity & Opportunity Cost" },
      { id: "ei-markets", name: "Supply, Demand & Economic Systems" },
      { id: "ei-inequality", name: "Global Inequality & Cultural Anthropology" },
      { id: "ei-sourcing", name: "Primary vs. Secondary Sourcing" },
      { id: "ei-corroboration", name: "Corroboration & Contextualization" },
      { id: "ei-lateral", name: "Digital Media Literacy & Lateral Reading" }
    ]
  }
];

export const C3_DIMENSIONS = [
  { id: "D1", name: "D1: Developing Questions & Planning Inquiries", short: "D1 Questions" },
  { id: "D2", name: "D2: Applying Disciplinary Concepts & Tools", short: "D2 Concepts" },
  { id: "D3", name: "D3: Evaluating Sources & Using Evidence", short: "D3 Evidence" },
  { id: "D4", name: "D4: Communicating Conclusions & Informed Action", short: "D4 Action" }
];

export const BLOOM_META = [
  { level: 1, name: "Remember", rank: "Initiate", mult: 1.0, color: "#2dd4bf", verbs: ["Define", "Recall", "Identify", "Locate", "List"] },
  { level: 2, name: "Understand", rank: "Apprentice", mult: 1.0, color: "#38bdf8", verbs: ["Explain", "Summarize", "Classify", "Compare", "Describe"] },
  { level: 3, name: "Apply", rank: "Scholar", mult: 1.25, color: "#60a5fa", verbs: ["Demonstrate", "Trace", "Illustrate", "Use", "Contextualize"] },
  { level: 4, name: "Analyze", rank: "Investigator", mult: 1.5, color: "#c084fc", verbs: ["Corroborate", "Differentiate", "Examine", "Contrast", "Deconstruct"] },
  { level: 5, name: "Evaluate", rank: "Sovereign", mult: 2.0, color: "#fb7185", verbs: ["Critique", "Defend", "Justify", "Weigh", "Judge"] },
  { level: 6, name: "Create", rank: "Mythic", mult: 2.5, color: "#facc15", verbs: ["Formulate", "Synthesize", "Design", "Argue", "Forge"] }
];

export function getDomainById(id) {
  return SS_DOMAINS.find((d) => d.id === id) || SS_DOMAINS[0];
}

export function getBloomMultiplier(level) {
  const b = BLOOM_META.find((x) => x.level === Number(level));
  return b ? b.mult : 1.0;
}

/* ==========================================================================
   1. QUICK CHECKS — 48 UNIQUE QUESTIONS (8 PER DOMAIN, ZERO REPEATS)
   Note: Answer order is randomized dynamically per run in the UI controller.
   ========================================================================== */
export const QUICK_CHECKS = [
  /* --- DOMAIN 1: GEOGRAPHY & SPATIAL THINKING (8) --- */
  {
    id: "qc-geo-1", domain_id: "geo", topic_id: "geo-maps", grade_band: "6", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "USGS / C3 Framework", license: "Public Domain" },
    prompt: "Why does every flat world map (such as Mercator or Robinson) contain some distortion?",
    choices: [
      "Flattening a curved 3D sphere onto a 2D plane inevitably stretches area, shape, distance, or direction.",
      "Cartographers intentionally hide mountain ranges to keep maps easy to print.",
      "Earth's continents drift several hundred miles every decade, making maps outdated overnight.",
      "Only satellite cameras can show latitude lines accurately on flat paper."
    ],
    answerIndex: 0,
    explain: "Every map projection trades off accuracy in at least one geometric property—Mercator preserves compass angles for sailing but dramatically inflates Greenland and polar regions."
  },
  {
    id: "qc-geo-2", domain_id: "geo", topic_id: "geo-vermont", grade_band: "6", bloom_level: 1, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "USGS Water Science", license: "Public Domain" },
    prompt: "Which major watershed drains western Vermont—including South Burlington and the Winooski River—northward toward the St. Lawrence River?",
    choices: [
      "The Lake Champlain Basin",
      "The Connecticut River Basin",
      "The Hudson Bay Tundra Basin",
      "The Chesapeake Estuary Basin"
    ],
    answerIndex: 0,
    explain: "Western Vermont rivers such as the Winooski, Lamoille, and Otter Creek flow into Lake Champlain, which drains north via the Richelieu River into the St. Lawrence."
  },
  {
    id: "qc-geo-3", domain_id: "geo", topic_id: "geo-landforms", grade_band: "6", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "USGS / Geography for Life", license: "Public Domain" },
    prompt: "How does a mountain range create a 'rain shadow' desert on its leeward (downwind) side?",
    choices: [
      "Moist air rises and drops precipitation on the windward slope, leaving dry air to descend on the opposite side.",
      "Mountain peaks block sunlight all year so clouds cannot form downwind.",
      "Ocean currents reverse direction whenever they touch a coastal mountain chain.",
      "Glaciers absorb all rainfall before it can reach lower valleys."
    ],
    answerIndex: 0,
    explain: "Orographic lift forces moist air upward to cool and condense on the windward slope, creating arid rain shadows like the Great Basin east of the Sierra Nevada or the Gobi north of the Himalayas."
  },
  {
    id: "qc-geo-4", domain_id: "geo", topic_id: "geo-hei", grade_band: "6", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "Terrace farming in the Andes Mountains and rice paddies in Southeast Asia are classic examples of which geographic theme?",
    choices: [
      "Human-environment interaction: modifying steep landscapes to retain water and grow crops.",
      "Absolute location: measuring exact longitude west of Greenwich.",
      "Superimposed borders: dividing nations along straight geometric lines.",
      "Suburban sprawl: expanding highway rings around coastal megacities."
    ],
    answerIndex: 0,
    explain: "Terracing slows soil erosion and traps rainwater on steep slopes, showing how societies adapt to and reshape physical terrain."
  },
  {
    id: "qc-geo-5", domain_id: "geo", topic_id: "geo-trade", grade_band: "8", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "How did seasonal monsoon winds shape Indian Ocean trade networks before steamships?",
    choices: [
      "Predictable wind reversals allowed merchants to sail reliably between East Africa, Arabia, India, and Southeast Asia in set seasons.",
      "Monsoons permanently blocked ships from crossing the Arabian Sea, forcing all trade overland.",
      "Monsoon winds only blew westward, so ships could never return to India.",
      "Monsoons froze Indian Ocean ports for six months each winter."
    ],
    answerIndex: 0,
    explain: "Predictable monsoon reversals turned the Indian Ocean into a dependable maritime highway and fostered multicultural merchant diaspora communities in port cities."
  },
  {
    id: "qc-geo-6", domain_id: "geo", topic_id: "geo-migration", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "In migration geography, which of the following is an example of a 'push factor'?",
    choices: [
      "Prolonged drought, famine, or armed conflict forcing families to leave their home region.",
      "Higher wages and affordable farmland in a destination city.",
      "Religious freedom guaranteed by a neighboring country's constitution.",
      "Family networks already settled in a welcoming port town."
    ],
    answerIndex: 0,
    explain: "Push factors compel people to leave their origin (conflict, drought, persecution), whereas pull factors attract migrants to a destination (jobs, safety, family ties)."
  },
  {
    id: "qc-geo-7", domain_id: "geo", topic_id: "geo-urban", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "Why have many of the world's largest megacities historically developed along river deltas and natural harbors?",
    choices: [
      "Freshwater, fertile alluvial soil, and low-cost water transport supported dense trade and food supplies.",
      "Deltas are completely immune to seasonal flooding and storm surges.",
      "Inland mountains are legally off-limits to permanent towns.",
      "Harbors generate electricity automatically without infrastructure."
    ],
    answerIndex: 0,
    explain: "Access to navigable waterways and productive agricultural hinterlands lowered transport costs and anchored commercial hubs—though coastal deltas also face climate risks today."
  },
  {
    id: "qc-geo-8", domain_id: "geo", topic_id: "geo-borders", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    prompt: "What is a 'superimposed boundary' in political geography?",
    choices: [
      "A border drawn by an outside power that ignores existing ethnic, linguistic, or cultural communities on the ground.",
      "A natural mountain ridge that separates two ancient kingdoms.",
      "A maritime trade lane agreed upon by coastal fishing towns.",
      "A historical wall that no longer serves any political function."
    ],
    answerIndex: 0,
    explain: "Superimposed borders—such as many drawn during the 1884–1885 Berlin Conference in Africa—often split communities across states and fueled long-term geopolitical conflict."
  },

  /* --- DOMAIN 2: CIVICS, GOVERNMENT & POLITICAL SYSTEMS (8) --- */
  {
    id: "qc-civ-1", domain_id: "civics", topic_id: "civ-constitution", grade_band: "6", bloom_level: 1, c3_dimension: "D2",
    historical_thinking: "Sourcing",
    source_provenance: { badge: "National Archives", license: "Public Domain" },
    prompt: "What principle is expressed by the opening three words of the U.S. Constitution, 'We the People'?",
    choices: [
      "Popular sovereignty—government's authority comes from the consent of the governed.",
      "Divine right of kings—rulers inherit power from royal bloodlines.",
      "Parliamentary supremacy—only a prime minister can interpret laws.",
      "Mercantilism—the state controls all overseas shipping companies."
    ],
    answerIndex: 0,
    explain: "Opening with 'We the People' anchored the 1787 Constitution in popular sovereignty rather than monarchy or a loose treaty of sovereign states."
  },
  {
    id: "qc-civ-2", domain_id: "civics", topic_id: "civ-branches", grade_band: "6", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "National Archives", license: "Public Domain" },
    prompt: "Which action is an example of the Legislative Branch checking the power of the Executive Branch?",
    choices: [
      "Congress voting by a two-thirds supermajority in both chambers to override a presidential veto.",
      "The President issuing an executive order to reorganize a federal agency.",
      "The Supreme Court ruling a state statute unconstitutional.",
      "A governor pardoning a citizen convicted under state law."
    ],
    answerIndex: 0,
    explain: "Under Article I, Section 7, Congress can override a presidential veto with a two-thirds vote in both the House and the Senate."
  },
  {
    id: "qc-civ-3", domain_id: "civics", topic_id: "civ-action", grade_band: "6", bloom_level: 2, c3_dimension: "D4",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    prompt: "How does a traditional Vermont Town Meeting Day illustrate direct democracy?",
    choices: [
      "Eligible town residents gather to debate local budgets and vote directly on community articles.",
      "Residents elect a hereditary mayor who serves for life without public debate.",
      "The U.S. Senate directly sets each Vermont town's snowplow and school budget.",
      "Only business owners are permitted to speak during public comment."
    ],
    answerIndex: 0,
    explain: "New England Town Meetings are a living model of direct local democracy, complementing representative government at the state and federal levels."
  },
  {
    id: "qc-civ-4", domain_id: "civics", topic_id: "civ-justice", grade_band: "6", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "Why is 'due process of law' a cornerstone of constitutional justice?",
    choices: [
      "It requires the government to follow fair, public legal procedures before depriving anyone of life, liberty, or property.",
      "It allows police officers to convict suspects on the spot without a court hearing.",
      "It exempts elected officials from ever appearing in a courtroom.",
      "It guarantees that every civil lawsuit ends in a unanimous jury verdict within one hour."
    ],
    answerIndex: 0,
    explain: "Protected by the 5th and 14th Amendments, due process ensures fair notice, an impartial hearing, and protection against arbitrary state power."
  },
  {
    id: "qc-civ-5", domain_id: "civics", topic_id: "civ-democracy", grade_band: "6", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "How did the Roman Republic's structure differ from Athenian direct democracy?",
    choices: [
      "Rome elected representatives (such as consuls and tribunes) to govern a large state, whereas Athens had eligible citizens vote directly in the Assembly.",
      "Rome allowed every enslaved resident and woman to sit in the Senate.",
      "Athens was ruled by an absolute emperor who abolished all citizen voting.",
      "Neither Athens nor Rome ever wrote down public laws."
    ],
    answerIndex: 0,
    explain: "Both classical models excluded women and enslaved people, yet Athens pioneered direct citizen assemblies while Rome developed representative institutions and veto checks."
  },
  {
    id: "qc-civ-6", domain_id: "civics", topic_id: "civ-comparative", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "How does a federal system of government differ from a unitary system?",
    choices: [
      "Federalism constitutionally divides sovereignty between a national government and regional/state governments.",
      "Federalism concentrates all legislative and judicial power in a single central capital.",
      "Unitary states never hold elections or maintain local police departments.",
      "Federalism forbids national governments from collecting taxes or raising a military."
    ],
    answerIndex: 0,
    explain: "In a federal republic (like the U.S., Germany, or India), subnational states hold constitutionally protected powers, whereas unitary states delegate power from the center."
  },
  {
    id: "qc-civ-7", domain_id: "civics", topic_id: "civ-rights", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Sourcing",
    source_provenance: { badge: "National Archives", license: "Public Domain" },
    prompt: "Why did Anti-Federalists insist on adding a Bill of Rights to the U.S. Constitution?",
    choices: [
      "They feared a stronger national government could infringe on individual liberties and state protections without explicit written limits.",
      "They wanted to abolish the House of Representatives in favor of a monarchy.",
      "They sought to prevent states from printing local newspapers.",
      "They wanted to remove the President's title as Commander in Chief."
    ],
    answerIndex: 0,
    explain: "Anti-Federalist critiques during the 1787–1788 ratification debates directly led James Madison and the First Congress to draft the first ten amendments."
  },
  {
    id: "qc-civ-8", domain_id: "civics", topic_id: "civ-intl", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "United Nations / Public Domain", license: "Public Domain" },
    prompt: "Why was the United Nations founded in 1945 after World War II?",
    choices: [
      "To provide a permanent diplomatic forum for preventing global war, advancing human rights, and coordinating international cooperation.",
      "To replace every national constitution with a single global monarch.",
      "To ban international trade between Europe and Asia.",
      "To dissolve all regional courts and treaties."
    ],
    answerIndex: 0,
    explain: "Learning from the failure of the League of Nations and the devastation of WWII, 51 founding nations signed the UN Charter to build collective security and diplomacy."
  },

  /* --- DOMAIN 3: WORLD HISTORY — FOUNDATIONS TO 1500s (8) --- */
  {
    id: "qc-we-1", domain_id: "world_early", topic_id: "we-rivers", grade_band: "8", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "How did agricultural surplus in early river valleys (Mesopotamia, Nile, Indus, Huang He) transform human societies?",
    choices: [
      "It supported larger settled populations, job specialization, writing systems, and centralized states.",
      "It caused early humans to abandon permanent villages in favor of nomadic foraging.",
      "It eliminated social hierarchies so every resident held equal land and wealth.",
      "It prevented trade between neighboring valleys because cities became completely isolated."
    ],
    answerIndex: 0,
    explain: "Reliable crop surpluses freed portions of the population to become artisans, scribes, priests, merchants, and rulers, sparking early urbanization."
  },
  {
    id: "qc-we-2", domain_id: "world_early", topic_id: "we-classical", grade_band: "8", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "How did both the Roman Empire and the Han Dynasty sustain governance across vast territories?",
    choices: [
      "By building extensive road networks, standardized currencies, written law codes, and trained bureaucracies.",
      "By outlawing all long-distance trade and dismantling imperial highways.",
      "By allowing every frontier province to ignore imperial taxes.",
      "By abandoning agriculture to rely solely on coastal fishing."
    ],
    answerIndex: 0,
    explain: "Roads, standardized weights and coins, and civil administration allowed classical empires to collect taxes, move troops, and integrate diverse regions."
  },
  {
    id: "qc-we-3", domain_id: "world_early", topic_id: "we-religions", grade_band: "8", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "Which ethical principle sits at the heart of Confucianism in East Asian history?",
    choices: [
      "Social harmony achieved through filial piety, mutual duties in relationships, and moral leadership by example.",
      "Complete withdrawal from family, government, and education.",
      "Strict reliance on harsh punishments as the only way to control citizens.",
      "Rejection of all written history and classical texts."
    ],
    answerIndex: 0,
    explain: "Confucius taught that respectful reciprocal roles—and ethical, educated officials—create a stable society, shaping East Asian civil service exams for centuries."
  },
  {
    id: "qc-we-4", domain_id: "world_early", topic_id: "we-islamic", grade_band: "8", bloom_level: 1, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    prompt: "What role did the House of Wisdom (Bayt al-Hikma) in Abbasid Baghdad play during the Islamic Golden Age?",
    choices: [
      "It served as a major center of scholarship where scholars translated, preserved, and expanded Greek, Persian, and Indian science and math.",
      "It was a fortified sea wall guarding the Strait of Gibraltar.",
      "It was a royal mint that banned the use of paper currency across Eurasia.",
      "It was a feudal manor dedicated strictly to medieval European knights."
    ],
    answerIndex: 0,
    explain: "Scholars like al-Khwarizmi (algebra) and Ibn Sina (medicine) advanced mathematics, optics, astronomy, and philosophy through cross-cultural synthesis."
  },
  {
    id: "qc-we-5", domain_id: "world_early", topic_id: "we-silkroad", grade_band: "8", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "Besides luxury goods like silk and spices, what else traveled along the Silk Road and profoundly shaped Afro-Eurasia?",
    choices: [
      "Religions (such as Buddhism and Islam), papermaking technology, artistic motifs, and epidemic diseases.",
      "Only military armies; civilians and monks were barred from oasis towns.",
      "American potatoes and tomatoes during the Roman Republic.",
      "Electric telegraph lines linking Baghdad and Xi'an."
    ],
    answerIndex: 0,
    explain: "Trade networks are cultural and biological highways: Buddhist cave art in Dunhuang, paper reaching Baghdad and Europe, and plague outbreaks all followed caravan routes."
  },
  {
    id: "qc-we-6", domain_id: "world_early", topic_id: "we-mongols", grade_band: "8", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "What was a major long-term effect of the 'Pax Mongolica' (Mongol Peace) across 13th–14th century Eurasia?",
    choices: [
      "Safer overland relay routes boosted Silk Road trade, diplomacy, and technology transfer—while also accelerating the spread of the Black Death.",
      "The Mongols closed all overland trade routes and destroyed every bridge from China to Persia.",
      "European kingdoms conquered the Mongolian steppe in 1258.",
      "Printing presses and gunpowder were forbidden from leaving Central Asia."
    ],
    answerIndex: 0,
    explain: "Unified Mongol rule protected merchants with passport tablets (paiza) and postal stations (yam), integrating Afro-Eurasia while inadvertently enabling plague transmission."
  },
  {
    id: "qc-we-7", domain_id: "world_early", topic_id: "we-china", grade_band: "8", bloom_level: 1, c3_dimension: "D2",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "Which key innovations emerged or scaled dramatically during China's Tang and Song Dynasties?",
    choices: [
      "Woodblock/movable-type printing, magnetic compass, gunpowder, and paper money.",
      "Steam locomotives, telegraph wires, and Bessemer steel.",
      "Caravel sails, astrolabes invented in Lisbon, and cotton gins.",
      "Roman concrete aqueducts and Athenian trireme warships."
    ],
    answerIndex: 0,
    explain: "Tang and Song technological breakthroughs transformed navigation, literacy, commerce, and warfare across Afro-Eurasia."
  },
  {
    id: "qc-we-8", domain_id: "world_early", topic_id: "we-medieval", grade_band: "8", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "In medieval European feudalism, what core exchange bound a lord and a vassal?",
    choices: [
      "The lord granted land (a fief) and protection in exchange for the vassal's military service and loyalty.",
      "Vassals paid salaries in paper banknotes to elected parliamentary senators.",
      "Lords surrendered all land titles to urban merchant guilds every five years.",
      "Peasants voted annually to select which king would rule the continent."
    ],
    answerIndex: 0,
    explain: "Feudalism arose as a decentralized web of reciprocal obligations when central imperial authority weakened in Western Europe."
  },

  /* --- DOMAIN 4: WORLD HISTORY — GLOBAL NETWORKS 1500s–1800s (8) --- */
  {
    id: "qc-wm-1", domain_id: "world_modern", topic_id: "wm-web", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "Why do historians describe the 1500s as the birth of a truly 'global Human Web'?",
    choices: [
      "Sustained oceanic voyages permanently linked Afro-Eurasia and the Americas in continuous ecological, silver, and cultural exchange.",
      "All regional empires dissolved into a single peaceful world federation in 1501.",
      "Overland caravan trade in Asia vanished overnight after 1492.",
      "Printing presses were invented simultaneously in every continent in 1550."
    ],
    answerIndex: 0,
    explain: "For the first time since the end of the Ice Age, the Eastern and Western Hemispheres were permanently linked by regular maritime commerce and migration."
  },
  {
    id: "qc-wm-2", domain_id: "world_modern", topic_id: "wm-columbian", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "Which statement best captures the demographic and ecological impact of the Columbian Exchange after 1492?",
    choices: [
      "Afro-Eurasian diseases devastated Indigenous populations in the Americas, while American crops like potatoes and maize fueled population growth across Afro-Eurasia.",
      "Only luxury spices moved between hemispheres, leaving diets and populations unchanged.",
      "Horses and wheat were native to the Andes and exported to Europe for the first time.",
      "Old World and New World ecosystems remained isolated until the 1900s."
    ],
    answerIndex: 0,
    explain: "The Columbian Exchange permanently reshaped global ecology, diets, and demographics—bringing catastrophic epidemic losses to Indigenous Americas alongside massive crop transfers."
  },
  {
    id: "qc-wm-3", domain_id: "world_modern", topic_id: "wm-gunpowder", grade_band: "9", bloom_level: 1, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "Which three land-based Islamic empires are traditionally grouped as the 'Gunpowder Empires' of the early modern era?",
    choices: [
      "The Ottoman, Safavid, and Mughal Empires",
      "The Mali, Songhai, and Aksum Empires",
      "The Inca, Aztec, and Maya Empires",
      "The Han, Tang, and Song Dynasties"
    ],
    answerIndex: 0,
    explain: "The Ottoman (Anatolia/Mediterranean), Safavid (Persia), and Mughal (South Asia) empires combined artillery, centralized bureaucracies, and monumental art."
  },
  {
    id: "qc-wm-4", domain_id: "world_modern", topic_id: "wm-slave-trade", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "Library of Congress / OER Project", license: "Public Domain" },
    prompt: "How did the Transatlantic Slave Trade differ from many earlier forms of unfree labor in world history?",
    choices: [
      "It was an industrial-scale, race-based chattel system that forcibly trafficked over 12.5 million Africans across the Atlantic into hereditary plantation bondage.",
      "It was a brief five-year trade limited strictly to Mediterranean islands.",
      "Enslaved people in Caribbean sugar colonies were automatically freed after three years.",
      "It had no lasting economic impact on European ports or African societies."
    ],
    answerIndex: 0,
    explain: "Chattel slavery treated human beings as inheritable property, generating immense Atlantic wealth while inflicting generational devastation across West and Central Africa and the Americas."
  },
  {
    id: "qc-wm-5", domain_id: "world_modern", topic_id: "wm-enlightenment", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    prompt: "What core political argument did Enlightenment thinker John Locke advance in his 'Two Treatises of Government' (1689)?",
    choices: [
      "People possess natural rights (life, liberty, property) and may replace a government that violates the social contract.",
      "Absolute monarchs rule by divine mandate and must never be questioned by citizens.",
      "Colonies exist solely to export raw silver to royal treasuries.",
      "Science and reason should be replaced by hereditary guild customs."
    ],
    answerIndex: 0,
    explain: "Locke's social contract theory directly inspired the American Declaration of Independence, the French Declaration of the Rights of Man, and Latin American independence charters."
  },
  {
    id: "qc-wm-6", domain_id: "world_modern", topic_id: "wm-revolutions", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "Why was the Haitian Revolution (1791–1804) a watershed moment in the Atlantic Revolutions?",
    choices: [
      "It was the only successful revolution led by enslaved people that permanently abolished slavery and established an independent Black republic.",
      "It restored the French Bourbon monarchy across all Caribbean islands.",
      "It was a bloodless parliamentary reform passed in London.",
      "It merged Saint-Domingue into the Spanish viceroyalty of Peru."
    ],
    answerIndex: 0,
    explain: "Led by figures such as Toussaint Louverture and Jean-Jacques Dessalines, Haiti exposed the contradictions between Enlightenment liberty and colonial slavery."
  },
  {
    id: "qc-wm-7", domain_id: "world_modern", topic_id: "wm-gunpowder", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "Why did Tokugawa Japan restrict foreign trade primarily to Dutch and Chinese ships at Nagasaki's Dejima port?",
    choices: [
      "To maintain internal political stability and curb European missionary and colonial influence while still monitoring foreign science and trade.",
      "Because Japan had no harbors capable of docking wooden ships.",
      "Because the Tokugawa shogunate had been conquered by Portugal in 1603.",
      "To force all samurai to migrate to Europe."
    ],
    answerIndex: 0,
    explain: "Tokugawa policy was selective control ('maritime restrictions'), not total ignorance—Dutch scholars at Dejima still introduced European medicine and astronomy ('Rangaku')."
  },
  {
    id: "qc-wm-8", domain_id: "world_modern", topic_id: "wm-industrial", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "Which combination of geographic and economic advantages helped Britain industrialize first in the late 1700s?",
    choices: [
      "Accessible coal deposits, navigable rivers/ports, capital from global trade, and mechanized textile inventions.",
      "A total lack of overseas colonies and complete isolation from Atlantic commerce.",
      "Tropical plantation agriculture powered exclusively by wind turbines.",
      "A ban on all private patents and factory steam engines."
    ],
    answerIndex: 0,
    explain: "Britain's coal near industrial towns, capital accumulation, maritime access, and steam-powered textile machinery launched the Industrial Revolution."
  },

  /* --- DOMAIN 5: U.S. HISTORY & CONSTITUTIONAL INQUIRY (8) --- */
  {
    id: "qc-us-1", domain_id: "us_conflict", topic_id: "us-colonial", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    prompt: "How did the Haudenosaunee (Iroquois) Confederacy's Great Law of Peace influence political life in northeastern North America?",
    choices: [
      "It united sovereign nations under a council of consensus, checks on leaders, and shared defense—long before European arrival.",
      "It established a European-style feudal monarchy centered in Boston.",
      "It prohibited diplomacy or treaties between different Indigenous nations.",
      "It was written by British Parliament after the 1783 Treaty of Paris."
    ],
    answerIndex: 0,
    explain: "The Haudenosaunee Confederacy modeled federated council governance and diplomacy that colonial leaders such as Benjamin Franklin observed and studied."
  },
  {
    id: "qc-us-2", domain_id: "us_conflict", topic_id: "us-revolution", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "National Archives", license: "Public Domain" },
    prompt: "Why did Thomas Paine's 1776 pamphlet 'Common Sense' shift colonial public opinion toward independence?",
    choices: [
      "Written in plain, urgent language for ordinary readers, it attacked hereditary monarchy directly and argued reconciliation with Britain was no longer viable.",
      "It was a secret Latin treaty read only by royal governors.",
      "It urged colonists to pay double taxes to Parliament to avoid conflict.",
      "It proposed making George III the elected president of Pennsylvania."
    ],
    answerIndex: 0,
    explain: "Selling over 100,000 copies within months, 'Common Sense' transformed a tax dispute into a popular movement for republican independence."
  },
  {
    id: "qc-us-3", domain_id: "us_conflict", topic_id: "us-republic", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    prompt: "How did 19th-century 'Manifest Destiny' expansion intensify both Indigenous dispossession and sectional conflict over slavery?",
    choices: [
      "Westward land seizures displaced Native nations while forcing fierce Congressional battles over whether new territories would permit or ban slavery.",
      "Westward expansion peacefully resolved all debates between Northern and Southern states.",
      "The federal government returned all western territories to Spain in 1848.",
      "No settlers moved west of the Mississippi River until after 1900."
    ],
    answerIndex: 0,
    explain: "The Indian Removal Act (1830), Mexican-American War (1846–1848), and Kansas-Nebraska Act tied continental expansion directly to Indigenous displacement and the road to Civil War."
  },
  {
    id: "qc-us-4", domain_id: "us_conflict", topic_id: "us-abolition", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Sourcing",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    prompt: "How did Black abolitionists such as Frederick Douglass, Harriet Tubman, and Sojourner Truth reshape the anti-slavery movement?",
    choices: [
      "Their firsthand testimony, Underground Railroad rescues, and incisive speeches grounded abolition in lived moral urgency and full citizenship rights.",
      "They argued that slavery should be expanded into Northern industrial cities.",
      "They opposed publishing newspapers or petitioning Congress.",
      "They only spoke to European audiences and avoided American politics."
    ],
    answerIndex: 0,
    explain: "Formerly enslaved activists challenged both Southern slaveholders and Northern complacency, insisting on immediate emancipation and equal rights."
  },
  {
    id: "qc-us-5", domain_id: "us_conflict", topic_id: "us-civilwar", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Sourcing",
    source_provenance: { badge: "National Archives", license: "Public Domain" },
    prompt: "What transformative constitutional change did the 14th Amendment (1868) establish during Reconstruction?",
    choices: [
      "Birthright citizenship and equal protection of the laws for all persons born or naturalized in the United States.",
      "The immediate creation of the Federal Reserve banking system.",
      "Term limits restricting U.S. presidents to a single two-year term.",
      "The repeal of the Bill of Rights inside former Confederate states."
    ],
    answerIndex: 0,
    explain: "Together with the 13th (abolishing slavery) and 15th (voting rights) Amendments, the 14th Amendment fundamentally redefined American citizenship."
  },
  {
    id: "qc-us-6", domain_id: "us_conflict", topic_id: "us-justwar", grade_band: "12", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "C3 Framework / Ethics OER", license: "Open Educational Resource" },
    prompt: "In Just War Theory, what is the difference between 'jus ad bellum' and 'jus in bello'?",
    choices: [
      "Jus ad bellum evaluates the moral justification for entering a war; jus in bello governs ethical conduct and civilian protection during combat.",
      "Jus ad bellum applies only to naval battles; jus in bello applies only to land treaties.",
      "Both terms mean that any tactic is permitted once a war formally begins.",
      "Jus in bello refers strictly to post-war financial reparations."
    ],
    answerIndex: 0,
    explain: "Just War ethics separates why a state goes to war (last resort, just cause, proportionality) from how it fights (distinction between combatants and civilians)."
  },
  {
    id: "qc-us-7", domain_id: "us_conflict", topic_id: "us-propaganda", grade_band: "12", bloom_level: 2, c3_dimension: "D3",
    historical_thinking: "Sourcing",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    prompt: "Why did governments establish agencies like the U.S. Committee on Public Information (CPI) during World War I?",
    choices: [
      "To shape public opinion, boost enlistment and war bond sales, and frame the conflict through posters, films, and speeches.",
      "To publish classified enemy battle plans in daily newspapers.",
      "To negotiate an immediate ceasefire without Congressional approval.",
      "To ban all photography and printing presses during wartime."
    ],
    answerIndex: 0,
    explain: "Modern total war relied heavily on state-sponsored media campaigns that mobilized home-front support—often at the expense of dissent and civil liberties."
  },
  {
    id: "qc-us-8", domain_id: "us_conflict", topic_id: "us-peace", grade_band: "12", bloom_level: 3, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "National Archives / C3 Civics & History", license: "Public Domain" },
    prompt: "How does the U.S. Constitution divide war-making and foreign-policy authority between Congress and the President?",
    choices: [
      "Congress holds the power to declare war and appropriate funding, while the President serves as Commander in Chief directing military operations.",
      "The Supreme Court declares war while state governors command federal armed forces.",
      "The President may unilaterally pass federal tax laws to fund foreign alliances without Congress.",
      "Congress commands battlefield tactics while the President alone ratifies treaties without Senate consent."
    ],
    answerIndex: 0,
    explain: "Article I Section 8 and Article II Section 2 split war powers between the legislative and executive branches so neither branch holds unchecked authority over foreign intervention."
  },

  /* --- DOMAIN 6: ECONOMICS, SOCIETY & HISTORICAL INQUIRY (8) --- */
  {
    id: "qc-ei-1", domain_id: "econ_inquiry", topic_id: "ei-scarcity", grade_band: "Universal", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "In economics, what is the 'opportunity cost' of a decision?",
    choices: [
      "The value of the next-best alternative given up when you choose one option over another.",
      "The total sticker price printed on a store receipt plus sales tax.",
      "The amount of gold bullion stored inside a national central bank.",
      "A guaranteed financial profit earned from any business investment."
    ],
    answerIndex: 0,
    explain: "Because resources such as time and public budgets are scarce, every choice carries an opportunity cost—what you could have gained from your next-best alternative."
  },
  {
    id: "qc-ei-2", domain_id: "econ_inquiry", topic_id: "ei-markets", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "How did early modern mercantilism differ from Adam Smith's vision of market capitalism?",
    choices: [
      "Mercantilism treated global wealth as fixed and relied on state monopolies and tariffs; Smith argued open trade and specialization expand total wealth.",
      "Mercantilism abolished all tariffs and taxes on imported goods.",
      "Adam Smith argued that kings should personally own every farm and factory.",
      "Both systems banned the use of currency and banking."
    ],
    answerIndex: 0,
    explain: "Mercantilist states hoarded bullion and restricted colonial trade, whereas Smith's 'Wealth of Nations' (1776) championed competition and division of labor."
  },
  {
    id: "qc-ei-3", domain_id: "econ_inquiry", topic_id: "ei-markets", grade_band: "6", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "In a competitive market, what typically happens when consumer demand for a scarce good surges while supply stays fixed?",
    choices: [
      "The market price tends to rise, signaling producers to supply more if they can.",
      "The price automatically drops to zero.",
      "Stores stop accepting currency and switch to bartering.",
      "Supply doubles overnight without any extra labor or materials."
    ],
    answerIndex: 0,
    explain: "Prices act as information signals balancing scarce supply against shifting consumer demand."
  },
  {
    id: "qc-ei-4", domain_id: "econ_inquiry", topic_id: "ei-inequality", grade_band: "9", bloom_level: 2, c3_dimension: "D2",
    historical_thinking: "Contextualization",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    prompt: "What does cultural anthropology warn against when studying societies different from our own?",
    choices: [
      "Ethnocentrism—judging another culture strictly by the standards and assumptions of one's own culture.",
      "Learning local languages before interviewing community elders.",
      "Examining artifacts, oral traditions, and written records together.",
      "Comparing how different societies solve universal needs like shelter and governance."
    ],
    answerIndex: 0,
    explain: "Cultural relativism encourages understanding practices in their own social context before making moral or analytical judgments."
  },
  {
    id: "qc-ei-5", domain_id: "econ_inquiry", topic_id: "ei-sourcing", grade_band: "Universal", bloom_level: 2, c3_dimension: "D3",
    historical_thinking: "Sourcing",
    source_provenance: { badge: "Stanford DIG / SHEG", license: "Open Educational Resource" },
    prompt: "According to the Historical Thinking skill of 'Sourcing,' what should a historian check FIRST before reading a document's claims?",
    choices: [
      "Who created the source, when and where it was produced, for what audience, and with what purpose.",
      "Whether the document is longer than five pages and uses formal vocabulary.",
      "Whether the author agrees with modern textbook summaries.",
      "Only the final sentence of the document."
    ],
    answerIndex: 0,
    explain: "Sourcing frames how we interpret evidence—knowing a writer's vantage point, date, and motives reveals both strengths and blind spots."
  },
  {
    id: "qc-ei-6", domain_id: "econ_inquiry", topic_id: "ei-corroboration", grade_band: "Universal", bloom_level: 2, c3_dimension: "D3",
    historical_thinking: "Corroboration",
    source_provenance: { badge: "Stanford DIG / SHEG", license: "Open Educational Resource" },
    prompt: "What does it mean to 'corroborate' historical evidence?",
    choices: [
      "Comparing multiple independent sources to see where accounts agree, conflict, or fill in missing context.",
      "Copying a single eyewitness quote without checking any other records.",
      "Discarding every primary source written before 1900 as unreliable.",
      "Translating a document from one language into another."
    ],
    answerIndex: 0,
    explain: "Corroboration tests reliability across multiple viewpoints rather than taking any single account at face value."
  },
  {
    id: "qc-ei-7", domain_id: "econ_inquiry", topic_id: "ei-lateral", grade_band: "Universal", bloom_level: 2, c3_dimension: "D3",
    historical_thinking: "Lateral Reading",
    source_provenance: { badge: "Civic Online Reasoning", license: "Open Educational Resource" },
    prompt: "How do professional fact-checkers practice 'lateral reading' when they land on an unfamiliar website?",
    choices: [
      "They leave the site immediately and open new tabs to investigate who funds and runs the organization according to independent sources.",
      "They read the site's own 'About Us' page from top to bottom and trust its logo and .org domain.",
      "They count how many colorful charts appear on the homepage.",
      "They assume any article shared by thousands of accounts is verified."
    ],
    answerIndex: 0,
    explain: "Civic Online Reasoning research shows that reading laterally across outside sources beats reading vertically inside an unverified site."
  },
  {
    id: "qc-ei-8", domain_id: "econ_inquiry", topic_id: "ei-sourcing", grade_band: "12", bloom_level: 2, c3_dimension: "D3",
    historical_thinking: "Close Reading",
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "What is 'historiography' in advanced Social Studies?",
    choices: [
      "The study of how historians' interpretations of the past have changed over time based on new evidence and shifting questions.",
      "A list of battle dates memorized in chronological order.",
      "The physical process of binding ancient leather books.",
      "A rule requiring every historian to reach the exact same conclusion."
    ],
    answerIndex: 0,
    explain: "Historiography reminds us that history is an active, evidence-based conversation—not a fixed list of facts carved in stone."
  },
  /* Grade-Calibrated Honors & Middle/Upper Expansion (Balanced Distractors + Subfield Tags) */
  {
    id: "qc-civ-g8-1", domain_id: "civics", topic_id: "civ-rights", grade_band: "8", bloom_level: 3, c3_dimension: "D2",
    subfield_tags: ["law_jurisprudence"],
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "How did the Fourteenth Amendment reshape the balance between federal and state authority over civil rights?",
    choices: [
      "It barred states from denying equal protection or due process, allowing federal courts to review state laws.",
      "It transferred all state criminal courts into the federal judiciary and abolished state legislatures.",
      "It restricted voting eligibility to property owners while granting governors veto power over Congress.",
      "It required every state constitution to be rewritten by the Senate before ratifying federal treaties."
    ],
    answerIndex: 0,
    explain: "The 14th Amendment's Due Process and Equal Protection Clauses became the constitutional foundation for applying Bill of Rights protections against state governments."
  },
  {
    id: "qc-civ-g9-1", domain_id: "civics", topic_id: "civ-federalism", grade_band: "9", bloom_level: 3, c3_dimension: "D2",
    subfield_tags: ["law_jurisprudence", "global_issues_leadership"],
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "In Federalist No. 10, why did James Madison argue that a large republic controls 'factions' better than a small direct democracy?",
    choices: [
      "A larger republic spans more competing interests, making it harder for one majority faction to dominate.",
      "A larger republic eliminates political parties by requiring unanimous votes in every state assembly.",
      "A larger republic lets the Supreme Court appoint representatives whenever local disputes turn partisan.",
      "A larger republic replaces elected legislatures with a permanent council of hereditary landholders."
    ],
    answerIndex: 0,
    explain: "Madison argued that 'extending the sphere' multiplies competing factions so no single narrow interest can easily capture government power."
  },
  {
    id: "qc-civ-g12-1", domain_id: "civics", topic_id: "civ-jurisprudence", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    subfield_tags: ["law_jurisprudence"],
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "How does the doctrine of 'selective incorporation' differ from original 1791 interpretations of the Bill of Rights?",
    choices: [
      "It applies most Bill of Rights protections to state governments via the 14th Amendment, not just Congress.",
      "It allows state governors to suspend specific constitutional amendments during local fiscal emergencies.",
      "It limits judicial review strictly to federal commerce statutes while exempting criminal procedure cases.",
      "It requires two-thirds of state supreme courts to approve any federal ruling before it takes legal effect."
    ],
    answerIndex: 0,
    explain: "Originally (Barron v. Baltimore, 1833), the Bill of Rights constrained only the federal government; 20th-century courts incorporated most guarantees against states through the 14th Amendment."
  },
  {
    id: "qc-civ-g12-2", domain_id: "civics", topic_id: "civ-democracy", grade_band: "12", bloom_level: 4, c3_dimension: "D2",
    subfield_tags: ["law_jurisprudence", "public_history"],
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "Why do political scientists distinguish between 'procedural democracy' and 'substantive democracy' when evaluating institutions?",
    choices: [
      "Regular elections alone do not guarantee minority rights, rule of law, or equitable civic participation.",
      "Procedural democracies rely on written constitutions, whereas substantive democracies use direct monarchy.",
      "Substantive democracies forbid political parties so voters evaluate every ballot measure independently.",
      "Procedural democracies require parliamentary cabinets, whereas substantive democracies require federalism."
    ],
    answerIndex: 0,
    explain: "A state can hold competitive elections (procedural) yet still erode press freedom, judicial independence, or minority protections (substantive)."
  },
  {
    id: "qc-we-g12-1", domain_id: "world_early", topic_id: "we-historiography", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    subfield_tags: ["archaeology", "historiography_oral"],
    source_provenance: { badge: "World History OER", license: "CC BY 4.0" },
    prompt: "Why do modern archaeologists combine material artifacts with oral traditions when reconstructing Great Zimbabwe and Mali?",
    choices: [
      "Written chronicles often came from outsiders, so archaeology and oral history correct external biases.",
      "Oral traditions replace physical excavations by providing exact radiocarbon dates for stone architecture.",
      "Material artifacts alone reveal spoken languages and legal debates without requiring any regional context.",
      "Outside travelogues were banned across the Sahara, leaving zero written records of West African kingdoms."
    ],
    answerIndex: 0,
    explain: "Cross-referencing archaeological strata, local griot/oral histories, and external Arabic or European texts produces a far more accurate historical reconstruction."
  },
  {
    id: "qc-wm-g12-1", domain_id: "world_modern", topic_id: "wm-imperialism", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    subfield_tags: ["environmental_history", "global_issues_leadership"],
    source_provenance: { badge: "World History OER", license: "CC BY 4.0" },
    prompt: "How did the 16th-century Potosí silver boom link Andean labor systems directly to Ming Dynasty fiscal policy?",
    choices: [
      "Ming tax reforms demanded silver payments, driving global demand that intensified forced mita labor in Peru.",
      "Andean silver miners exported finished porcelain to Beijing in exchange for European coal and iron.",
      "Ming emperors banned foreign silver imports, forcing Spanish galleons to trade exclusively in West Africa.",
      "Potosí silver devalued European gold reserves so sharply that Spain abandoned maritime trade in Asia."
    ],
    answerIndex: 0,
    explain: "China's Single Whip tax reform created massive silver demand, tying Manila galleon trade and coercive Andean mita labor into the first truly global silver circuit."
  },
  {
    id: "qc-ei-g12-1", domain_id: "econ_inquiry", topic_id: "ei-macro", grade_band: "12", bloom_level: 4, c3_dimension: "D2",
    subfield_tags: ["global_issues_leadership", "demography_urban"],
    source_provenance: { badge: "C3 Economics", license: "Open Educational Resource" },
    prompt: "Why does a sharp rise in GDP per capita sometimes fail to reflect improvements in household economic well-being?",
    choices: [
      "Averages can mask rising income inequality, unpaid care work, and unpriced environmental degradation.",
      "GDP per capita measures only agricultural exports and excludes all manufacturing and service sectors.",
      "Rising GDP per capita automatically lowers median wages by increasing federal reserve requirements.",
      "GDP per capita counts government tax revenue twice while ignoring private consumer spending."
    ],
    answerIndex: 0,
    explain: "Economists pair GDP with Gini coefficients, median household income, and Human Development indicators because averages hide distribution and ecological costs."
  },
  {
    id: "qc-ei-g12-2", domain_id: "econ_inquiry", topic_id: "ei-media", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    subfield_tags: ["cultural_media_history", "historiography_oral"],
    source_provenance: { badge: "Civic Online Reasoning", license: "Open Educational Resource" },
    prompt: "When evaluating an online policy study cited in a heated debate, which verification step best exposes hidden funding bias?",
    choices: [
      "Trace the publishing institute's board, donors, and tax filings through independent outside reporting.",
      "Inspect the study's visual design, citation count, and whether its web address ends in .org or .edu.",
      "Read the organization's own mission statement to confirm whether it describes itself as nonpartisan.",
      "Check how many social media accounts reposted the study's executive summary within 24 hours."
    ],
    answerIndex: 0,
    explain: "Lateral reading investigates the source's backing and credibility outside its own website, catching astroturfing and undisclosed industry funding."
  },
  {
    id: "qc-ei-g12-3", domain_id: "econ_inquiry", topic_id: "ei-externalities", grade_band: "12", bloom_level: 4, c3_dimension: "D2",
    subfield_tags: ["environmental_history", "global_issues_leadership"],
    source_provenance: { badge: "C3 Economics", license: "Open Educational Resource" },
    prompt: "How does a 'negative externality' such as industrial river pollution cause a competitive market to misallocate resources?",
    choices: [
      "Market prices omit third-party ecological damages, leading firms to overproduce relative to social cost.",
      "Market prices include full cleanup costs automatically, causing firms to underproduce essential goods.",
      "Negative externalities eliminate consumer demand until local governments nationalize the entire sector.",
      "Pollution raises firm production costs immediately, preventing any private company from earning profit."
    ],
    answerIndex: 0,
    explain: "When third parties bear unpriced health or watershed costs, private marginal cost sits below social marginal cost, resulting in overproduction."
  },
  {
    id: "qc-us-g12-1", domain_id: "us_conflict", topic_id: "us-historiography", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    subfield_tags: ["peace_conflict_studies", "public_history"],
    source_provenance: { badge: "C3 Framework", license: "Open Educational Resource" },
    prompt: "Why did President Eisenhower's 1961 Farewell Address warn specifically about the 'military-industrial complex'?",
    choices: [
      "Permanent peacetime defense contracting could align corporate and Pentagon interests against democratic oversight.",
      "Eisenhower argued that the United States should disband all standing armed forces and exit NATO immediately.",
      "Defense contractors had refused to build interstate highways unless Congress repealed federal income taxes.",
      "Cold War treaties required the federal government to transfer nuclear weapons to private aerospace firms."
    ],
    answerIndex: 0,
    explain: "Eisenhower warned that a permanent arms industry of unprecedented scale could exert unwarranted political influence over public priorities and foreign policy."
  }
];

/* ==========================================================================
   2. STUDY DECKS (6 Decks · 8 Cards Each = 48 Active-Retrieval Flashcards)
   ========================================================================== */
export const STUDY_DECKS = [
  {
    id: "deck-geo", domain_id: "geo", topic_id: "geo-maps", grade_band: "6", bloom_level: 1, c3_dimension: "D2",
    title: "Geography & Spatial Thinking Core Deck",
    source_provenance: { badge: "USGS / C3 Framework", license: "Public Domain" },
    cards: [
      { id: "dg-1", term: "Equal-Area Projection", def: "A map projection (such as Equal Earth or Mollweide) that preserves accurate landmass proportions while slightly curving shapes." },
      { id: "dg-2", term: "Watershed (Drainage Basin)", def: "All land whose rainfall and streams drain downhill into a single shared river, lake, or ocean outlet." },
      { id: "dg-3", term: "Human-Environment Interaction", def: "How societies adapt to, rely on, and modify their physical landscapes—from terracing hills to building dams." },
      { id: "dg-4", term: "Push vs. Pull Factors", def: "Conditions driving migrants away from home (conflict, drought) vs. attractions drawing them to a new place (jobs, safety)." },
      { id: "dg-5", term: "Chokepoint", def: "A narrow strategic waterway or mountain pass (like the Strait of Malacca or Suez Canal) vital to global trade." },
      { id: "dg-6", term: "Rain Shadow Effect", def: "Dry leeward climate created when mountains force moist air upward to rain on the windward slope first." },
      { id: "dg-7", term: "Superimposed Boundary", def: "A political border imposed by an outside power without regard for existing cultural or ethnic communities." },
      { id: "dg-8", term: "Lake Champlain Basin", def: "Western Vermont's watershed draining rivers like the Winooski north into the Richelieu and St. Lawrence Rivers." }
    ]
  },
  {
    id: "deck-civics", domain_id: "civics", topic_id: "civ-constitution", grade_band: "6", bloom_level: 1, c3_dimension: "D2",
    title: "Civics & Constitutional Systems Deck",
    source_provenance: { badge: "National Archives", license: "Public Domain" },
    cards: [
      { id: "dc-1", term: "Popular Sovereignty", def: "The foundational principle that political power belongs to the people and government rules only by their consent." },
      { id: "dc-2", term: "Separation of Powers", def: "Dividing government authority across Legislative, Executive, and Judicial branches so no single branch dominates." },
      { id: "dc-3", term: "Federalism", def: "Constitutional sharing of power between a national government and state/local governments." },
      { id: "dc-4", term: "Rule of Law", def: "No individual—including presidents, judges, or lawmakers—is above publicly enacted, fairly applied laws." },
      { id: "dc-5", term: "Judicial Review", def: "The power of courts (affirmed in Marbury v. Madison, 1803) to strike down laws that violate the Constitution." },
      { id: "dc-6", term: "Direct vs. Representative Democracy", def: "Direct: citizens vote on policies themselves (e.g., Vermont Town Meeting). Representative: citizens elect officials to legislate." },
      { id: "dc-7", term: "Due Process of Law", def: "Constitutional guarantee that the government must follow fair, public legal procedures before depriving anyone of liberty or property." },
      { id: "dc-8", term: "Bill of Rights (1791)", def: "The first ten amendments to the U.S. Constitution enumerating core civil liberties and limits on federal power." }
    ]
  },
  {
    id: "deck-world-early", domain_id: "world_early", topic_id: "we-silkroad", grade_band: "8", bloom_level: 1, c3_dimension: "D2",
    title: "World History to 1500s Core Deck",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    cards: [
      { id: "dwe-1", term: "Agricultural Surplus", def: "Producing more food than farmers immediately consume, unlocking cities, specialized labor, and state formation." },
      { id: "dwe-2", term: "Silk Road Relay Trade", def: "Overland caravan networks linking China, Central Asia, Persia, and the Mediterranean in goods, faiths, and technologies." },
      { id: "dwe-3", term: "House of Wisdom (Baghdad)", def: "Abbasid-era center of translation and discovery that fused Greek, Persian, Indian, and Islamic scholarship." },
      { id: "dwe-4", term: "Pax Mongolica", def: "13th–14th century Eurasian stability under Mongol rule that accelerated overland trade, diplomacy, and plague spread." },
      { id: "dwe-5", term: "Mandate of Heaven", def: "Chinese political philosophy holding that a dynasty rules legitimately only while maintaining justice and harmony." },
      { id: "dwe-6", term: "Syncretism", def: "The blending of distinct cultural or religious traditions into a new combined practice (e.g., Swahili Coast, Neo-Confucianism)." },
      { id: "dwe-7", term: "Filial Piety (Confucianism)", def: "Deep respect and reciprocal responsibility toward parents, elders, and ancestors as a pillar of social harmony." },
      { id: "dwe-8", term: "Feudalism", def: "Decentralized medieval system exchanging land grants (fiefs) and protection for military service and loyalty." }
    ]
  },
  {
    id: "deck-world-modern", domain_id: "world_modern", topic_id: "wm-columbian", grade_band: "9", bloom_level: 1, c3_dimension: "D2",
    title: "Global Networks 1500s–1800s Deck",
    source_provenance: { badge: "OER Project", license: "CC BY 4.0" },
    cards: [
      { id: "dwm-1", term: "Columbian Exchange", def: "Post-1492 biological and ecological transfer of crops, livestock, people, and pathogens between the Americas and Afro-Eurasia." },
      { id: "dwm-2", term: "Gunpowder Empires", def: "Early modern states (Ottoman, Safavid, Mughal) that consolidated territory using artillery and centralized administration." },
      { id: "dwm-3", term: "Middle Passage", def: "The brutal forced transatlantic voyage endured by millions of enslaved Africans trafficked to the Americas." },
      { id: "dwm-4", term: "Social Contract", def: "Enlightenment theory (Locke, Rousseau) that legitimate government rests on an agreement to protect natural rights." },
      { id: "dwm-5", term: "Haitian Revolution (1791–1804)", def: "Historic uprising of enslaved people in Saint-Domingue that abolished slavery and founded the independent republic of Haiti." },
      { id: "dwm-6", term: "Industrialization", def: "Shift from handcraft production to fossil-fuel, steam-powered factory manufacturing, transforming labor and cities." },
      { id: "dwm-7", term: "Manila Galleons", def: "Spanish treasure ships carrying Andean silver across the Pacific from Acapulco to Manila to trade for Chinese silk and porcelain." },
      { id: "dwm-8", term: "Scientific Revolution", def: "16th–17th century shift toward empirical observation, experimentation, and mathematical laws of nature." }
    ]
  },
  {
    id: "deck-us-conflict", domain_id: "us_conflict", topic_id: "us-justwar", grade_band: "12", bloom_level: 1, c3_dimension: "D2",
    title: "U.S. History & Constitutional Foundations Deck",
    source_provenance: { badge: "National Archives / LOC", license: "Public Domain" },
    cards: [
      { id: "dus-1", term: "Haudenosaunee Great Law of Peace", def: "Constitutional confederacy uniting sovereign Iroquois nations through council consensus and representative diplomacy." },
      { id: "dus-2", term: "Reconstruction Amendments (13, 14, 15)", def: "Constitutional amendments abolishing slavery, guaranteeing birthright citizenship/equal protection, and prohibiting racial voting bans." },
      { id: "dus-3", term: "Jus ad Bellum", def: "Just War principles evaluating whether entering a war is morally justified (just cause, last resort, legitimate authority)." },
      { id: "dus-4", term: "Jus in Bello", def: "Ethical rules during combat requiring proportionality and strict distinction between combatants and civilians." },
      { id: "dus-5", term: "Wartime Propaganda", def: "Targeted media designed to mobilize patriotism, demonize opponents, and suppress dissent during armed conflict." },
      { id: "dus-6", term: "War Powers Separation", def: "Constitutional division granting Congress authority to declare war and fund operations while the President directs the military as Commander in Chief." },
      { id: "dus-7", term: "Manifest Destiny", def: "19th-century expansionist ideology claiming U.S. destiny to span North America, fueling Indigenous removal and sectional conflict." },
      { id: "dus-8", term: "Restorative Peacebuilding", def: "Post-conflict diplomacy and truth commissions focused on accountability, reconciliation, and preventing future violence." }
    ]
  },
  {
    id: "deck-econ-inquiry", domain_id: "econ_inquiry", topic_id: "ei-lateral", grade_band: "Universal", bloom_level: 1, c3_dimension: "D3",
    title: "Economics & Historical Inquiry Deck",
    source_provenance: { badge: "Stanford DIG / C3 Framework", license: "Open Educational Resource" },
    cards: [
      { id: "dei-1", term: "Scarcity", def: "The fundamental economic condition of limited resources relative to unlimited human wants, requiring choices." },
      { id: "dei-2", term: "Opportunity Cost", def: "The value of the next-best alternative forgone whenever a person, business, or government makes a choice." },
      { id: "dei-3", term: "Sourcing", def: "Examining a document's author, date, place, audience, and motive before weighing its historical claims." },
      { id: "dei-4", term: "Contextualization", def: "Placing an event or document within the broader political, cultural, and economic circumstances of its time." },
      { id: "dei-5", term: "Corroboration", def: "Cross-checking multiple independent sources to verify agreement, expose contradictions, and build stronger arguments." },
      { id: "dei-6", term: "Lateral Reading", def: "Opening new tabs to verify who is behind an online source and what trusted independent outlets say about it." },
      { id: "dei-7", term: "Mercantilism", def: "Early modern economic policy treating global wealth as fixed, relying on tariffs, bullion, and colonial monopolies." },
      { id: "dei-8", term: "Historiography", def: "The study of how historians' interpretations evolve over time as new sources and questions emerge." }
    ]
  }
];

/* ==========================================================================
   3. PRIMARY SOURCE DETECTIVE — 18 CASES (3 PER DOMAIN, BLOOM 3-4)
   Protected by 1.5-second Close-Reading Lock + Shuffled Choices
   ========================================================================== */
export const PRIMARY_SOURCE_CASES = [
  /* GEO (3) */
  {
    id: "psd-geo-1", domain_id: "geo", topic_id: "geo-maps", grade_band: "6", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Sourcing",
    title: "Mercator's 1569 World Chart vs. Equal-Area Mapping",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    sourceA: {
      label: "Source A — Gerardus Mercator's 1569 Chart Legend (Adapted)",
      meta: "Flemish cartographer, Duisburg, 1569 — Designed for ocean navigators",
      excerpt: "In making this representation of the world we have progressively increased the degrees of latitude toward each pole so that a navigator's compass course appears as a straight line across the sea."
    },
    sourceB: {
      label: "Source B — Modern Equal-Area Atlas Note",
      meta: "Cartographic Commentary (USGS / C3)",
      excerpt: "On a Mercator chart, Greenland appears roughly the same size as all of Africa, even though Africa's true land area is about fourteen times larger than Greenland's."
    },
    prompt: "Corroborating Source A and Source B, why is it misleading to use a Mercator wall map to compare the territorial size of countries?",
    choices: [
      "Mercator intentionally stretched high-latitude areas to keep compass bearings straight for sailors, which severely exaggerates landmasses near the poles.",
      "Mercator did not know Africa existed south of the Equator in 1569.",
      "Equal-area maps are only accurate for oceans and cannot depict continents.",
      "Greenland's ice sheet has shrunk fourteen times since 1569."
    ],
    answerIndex: 0,
    explain: "Sourcing Mercator's purpose (ocean navigation) explains the distortion: it was a brilliant sailing tool, not a fair size-comparison map."
  },
  {
    id: "psd-geo-2", domain_id: "geo", topic_id: "geo-vermont", grade_band: "6", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Contextualization",
    title: "Lake Champlain Watershed: Upstream Farms & Downstream Algal Blooms",
    source_provenance: { badge: "USGS Water Science", license: "Public Domain" },
    sourceA: {
      label: "Source A — USGS Watershed Definition",
      meta: "U.S. Geological Survey Educational Brief",
      excerpt: "Every drop of rainfall or snowmelt in a drainage basin flows downhill through streams, soil, and storm drains toward one shared outlet."
    },
    sourceB: {
      label: "Source B — Lake Champlain Basin Report Summary",
      meta: "Regional Water Quality Monitoring (Public Data)",
      excerpt: "Excess phosphorus from urban stormwater, paved parking lots, and agricultural runoff dozens of miles inland feeds summer cyanobacteria blooms along shallow lake bays."
    },
    prompt: "Using both sources, why can a lakeside town not solve Lake Champlain water quality strictly by regulating its own shoreline?",
    choices: [
      "Because runoff from inland towns across the entire watershed flows downhill into the lake, requiring basin-wide cooperation.",
      "Because Lake Champlain receives water exclusively from underground ocean tunnels.",
      "Because rainwater evaporates before touching inland roads or farms.",
      "Because phosphorus only enters water from winter snowfall."
    ],
    answerIndex: 0,
    explain: "Watershed geography connects inland land-use choices directly to downstream ecosystems across town and state borders."
  },
  {
    id: "psd-geo-3", domain_id: "geo", topic_id: "geo-borders", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Sourcing",
    title: "The Berlin Conference General Act (1885) & Partitioned Africa",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    sourceA: {
      label: "Source A — General Act of the Berlin Conference (Feb 1885)",
      meta: "Signed by 14 European powers and the U.S. — Zero African representatives invited",
      excerpt: "Any Power which henceforth takes possession of a tract of land on the coasts of the African continent shall notify the other Signatory Powers of the present Act."
    },
    sourceB: {
      label: "Source B — Post-Independence African Geographer's Analysis",
      meta: "Comparative Political Geography (OER)",
      excerpt: "Over forty percent of modern African international borders follow straight geometric lines that sliced directly through existing Somali, Maasai, Bakongo, and Yoruba homelands."
    },
    prompt: "What does sourcing the attendees of the 1885 Berlin Conference alongside Source B reveal about modern African political geography?",
    choices: [
      "European diplomats prioritized avoiding war with one another over respecting African sovereignty, leaving superimposed borders that divided communities.",
      "African monarchs convened the Berlin Conference to standardize railway gauges.",
      "Straight borders were drawn along ancient riverbeds that dried up in 1900.",
      "The Berlin Conference immediately granted full independence to all African nations."
    ],
    answerIndex: 0,
    explain: "Sourcing who was in the room (and who was excluded) explains why colonial cartography created enduring geopolitical fault lines."
  },

  /* CIVICS (3) */
  {
    id: "psd-civ-1", domain_id: "civics", topic_id: "civ-constitution", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Corroboration",
    title: "Federalist No. 51 vs. Brutus No. 1 (1787–1788)",
    source_provenance: { badge: "National Archives", license: "Public Domain" },
    sourceA: {
      label: "Source A — James Madison, Federalist No. 51 (Feb 1788)",
      meta: "Pro-ratification essay in New York newspapers",
      excerpt: "Ambition must be made to counteract ambition... In the compound republic of America, the power surrendered by the people is first divided between two distinct governments, and then the portion allotted to each subdivided among distinct and separate departments."
    },
    sourceB: {
      label: "Source B — 'Brutus' No. 1 (Oct 1787)",
      meta: "Anti-Federalist essay published in the New-York Journal",
      excerpt: "A free republic cannot succeed over a country of such immense extent... The powers of the general legislature extend to every case that is of the least importance—there is nothing valuable to human nature, nothing dear to freemen, but what is within its power."
    },
    prompt: "Where do Madison (Source A) and Brutus (Source B) fundamentally disagree about the proposed 1787 Constitution?",
    choices: [
      "Madison argues federalism and checks and balances will restrain abuse across a large republic, whereas Brutus fears a vast central legislature will overwhelm local liberty.",
      "Brutus supports a hereditary monarchy, while Madison demands abolishing state governments.",
      "Both authors agree that the Constitution gives Congress too little power to tax.",
      "Madison argues the United States is too small geographically to form a republic."
    ],
    answerIndex: 0,
    explain: "Corroborating Federalist and Anti-Federalist essays reveals the core tension between energetic national union and local self-government."
  },
  {
    id: "psd-civ-2", domain_id: "civics", topic_id: "civ-rights", grade_band: "6", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Close Reading",
    title: "Tinker v. Des Moines (1969): Student Free Speech in Public Schools",
    source_provenance: { badge: "National Archives / U.S. Supreme Court", license: "Public Domain" },
    sourceA: {
      label: "Source A — Justice Abe Fortas, Majority Opinion (1969)",
      meta: "U.S. Supreme Court ruling on students wearing black armbands to protest the Vietnam War",
      excerpt: "It can hardly be argued that either students or teachers shed their constitutional rights to freedom of speech or expression at the schoolhouse gate."
    },
    sourceB: {
      label: "Source B — Limit Stated in the Same Opinion",
      meta: "Tinker v. Des Moines, 393 U.S. 503",
      excerpt: "Conduct by the student, in class or out of it, which materially disrupts classwork or involves substantial disorder or invasion of the rights of others is not immunized by the constitutional guarantee of freedom of speech."
    },
    prompt: "According to both excerpts from Tinker v. Des Moines, how does the Supreme Court balance student speech rights in school?",
    choices: [
      "Students retain First Amendment rights at school as long as their expression does not materially disrupt learning or infringe on others' rights.",
      "Public school students have zero constitutional rights until they turn eighteen.",
      "Students may interrupt any class at any volume because all speech is unlimited.",
      "Only teachers—never students—are allowed to express political opinions."
    ],
    answerIndex: 0,
    explain: "Close reading both passages shows how constitutional rulings weigh individual rights against the community's need for a functioning school."
  },
  {
    id: "psd-civ-3", domain_id: "civics", topic_id: "civ-constitution", grade_band: "6", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Contextualization",
    title: "The Vermont Constitution of 1777: A Frontier Experiment",
    source_provenance: { badge: "Vermont State Archives (Public Domain)", license: "Public Domain" },
    sourceA: {
      label: "Source A — Vermont Constitution, Chapter I, Article 1 (1777)",
      meta: "Adopted in Windsor, Vermont during the American Revolution",
      excerpt: "All men are born equally free and independent, and have certain natural, inherent, and unalienable rights... Therefore, no male person, born in this country, or brought from over sea, ought to be holden by law, to serve any person, as a servant, slave, or apprentice, after he arrives to the age of twenty-one years."
    },
    sourceB: {
      label: "Source B — Historian's Contextual Note",
      meta: "Vermont Historical Society Summary",
      excerpt: "While Vermont's 1777 charter was the first in North America to restrict adult slavery on paper, court records show some enslavers ignored the clause for decades and women were still denied the vote."
    },
    prompt: "Why is it essential to read Source A alongside Source B when evaluating Vermont's 1777 Constitution?",
    choices: [
      "Together they show both the groundbreaking ideals written into Vermont's charter and the real-world gaps in enforcement and inclusion.",
      "Source B proves the 1777 Vermont Constitution never actually existed.",
      "Source A granted immediate voting rights to every resident regardless of gender or age.",
      "Both sources argue that Vermont remained a British royal colony until 1865."
    ],
    answerIndex: 0,
    explain: "Historians always compare written laws (ideals) with social records (lived reality) to build an honest picture of the past."
  },

  /* WORLD EARLY (3) */
  {
    id: "psd-we-1", domain_id: "world_early", topic_id: "we-silkroad", grade_band: "8", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Contextualization",
    title: "Ibn Battuta in Mali (1352) & Trans-Saharan Gold",
    source_provenance: { badge: "OER Project / Public Domain", license: "Public Domain" },
    sourceA: {
      label: "Source A — Ibn Battuta, Moroccan Jurist & Traveler (1352)",
      meta: "Account of the Mali Empire during the reign of Mansa Sulayman",
      excerpt: "The people of Mali possess some admirable qualities. They are seldom unjust, and have a greater abhorrence of injustice than any other people. There is complete security in their country. Neither traveler nor inhabitant has anything to fear from robbers."
    },
    sourceB: {
      label: "Source B — Catalan Atlas Caption (1375)",
      meta: "Majorcan cartographer Abraham Cresques, drawn in Spain",
      excerpt: "This lord [Mansa Musa] is the richest and most noble king in all these regions on account of the abundance of gold which is gathered in his land."
    },
    prompt: "How do Ibn Battuta's eyewitness account and the Catalan Atlas corroborate each other about 14th-century Mali?",
    choices: [
      "Both point to a prosperous, well-governed West African empire deeply integrated into Mediterranean and Trans-Saharan trade networks.",
      "Both describe Mali as an isolated island untouched by Islamic or European awareness.",
      "Source B proves Ibn Battuta never actually visited West Africa.",
      "Both argue that Mali abandoned gold mining in favor of silk weaving."
    ],
    answerIndex: 0,
    explain: "Independent North African and European sources confirm Mali's political stability, legal order, and pivotal role in Afro-Eurasian gold commerce."
  },
  {
    id: "psd-we-2", domain_id: "world_early", topic_id: "we-rivers", grade_band: "8", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Close Reading",
    title: "Code of Hammurabi (c. 1754 BCE): Justice & Social Hierarchy",
    source_provenance: { badge: "Library of Congress / Avalon Project", license: "Public Domain" },
    sourceA: {
      label: "Source A — Code of Hammurabi, Law 196",
      meta: "Babylonian basalt stele carved in cuneiform",
      excerpt: "If a man put out the eye of another man [a noble/free equal], his eye shall be put out."
    },
    sourceB: {
      label: "Source B — Code of Hammurabi, Law 198–199",
      meta: "Babylonian basalt stele carved in cuneiform",
      excerpt: "If he put out the eye of a freed man, he shall pay one gold mina. If he put out the eye of a man's slave, he shall pay one-half of its value."
    },
    prompt: "What do Laws 196–199 reveal about social structure in ancient Babylon?",
    choices: [
      "While Babylonian law was publicly written down, punishments depended heavily on a person's social class rather than equal treatment for all.",
      "Babylonian society had no enslaved people or social classes.",
      "Hammurabi banned all fines in gold or silver.",
      "Nobles received lighter penalties than enslaved people for every crime."
    ],
    answerIndex: 0,
    explain: "Close reading Hammurabi's Code reveals both a milestone in codified law and stark class inequality."
  },
  {
    id: "psd-we-3", domain_id: "world_early", topic_id: "we-mongols", grade_band: "8", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Corroboration",
    title: "Two Views of the Mongol Empire: Mosul Chronicler vs. Florentine Merchant Guide",
    source_provenance: { badge: "OER Project", license: "Public Domain Translation" },
    sourceA: {
      label: "Source A — Ibn al-Athir, Muslim Chronicler (c. 1221)",
      meta: "Writing in Mosul after Mongol armies devastated Central Asian cities",
      excerpt: "This is the greatest catastrophe and the most dire calamity which befell all men... They spared none, slaying women and men and children."
    },
    sourceB: {
      label: "Source B — Francesco Pegolotti, Florentine Merchant Guide (c. 1340)",
      meta: "Commercial handbook for Italian traders traveling to China",
      excerpt: "The road you travel from Tana to Cathay is perfectly safe, whether by day or by night, according to what the merchants say who have used it."
    },
    prompt: "Why do Source A (1221) and Source B (1340) paint dramatically different pictures of Mongol rule?",
    choices: [
      "Timing and vantage point: Source A witnessed the brutal initial military conquest, while Source B reflects the later Pax Mongolica era when Mongol rulers protected merchant routes.",
      "Source A was describing the Roman Empire rather than the Mongols.",
      "European merchants never actually traded along Asian caravan routes.",
      "The Mongols dissolved their empire completely in 1225."
    ],
    answerIndex: 0,
    explain: "Contextualizing dates (1221 vs. 1340) and author perspectives resolves the apparent contradiction: both extreme conquest violence and later commercial security were real."
  },

  /* WORLD MODERN (3) */
  {
    id: "psd-wm-1", domain_id: "world_modern", topic_id: "wm-revolutions", grade_band: "9", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Corroboration",
    title: "Rights of Man (1789) vs. Olympe de Gouges (1791)",
    source_provenance: { badge: "Library of Congress / OER Project", license: "Public Domain" },
    sourceA: {
      label: "Source A — Declaration of the Rights of Man and of the Citizen (1789)",
      meta: "French National Assembly, Article 1",
      excerpt: "Men are born and remain free and equal in rights. Social distinctions may be founded only upon the general good."
    },
    sourceB: {
      label: "Source B — Olympe de Gouges, Declaration of the Rights of Woman (1791)",
      meta: "French playwright and abolitionist, Paris",
      excerpt: "Woman is born free and remains equal to man in rights... Tell me, what gives you sovereign empire to oppress my sex? Your strength? Your talents?"
    },
    prompt: "What does comparing Source A and Source B reveal about the limits of Enlightenment revolutions?",
    choices: [
      "Revolutionary charters proclaimed universal rights, yet activists like de Gouges exposed how women and colonized peoples were excluded from full citizenship.",
      "The 1789 National Assembly immediately granted women equal voting and office-holding rights.",
      "Olympe de Gouges opposed all ideas of equality and defended feudal privileges.",
      "Both documents were written to support King Louis XVI's absolute rule."
    ],
    answerIndex: 0,
    explain: "Close reading shows how marginalized thinkers used Enlightenment language itself to challenge exclusions inside the Atlantic Revolutions."
  },
  {
    id: "psd-wm-2", domain_id: "world_modern", topic_id: "wm-columbian", grade_band: "9", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Sourcing",
    title: "Spanish Silver & Forced Labor at Potosí (c. 1600)",
    source_provenance: { badge: "OER Project / Public Domain", license: "Public Domain" },
    sourceA: {
      label: "Source A — Antonio Vázquez de Espinosa, Spanish Friar (1628)",
      meta: "Eyewitness description of the Potosí silver mountain in the Andes",
      excerpt: "These Indians are sent out every year under a captain whom they choose... They go up and down ladders made of rawhide carrying fifty pounds of ore in total darkness save for a candle tied to their thumb."
    },
    sourceB: {
      label: "Source B — Ming Dynasty Tax Reform Note (1570s)",
      meta: "Single Whip Law summary (Historical Record)",
      excerpt: "By requiring imperial taxes across China to be paid in silver bullion, the Ming state created enormous global demand that drew shiploads of American silver across the Pacific."
    },
    prompt: "Connecting Source A and Source B, what global dynamic linked Andean miners to East Asian commerce?",
    choices: [
      "Global demand for silver—driven heavily by Ming China's tax system—fueled brutal colonial extraction in the Andes, tying local suffering to a worldwide market.",
      "Andean miners voluntarily exported silver strictly to buy European snow.",
      "Ming China prohibited the use of silver coins in the 1570s.",
      "Potosí mines were worked exclusively by Spanish noblemen."
    ],
    answerIndex: 0,
    explain: "Global history connects distant places: fiscal policy in Beijing and forced mita labor in Bolivia were links in the same early modern silver web."
  },
  {
    id: "psd-wm-3", domain_id: "world_modern", topic_id: "wm-industrial", grade_band: "9", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Corroboration",
    title: "Industrial Factories: Mill Owner vs. Child Worker Testimony (1832)",
    source_provenance: { badge: "British Parliamentary Papers (Public Domain)", license: "Public Domain" },
    sourceA: {
      label: "Source A — Elizabeth Bentley, Former Textile Mill Worker (1832)",
      meta: "Testimony before the Sadler Committee of the British Parliament",
      excerpt: "I worked from five in the morning till nine at night when they were thronged... We were strapped if we were too late, and the dust made my lungs ache."
    },
    sourceB: {
      label: "Source B — Andrew Ure, 'The Philosophy of Manufactures' (1835)",
      meta: "Pro-factory chemist and defender of industrial mill owners",
      excerpt: "I have visited many factories and never saw a single instance of corporal chastisement inflicted on a child; the work is light, cheerful, and nimble."
    },
    prompt: "Why must a historian carefully evaluate the bias and purpose of both Source A and Source B?",
    choices: [
      "Bentley testified to support labor reform from lived hardship, while Ure wrote to defend factory owners—so historians corroborate both with medical and factory inspection records.",
      "Source B is automatically more accurate because Ure was a published author.",
      "Source A proves Britain had zero textile factories in 1832.",
      "Both authors agreed that 16-hour shifts were healthy for children."
    ],
    answerIndex: 0,
    explain: "Every source has a vantage point; corroborating conflicting testimonies against independent evidence (like mortality and inspection logs) yields stronger historical truth."
  },

  /* U.S. CONFLICT (3) */
  {
    id: "psd-us-1", domain_id: "us_conflict", topic_id: "us-abolition", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Contextualization",
    title: "Frederick Douglass: 'What to the Slave is the Fourth of July?' (1852)",
    source_provenance: { badge: "Library of Congress", license: "Public Domain" },
    sourceA: {
      label: "Source A — Frederick Douglass, Rochester, NY (July 5, 1852)",
      meta: "Keynote address to the Rochester Ladies' Anti-Slavery Sewing Society",
      excerpt: "What, to the American slave, is your 4th of July? I answer: a day that reveals to him, more than all other days in the year, the gross injustice and cruelty to which he is the constant victim... Yet I do not despair of this country: the Constitution is a glorious liberty document."
    },
    sourceB: {
      label: "Source B — Fugitive Slave Act of 1850 (U.S. Congress)",
      meta: "Federal statute enacted two years before Douglass's speech",
      excerpt: "Commissioners shall have authority to grant certificates to claimants to remove fugitives back to the state from which they escaped, and all good citizens are commanded to aid and assist in the prompt execution of this law."
    },
    prompt: "How does contextualizing Source A with Source B sharpen our understanding of Douglass's 1852 rhetoric?",
    choices: [
      "Douglass spoke in the immediate aftermath of the 1850 Fugitive Slave Act, exposing the hypocrisy of celebrating liberty while federal law compelled Northern citizens to enforce slavery.",
      "Douglass delivered his speech after the 13th Amendment had already abolished slavery nationwide.",
      "Source B shows that Northern states had legally banned all public abolitionist speeches.",
      "Douglass argued that the U.S. Constitution should be burned and replaced with British law."
    ],
    answerIndex: 0,
    explain: "Contextualizing the 1852 speech alongside the 1850 Fugitive Slave Act explains both Douglass's urgent moral indictment and his strategic appeal to constitutional liberty."
  },
  {
    id: "psd-us-2", domain_id: "us_conflict", topic_id: "us-propaganda", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Sourcing",
    title: "WWI Recruiting Poster vs. Wilfred Owen's Trench Poetry (1917)",
    source_provenance: { badge: "Library of Congress / Public Domain", license: "Public Domain" },
    sourceA: {
      label: "Source A — 1917 Government Enlistment Poster Caption",
      meta: "State-funded war mobilization campaign",
      excerpt: "Your Country Needs YOU! Step forward with honor and glory to defend civilization—a swift, noble crusade awaits!"
    },
    sourceB: {
      label: "Source B — Wilfred Owen, 'Dulce et Decorum Est' (1917)",
      meta: "British soldier writing from a war hospital before returning to the front",
      excerpt: "If you could hear, at every jolt, the blood come gargling from the froth-corrupted lungs... My friend, you would not tell with such high zest to children ardent for some desperate glory, the old Lie: Dulce et decorum est pro patria mori."
    },
    prompt: "What contrast emerges when corroborating wartime recruiting media (Source A) against soldier testimony (Source B)?",
    choices: [
      "Official propaganda romanticized war as heroic and swift to boost enlistment, whereas frontline witnesses exposed industrial war's brutal physical and moral toll.",
      "Wilfred Owen wrote his poem to encourage teenagers to enlist immediately.",
      "Source A accurately described poison gas warfare in the trenches.",
      "Both sources were published after World War II ended."
    ],
    answerIndex: 0,
    explain: "Corroborating state recruiting media against frontline soldier testimony is central to C3 historical sourcing and evaluating wartime propaganda."
  },
  {
    id: "psd-us-3", domain_id: "us_conflict", topic_id: "us-peace", grade_band: "12", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Close Reading",
    title: "Eisenhower's 'Cross of Iron' Speech (1953): The Opportunity Cost of Militarism",
    source_provenance: { badge: "National Archives", license: "Public Domain" },
    sourceA: {
      label: "Source A — President Dwight D. Eisenhower (April 16, 1953)",
      meta: "Former 5-Star General speaking to the American Society of Newspaper Editors",
      excerpt: "Every gun that is made, every warship launched, every rocket fired signifies, in the final sense, a theft from those who hunger and are not fed, those who are cold and are not clothed."
    },
    sourceB: {
      label: "Source B — Eisenhower's Farewell Address (1961)",
      meta: "Televised address upon leaving the presidency",
      excerpt: "In the councils of government, we must guard against the acquisition of unwarranted influence, whether sought or unsought, by the military-industrial complex."
    },
    prompt: "Why does Eisenhower's background as a five-star Allied commander give special weight to his warnings in Sources A and B?",
    choices: [
      "As a lifelong military leader, he could not be dismissed as naive about defense—making his warning about the civic and economic costs of permanent militarization especially striking.",
      "Eisenhower argued that the United States should abolish all public schools to fund rockets.",
      "He delivered these speeches before ever serving in the U.S. Army.",
      "He claimed military spending had zero effect on civilian budgets or democracy."
    ],
    answerIndex: 0,
    explain: "Sourcing the speaker's credibility shows how even supreme military commanders recognized the economic opportunity costs and democratic risks of unchecked militarism."
  },

  /* ECON & INQUIRY (3) */
  {
    id: "psd-ei-1", domain_id: "econ_inquiry", topic_id: "ei-lateral", grade_band: "Universal", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Lateral Reading",
    title: "Evaluating an Online Policy Report ('CleanEnergyFactCheck.org')",
    source_provenance: { badge: "Civic Online Reasoning", license: "Open Educational Resource" },
    sourceA: {
      label: "Source A — Website 'About Us' Page",
      meta: "CleanEnergyFactCheck.org — Sleek layout, .org domain, no listed authors",
      excerpt: "We are a non-partisan, independent citizens' coalition committed to objective, common-sense research on energy costs for American families."
    },
    sourceB: {
      label: "Source B — Lateral Reading Search (News & Nonprofit Filings)",
      meta: "Independent investigative journalism & IRS 990 public database",
      excerpt: "Public tax filings show CleanEnergyFactCheck.org was registered three months ago by a lobbying firm funded 94% by two fossil-fuel trade associations."
    },
    prompt: "Which investigative step best demonstrates Civic Online Reasoning before citing this website in a Social Studies paper?",
    choices: [
      "Using lateral reading (Source B) to uncover the site's undisclosed lobbying sponsors rather than trusting its self-description or .org domain.",
      "Citing the site as unbiased because .org websites are legally required to be neutral.",
      "Trusting the site as long as its graphs look professionally formatted.",
      "Reading every blog post on the website to see if it sounds polite."
    ],
    answerIndex: 0,
    explain: "Anyone can buy a .org domain and write a neutral-sounding 'About' page. Lateral reading quickly reveals who is behind the information."
  },
  {
    id: "psd-ei-2", domain_id: "econ_inquiry", topic_id: "ei-scarcity", grade_band: "6", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Close Reading",
    title: "Town Budget Trade-Offs: Scarcity & Opportunity Cost in Action",
    source_provenance: { badge: "C3 Framework (D2.Eco)", license: "Open Educational Resource" },
    sourceA: {
      label: "Source A — Vermont Town Selectboard Budget Memo",
      meta: "Annual Town Meeting Warrant — $250,000 Surplus Available",
      excerpt: "The town has $250,000 in one-time capital funds. Residents must choose between upgrading the public library's solar heating system OR repaving two miles of rural bridge approaches."
    },
    sourceB: {
      label: "Source B — Resident Public Comment",
      meta: "Town Meeting Floor Debate",
      excerpt: "If we fund the solar retrofit this year, we save $18,000 annually on heating bills—but delaying bridge repairs could raise road maintenance costs next winter."
    },
    prompt: "Using economic reasoning, what is the 'opportunity cost' if voters choose to fund the library solar retrofit?",
    choices: [
      "The immediate safety and maintenance benefits of repaving the bridge approaches this year.",
      "Zero—because the town already had $250,000 in its account.",
      "The total cost of building a brand-new highway across New England.",
      "The $18,000 saved each year on library heating bills."
    ],
    answerIndex: 0,
    explain: "Opportunity cost is always the value of the best forgone alternative—even when spending surplus funds."
  },
  {
    id: "psd-ei-3", domain_id: "econ_inquiry", topic_id: "ei-corroboration", grade_band: "9", bloom_level: 4, c3_dimension: "D3",
    historical_thinking: "Corroboration",
    title: "Detecting a Misleading Chart on Social Media",
    source_provenance: { badge: "Civic Online Reasoning", license: "Open Educational Resource" },
    sourceA: {
      label: "Source A — Viral Social Media Bar Graph",
      meta: "Posted by an anonymous meme account — Y-axis starts at 94% and ends at 98%",
      excerpt: "Headline: 'CATASTROPHIC COLLAPSE!' The bar for Year 2 looks five times shorter than Year 1, even though the actual number changed from 97.5% to 95.1%."
    },
    sourceB: {
      label: "Source B — Original Bureau of Labor Statistics Table",
      meta: "Official public dataset with full 0%–100% scale",
      excerpt: "Full 10-year data shows the metric fluctuated normally between 94.8% and 97.9% every year."
    },
    prompt: "How does checking the original dataset (Source B) expose the manipulation in Source A?",
    choices: [
      "Source A used a truncated Y-axis (starting at 94% instead of 0%) and cherry-picked two years to exaggerate a minor normal fluctuation.",
      "Source B proves bar graphs can never represent percentages.",
      "Anonymous social media charts are always verified by government statisticians.",
      "A 2.4% shift is mathematically identical to a 90% collapse."
    ],
    answerIndex: 0,
    explain: "Media literacy includes visual data literacy: always inspect axes, time spans, and original underlying datasets."
  }
];

/* ==========================================================================
   4. QUESTION FORGE — 12 PROMPTS (2 PER DOMAIN, BLOOM 4-6)
   ========================================================================== */
export const QUESTION_FORGE_PROMPTS = [
  {
    id: "qf-geo-1", domain_id: "geo", topic_id: "geo-hei", grade_band: "6", bloom_level: 5, c3_dimension: "D1",
    source_provenance: { badge: "C3 Framework (D1)", license: "Open Educational Resource" },
    closedQuestion: "What year was the Panama Canal completed?",
    contextHint: "Think about trade networks, human-environment interaction, sovereignty, and who benefited vs. who bore the human cost.",
    exampleCompelling: "To what extent did building the Panama Canal reshape global trade power at the expense of local sovereignty and public health?",
    rubric: [
      "Open-ended (cannot be answered with a single date, name, or yes/no)",
      "Requires evidence from multiple sources or perspectives to argue",
      "Connects to a big Social Studies concept (power, geography, trade, or ethics)",
      "Sparks genuine debate or deeper historical/geographic investigation"
    ]
  },
  {
    id: "qf-geo-2", domain_id: "geo", topic_id: "geo-vermont", grade_band: "6", bloom_level: 5, c3_dimension: "D1",
    source_provenance: { badge: "C3 Framework (D1)", license: "Open Educational Resource" },
    closedQuestion: "How long is Lake Champlain?",
    contextHint: "Connect geography to climate resilience, watershed stewardship, Indigenous history, or border trade with Quebec.",
    exampleCompelling: "How should Vermont, New York, and Quebec share responsibility for protecting the Lake Champlain watershed as extreme rainfall increases?",
    rubric: [
      "Moves beyond a single measurement to a real geographic dilemma",
      "Involves multiple stakeholders or regions",
      "Can be investigated with watershed data and local policies",
      "Invites informed civic or environmental conclusions"
    ]
  },
  {
    id: "qf-civ-1", domain_id: "civics", topic_id: "civ-rights", grade_band: "6", bloom_level: 5, c3_dimension: "D1",
    source_provenance: { badge: "C3 Framework (D1)", license: "Open Educational Resource" },
    closedQuestion: "How many amendments are in the Bill of Rights?",
    contextHint: "Consider how constitutional rights balance individual freedom against community safety in modern schools or digital spaces.",
    exampleCompelling: "Where should democracies draw the line between protecting free expression and preventing harm in public spaces?",
    rubric: [
      "Open-ended (cannot be answered with a single number or fact)",
      "Invites weighing competing civic values or constitutional principles",
      "Can be investigated using court cases, primary texts, or community data",
      "Encourages informed civic action or reasoned debate"
    ]
  },
  {
    id: "qf-civ-2", domain_id: "civics", topic_id: "civ-branches", grade_band: "12", bloom_level: 6, c3_dimension: "D1",
    source_provenance: { badge: "C3 Framework (D1)", license: "Open Educational Resource" },
    closedQuestion: "Who vetoes federal bills?",
    contextHint: "Examine how checks and balances perform during moments of polarization or national crisis.",
    exampleCompelling: "Do constitutional checks and balances still prevent executive overreach effectively in an era of rapid global crises?",
    rubric: [
      "Evaluates an institution's effectiveness rather than naming a basic fact",
      "Requires historical and modern constitutional evidence",
      "Open to multiple defensible arguments",
      "Connects directly to core democratic principles"
    ]
  },
  {
    id: "qf-we-1", domain_id: "world_early", topic_id: "we-mongols", grade_band: "8", bloom_level: 6, c3_dimension: "D1",
    source_provenance: { badge: "OER Project / C3 D1", license: "CC BY 4.0" },
    closedQuestion: "Who was the founder of the Mongol Empire?",
    contextHint: "Weigh both the immense destruction of Mongol conquests and the cross-cultural exchange of the Pax Mongolica.",
    exampleCompelling: "Should historians remember the Mongol Empire primarily as a force of destructive conquest or as an engine of Afro-Eurasian integration?",
    rubric: [
      "Frames a genuine historiographical tension or 'how/why/to what extent' question",
      "Requires corroborating sources from different regions (e.g., China, Persia, Europe)",
      "Moves beyond biography to analyze long-term historical impact",
      "Allows multiple defensible, evidence-based theses"
    ]
  },
  {
    id: "qf-we-2", domain_id: "world_early", topic_id: "we-islamic", grade_band: "8", bloom_level: 5, c3_dimension: "D1",
    source_provenance: { badge: "OER Project / C3 D1", license: "CC BY 4.0" },
    closedQuestion: "Where was the House of Wisdom located?",
    contextHint: "Explore why cross-cultural translation, patronage, and trade networks spark scientific breakthroughs.",
    exampleCompelling: "Why did cross-cultural exchange in Abbasid Baghdad and Song China accelerate scientific innovation faster than isolated kingdoms?",
    rubric: [
      "Asks 'why' or 'how' instead of 'where'",
      "Compares multiple regions or cultural factors",
      "Requires historical evidence from trade and scholarship",
      "Connects to enduring questions about how knowledge grows"
    ]
  },
  {
    id: "qf-wm-1", domain_id: "world_modern", topic_id: "wm-columbian", grade_band: "9", bloom_level: 6, c3_dimension: "D1",
    source_provenance: { badge: "OER Project / C3 D1", license: "CC BY 4.0" },
    closedQuestion: "Which European explorer sailed to the Caribbean in 1492?",
    contextHint: "Explore ecological, economic, and demographic consequences across the Americas, Africa, and Europe.",
    exampleCompelling: "How did the Columbian Exchange redistribute global wealth, ecology, and human suffering across four continents between 1500 and 1800?",
    rubric: [
      "Asks 'how' or 'why' rather than 'who/when'",
      "Spans multiple regions or social groups to avoid a single-sided narrative",
      "Invites primary source and demographic evidence",
      "Connects historical cause and long-term consequence"
    ]
  },
  {
    id: "qf-wm-2", domain_id: "world_modern", topic_id: "wm-revolutions", grade_band: "9", bloom_level: 6, c3_dimension: "D1",
    source_provenance: { badge: "OER Project / C3 D1", license: "CC BY 4.0" },
    closedQuestion: "What year did the Haitian Revolution end?",
    contextHint: "Compare how Enlightenment rights were interpreted differently in Paris, Philadelphia, and Port-au-Prince.",
    exampleCompelling: "To what extent did the Haitian Revolution fulfill Enlightenment ideals more radically than the American and French Revolutions?",
    rubric: [
      "Uses comparative historical evaluation ('to what extent')",
      "Connects multiple Atlantic Revolutions",
      "Requires corroborating primary charters and lived outcomes",
      "Sparks meaningful historical debate"
    ]
  },
  {
    id: "qf-us-1", domain_id: "us_conflict", topic_id: "us-propaganda", grade_band: "12", bloom_level: 6, c3_dimension: "D1",
    source_provenance: { badge: "NCSS C3 Framework / Constitutional Inquiry", license: "Open Educational Resource" },
    closedQuestion: "When did the United States enter World War I?",
    contextHint: "Consider wartime propaganda, First Amendment civil liberties, eyewitness testimony, and how democracies balance security and dissent.",
    exampleCompelling: "How does wartime media shape a democracy's willingness to trade civil liberties for national security, and who bears the long-term impact?",
    rubric: [
      "Explores constitutional, political, or civic dimensions of national crises",
      "Requires comparing official state messaging with dissent or eyewitness testimony",
      "Avoids simple yes/no answers",
      "Connects historical inquiry to enduring civic questions"
    ]
  },
  {
    id: "qf-us-2", domain_id: "us_conflict", topic_id: "us-civilwar", grade_band: "12", bloom_level: 6, c3_dimension: "D1",
    source_provenance: { badge: "National Archives / C3 D1", license: "Public Domain" },
    closedQuestion: "What did the 13th Amendment do?",
    contextHint: "Examine the gap between constitutional emancipation and the dismantling of Reconstruction.",
    exampleCompelling: "Why did Reconstruction's constitutional breakthroughs fail to secure lasting political equality in the South for nearly a century?",
    rubric: [
      "Investigates causation and historical continuity/change",
      "Requires primary evidence from freedpeople, lawmakers, and courts",
      "Open-ended and arguable",
      "Connects to enduring American constitutional debates"
    ]
  },
  {
    id: "qf-ei-1", domain_id: "econ_inquiry", topic_id: "ei-inequality", grade_band: "Universal", bloom_level: 6, c3_dimension: "D1",
    source_provenance: { badge: "C3 Framework (D1)", license: "Open Educational Resource" },
    closedQuestion: "What is the definition of scarcity?",
    contextHint: "Apply scarcity, opportunity cost, and equity to a real policy dilemma in your town, state, or the global economy.",
    exampleCompelling: "How should communities weigh economic growth against environmental sustainability when allocating scarce public budgets?",
    rubric: [
      "Applies economic concepts (scarcity, trade-offs, incentives) to a real dilemma",
      "Requires evaluating data and competing stakeholder priorities",
      "Open-ended and arguable",
      "Leads naturally to an evidence-based policy recommendation"
    ]
  },
  {
    id: "qf-ei-2", domain_id: "econ_inquiry", topic_id: "ei-lateral", grade_band: "Universal", bloom_level: 5, c3_dimension: "D1",
    source_provenance: { badge: "Civic Online Reasoning", license: "Open Educational Resource" },
    closedQuestion: "What does .org stand for?",
    contextHint: "Examine how algorithms, ad incentives, and disinformation affect democratic decision-making.",
    exampleCompelling: "How do social media engagement algorithms reward outrage over accuracy, and what habits protect young citizens from manipulation?",
    rubric: [
      "Links media literacy to real civic or economic incentives",
      "Requires evaluating evidence from multiple studies or examples",
      "Open-ended and actionable",
      "Encourages informed digital citizenship"
    ]
  }
];

/* ==========================================================================
   5. HARVARD PROJECT ZERO THINKING ROUTINES (All 5 Core Scaffolds)
   ========================================================================== */
export const PROJECT_ZERO_ROUTINES = [
  {
    id: "pz-stw-geo",
    routineName: "See–Think–Wonder",
    domain_id: "geo",
    topic_id: "geo-urban",
    grade_band: "6",
    bloom_level: 4,
    c3_dimension: "D1",
    source_provenance: { badge: "Harvard Project Zero", license: "Open Educational Framework" },
    artifactTitle: "Satellite Night-Lights Map of Coastal Cities & River Deltas",
    artifactPrompt: "Observe a satellite image of Earth at night: bright clusters glow along the Nile River ribbon, coastal Japan, Western Europe, and the U.S. Eastern Seaboard, while mountain ranges and arid interiors remain dark.",
    steps: [
      { key: "see", label: "SEE — What concrete geographic patterns do you observe?", placeholder: "Describe where lights cluster vs. where dark zones appear..." },
      { key: "think", label: "THINK — Why do human populations concentrate in those places?", placeholder: "Connect water access, fertile soil, ports, climate, or trade routes..." },
      { key: "wonder", label: "WONDER — What deeper geographic question does this raise?", placeholder: "I wonder how climate change or sea-level rise might shift..." }
    ]
  },
  {
    id: "pz-csq-civics",
    routineName: "Claim–Support–Question",
    domain_id: "civics",
    topic_id: "civ-action",
    grade_band: "6",
    bloom_level: 5,
    c3_dimension: "D3",
    source_provenance: { badge: "Harvard Project Zero", license: "Open Educational Framework" },
    artifactTitle: "Debating Youth Voting & Local Civic Representation",
    artifactPrompt: "Several U.S. towns have debated allowing 16- and 17-year-old residents to vote in local school board and municipal elections (as Brattleboro, Vermont voted to approve locally).",
    steps: [
      { key: "claim", label: "CLAIM — State a clear position on local youth voting.", placeholder: "I claim that 16- and 17-year-olds should / should not vote in local elections because..." },
      { key: "support", label: "SUPPORT — What civic principles or evidence back your claim?", placeholder: "Cite representation, civic habits, taxes, or local knowledge..." },
      { key: "question", label: "QUESTION — What remains unresolved or needs more evidence?", placeholder: "What data from towns that tried this would test my claim?" }
    ]
  },
  {
    id: "pz-step-world-early",
    routineName: "Step Inside",
    domain_id: "world_early",
    topic_id: "we-silkroad",
    grade_band: "8",
    bloom_level: 4,
    c3_dimension: "D2",
    source_provenance: { badge: "Harvard Project Zero", license: "Open Educational Framework" },
    artifactTitle: "Caravanserai Inn in Samarkand (c. 1320 CE)",
    artifactPrompt: "Step inside the perspective of a Sogdian merchant, a Buddhist pilgrim, OR a Mongol postal courier arriving at a bustling Silk Road caravanserai courtyard in Samarkand at dusk.",
    steps: [
      { key: "perceive", label: "PERCEIVE — What do you see, hear, and notice in this hub?", placeholder: "Languages, spices, silk bales, silver coins, paiza passports..." },
      { key: "believe", label: "KNOW / BELIEVE — What matters most to your survival and mission?", placeholder: "Safe roads, fair exchange rates, religious tolerance, speed..." },
      { key: "care", label: "CARE ABOUT — What fears or hopes do you carry on the road?", placeholder: "Bandits, desert water, rumors of plague, family waiting home..." }
    ]
  },
  {
    id: "pz-cov-world-modern",
    routineName: "Circle of Viewpoints",
    domain_id: "world_modern",
    topic_id: "wm-gunpowder",
    grade_band: "9",
    bloom_level: 5,
    c3_dimension: "D3",
    source_provenance: { badge: "Harvard Project Zero", license: "Open Educational Framework" },
    artifactTitle: "17th-Century Global Silver Trade (Potosí to Manila to Ming China)",
    artifactPrompt: "Analyze the global silver network connecting Andean mines in Potosí, Spanish galleons in Manila, and Ming Chinese tax collectors.",
    steps: [
      { key: "viewpoint1", label: "VIEWPOINT 1 — Indigenous Mita Laborer in Potosí", placeholder: "From the perspective of a forced miner, this silver boom means..." },
      { key: "viewpoint2", label: "VIEWPOINT 2 — Ming Merchant or Spanish Crown Official", placeholder: "From this perspective, global silver trade represents..." },
      { key: "question", label: "UNANSWERED QUESTION — What question emerges from holding both viewpoints together?", placeholder: "How can one global commodity create wealth in one region and devastation in another?" }
    ]
  },
  {
    id: "pz-cov-us-conflict",
    routineName: "Circle of Viewpoints",
    domain_id: "us_conflict",
    topic_id: "us-peace",
    grade_band: "12",
    bloom_level: 5,
    c3_dimension: "D3",
    source_provenance: { badge: "Harvard Project Zero", license: "Open Educational Framework" },
    artifactTitle: "Public Memory, Civic Memorials & Historical Perspective",
    artifactPrompt: "A town historical commission is designing a civic memorial and debates how to represent constitutional service, civilian impact, and diplomacy accurately.",
    steps: [
      { key: "viewpoint1", label: "PERSPECTIVE A — A Community Veteran or Civic Elder", placeholder: "What lived experiences of service and sacrifice should the memorial preserve?" },
      { key: "viewpoint2", label: "PERSPECTIVE B — A Public Historian or Civilian Witness", placeholder: "What broader historical causes and civilian impacts should the memorial teach?" },
      { key: "synthesis", label: "SYNTHESIS — How can public memory honor citizens truthfully through primary evidence?", placeholder: "Propose a design principle or inscription grounded in historical evidence..." }
    ]
  },
  {
    id: "pz-cec-econ",
    routineName: "Connect–Extend–Challenge",
    domain_id: "econ_inquiry",
    topic_id: "ei-lateral",
    grade_band: "Universal",
    bloom_level: 5,
    c3_dimension: "D4",
    source_provenance: { badge: "Harvard Project Zero", license: "Open Educational Framework" },
    artifactTitle: "Unit Synthesis: Evidence, Economics & Algorithmic Feeds",
    artifactPrompt: "Reflect on how economic incentives (ad clicks and attention) intersect with historical thinking and lateral reading on modern social media.",
    steps: [
      { key: "connect", label: "CONNECT — How does this connect to historical propaganda or media you have studied?", placeholder: "Link modern viral outrage to historical pamphlets or wartime posters..." },
      { key: "extend", label: "EXTEND — What new habit or idea pushed your thinking further?", placeholder: "Lateral reading or checking funding sources changes how I..." },
      { key: "challenge", label: "CHALLENGE — What is still tricky or puzzling to apply in real life?", placeholder: "It is still challenging when friends share claims quickly because..." }
    ]
  }
];

/* ==========================================================================
   6. GEO ZONE SPATIAL CHALLENGES (16 Total across 4 Mechanics)
   ========================================================================== */
export const GEO_CHALLENGES = {
  pinDrop: [
    {
      id: "pin-champlain", region: "alpine", biomeUnlock: "alpine",
      domain_id: "geo", topic_id: "geo-vermont", grade_band: "6", bloom_level: 3, c3_dimension: "D2",
      name: "Lake Champlain & Green Mountains (Vermont)",
      clue: "Locate the glaciated valley in northeastern North America bordering Vermont, New York, and Quebec.",
      targetX: 28, targetY: 27, tolerance: 8,
      fact: "Lake Champlain was a vital Abenaki waterway, Revolutionary War corridor, and today's centerpiece of Vermont's western watershed."
    },
    {
      id: "pin-samarkand", region: "silk_road", biomeUnlock: "silk_road",
      domain_id: "geo", topic_id: "geo-trade", grade_band: "8", bloom_level: 3, c3_dimension: "D2",
      name: "Samarkand (Central Asian Silk Road Hub)",
      clue: "Pin the famed oasis crossroads in Central Asia linking China, Persia, and the Mediterranean.",
      targetX: 66, targetY: 31, tolerance: 8,
      fact: "Samarkand thrived as a cosmopolitan Silk Road hub of papermaking, astronomy, and Sogdian merchant caravans."
    },
    {
      id: "pin-malacca", region: "maritime", biomeUnlock: "maritime",
      domain_id: "geo", topic_id: "geo-trade", grade_band: "9", bloom_level: 3, c3_dimension: "D2",
      name: "Strait of Malacca (Maritime Chokepoint)",
      clue: "Pin the narrow Southeast Asian strait between the Malay Peninsula and Sumatra connecting the Indian Ocean to the South China Sea.",
      targetX: 78, targetY: 51, tolerance: 8,
      fact: "Controlled successively by Srivijaya, Malacca, Portugal, and the Dutch, the Strait of Malacca remains one of the world's busiest shipping lanes."
    },
    {
      id: "pin-timbuktu", region: "silk_road", biomeUnlock: "silk_road",
      domain_id: "geo", topic_id: "geo-trade", grade_band: "8", bloom_level: 3, c3_dimension: "D2",
      name: "Timbuktu (Niger River Bend, Mali)",
      clue: "Pin the West African crossroads where Saharan salt caravans met Niger River gold and Sankore University scholars.",
      targetX: 48, targetY: 43, tolerance: 8,
      fact: "Timbuktu's libraries preserved hundreds of thousands of manuscripts in astronomy, law, poetry, and history."
    },
    {
      id: "pin-istanbul", region: "alpine", biomeUnlock: "alpine",
      domain_id: "geo", topic_id: "geo-borders", grade_band: "9", bloom_level: 3, c3_dimension: "D2",
      name: "Constantinople / Istanbul (Bosphorus Strait)",
      clue: "Pin the transcontinental city straddling Europe and Asia at the gateway between the Black Sea and Mediterranean.",
      targetX: 56, targetY: 29, tolerance: 8,
      fact: "Its strategic chokepoint made it the prized capital of both the Byzantine and Ottoman Empires."
    },
    {
      id: "pin-potosi", region: "alpine", biomeUnlock: "alpine",
      domain_id: "geo", topic_id: "geo-trade", grade_band: "9", bloom_level: 3, c3_dimension: "D2",
      name: "Potosí Silver Mountain (Andes, Bolivia)",
      clue: "Pin the high-altitude Andean mining city in South America whose silver fueled 17th-century global trade.",
      targetX: 30, targetY: 52, tolerance: 8,
      fact: "At over 13,000 feet elevation, Potosí became one of the largest cities in the 1600s world—built on forced Indigenous mita labor."
    }
  ],
  tradeRoutes: [
    {
      id: "tr-silk", biomeUnlock: "silk_road",
      domain_id: "geo", topic_id: "geo-trade", grade_band: "8", bloom_level: 3, c3_dimension: "D2",
      title: "Silk Road Caravan Tracer (East -> West)",
      prompt: "Click the hubs in correct geographic order traveling WESTWARD from China to the Mediterranean:",
      orderedStops: ["Chang'an (Xi'an)", "Dunhuang Oasis", "Samarkand", "Baghdad", "Constantinople"],
      fact: "Most merchants traveled only one segment of this relay network, exchanging silk, paper, horses, glassware, and ideas at oasis caravanserais."
    },
    {
      id: "tr-indian", biomeUnlock: "maritime",
      domain_id: "geo", topic_id: "geo-trade", grade_band: "8", bloom_level: 3, c3_dimension: "D2",
      title: "Indian Ocean Monsoon Route (West -> East)",
      prompt: "Trace the monsoon maritime network moving EASTWARD from East Africa to East Asia:",
      orderedStops: ["Kilwa (Swahili Coast)", "Aden (Arabia)", "Calicut (India)", "Strait of Malacca", "Guangzhou (China)"],
      fact: "Predictable southwest and northeast monsoon winds allowed dhows and junks to carry gold, ivory, pepper, cotton textiles, and porcelain."
    },
    {
      id: "tr-atlantic", biomeUnlock: "maritime",
      domain_id: "geo", topic_id: "geo-trade", grade_band: "9", bloom_level: 3, c3_dimension: "D2",
      title: "17th-Century Global Silver Web",
      prompt: "Trace how Andean silver circled the globe from South American mines to East Asia:",
      orderedStops: ["Potosí Mines (Andes)", "Acapulco (Mexico)", "Manila Galleons (Philippines)", "Ming China Silver Tax"],
      fact: "Global silver linked the Americas, Europe, and Asia into the first truly worldwide commercial web—at devastating human cost to Andean miners."
    }
  ],
  timelineSlider: [
    {
      id: "tl-1", eraYear: 1279, minYear: 500, maxYear: 1900, toleranceYears: 120,
      biomeUnlock: "silk_road",
      domain_id: "geo", topic_id: "geo-borders", grade_band: "8", bloom_level: 3, c3_dimension: "D2",
      title: "Peak Contiguous Land Empire: The Mongol Khanates",
      clue: "Slide the timeline to the era when Kublai Khan completed the Yuan conquest of Song China and the Pax Mongolica spanned Eurasia (c. 1279).",
      fact: "By 1279, the Mongol Empire stretched from Korea to Eastern Europe—the largest contiguous land empire in world history."
    },
    {
      id: "tl-2", eraYear: 1453, minYear: 500, maxYear: 1900, toleranceYears: 90,
      biomeUnlock: "alpine",
      domain_id: "geo", topic_id: "geo-borders", grade_band: "9", bloom_level: 3, c3_dimension: "D2",
      title: "Ottoman Conquest of Constantinople",
      clue: "Slide the timeline to the pivotal year when Ottoman cannons breached Constantinople's walls, reshaping Mediterranean trade (1453).",
      fact: "Ottoman control of eastern Mediterranean corridors spurred Western European monarchies to finance Atlantic maritime expeditions."
    },
    {
      id: "tl-3", eraYear: 1777, minYear: 500, maxYear: 1900, toleranceYears: 50,
      biomeUnlock: "alpine",
      domain_id: "geo", topic_id: "geo-vermont", grade_band: "12", bloom_level: 3, c3_dimension: "D2",
      title: "Founding of the Independent Vermont Republic",
      clue: "Slide the timeline to the year Vermont adopted its pioneering Constitution as an independent republic before joining the U.S. in 1791 (1777).",
      fact: "Vermont's 1777 Constitution was the first in North America to restrict adult slavery and eliminate property qualifications for male voters."
    }
  ],
  whereInWorld: [
    {
      id: "wiw-1", biomeUnlock: "alpine",
      domain_id: "geo", topic_id: "geo-vermont", grade_band: "6", bloom_level: 3, c3_dimension: "D2",
      clues: [
        "Clue 1 (Physical): A rugged north-south mountain range formed over 400 million years ago, famous for maple forests and alpine peaks.",
        "Clue 2 (Watershed): Its western streams flow into Lake Champlain while its eastern streams feed the Connecticut River.",
        "Clue 3 (Human): Home to Vermont Commons School and the state capital of Montpelier."
      ],
      choices: ["The Green Mountains (Vermont)", "The Andes Mountains (Peru)", "The Ural Mountains (Russia)", "The Atlas Mountains (Morocco)"],
      answerIndex: 0,
      fact: "Vermont's name derives from the French 'les verts monts'—the Green Mountains."
    },
    {
      id: "wiw-2", biomeUnlock: "silk_road",
      domain_id: "geo", topic_id: "geo-landforms", grade_band: "8", bloom_level: 3, c3_dimension: "D2",
      clues: [
        "Clue 1 (Physical): A fertile alluvial valley flanked by arid deserts, fed by predictable annual summer floods.",
        "Clue 2 (Trade): Its river flows northward for over 4,000 miles into a fan-shaped Mediterranean delta.",
        "Clue 3 (History): Sustained ancient pharaonic kingdoms, Alexandria's Great Library, and modern Cairo."
      ],
      choices: ["The Nile River Valley (Egypt)", "The Amazon Basin (Brazil)", "The Mekong Delta (Vietnam)", "The Rhine Valley (Germany)"],
      answerIndex: 0,
      fact: "Because the Nile flows north while prevailing winds blow south, ancient boats could float downstream and sail upstream."
    },
    {
      id: "wiw-3", biomeUnlock: "maritime",
      domain_id: "geo", topic_id: "geo-borders", grade_band: "9", bloom_level: 3, c3_dimension: "D2",
      clues: [
        "Clue 1 (Physical): A mountainous Caribbean island nation occupying the western third of Hispaniola.",
        "Clue 2 (Economy): In the 1700s, it was France's wealthiest sugar colony, built on brutal plantation slavery.",
        "Clue 3 (History): In 1804, it became the world's first independent Black republic after a successful revolution of enslaved people."
      ],
      choices: ["Haiti", "Jamaica", "Cuba", "Puerto Rico"],
      answerIndex: 0,
      fact: "Haiti's 1804 independence inspired abolitionists and anti-colonial movements across the entire Atlantic World."
    },
    {
      id: "wiw-4", biomeUnlock: "silk_road",
      domain_id: "geo", topic_id: "geo-trade", grade_band: "8", bloom_level: 3, c3_dimension: "D2",
      clues: [
        "Clue 1 (Physical): Situated where the Tigris River nears the Euphrates on the fertile Mesopotamian plain.",
        "Clue 2 (Design): Built in 762 CE as a circular 'Round City' with four gates facing the corners of the empire.",
        "Clue 3 (Culture): Home to the Abbasid House of Wisdom where algebra, astronomy, and medicine flourished."
      ],
      choices: ["Baghdad (Iraq)", "Cordoba (Spain)", "Kyoto (Japan)", "Cuzco (Peru)"],
      answerIndex: 0,
      fact: "Abbasid Baghdad became one of the largest, most cosmopolitan cities of the medieval world."
    }
  ]
};
