/**
 * curriculum-expansion.js (v2.0 — Red-Teamed & Expanded)
 * Additive, immutable curriculum bank for vcswill.com (Prompt 36: Curriculum Expansion)
 *
 * AUTHORITATIVE SOURCES REFERENCED:
 * - NCSS C3 Framework (College, Career, and Civic Life)
 * - Digital Inquiry Group / Stanford History Education Group (SIFT, Historical Thinking)
 * - Harvard Project Zero Thinking Routines Toolbox
 * - Library of Congress (Primary Source Analysis Tool)
 * - National Archives (DocsTeach)
 * - OER Project / World History Project (CCOT, Trade Networks, Global Web)
 * - Vermont Agency of Education Social Studies Standards (VT-AOE / C3 Aligned)
 * - Chicago Manual of Style (17th/18th ed. Notes & Bibliography)
 * - USGS / National Geographic (TODALS, Map Projections, Spatial Literacy)
 *
 * SAFETY GUARANTEE:
 * - Additive only. Never mutates or deletes base 72 Core Skills, 83 PZ routines, or 8 Decks.
 * - Balanced distractor lengths (Red-Teamed against test-wise guessing).
 * - Normalized schema enables polymorphic rendering across Quick Checks,
 *   Standards Training Missions, Flashcards, Boss Battles, and GEO Zone.
 */

export const CURRICULUM_EXPANSION_META = {
  schemaVersion: "2.0.0",
  module: "curriculum-expansion",
  promptRef: "prompt-36",
  immutable: true,
  itemCount: 36,
  gradesCovered: ["6", "8", "9", "12"]
};

export const EXPANSION_QUESTIONS = [
  // =========================================================================
  // GRADE 6 — Geography Concepts, Spatial Bias, Civics & Foundations (9 items)
  // =========================================================================
  {
    id: "exp-g6-geo-001",
    grade: "6",
    topic: "Map Projections & Spatial Bias",
    domain: "Geography",
    constellation: "Visual Navigator",
    sourceType: "geo_zone",
    region: "Global",
    difficulty: 1,
    bossDamageType: "Shield Break",
    source: {
      institution: "National Geographic / USGS",
      framework: "Spatial Literacy",
      title: "Map Projections & Distortion"
    },
    prompt: "Why does Greenland look roughly the same size as Africa on a standard Mercator map?",
    answer: "It preserves compass angles for sailing but inflates landmasses near the poles.",
    distractors: [
      "It shrinks landmasses located near the equator to save printing space.",
      "It uses an equal-area grid that exaggerates tropical forest regions.",
      "It aligns continents strictly by population density instead of land area."
    ],
    hint: "Compare latitude lines near the equator versus near the Arctic Circle.",
    tags: ["map-projections", "spatial-bias", "mercator", "todals"]
  },
  {
    id: "exp-g6-geo-002",
    grade: "6",
    topic: "Map Projections & Spatial Bias",
    domain: "Geography",
    constellation: "Visual Navigator",
    sourceType: "geo_zone",
    region: "North America",
    difficulty: 1,
    bossDamageType: "Counter",
    source: {
      institution: "USGS National Map",
      framework: "TODALS",
      title: "Essential Map Elements"
    },
    prompt: "Which TODALS element translates one inch on a map into real-world miles or kilometers?",
    answer: "Scale — the proportional bar or ratio connecting map distance to Earth distance.",
    distractors: [
      "Legend — the key explaining symbols, colors, and boundary line styles.",
      "Orientation — the compass rose showing cardinal directions on the page.",
      "Date — the publication year indicating when the map data was collected."
    ],
    hint: "Look for the small horizontal bar marked in miles or kilometers.",
    tags: ["todals", "scale", "map-skills"]
  },
  {
    id: "exp-g6-geo-003",
    grade: "6",
    topic: "Human-Environment Interaction",
    domain: "Geography",
    constellation: "Visual Navigator",
    sourceType: "geo_zone",
    region: "North America",
    difficulty: 1,
    bossDamageType: "Shield Break",
    source: {
      institution: "NCSS C3 Framework (D2.Geo)",
      framework: "Five Themes of Geography",
      title: "Human-Environment Interaction"
    },
    prompt: "Building raised floodwalls along a riverfront town is an example of which geographic concept?",
    answer: "Adapting to and modifying the physical environment to manage hazard risk.",
    distractors: [
      "Absolute location measured strictly by latitude and longitude coordinates.",
      "Cultural diffusion spreading spoken languages across national borders.",
      "Formal regional boundaries established by international treaty lines."
    ],
    hint: "Ask whether humans are responding directly to a natural landform or process.",
    tags: ["human-environment", "five-themes", "civics-geography"]
  },
  {
    id: "exp-g6-civ-001",
    grade: "6",
    topic: "Purposes of Government",
    domain: "Civics",
    constellation: "Civic Organizer",
    sourceType: "core_skill",
    region: "North America",
    difficulty: 1,
    bossDamageType: "Counter",
    source: {
      institution: "iCivics / C3 Framework (D2.Civ)",
      framework: "Forms & Purposes of Government",
      title: "Rule by One, Few, Many, or None"
    },
    prompt: "In a government classified as 'rule by a few' (oligarchy), who holds primary decision-making power?",
    answer: "A small, concentrated group defined by wealth, military rank, or elite status.",
    distractors: [
      "A single hereditary monarch holding unchecked authority over every law.",
      "All eligible citizens voting directly on every policy and municipal budget.",
      "No central authority exists, leaving decisions entirely to informal custom."
    ],
    hint: "Contrast 'a few' against 'one' (autocracy), 'many' (democracy), and 'none' (anarchy).",
    tags: ["government-types", "oligarchy", "civics"]
  },
  {
    id: "exp-g6-civ-002",
    grade: "6",
    topic: "Argument & Civic Claims",
    domain: "Civics",
    constellation: "Clear Communicator",
    sourceType: "core_skill",
    region: "North America",
    difficulty: 1,
    bossDamageType: "Crit",
    source: {
      institution: "C3 Framework (D4.1)",
      framework: "Civic Argumentation",
      title: "Fact vs. Opinion vs. Civics Claim"
    },
    prompt: "Which statement qualifies as an evidence-backed Civics Claim rather than a personal opinion or bare fact?",
    answer: "Our town should add crosswalk beacons near the school because foot traffic rose 22%.",
    distractors: [
      "Burlington maintains about 12 miles of paved multi-use bike path along Lake Champlain.",
      "Winter is unquestionably the most enjoyable season for living in northern Vermont.",
      "Standard crosswalk stripes are commonly painted in bright reflective white lines."
    ],
    hint: "A Civics Claim pairs a debatable public action with measurable evidence.",
    tags: ["civics-claim", "fact-vs-opinion", "argument"]
  },
  {
    id: "exp-g6-civ-003",
    grade: "6",
    topic: "Reading & Main Idea",
    domain: "History",
    constellation: "Text Decoder",
    sourceType: "core_skill",
    region: "North Africa",
    difficulty: 1,
    bossDamageType: "Counter",
    source: {
      institution: "Digital Inquiry Group",
      framework: "Disciplinary Literacy",
      title: "Topic + Point Test"
    },
    prompt: "Why is 'Ancient Egyptian Nile Flooding' NOT yet a complete Main Idea sentence?",
    answer: "It names only the topic without stating the specific point the author proves about it.",
    distractors: [
      "It contains too many concrete statistics and historical primary-source dates.",
      "It expresses a universal life lesson that applies only to fictional novels.",
      "It relies on Chicago Style footnote formatting inside the opening sentence."
    ],
    hint: "Ask: 'What is the #1 point the author proves about this topic?'",
    tags: ["main-idea", "topic-vs-point", "reading"]
  },
  {
    id: "exp-g6-wri-001",
    grade: "6",
    topic: "RACE & CER Writing",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Crit",
    source: {
      institution: "VCS Skills Hub",
      framework: "RACE Short Response",
      title: "Evidence & Reasoning Balance"
    },
    prompt: "In the RACE short-response formula, which component should take up the MOST space in your paragraph?",
    answer: "Explain — connecting your cited evidence directly back to your answer in your own words.",
    distractors: [
      "Restate — copying the exact wording of the teacher's prompt question verbatim.",
      "Cite — pasting the longest available quotation directly from the textbook passage.",
      "Answer — writing a single yes-or-no word without adding supporting reasoning."
    ],
    hint: "Quotes never speak for themselves; your reasoning carries the proof.",
    tags: ["race-formula", "writing", "evidence"]
  },
  {
    id: "exp-g6-thk-001",
    grade: "6",
    topic: "Inquiry & Questioning",
    domain: "Civics",
    constellation: "Curious Inquirer",
    sourceType: "project_zero",
    region: "Global",
    difficulty: 1,
    bossDamageType: "Counter",
    source: {
      institution: "Harvard Project Zero",
      framework: "Visible Thinking Routines",
      title: "See, Think, Wonder"
    },
    prompt: "In Harvard Project Zero's 'See, Think, Wonder' routine, what belongs strictly in the 'See' step?",
    answer: "Neutral, observable details anyone looking at the source can directly point to.",
    distractors: [
      "Deep interpretations about the creator's hidden political motives and bias.",
      "Open-ended research questions you want to investigate after class ends.",
      "Personal feelings about whether you agree or disagree with the image's message."
    ],
    hint: "Separate pure observation from interpretation and questioning.",
    tags: ["project-zero", "see-think-wonder", "observation"]
  },
  {
    id: "exp-g6-thk-002",
    grade: "6",
    topic: "Executive Functioning",
    domain: "Civics",
    constellation: "Civic Organizer",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 1,
    bossDamageType: "Shield Break",
    source: {
      institution: "VCS Skills Hub",
      framework: "Study & Task Habits",
      title: "Task Chunking & 5-Minute Launch"
    },
    prompt: "Which to-do item is correctly chunked using the '5-Minute Launch' method?",
    answer: "Open the project doc, write the title, and list two source URLs to check.",
    distractors: [
      "Finish the entire five-page Civics research report before dinner tonight.",
      "Think deeply about government power for an hour without taking any notes.",
      "Become an expert on global geography before next Friday's unit quiz."
    ],
    hint: "Good micro-actions are concrete, physical, and start in under five minutes.",
    tags: ["executive-functioning", "task-chunking", "study-skills"]
  },

  // =========================================================================
  // GRADE 8 — World History to 1500s (Silk Road, Islam, Mongols, China, Europe)
  // =========================================================================
  {
    id: "exp-g8-his-001",
    grade: "8",
    topic: "Trans-Saharan & West African Kingdoms",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "geo_zone",
    region: "West Africa",
    difficulty: 2,
    bossDamageType: "Shield Break",
    source: {
      institution: "OER Project / World History",
      framework: "Trade Networks",
      title: "Mali, Gold-Salt Trade & Timbuktu"
    },
    prompt: "How did Trans-Saharan gold-and-salt trade directly support scholarship in Timbuktu?",
    answer: "Steady trade tariffs funded Sankore University, paper imports, and vast manuscript libraries.",
    distractors: [
      "Merchants outlawed religious texts in favor of strictly military training manuals.",
      "Salt caravans eliminated the need for written accounting systems across the region.",
      "Timbuktu remained completely isolated from traders outside its immediate river valley."
    ],
    hint: "Follow the tax revenue collected from passing caravans.",
    tags: ["trans-saharan", "mali", "timbuktu", "trade-networks"]
  },
  {
    id: "exp-g8-his-002",
    grade: "8",
    topic: "Silk Road & Mongol Empire",
    domain: "History",
    constellation: "Visual Navigator",
    sourceType: "geo_zone",
    region: "Central Asia",
    difficulty: 2,
    bossDamageType: "Shield Break",
    source: {
      institution: "OER Project / World History",
      framework: "Networks of Exchange",
      title: "Pax Mongolica & Yam Relay System"
    },
    prompt: "What was the primary effect of the Pax Mongolica on overland Silk Road trade in the 1200s–1300s?",
    answer: "Unified rule and relay posts made long-distance travel faster, safer, and more reliable.",
    distractors: [
      "Overland trade stopped completely in favor of unmapped Atlantic Ocean voyages.",
      "Border walls blocked merchants from exchanging paper, spices, or silk textiles.",
      "Independent city-states banned diplomatic passports across Central Asian steppes."
    ],
    hint: "Think about what happens when one empire guarantees security across a trade corridor.",
    tags: ["silk-road", "mongols", "pax-mongolica", "trade"]
  },
  {
    id: "exp-g8-his-003",
    grade: "8",
    topic: "Islamic Golden Age",
    domain: "History",
    constellation: "Text Decoder",
    sourceType: "study_deck",
    region: "Middle East",
    difficulty: 2,
    bossDamageType: "Counter",
    source: {
      institution: "Library of Congress / Digital Inquiry Group",
      framework: "Cultural Exchange",
      title: "House of Wisdom in Abbasid Baghdad"
    },
    prompt: "What central role did the House of Wisdom in Abbasid Baghdad serve during the Islamic Golden Age?",
    answer: "Scholars translated, preserved, and expanded Greek, Persian, and Indian scientific texts.",
    distractors: [
      "Engineers designed coastal fortresses to seal off Mediterranean shipping lanes.",
      "Officials used the building solely to store silver taxes collected from caravans.",
      "Commanders trained hereditary cavalry units exclusively in siege engineering."
    ],
    hint: "Focus on cross-cultural translation and advances in algebra, optics, and medicine.",
    tags: ["abbasid", "baghdad", "islamic-empire", "scholarship"]
  },
  {
    id: "exp-g8-his-004",
    grade: "8",
    topic: "East Asia & Song Dynasty",
    domain: "History",
    constellation: "Curious Inquirer",
    sourceType: "study_deck",
    region: "East Asia",
    difficulty: 2,
    bossDamageType: "Crit",
    source: {
      institution: "Asia for Educators (Columbia University)",
      framework: "Technological Change",
      title: "Printing in Song Dynasty China"
    },
    prompt: "How did woodblock printing and movable type transform society in Song Dynasty China?",
    answer: "Lower book costs expanded literacy, civil-service exam access, and record-keeping.",
    distractors: [
      "Cheaper printing eliminated the need for agricultural irrigation along major rivers.",
      "New presses ended maritime commerce with ports in Southeast Asia and India.",
      "Printed texts restricted reading exclusively to ruling military generals."
    ],
    hint: "Ask what shifts when copying written ideas becomes fast and inexpensive.",
    tags: ["china", "song-dynasty", "printing", "innovation"]
  },
  {
    id: "exp-g8-his-005",
    grade: "8",
    topic: "Historical Evaluation & Sources",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Counter",
    source: {
      institution: "Digital Inquiry Group",
      framework: "Historical Thinking Chart",
      title: "Sourcing & Contextualization"
    },
    prompt: "When evaluating an unfamiliar historical or scientific claim, why do historians check the publication date first?",
    answer: "To confirm whether the claim reflects current evidence or outdated understanding.",
    distractors: [
      "To guarantee the shortest possible bibliography at the end of a slide deck.",
      "To avoid reading any primary sources written more than twenty years ago.",
      "To prove that older accounts automatically contain zero factual inaccuracies."
    ],
    hint: "Check currency alongside evidence quality, believability, and argument strength.",
    tags: ["sourcing", "evaluation", "evidence-quality"]
  },
  {
    id: "exp-g8-his-006",
    grade: "8",
    topic: "Medieval Europe & Feudalism",
    domain: "History",
    constellation: "Civic Organizer",
    sourceType: "geo_zone",
    region: "Europe",
    difficulty: 2,
    bossDamageType: "Shield Break",
    source: {
      institution: "OER Project / World History",
      framework: "Political Systems",
      title: "Decentralized Power in Medieval Europe"
    },
    prompt: "Why did feudal obligations take root across much of Western Europe after Rome's central authority collapsed?",
    answer: "Local landholders traded military protection for labor and loyalty without strong states.",
    distractors: [
      "Global silver fleets financed permanent national armies in every European village.",
      "Widespread urban factories drew nearly all peasants away from farming estates.",
      "Direct democratic assemblies governed every kingdom uniformly across the continent."
    ],
    hint: "Consider how people seek security when centralized courts and armies disappear.",
    tags: ["medieval-europe", "feudalism", "power-structures"]
  },
  {
    id: "exp-g8-his-007",
    grade: "8",
    topic: "Comparative World Religions",
    domain: "History",
    constellation: "Text Decoder",
    sourceType: "study_deck",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Counter",
    source: {
      institution: "Harvard Divinity School / Religious Literacy",
      framework: "World Religions",
      title: "Ethical Traditions in History"
    },
    prompt: "What shared historical role did monasteries, madrasas, and Buddhist sanghas often play across Afro-Eurasia?",
    answer: "They served as hubs for preserving texts, educating scholars, and aiding travelers.",
    distractors: [
      "They prohibited all written manuscripts and discouraged cross-cultural learning.",
      "They functioned strictly as royal naval shipyards along oceanic trade routes.",
      "They operated only inside capital cities and avoided rural farming communities."
    ],
    hint: "Look beyond doctrine to see their practical civic and educational roles.",
    tags: ["world-religions", "institutions", "afro-eurasia"]
  },
  {
    id: "exp-g8-his-008",
    grade: "8",
    topic: "EMPIRES Framework",
    domain: "History",
    constellation: "Clear Communicator",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Crit",
    source: {
      institution: "VCS Skills Hub",
      framework: "EMPIRES Analysis",
      title: "Categorizing Historical Factors"
    },
    prompt: "Analyzing how a state collects grain taxes to pay road builders fits which historical lens?",
    answer: "Economic & Infrastructure — linking state revenue directly to public systems.",
    distractors: [
      "Literary Criticism — evaluating poetic meter and metaphor in court dramas.",
      "Meteorological Mapping — charting seasonal rainfall averages across decades.",
      "Aesthetic Analysis — comparing brushstroke pigments used in royal portraits."
    ],
    hint: "Tax collection and road funding are classic resource-and-state questions.",
    tags: ["empires", "economics", "infrastructure"]
  },
  {
    id: "exp-g8-his-009",
    grade: "8",
    topic: "Historical Evaluation & Sources",
    domain: "History",
    constellation: "Curious Inquirer",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Counter",
    source: {
      institution: "Digital Inquiry Group",
      framework: "Historical Thinking",
      title: "Corroboration"
    },
    prompt: "Why do historians corroborate a battle account written by a winning general with letters from soldiers and civilians?",
    answer: "To detect exaggeration or omission and construct a fuller, multi-perspective account.",
    distractors: [
      "To copy the general's exact phrasing word-for-word without questioning bias.",
      "To prove that eyewitness accounts written during wartime are always unusable.",
      "To reduce the total number of primary sources cited in a final essay."
    ],
    hint: "Single perspectives rarely tell the complete story.",
    tags: ["corroboration", "primary-sources", "bias"]
  },

  // =========================================================================
  // GRADE 9 — World History 1500s–1800s (Empires, Networks, SIFT, CCOT)
  // =========================================================================
  {
    id: "exp-g9-his-001",
    grade: "9",
    topic: "CCOT & Atlantic World",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "geo_zone",
    region: "Atlantic World",
    difficulty: 2,
    bossDamageType: "Shield Break",
    source: {
      institution: "OER Project / World History",
      framework: "CCOT (Continuity & Change)",
      title: "Columbian Exchange & Labor Systems"
    },
    prompt: "Which statement captures a major Continuity and Change Over Time (CCOT) pattern in the 1500s–1700s Atlantic World?",
    answer: "Maritime trade expanded global silver and sugar networks while entrenching chattel slavery.",
    distractors: [
      "European kingdoms abandoned ocean sailing in favor of isolated regional farming.",
      "American societies remained completely cut off from Afro-Eurasian crops and diseases.",
      "Global trade networks eliminated all forms of coerced labor across the colonies."
    ],
    hint: "Pair an expanding network with how labor systems changed alongside it.",
    tags: ["ccot", "columbian-exchange", "atlantic-world", "empires"]
  },
  {
    id: "exp-g9-his-002",
    grade: "9",
    topic: "Indian Ocean & Mughal Empire",
    domain: "History",
    constellation: "Clear Communicator",
    sourceType: "geo_zone",
    region: "South Asia",
    difficulty: 3,
    bossDamageType: "Shield Break",
    source: {
      institution: "OER Project / World History",
      framework: "Global Trade Networks",
      title: "Mughal Textiles & Joint-Stock Companies"
    },
    prompt: "Why did Mughal South Asia draw intense competition from European joint-stock companies in the 1600s?",
    answer: "It produced high-demand cotton textiles and spices traded across global markets.",
    distractors: [
      "European monarchs wanted to export heavy wool coats exclusively to tropical ports.",
      "The Mughal Empire had surrendered every coastal port to inland steppe rivals.",
      "Joint-stock charters barred merchants from purchasing any cloth or spices."
    ],
    hint: "Think about global manufacturing dominance before the Industrial Revolution.",
    tags: ["mughal-empire", "indian-ocean", "networks", "economics"]
  },
  {
    id: "exp-g9-med-001",
    grade: "9",
    topic: "SIFT & Media Literacy",
    domain: "Media Literacy",
    constellation: "Curious Inquirer",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Crit",
    source: {
      institution: "Digital Inquiry Group / Civic Online Reasoning",
      framework: "SIFT Method",
      title: "Stop, Investigate, Find, Trace"
    },
    prompt: "In the SIFT fact-checking protocol, what is the exact purpose of the first step ('Stop')?",
    answer: "Pause before reacting or sharing so emotion does not replace verification.",
    distractors: [
      "Share the post quickly to gather opinions from classmates in the comments.",
      "Read every paragraph closely inside the website before checking who owns it.",
      "Screenshot only the headline and discard any links to original reporting."
    ],
    hint: "Break automatic scrolling before you start investigating.",
    tags: ["sift", "lateral-reading", "media-literacy"]
  },
  {
    id: "exp-g9-med-002",
    grade: "9",
    topic: "SIFT & Media Literacy",
    domain: "Media Literacy",
    constellation: "Evidence Builder",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Counter",
    source: {
      institution: "Civic Online Reasoning",
      framework: "Lateral Reading",
      title: "Investigating the Source"
    },
    prompt: "How does 'lateral reading' differ from reading an unfamiliar website vertically top-to-bottom?",
    answer: "You open new tabs to see what independent sources say about the site's credibility.",
    distractors: [
      "You read only the site's own 'About Us' page to verify its neutrality.",
      "You judge trustworthiness strictly by whether the URL ends in '.org'.",
      "You skip checking authors whenever the webpage features clean graphic design."
    ],
    hint: "Leave the page briefly to verify the page.",
    tags: ["lateral-reading", "sift", "credibility"]
  },
  {
    id: "exp-g9-his-003",
    grade: "9",
    topic: "Visual Analysis (OPTIC)",
    domain: "History",
    constellation: "Text Decoder",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 3,
    bossDamageType: "Crit",
    source: {
      institution: "Library of Congress",
      framework: "OPTIC Visual Protocol",
      title: "Analyzing Political Cartoons"
    },
    prompt: "When analyzing a historical engraving or cartoon with OPTIC, what does 'I' (Interrelationships) examine?",
    answer: "How visual elements interact—such as size, posture, and who looks dominant or boxed-in.",
    distractors: [
      "Only the exact dictionary definition of words printed inside the image's title.",
      "Whether the original printing press used colored ink or monochrome black ink.",
      "The personal biography of the modern museum curator archiving the artwork."
    ],
    hint: "Examine the relationships *between* symbols inside the frame.",
    tags: ["optic", "visual-analysis", "primary-sources"]
  },
  {
    id: "exp-g9-his-004",
    grade: "9",
    topic: "Silver Trade & Early Globalization",
    domain: "History",
    constellation: "Visual Navigator",
    sourceType: "geo_zone",
    region: "Latin America",
    difficulty: 3,
    bossDamageType: "Shield Break",
    source: {
      institution: "OER Project / World History",
      framework: "Early Modern Web",
      title: "Potosí Silver & Manila Galleons"
    },
    prompt: "How did silver mined in Potosí (Andes) link the Americas, Europe, and Ming China in the late 1500s?",
    answer: "Manila galleons and Atlantic fleets carried silver to buy Chinese silk and porcelain.",
    distractors: [
      "Andean silver circulated strictly within coastal towns along the Pacific Ocean.",
      "Ming China outlawed all foreign silver imports throughout the sixteenth century.",
      "European states dumped silver coins because they preferred bartering grain."
    ],
    hint: "Follow the global demand for silver taxes in Ming China.",
    tags: ["potosi", "manila-galleons", "silver-trade", "globalization"]
  },
  {
    id: "exp-g9-his-005",
    grade: "9",
    topic: "Enlightenment & Atlantic Revolutions",
    domain: "History",
    constellation: "Civic Organizer",
    sourceType: "study_deck",
    region: "Caribbean",
    difficulty: 3,
    bossDamageType: "Crit",
    source: {
      institution: "Brown University Choices Program",
      framework: "Age of Revolutions",
      title: "Haitian Revolution (1791–1804)"
    },
    prompt: "What made the Haitian Revolution (1791–1804) uniquely transformative among the Atlantic Revolutions?",
    answer: "Enslaved people overthrew colonial rule and slavery to create an independent republic.",
    distractors: [
      "Plantation owners preserved slavery by signing a peaceful trade deal with France.",
      "European monarchs restored direct feudal estates throughout Saint-Domingue.",
      "British naval treaties prevented Haiti from declaring independence until 1900."
    ],
    hint: "Compare who claimed Enlightenment rights in Haiti versus the U.S. or France.",
    tags: ["haitian-revolution", "enlightenment", "atlantic-revolutions"]
  },
  {
    id: "exp-g9-thk-001",
    grade: "9",
    topic: "Inquiry & Multiple Perspectives",
    domain: "History",
    constellation: "Curious Inquirer",
    sourceType: "project_zero",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Counter",
    source: {
      institution: "Harvard Project Zero",
      framework: "Visible Thinking Routines",
      title: "Circle of Viewpoints"
    },
    prompt: "What is the main goal of Harvard Project Zero's 'Circle of Viewpoints' routine during historical inquiry?",
    answer: "To examine how different stakeholders experience the same event based on their position.",
    distractors: [
      "To force every student in the seminar to agree on one single consensus opinion.",
      "To memorize key dates in chronological order without analyzing human motives.",
      "To rank historical empires strictly by total square miles of territory held."
    ],
    hint: "Step inside distinct roles before judging an event.",
    tags: ["project-zero", "circle-of-viewpoints", "perspective-taking"]
  },
  {
    id: "exp-g9-civ-001",
    grade: "9",
    topic: "Debate & Logical Fallacies",
    domain: "Civics",
    constellation: "Clear Communicator",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Counter",
    source: {
      institution: "VCS Skills Hub",
      framework: "Academic Debate",
      title: "Straw Man & Ad Hominem"
    },
    prompt: "Which statement demonstrates a 'straw man' fallacy during a classroom debate?",
    answer: "Distorting an opponent's narrow proposal into an extreme claim that is easy to mock.",
    distractors: [
      "Quoting a peer-reviewed economic study to challenge a policy's projected cost.",
      "Asking a clarifying question about what data supports a speaker's claim.",
      "Conceding a minor point before presenting stronger counter-evidence."
    ],
    hint: "Think about replacing the real argument with a weaker dummy target.",
    tags: ["fallacies", "straw-man", "debate"]
  },

  // =========================================================================
  // GRADES 11/12 — Constitutional Law, U.S. History, Fiscal Policy & Historiography
  // =========================================================================
  {
    id: "exp-g12-war-001",
    grade: "12",
    topic: "Constitutional War Powers & Federal Checks",
    domain: "Civics",
    constellation: "Curious Inquirer",
    sourceType: "study_deck",
    region: "North America",
    difficulty: 3,
    bossDamageType: "Crit",
    source: {
      institution: "National Archives / U.S. Constitution",
      framework: "C3 D2.Civ.4.9-12 · NSCG.III.A",
      title: "War Powers Resolution (1973) & Article I/II Separation"
    },
    prompt: "Why did Congress pass the War Powers Resolution of 1973 over a presidential veto?",
    answer: "To reassert constitutional legislative checks by requiring presidents to notify Congress and seek authorization for prolonged deployments.",
    distractors: [
      "To transfer the power to declare war permanently from Congress to state governors.",
      "To abolish the Commander in Chief clause of Article II of the U.S. Constitution.",
      "To prevent federal courts from reviewing any First Amendment cases during peacetime."
    ],
    hint: "Focus on checks and balances between Article I (Congress) and Article II (President).",
    tags: ["constitutional-law", "war-powers", "separation-of-powers"]
  },
  {
    id: "exp-g12-war-002",
    grade: "12",
    topic: "U.S. History & Fiscal Accountability",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "core_skill",
    region: "North America",
    difficulty: 3,
    bossDamageType: "Shield Break",
    source: {
      institution: "Library of Congress / Primary Sources",
      framework: "C3 D2.Eco.12.9-12 · NCHS.US.8",
      title: "Interwar Neutrality & Federal Contracting Oversight (1930s)"
    },
    prompt: "Why did the 1934–1936 Nye Committee hearings in the U.S. Senate investigate private defense contractors and international loans from World War I?",
    answer: "Senators examined whether private financial incentives and arms profits influenced American foreign-policy neutrality.",
    distractors: [
      "Senators sought to privatize the U.S. Treasury and eliminate federal taxation.",
      "Only agrarian republics ever regulated interstate defense manufacturing.",
      "Industrial manufacturers universally opposed government auditing committees."
    ],
    hint: "Consider how Congressional oversight investigates economic incentives behind foreign policy.",
    tags: ["us-history", "congressional-oversight", "economics", "primary-sources"]
  },
  {
    id: "exp-g12-war-003",
    grade: "12",
    topic: "Historical Evidence & Long-Term Reconstruction Analysis",
    domain: "Historiography",
    constellation: "Text Decoder",
    sourceType: "study_deck",
    region: "Global",
    difficulty: 3,
    bossDamageType: "Counter",
    source: {
      institution: "National Archives / C3 Inquiry Arc",
      framework: "C3 D2.His.14.9-12 · NCHS.HT.3",
      title: "Multi-Decade Continuity & Change in Post-Conflict Societies"
    },
    prompt: "Why do historians evaluating major historical conflicts track long-term fiscal debt, displaced populations, and infrastructure rebuilding alongside treaty dates?",
    answer: "Displacement, damaged infrastructure, and long-term fiscal obligations shape civic institutions decades after treaties are signed.",
    distractors: [
      "Treaty dates are legally excluded from international historical archives.",
      "Infrastructure repairs are funded automatically by opposing military treaties.",
      "Economic and demographic effects disappear immediately the morning a treaty is signed."
    ],
    hint: "Think about historical causation and continuity beyond a single treaty date.",
    tags: ["historiography", "causation", "reconstruction"]
  },
  {
    id: "exp-g12-us-001",
    grade: "12",
    topic: "Early U.S. History & Sovereignty",
    domain: "History",
    constellation: "Visual Navigator",
    sourceType: "geo_zone",
    region: "North America",
    difficulty: 3,
    bossDamageType: "Shield Break",
    source: {
      institution: "National Archives / DocsTeach",
      framework: "Primary Source Corroboration",
      title: "Early U.S. Treaties & Boundary Maps"
    },
    prompt: "When reading Early U.S. treaties and boundary maps, why must historians cross-check them with Indigenous records?",
    answer: "Maps often reflected competing ideas of sovereignty and land stewardship, obscuring dispossession.",
    distractors: [
      "Colonial surveyors used identical borders across every draft without revisions.",
      "Indigenous nations lacked diplomatic traditions or preserved historical accounts.",
      "Territorial boundaries in the 1700s were rarely contested by European settlers."
    ],
    hint: "Ask whose perspective is treated as neutral on an official map.",
    tags: ["early-us-history", "sovereignty", "spatial-bias", "treaties"]
  },
  {
    id: "exp-g12-us-002",
    grade: "12",
    topic: "Early U.S. History & Primary Sources",
    domain: "Civics",
    constellation: "Clear Communicator",
    sourceType: "core_skill",
    region: "North America",
    difficulty: 3,
    bossDamageType: "Counter",
    source: {
      institution: "National Archives",
      framework: "Constitutional Debates",
      title: "Federalist vs. Anti-Federalist Arguments"
    },
    prompt: "What was the central concern voiced by Anti-Federalists opposing ratification of the 1787 U.S. Constitution?",
    answer: "A strong central government lacked explicit protections for individual liberties and state power.",
    distractors: [
      "The document gave state legislatures complete veto power over federal treaties.",
      "The proposed president lacked authority to command military forces during crises.",
      "The Constitution mandated direct popular voting on every federal tax bill."
    ],
    hint: "Their pressure directly led to the Bill of Rights.",
    tags: ["early-us-history", "anti-federalists", "constitution"]
  },
  {
    id: "exp-g12-chi-001",
    grade: "12",
    topic: "Academic Writing & Chicago Style",
    domain: "Writing",
    constellation: "Evidence Builder",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 2,
    bossDamageType: "Crit",
    source: {
      institution: "Chicago Manual of Style",
      framework: "Notes & Bibliography",
      title: "Superscript Footnote Placement"
    },
    prompt: "According to Chicago Style footnote formatting rules, where should the superscript number be placed?",
    answer: "Immediately AFTER the ending period or closing quotation mark.",
    distractors: [
      "Immediately BEFORE the period inside the final word of the sentence.",
      "At the very beginning of the sentence before the opening capital letter.",
      "Inside parentheses placed directly after the borrowed author's first name."
    ],
    hint: "Check the example: ...by 1150 CE.¹",
    tags: ["chicago-format", "footnotes", "citations"]
  },
  {
    id: "exp-g12-med-001",
    grade: "12",
    topic: "Media Systems & Bias",
    domain: "Media Literacy",
    constellation: "Visual Navigator",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 3,
    bossDamageType: "Counter",
    source: {
      institution: "News Literacy Project",
      framework: "Structural Media Analysis",
      title: "Framing & Agenda Setting"
    },
    prompt: "In media literacy, what does 'framing' refer to when a news outlet reports on a major event?",
    answer: "Selecting which facts, angles, and language to highlight to shape how audiences interpret it.",
    distractors: [
      "Choosing the physical screen resolution for publishing photographs online.",
      "Translating foreign headlines directly into English without editing syntax.",
      "Printing exact stock-market ticker numbers beneath every front-page article."
    ],
    hint: "Two outlets can report the same true facts with very different emphasis.",
    tags: ["media-literacy", "framing", "news-analysis"]
  },
  {
    id: "exp-g12-thk-001",
    grade: "12",
    topic: "Historiography & Systems Thinking",
    domain: "Historiography",
    constellation: "Curious Inquirer",
    sourceType: "project_zero",
    region: "Global",
    difficulty: 3,
    bossDamageType: "Shield Break",
    source: {
      institution: "Harvard Project Zero",
      framework: "Agency by Design",
      title: "Parts, Purposes, Complexities"
    },
    prompt: "When applying 'Parts, Purposes, Complexities' to a historical system, what does 'Complexities' push you to ask?",
    answer: "How parts interact unpredictably, create trade-offs, or produce unintended consequences.",
    distractors: [
      "Which single year in the timeline contains the most memorable battle date.",
      "How to condense the entire system down to one simple dictionary definition.",
      "Which historical figure looks most heroic inside contemporary museum portraits."
    ],
    hint: "Look beyond listing components to how the system strains and shifts.",
    tags: ["project-zero", "systems-thinking", "historiography"]
  },
  {
    id: "exp-g12-wri-001",
    grade: "12",
    topic: "Historiography & Argument",
    domain: "Writing",
    constellation: "Clear Communicator",
    sourceType: "core_skill",
    region: "Global",
    difficulty: 3,
    bossDamageType: "Crit",
    source: {
      institution: "NCSS C3 Framework (D4.2)",
      framework: "Historical Argumentation",
      title: "Counterclaims & Rebuttal"
    },
    prompt: "Why does acknowledging and answering a strong counterclaim make a historical thesis MORE persuasive?",
    answer: "It shows you weighed competing evidence honestly instead of cherry-picking facts.",
    distractors: [
      "It proves that your original thesis statement contained no verifiable evidence.",
      "It lets you avoid citing primary sources in the body paragraphs that follow.",
      "It guarantees that opposing historians will never disagree with your conclusion."
    ],
    hint: "Strong arguments steel-man the best objection before answering it.",
    tags: ["counterclaim", "argumentation", "historiography"]
  }
];

// =========================================================================
// DETERMINISTIC SORTED INDICES (By Grade → Topic)
// =========================================================================

export const BY_GRADE = EXPANSION_QUESTIONS.reduce((acc, item) => {
  if (!acc[item.grade]) acc[item.grade] = [];
  acc[item.grade].push(item);
  return acc;
}, {});

export const BY_TOPIC = EXPANSION_QUESTIONS.reduce((acc, item) => {
  if (!acc[item.topic]) acc[item.topic] = [];
  acc[item.topic].push(item);
  return acc;
}, {});

export const BY_GRADE_AND_TOPIC = EXPANSION_QUESTIONS.reduce((acc, item) => {
  if (!acc[item.grade]) acc[item.grade] = {};
  if (!acc[item.grade][item.topic]) acc[item.grade][item.topic] = [];
  acc[item.grade][item.topic].push(item);
  return acc;
}, {});

export function getSortedBank({ grade = null, topic = null, region = null, domain = null } = {}) {
  return EXPANSION_QUESTIONS.filter((q) => {
    if (grade && q.grade !== String(grade)) return false;
    if (topic && q.topic.toLowerCase() !== topic.toLowerCase()) return false;
    if (region && q.region.toLowerCase() !== region.toLowerCase()) return false;
    if (domain && q.domain.toLowerCase() !== domain.toLowerCase()) return false;
    return true;
  });
}

// =========================================================================
// POLYMORPHIC MODE ADAPTERS (One Question Bank → Every Game Mode)
// =========================================================================

export function asQuickCheck(item) {
  const options = [item.answer, ...item.distractors].sort(() => Math.random() - 0.5);
  return {
    id: item.id,
    mode: "quick_check",
    prompt: item.prompt,
    options,
    correctIndex: options.indexOf(item.answer),
    hint: item.hint,
    source: item.source,
    meta: {
      grade: item.grade,
      topic: item.topic,
      domain: item.domain,
      region: item.region,
      constellation: item.constellation,
      tags: item.tags
    }
  };
}

export function asRapidFireTriage(item) {
  const randomDistractor = item.distractors[Math.floor(Math.random() * item.distractors.length)];
  const options = [item.answer, randomDistractor].sort(() => Math.random() - 0.5);
  return {
    id: item.id,
    mode: "rapid_fire",
    prompt: item.prompt,
    options,
    correctIndex: options.indexOf(item.answer),
    bossDamageType: item.bossDamageType,
    meta: { grade: item.grade, topic: item.topic, difficulty: item.difficulty }
  };
}

export function asFlashcard(item) {
  return {
    id: item.id,
    mode: "flashcard",
    front: item.prompt,
    back: item.answer,
    hint: item.hint,
    source: item.source,
    meta: { grade: item.grade, topic: item.topic, tags: item.tags }
  };
}

export function asBossPhase(item) {
  return {
    ...asQuickCheck(item),
    mode: "boss_battle",
    damageType: item.bossDamageType,
    region: item.region
  };
}

export function getGeoLinkedItems(region = null) {
  return EXPANSION_QUESTIONS.filter((q) => {
    const isGeo =
      q.sourceType === "geo_zone" ||
      q.tags.includes("spatial-bias") ||
      q.tags.includes("trade-networks");
    if (!region) return isGeo;
    return isGeo && q.region.toLowerCase() === region.toLowerCase();
  });
}

// =========================================================================
// INTEGRITY & REGRESSION VERIFICATION
// =========================================================================

export function verifyExpansionIntegrity() {
  const ids = new Set(EXPANSION_QUESTIONS.map((q) => q.id));
  const missingSource = EXPANSION_QUESTIONS.filter((q) => !q.source || !q.source.institution);
  const badDistractors = EXPANSION_QUESTIONS.filter((q) => !Array.isArray(q.distractors) || q.distractors.length !== 3);
  const ok =
    ids.size === EXPANSION_QUESTIONS.length &&
    EXPANSION_QUESTIONS.length >= CURRICULUM_EXPANSION_META.itemCount &&
    missingSource.length === 0 &&
    badDistractors.length === 0;

  return {
    ok,
    expectedMin: CURRICULUM_EXPANSION_META.itemCount,
    actualCount: EXPANSION_QUESTIONS.length,
    uniqueIds: ids.size,
    missingSourceCount: missingSource.length,
    badDistractorCount: badDistractors.length,
    byGradeCounts: Object.fromEntries(
      Object.entries(BY_GRADE).map(([g, list]) => [g, list.length])
    )
  };
}
