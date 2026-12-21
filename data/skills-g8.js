/* ==========================================================================
   VCS SKILLS DATA — GRADE 8 (18 Skills · 6 Constellations · 54 Quick Checks)
   World History to 1500 — EMPIRES, Trade, Civics & Geography.
   Heavy Critical Thinking & Logical Fallacy training (>=45%) across ALL 4 domains.
   ========================================================================== */
window.VCS_SKILLS_G8 = {
  gradeArea: {
    id: "8",
    label: "Grade 8",
    shortLabel: "Grade 8",
    focus: "World History to 1500 & Inquiry: EMPIRES Lens, Primary Source Corroboration, Artifacts, C-E-A-B-E-A-S, Chicago II, Causation & Core Logical Fallacies."
  },
  constellations: [
    { id: "c8-source-detective", name: "Source Detective", gradeGroup: "8", skills: ["g8-r-soapstone", "g8-r-artifacts", "g8-r-compare-sources"] },
    { id: "c8-empires-analyst", name: "EMPIRES Analyst", gradeGroup: "8", skills: ["g8-r-historical-lens", "g8-w-empires-lens", "g8-t-friction-flow"] },
    { id: "c8-evidence-architect", name: "Evidence Architect", gradeGroup: "8", skills: ["g8-w-evidence", "g8-w-chicago-cite", "g8-w-paraphrase"] },
    { id: "c8-essay-craft", name: "Essay Craft", gradeGroup: "8", skills: ["g8-r-thesis", "g8-w-5para-inf-pers", "g8-w-ceabeas"] },
    { id: "c8-logic-guardian", name: "Logic Guardian", gradeGroup: "8", skills: ["g8-r-corroborate", "g8-t-fallacies-1", "g8-t-cause-turning"] },
    { id: "c8-seminar-scholar", name: "Seminar Scholar", gradeGroup: "8", skills: ["g8-t-socratic", "g8-t-cornell", "g8-t-csq-cov"] }
  ],
  skills: [
    /* ===================== READING (6) ===================== */
    {
      id: "g8-r-thesis",
      gradeGroup: "8",
      domain: "reading",
      ssDomain: "history",
      constellationId: "c8-essay-craft",
      tag: "Finding a Thesis",
      title: "Locating & Testing an Author's Thesis",
      summary: "Identify the central debatable argument in speeches, articles, and historical essays.",
      steps: [
        "Scan the end of the introduction and the conclusion first—authors usually anchor their central claim there.",
        "Spot argument cues: argues that, therefore, reveals, although X, Y because Z.",
        "Run the Debatable Test: Could a reasonable historian argue an alternative view? If yes, it is a thesis—not background fact.",
        "Watch for hidden premises or circular claims masquerading as proof."
      ],
      template: "Author's Thesis: [Author] argues that [debatable claim] because [line of reasoning].",
      example: "Fact: 'Rome built 50,000 miles of paved roads.' Thesis: 'Roman roads held the empire together more reliably than legions by speeding tax collection, law, and trade.'",
      tip: "When a thesis is implied across sections, synthesize the main claims of each body section into one arguable sentence.",
      reaction: "{pet} tested that claim and saw right away why it is genuinely debatable!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: true,
          q: "Which sentence passes the Debatable Test as a true historical THESIS rather than a background fact or circular claim?",
          choices: [
            "Roman roads stabilized imperial power more reliably than legions by accelerating trade, law, and tax collection.",
            "Roman engineers constructed more than fifty thousand miles of stone highways across the Mediterranean world.",
            "Roman governance remained remarkably successful during the Pax Romana because its rulers governed so effectively.",
            "This essay will examine Roman highways, frontier garrisons, and maritime grain shipments in the second century."
          ],
          answer: 0,
          hint: "Reject bare facts, announcement sentences, and circular phrasing ('successful because they governed effectively').",
          explain: "A strong thesis stakes an arguable position backed by clear reasoning—avoiding facts and circular reasoning."
        },
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "An op-ed claims, 'Either the city council bans electric scooters completely, or sidewalks will become total war zones.' Your partner highlights that sentence as a well-reasoned thesis.",
          q: "What critical flaw hides inside that op-ed's thesis?",
          choices: [
            "It relies on a False Dilemma that ignores middle paths like speed limits or bike lanes.",
            "It fails the thesis test because civic essays should never mention transportation or safety.",
            "It is only a background fact because city councils really do vote on sidewalk ordinances.",
            "It cannot be an author's thesis because it appears near the conclusion instead of line one."
          ],
          answer: 0,
          hint: "Notice the 'Either X or disaster Y' framing—does it erase realistic middle-ground policies?",
          explain: "Spotting a False Dilemma inside an author's thesis helps you critique weak logic before accepting the claim."
        },
        {
          type: "tap-the-error",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Tap the part of this student's thesis analysis that confuses an announcement with a real argument.",
          segments: [
            "The historian opens with Song Dynasty iron output,",
            "identifies the thesis as 'This paper explores paper money and coal,'",
            "and checks how each body paragraph",
            "supplies evidence linking cheaper energy to trade growth."
          ],
          errorIndex: 1,
          hint: "Look for a sentence that only announces a topic instead of making a debatable claim.",
          explain: "'This paper explores...' is a topic announcement—not a thesis making a provable, arguable claim."
        }
      ]
    },
    {
      id: "g8-r-soapstone",
      gradeGroup: "8",
      domain: "reading",
      ssDomain: "history",
      constellationId: "c8-source-detective",
      tag: "Primary Sources",
      title: "Sourcing Primary Documents (SOAPSTone)",
      summary: "Investigate Speaker, Occasion, Audience, Purpose, Subject, and Tone before trusting a source.",
      steps: [
        "Read the source attribution line BEFORE paragraph one so context shapes how you read.",
        "S/O/A: Identify the Speaker's stake, the Occasion (date/crisis), and the intended Audience (private diary vs. royal court).",
        "P/S/Tone: Determine the Purpose (what action or belief the author wants) and how Tone reveals bias or emotion."
      ],
      template: "Because [Speaker] addressed [Audience] during [Occasion] to [Purpose], the document emphasizes [X] while downplaying [Y].",
      example: "A Tang Dynasty court chronicle written for the emperor praises border order while downplaying frontier soldier mutinies.",
      tip: "Never dismiss a biased source as 'useless'—a speaker's bias is itself valuable historical evidence of what they wanted!",
      reaction: "{pet} checked the attribution line first—you caught the speaker's real motive!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "You read a 1325 traveler's account praising Mansa Musa's court generosity alongside a merchant's private letter complaining about falling gold prices in Cairo. A classmate says, 'The merchant is biased, so throw his letter out.'",
          q: "Using SOAPSTone, why is dismissing the merchant's letter a reasoning mistake?",
          choices: [
            "A biased source still reveals real economic stakes—here, how Mali's gold surge affected Cairo markets.",
            "Private letters written by medieval merchants never contain any exaggeration or personal self-interest.",
            "Public travel chronicles written for kings are always more objective than private business records.",
            "Historians only keep documents whose authors openly announce they feel neutral about money."
          ],
          answer: 0,
          hint: "Remember: bias tells historians WHAT mattered to a specific audience and stake—it doesn't make a source worthless.",
          explain: "SOAPSTone turns perspective into evidence: the merchant's complaint corroborates Mali's massive gold spending in Cairo."
        },
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Match each sourcing clue from a 1215 Magna Carta excerpt to the correct SOAPSTone element.",
          categories: ["Speaker", "Occasion", "Purpose"],
          items: [
            { text: "Rebellious English barons holding feudal lands and private armies.", category: "Speaker" },
            { text: "Signed at Runnymede after costly failed wars and steep royal taxes.", category: "Occasion" },
            { text: "Force King John to accept legal limits on arbitrary taxation and arrests.", category: "Purpose" }
          ],
          hint: "Speaker = who created it; Occasion = the triggering moment; Purpose = what concrete outcome they wanted.",
          explain: "Mapping Speaker, Occasion, and Purpose exposes the real power struggle behind legal charters."
        },
        {
          type: "mcq",
          ssDomain: "geography",
          criticalThinking: true,
          q: "A 14th-century Venetian mapmaker draws Mediterranean ports with huge ornate flags while leaving inland African kingdoms blank. What does Audience + Purpose explain?",
          choices: [
            "The map served coastal maritime traders seeking port taxes rather than inland geographic completeness.",
            "Inland African kingdoms had no major cities, caravan roads, or universities during the 1300s.",
            "Venetian cartographers lacked enough parchment paper to draw inland rivers or mountain chains.",
            "Mediterranean sailors believed oceans surrounded every continent without any interior farmland."
          ],
          answer: 0,
          hint: "Connect who paid for the map (maritime merchants) to what details the creator chose to emphasize or omit.",
          explain: "Checking Audience and Purpose shows why omissions reflect a creator's priorities rather than historical absence."
        }
      ]
    },
    {
      id: "g8-r-historical-lens",
      gradeGroup: "8",
      domain: "reading",
      ssDomain: "history",
      constellationId: "c8-empires-analyst",
      tag: "Critical Lens",
      title: "Critical Lens: Historical & Contextual Lens",
      summary: "Analyze how an era's real laws, technologies, and crises shaped what a text assumes and argues.",
      steps: [
        "Pin down TWO dates: when the event/story is SET versus when the author actually WROTE it.",
        "Map the era's dominant pressures: trade routes, plagues, belief systems, laws, or political rivalries.",
        "Avoid 'presentism' (assuming ancient people shared modern technology or norms) while still evaluating harm honestly."
      ],
      template: "Through a historical lens, [detail] reflects [era's crisis/norm] by showing how people navigated [real constraint].",
      example: "Reading 14th-century plague ordinances alongside medieval medical beliefs explains why towns quarantined ships for 40 days ('quaranta giorni') even before germ theory existed.",
      tip: "Context turns confusing ancient choices into understandable human responses to real constraints.",
      reaction: "{pet} checked both dates—historical context unlocked the whole document!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: true,
          q: "When reading Arthur Miller's *The Crucible* (written in 1953 about the 1692 Salem trials), why must you examine BOTH dates?",
          choices: [
            "Comparing 1692 Puritan fears with 1953 McCarthy hearings reveals how the play critiques modern panic.",
            "Both 1692 and 1953 had identical colonial laws, courtroom rules, and local town governments.",
            "Checking two dates proves the playwright invented the Salem trials entirely from scratch.",
            "Historical lenses ignore the author's own era so readers focus purely on seventeenth-century costumes."
          ],
          answer: 0,
          hint: "Authors always write from inside their own era's tensions, even when choosing a distant setting.",
          explain: "Holding setting date and writing date together reveals layered meaning—like 1950s loyalty hearings echoed through 1692 Salem."
        },
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "A student reads a 1351 English law capping peasant wages after the Black Death and writes, 'Medieval landlords were just uniquely greedy compared to every other century.'",
          q: "How does a Historical & Contextual Lens sharpen that oversimplified claim?",
          choices: [
            "Link the law to severe post-plague labor shortages that threatened feudal elites' economic control.",
            "Conclude that the wage cap had no connection to population loss from the Black Death.",
            "Argue that medieval peasants happily supported lower wages to keep village bread prices stable.",
            "Ignore economic pressures entirely and focus only on King Edward III's personal personality traits."
          ],
          answer: 0,
          hint: "Place the law inside its real 1351 economic shock—when a third of Europe's workers had just died.",
          explain: "Contextualizing the 1351 wage law inside post-plague labor scarcity explains the structural power clash behind it."
        },
        {
          type: "tap-the-error",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Tap the part of this analysis that falls into 'presentism' (judging the past as if modern tools existed).",
          segments: [
            "In 1275, Mongol postal stations relied on relay horses",
            "spaced roughly twenty-five miles apart across Eurasia.",
            "Rulers foolishly refused to send encrypted telegraph alerts",
            "even though riders could still cross vast regions in days."
          ],
          errorIndex: 2,
          hint: "Check which technology did not exist anywhere in the world in 1275.",
          explain: "Historical context respects what technologies and knowledge actually existed in that era—telegraphs came 550+ years later."
        }
      ]
    },
    {
      id: "g8-r-corroborate",
      gradeGroup: "8",
      domain: "reading",
      ssDomain: "civics",
      constellationId: "c8-logic-guardian",
      tag: "Source Verification",
      title: "Corroboration & Lateral Reading",
      summary: "Verify bold claims by cross-checking independent accounts and opening outside tabs immediately.",
      steps: [
        "Corroborate (History): Place 2–3 accounts side-by-side—track agreement, contradiction, and who had an incentive to spin.",
        "Lateral Reading (Online): Leave an unfamiliar site immediately—open a new tab to check who funds it and what independent reporters say.",
        "Spot cherry-picked evidence: Watch when a post quotes one dramatic outlier while hiding broader independent data."
      ],
      template: "Source A's claim grows stronger/weaker because independent Source B [confirms/contradicts] [specific evidence].",
      example: "A slick 'Clean Fuel Institute' graph loses credibility when lateral reading shows oil-lobby funding and independent EPA data contradicts its cropped timeline.",
      tip: "Professional fact-checkers spend LESS time staring at a sleek 'About Us' page and MORE time verifying it in a new tab.",
      reaction: "{pet} opened a second tab right with you—lateral reading caught that funded bias!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "A polished website called 'Civic Energy Watch' claims rooftop solar causes blackouts, citing one winter storm in 2021. Its 'About Us' page calls the group 'nonpartisan.'",
          q: "What is the sharpest Lateral Reading move before citing this website?",
          choices: [
            "Open a new tab to check who funds 'Civic Energy Watch' and compare independent grid-reliability reports.",
            "Read the site's own 'About Us' page more closely to verify whether its mission sounds fair.",
            "Trust the claim if the webpage uses a .org domain name and clean academic-looking charts.",
            "Copy the 2021 storm example anyway since citing at least one real event proves the trend."
          ],
          answer: 0,
          hint: "Remember: anyone can register a .org domain or call themselves 'nonpartisan'—check outside independent sources!",
          explain: "Lateral reading uncovers hidden funding and cherry-picked outliers by checking independent experts in a fresh tab."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: true,
          q: "Two chroniclers describe a 1258 siege differently: a royal court poet claims 'zero civilian harm,' while a local physician's diary and tax rolls show empty neighborhoods. What does corroboration tell you?",
          choices: [
            "Independent medical and tax records outweigh a court poet who had a clear incentive to flatter rulers.",
            "Because the sources disagree, historians must treat both accounts as equally reliable fifty-fifty guesses.",
            "The court poet is more trustworthy because official palace writers held higher social rank than doctors.",
            "Tax rolls are irrelevant to military history because they only track money rather than battles."
          ],
          answer: 0,
          hint: "Weigh speaker incentives and notice when two independent types of records (medical + tax) align.",
          explain: "Corroborating independent records (a diary plus tax rolls) exposes spin in an official palace account."
        },
        {
          type: "tap-the-error",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Tap the part of this student's research check that fails Lateral Reading.",
          segments: [
            "To verify the viral crime-rate chart,",
            "I checked the organization's own homepage bio,",
            "saw that they described themselves as '100% objective,'",
            "and stopped checking outside sources."
          ],
          errorIndex: 3,
          hint: "Where does the student trust a site's self-description instead of checking independent outside evidence?",
          explain: "Never stop at a site's self-description; lateral reading requires leaving the page to check independent verification."
        }
      ]
    },
    {
      id: "g8-r-artifacts",
      gradeGroup: "8",
      domain: "reading",
      ssDomain: "economics",
      constellationId: "c8-source-detective",
      tag: "Material Culture",
      title: "Reading Artifacts & Material Culture",
      summary: "Infer trade networks, daily labor, social hierarchy, and beliefs directly from physical objects.",
      steps: [
        "Material & Origin: What is the object made of (clay, bronze, lapis, silk), and did those raw materials come locally or via long-distance trade?",
        "Craft & Function: How much skill or labor did it require, and who could afford to own or use it?",
        "Symbol & Caution: What beliefs or status do decorations suggest—and avoid jumping to huge claims from a single object without corroboration."
      ],
      template: "Because this artifact uses [material/craft] found in [location], it suggests [economic/cultural inference], though historians still need [corroboration].",
      example: "Chinese celadon porcelain shards excavated in 13th-century Kilwa (East Africa) prove vibrant Indian Ocean monsoon trade linked East African ports to East Asia.",
      tip: "Non-written artifacts recover everyday people's lives—especially groups who left few written scrolls!",
      reaction: "{pet} studied those trade shards—material culture speaks where written records stay silent!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "Archaeologists uncover blue lapis lazuli beads mined only in Afghanistan inside a 2500 BCE royal tomb in southern Mesopotamia (Iraq), alongside standard clay bowls in nearby workers' homes.",
          q: "Which inference is best supported by this material-culture evidence?",
          choices: [
            "Long-distance trade linked Afghanistan to Mesopotamia, and luxury imports marked elite social rank.",
            "Every ordinary household in southern Mesopotamia mined lapis lazuli locally for everyday cooking bowls.",
            "Mesopotamian kings conquered Afghanistan militarily because luxury beads only travel through war.",
            "Written tablets are unnecessary because a single necklace reveals all Mesopotamian religious laws."
          ],
          answer: 0,
          hint: "Notice both where the stone came from (long-distance origin) and who owned it (royal tomb vs. worker clay).",
          explain: "Comparing distant raw materials with burial context reveals long-distance trade networks and class stratification without overclaiming."
        },
        {
          type: "mcq",
          ssDomain: "geography",
          criticalThinking: true,
          q: "An archaeologist finds one Viking silver coin in a coastal Maine dig site. A blog headline declares: 'Vikings Built a Permanent Empire Across New England!' What reasoning flaw is that headline making?",
          choices: [
            "Hasty Generalization—stretching one portable trade coin into proof of a massive permanent empire.",
            "Ad Hominem—attacking the archaeologist's university credentials instead of examining the coin.",
            "False Authority—relying on maritime historians to date a metal artifact from the eleventh century.",
            "Tu Quoque—accusing other European explorers of exaggerating their own coastal trade maps."
          ],
          answer: 0,
          hint: "Can a single easily traded coin pass through Indigenous trade networks without Viking cities ever existing there?",
          explain: "Jumping from one portable artifact to 'permanent empire' is a classic Hasty Generalization; coins travel far along trade networks."
        },
        {
          type: "quick-sort",
          ssDomain: "history",
          criticalThinking: false,
          q: "Match each physical clue from a medieval Swahili Coast astrolabe to the historical dimension it reveals.",
          categories: ["Technology/Navigation", "Economic Network", "Cultural Exchange"],
          items: [
            { text: "Precision brass star-sighting rings calibrated for latitude at sea.", category: "Technology/Navigation" },
            { text: "Found beside weighing scales for ivory, gold dust, and Indian cloth.", category: "Economic Network" },
            { text: "Engraved with Arabic star names used alongside East African Bantu port terms.", category: "Cultural Exchange" }
          ],
          hint: "Link tools to technical skill, scales/goods to commerce, and blended languages to cultural exchange.",
          explain: "Artifacts layer technology, commerce, and cultural blending into one concrete piece of primary evidence."
        }
      ]
    },
    {
      id: "g8-r-compare-sources",
      gradeGroup: "8",
      domain: "reading",
      ssDomain: "civics",
      constellationId: "c8-source-detective",
      tag: "Corroboration",
      title: "Comparing Two Primary Sources Side-by-Side",
      summary: "Spot exact agreements, direct contradictions, and underlying perspective gaps across paired sources.",
      steps: [
        "Source Both First: Note Speaker, Date, and Audience for Source A and Source B side-by-side.",
        "Map Overlap vs. Clash: Identify 1 concrete fact BOTH sources confirm, and 1 key point where they contradict each other.",
        "Explain the Gap: Connect the contradiction to each author's vantage point, audience, or incentive—never assume one is purely 'evil' or purely 'true.'"
      ],
      template: "Both Source A and Source B agree that [shared fact]; however, A emphasizes [X] while B stresses [Y], reflecting [perspective gap].",
      example: "Both a Han official and a frontier nomad envoy note silk tributes; the official frames them as 'imperial mercy,' while the envoy frames them as 'earned treaty payments.'",
      tip: "The exact point where two sources clash is usually your sharpest essay evidence!",
      reaction: "{pet} loved seeing both primary sources side-by-side—spotting the hinge point is elite history work!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "Source A (a Song Dynasty tax official, 1075) writes that new paper currency boosted grain markets cleanly. Source B (a provincial shopkeeper's petition, 1082) warns that counterfeiting hurt small merchants.",
          q: "Which comparative statement synthesizes Sources A and B most accurately?",
          choices: [
            "Both confirm paper money circulated widely, yet they diverge on whether daily trade stayed stable.",
            "Source A proves the shopkeeper lied, because government officials always inspect every village stall.",
            "Source B proves Song paper currency failed completely and was abandoned within two months.",
            "Neither source can be used together because one was written seven years earlier than the other."
          ],
          answer: 0,
          hint: "Name what BOTH confirm, pinpoint their exact tension, and avoid taking one side blindly.",
          explain: "Side-by-side comparison separates shared baseline facts from perspective-driven disagreements over impact."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "When two eyewitnesses of a town protest agree on the crowd's size but clash over who started the shouting, what should a careful analyst do?",
          choices: [
            "Accept the corroborated crowd size, note each witness's vantage point, and seek a third account.",
            "Average their two versions down the middle and declare both sides equally responsible automatically.",
            "Pick whichever eyewitness used more vivid emotional adjectives in their written testimony.",
            "Throw away both accounts since reliable primary sources should never contain differing perceptions."
          ],
          answer: 0,
          hint: "Separate corroborated facts from contested claims, then check vantage point and additional evidence.",
          explain: "Historians keep corroborated facts while testing disputed details against speaker angle and additional sources."
        },
        {
          type: "spot-the-fix",
          ssDomain: "geography",
          criticalThinking: false,
          q: "A student summarized two travelers' accounts of Tenochtitlan separately with no comparison. Pick the best side-by-side upgrade.",
          flawed: "Source A says Tenochtitlan had floating gardens. Source B says the markets sold cocoa and obsidian.",
          choices: [
            "While Source A highlights agricultural chinampas, Source B expands that picture by showing bustling urban markets.",
            "Source A was written by a Spanish soldier, and Source B was later recorded by an Aztec elder.",
            "Both Source A and Source B are interesting primary sources about the capital city of Tenochtitlan.",
            "Source A talks about food growing on lake islands, whereas Source B fails to mention any farming."
          ],
          answer: 0,
          hint: "Put both sources into direct conversation showing how they complement or complicate one another.",
          explain: "True side-by-side analysis connects how Source B extends, confirms, or challenges Source A."
        }
      ]
    },

    /* ===================== WRITING (6) ===================== */
    {
      id: "g8-w-evidence",
      gradeGroup: "8",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c8-evidence-architect",
      tag: "Evidence Craft",
      title: "Weaving Strong Evidence (No Quote Bombs)",
      summary: "Select vivid 3–12 word micro-quotes and blend them seamlessly into your own sentence grammar.",
      steps: [
        "Pick 'gold nugget' phrases (3–12 words) rich with imagery or specific proof instead of pasting 4-line blocks.",
        "Eliminate 'quote bombs' (quotes standing alone as separate sentences) by adding speaker/context lead-in.",
        "Immediately unpack 1–2 exact words or numbers from your micro-quote in the very next sentence."
      ],
      template: "Contextual lead-in + [Author] notes that \"[short micro-quote],\"¹ underscoring [specific insight].",
      example: "Weak: 'Trade was busy. \"Merchants arrived from forty lands.\"' → Strong: Describing Baghdad's harbor, geographer al-Ya'qubi marveled that 'merchants arrived from forty lands,'¹ revealing the Abbasid capital's global pull.",
      tip: "Read the sentence aloud—it should sound like one smooth, grammatical sentence in YOUR voice.",
      reaction: "{pet} defused that quote bomb—your micro-quote flows like a pro!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "history",
          criticalThinking: false,
          q: "Fix this 'quote bomb' dropped alone without speaker context or grammar weave.",
          flawed: "The Silk Road was dangerous. \"Sandstorms buried careless caravans within hours.\"¹ This shows travel was hard.",
          choices: [
            "Crossing the Taklamakan Desert, traveler Xuanzang warned that \"sandstorms buried careless caravans,\"¹ forcing traders to hire local guides.",
            "The Silk Road was dangerous because \"sandstorms buried careless caravans within hours,\"¹ and also camels carried heavy packs.",
            "\"Sandstorms buried careless caravans within hours,\"¹ wrote a famous traveler who walked across Central Asia to India.",
            "Travel was very hard along the Silk Road, as proven by the long paragraph about desert storms on page fourteen.¹"
          ],
          answer: 0,
          hint: "Look for speaker context, a crisp micro-quote woven grammatically into your sentence, and immediate analytical payoff.",
          explain: "Giving brief speaker context and blending a crisp phrase directly into your grammar eliminates quote bombs."
        },
        {
          type: "tap-the-error",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Tap the part of this paragraph that creates a dropped quote bomb.",
          segments: [
            "Athenian assembly rules encouraged citizen speech.",
            "\"Any male citizen may step forward to address the crowd.\"¹",
            "Yet enslaved workers and women remained legally excluded,",
            "exposing the sharp boundaries of ancient democracy."
          ],
          errorIndex: 1,
          hint: "Find the sentence that consists ONLY of a freestanding quote with zero lead-in.",
          explain: "A quote standing alone with no speaker or lead-in is a quote bomb; weave it into your own sentence."
        },
        {
          type: "mcq",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Why are 3–12 word 'micro-quotes' usually stronger than pasting a 5-line block quote into a body paragraph?",
          choices: [
            "Short phrases spotlight the exact loaded words you plan to analyze while keeping your voice in charge.",
            "Teachers deduct points automatically if any quotation contains more than two punctuation marks.",
            "Micro-quotes let you remove quotation marks and skip adding Chicago footnotes at the bottom.",
            "Long quotes never contain useful historical facts or reliable economic statistics for essays."
          ],
          answer: 0,
          hint: "Think about whose argument should dominate your body paragraph—yours or the source author's?",
          explain: "Crisp micro-quotes keep your analytical voice driving the paragraph and let you unpack exact word choice."
        }
      ]
    },
    {
      id: "g8-w-5para-inf-pers",
      gradeGroup: "8",
      domain: "writing",
      ssDomain: "civics",
      constellationId: "c8-essay-craft",
      tag: "5-Paragraph Essays",
      title: "5-Paragraph Informative & Persuasive Essays",
      summary: "Structure disciplined 5-paragraph essays with clear roadmaps, skepticism checks, and synthesis closers.",
      steps: [
        "Intro (Para 1): Engaging Hook → 2–3 sentences of context/stakes → Specific Thesis naming your line of reasoning.",
        "Body Paragraphs (Paras 2–4): Topic Sentence → 2 woven pieces of evidence → Analysis → Transition. (In Persuasive essays, address a skeptic's real objection in Para 4 without straw-manning!)",
        "Conclusion (Para 5): Revisit thesis in fresh phrasing → Synthesize all 3 pillars → Bigger civic/historical takeaway (zero brand-new evidence!)."
      ],
      template: "Intro (Hook + Stakes + Thesis) → Body 1 → Body 2 → Body 3 (or Fair Counterclaim) → Synthesis Conclusion.",
      example: "Persuasive Thesis: Expanding regional rail lowers commuter emissions, connects rural towns to jobs, and reduces winter highway maintenance.",
      tip: "Never ambush your reader with brand-new statistics in Paragraph 5—all proof belongs in your body paragraphs!",
      reaction: "{pet} checked your essay blueprint—tight structure and fair counterclaim handling!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "In Body Paragraph 4 of a persuasive essay supporting later school start times, Maya writes: 'People who oppose later start times just hate letting teenagers sleep and do not care about student health.'",
          q: "Which critical thinking error weakens Maya's Paragraph 4 counterclaim?",
          choices: [
            "Straw Man—she caricatures critics instead of addressing real bus-schedule and sports-practice constraints.",
            "Post Hoc—she claims later school buses automatically caused winter snowstorms in Vermont.",
            "Bandwagon—she argues the policy must be right solely because neighboring high schools adopted it.",
            "Circular Reasoning—she forgets to include a hook or title at the top of Paragraph 1."
          ],
          answer: 0,
          hint: "Compare what real skeptics worry about (buses, after-school jobs, sports) with Maya's exaggerated version.",
          explain: "Persuasive essays earn trust by engaging skeptics' REAL constraints—never knocking down a Straw Man cartoon."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: false,
          q: "Tap the part of this 5-paragraph essay Conclusion that breaks essay-structure rules.",
          segments: [
            "Ultimately, Indian Ocean trade transformed coastal cities beyond luxury commerce.",
            "Monsoon predictability, shared credit rules, and shipbuilding craft reinforced one another.",
            "Also, a 1405 Chinese fleet carried a giraffe from Kenya to Nanjing for the first time.",
            "These exchanges remind us that oceans often connected ancient societies more than they divided them."
          ],
          errorIndex: 2,
          hint: "Spot the brand-new unintroduced piece of evidence dropped into Paragraph 5.",
          explain: "Conclusions synthesize earlier arguments and zoom out—brand-new facts belong in body paragraphs."
        },
        {
          type: "mcq",
          ssDomain: "economics",
          criticalThinking: false,
          q: "What is the key difference between a strong Informative Essay and a strong Persuasive Essay?",
          choices: [
            "Informative essays explain causes objectively; persuasive essays defend a debatable policy stance and answer skeptics.",
            "Informative essays require zero Chicago footnotes, whereas persuasive essays cite at least ten sources.",
            "Persuasive essays rely primarily on personal feelings and anecdotes instead of concrete economic evidence.",
            "Informative essays skip writing a thesis statement so the reader decides what the topic is about."
          ],
          answer: 0,
          hint: "Both rely on evidence and clear theses—think about their different goals toward the reader.",
          explain: "Both essay types require evidence and a controlling thesis, while persuasive essays also weigh stakes and counterarguments."
        }
      ]
    },
    {
      id: "g8-w-ceabeas",
      gradeGroup: "8",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c8-essay-craft",
      tag: "Comparative Writing",
      title: "Comparative Writing: VCS C-E-A-B-E-A-S Formula",
      summary: "Connect two societies directly using Vermont Commons School's signature comparative paragraph structure.",
      steps: [
        "C — Comparative Claim: Name BOTH subjects AND the shared analytical lens.",
        "E + A (Subject A): Concrete evidence + explanation showing how Subject A demonstrates the lens.",
        "B — Bridge (The Pivot): Link A directly to B ('Similarly,' 'Conversely,' 'While A relied on..., B adapted...').",
        "E + A (Subject B): Concrete evidence + explanation for Subject B.",
        "S — Synthesis ('So What?'): Zoom out to the broader pattern comparing A and B reveals."
      ],
      template: "[C] Both A & B [lens]. [E-A]+[A-A]. [B] While A..., B... [E-B]+[A-B]. [S] Comparing both reveals...",
      example: "Comparing Inca quipu knotted cords and Mesopotamian clay cuneiform via the 'record-keeping' lens bridges directly to Synthesis on how states adapt storage tools to local materials.",
      tip: "Without a real Bridge (B) and Synthesis (S), you just wrote two disconnected mini-summaries!",
      reaction: "{pet} loved that Bridge-to-Synthesis pivot—true VCS C-E-A-B-E-A-S mastery!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "history",
          criticalThinking: false,
          q: "Assign each sentence comparing Inca roads and Roman roads to the matching C-E-A-B-E-A-S component.",
          categories: ["C (Comparative Claim)", "B (Bridge Pivot)", "S (Synthesis)"],
          items: [
            { text: "Both Inca and Roman rulers built vast road networks to tighten central control.", category: "C (Comparative Claim)" },
            { text: "Whereas Roman roads prioritized wheeled supply wagons, Inca paths adapted stone stairs for llamas.", category: "B (Bridge Pivot)" },
            { text: "Together, both networks prove terrain shapes engineering even when political goals match.", category: "S (Synthesis)" }
          ],
          hint: "C names both + shared lens; B explicitly contrasts/links A to B; S zooms out to a universal takeaway.",
          explain: "The Claim sets the lens, the Bridge locks A and B in dialogue, and Synthesis states the bigger insight."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: true,
          q: "A student compared Athens and Sparta using two disconnected halves with a weak Bridge. Pick the sharpest Bridge sentence.",
          flawed: "Now I am going to talk about Sparta, which was another Greek city-state.",
          choices: [
            "Whereas Athens channeled civic loyalty through public assembly debate, Sparta enforced unity through lifelong military discipline.",
            "Sparta was located in the Peloponnese peninsula and had two hereditary kings who commanded troops.",
            "In addition, Sparta is also an important ancient Greek society that appears in our history unit.",
            "Unlike Athens, which everyone remembers fondly, Sparta was simply far stricter in almost every single way."
          ],
          answer: 0,
          hint: "A true Bridge names a specific contrast in mechanism ('Whereas A did X, B did Y') rather than announcing a topic switch.",
          explain: "A sharp analytical Bridge directly contrasts HOW each society solved the same civic challenge."
        },
        {
          type: "mcq",
          ssDomain: "geography",
          criticalThinking: false,
          q: "What happens to a comparative paragraph if you skip the final 'S' (Synthesis) sentence?",
          choices: [
            "The reader sees similarities and differences but misses the larger 'So what?' insight they reveal.",
            "The paragraph automatically becomes too short to include Chicago footnotes for either subject.",
            "You can no longer name both societies inside your opening Comparative Claim sentence.",
            "The Bridge sentence turns into an example of circular reasoning or a hasty generalization."
          ],
          answer: 0,
          hint: "Ask yourself: WHY did comparing Subject A and Subject B matter in the first place?",
          explain: "Synthesis elevates comparison from a Venn diagram list into a meaningful historical or civic insight."
        }
      ]
    },
    {
      id: "g8-w-chicago-cite",
      gradeGroup: "8",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c8-evidence-architect",
      tag: "Chicago Format",
      title: "VCS Chicago Format II: Books & Online Articles",
      summary: "Format accurate Chicago Style footnotes for books, museum pages, and online articles.",
      steps: [
        "Book Footnote: Author First Last, *Title of Book* (City: Publisher, Year), page.",
        "Online Article / Website: Author First Last, \"Article Title,\" *Website or Publication Name*, Publication Date, URL.",
        "Core Punctuation: Keep First Last (not reversed), separate elements with COMMAS, and finish with ONE period.",
        "Italics vs. Quotes: Book titles and website/publication names are *italicized*; article titles go in \"quotation marks.\""
      ],
      template: "Book: First Last, *Book Title* (City: Publisher, Year), 42.  |  Web: First Last, \"Article,\" *Site*, Date, URL.",
      example: "Eric Foner, *Give Me Liberty!* (New York: Norton, 2020), 118.  |  Jill Lepore, \"The Meaning of the Constitution,\" *The New Yorker*, October 12, 2022, https://...",
      tip: "No personal author on a trustworthy museum or archive page? Start the footnote directly with the \"Article Title\" or institution name.",
      reaction: "{pet} checked every comma and italic—publication-ready Chicago Style!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "history",
          criticalThinking: false,
          q: "Fix this improperly formatted Chicago footnote for a book.",
          flawed: "Mann, Charles C. 1491 (New York, Vintage, 2005) page 84",
          choices: [
            "Charles C. Mann, *1491* (New York: Vintage, 2005), 84.",
            "Mann, Charles C., \"1491\" (New York: Vintage, 2005), p. 84.",
            "Charles C. Mann. *1491*. New York: Vintage, 2005, 84.",
            "(Mann 2005, 84) — *1491*, New York: Vintage."
          ],
          answer: 0,
          hint: "Check all four rules: First Last, italicized book title, colon after city, commas between parts, bare page number + period.",
          explain: "Chicago book footnotes use First Last, commas, *italics* for book titles, (City: Publisher, Year), and a bare page number."
        },
        {
          type: "tap-the-error",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Tap the part of this Chicago online-article footnote that breaks formatting rules.",
          segments: [
            "Lepore, Jill,",
            "\"The Meaning of the Constitution,\"",
            "*The New Yorker*,",
            "October 12, 2022, https://newyorker.com/example."
          ],
          errorIndex: 0,
          hint: "Should a Chicago FOOTNOTE reverse the author's name ('Last, First') or write 'First Last'?",
          explain: "Footnotes always use 'First Last' (Jill Lepore); reversing to 'Last, First' belongs ONLY in a Bibliography."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "In a Chicago footnote for an online magazine article, how should the article title and publication name be styled?",
          choices: [
            "Put the \"Article Title\" in quotation marks and style the *Publication Name* in italics.",
            "Style both the *Article Title* and the *Publication Name* in italics separated by periods.",
            "Put the *Article Title* in italics and place the \"Publication Name\" inside quotation marks.",
            "Leave both titles in plain text without quotes or italics so links remain easier to copy."
          ],
          answer: 0,
          hint: "Remember the container rule: the smaller piece (article) gets \"quotes\"; the larger container (book/site/magazine) gets *italics*.",
          explain: "Smaller works inside a larger publication go in quotation marks, while the publication or book title is italicized."
        }
      ]
    },
    {
      id: "g8-w-empires-lens",
      gradeGroup: "8",
      domain: "writing",
      ssDomain: "economics",
      constellationId: "c8-empires-analyst",
      tag: "EMPIRES Framework",
      title: "Applying the EMPIRES Lens",
      summary: "Analyze ancient and medieval states systematically across Economy, Military, Politics, Innovations, Religion, and Expansion.",
      steps: [
        "Break any empire into 6 interconnected pillars: Economy (trade/taxes), Military (defense/force), Politics (law/bureaucracy), Innovations (tech/roads), Religion (belief/legitimacy), and Expansion (borders/integration).",
        "Avoid single-pillar oversimplification—show how TWO pillars reinforced or strained each other (e.g., Military Expansion straining Economy/Taxes).",
        "Use specific pillar vocabulary inside your thesis and topic sentences to stay analytically sharp."
      ],
      template: "Through the EMPIRES lens, [Empire]'s [Pillar A] directly reinforced/strained its [Pillar B], as shown by [specific evidence].",
      example: "In the Abbasid Caliphate, Innovations (paper mills and algebra) reinforced Economy and Politics by speeding tax accounting and trade contracts from Spain to Central Asia.",
      tip: "The best EMPIRES essays trace connections BETWEEN pillars—like how Innovation fueled Economy or over-Expansion broke Politics!",
      reaction: "{pet} connected those EMPIRES pillars cleanly—zero single-factor oversimplification!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "history",
          criticalThinking: false,
          q: "Sort each historical clue about the Tang Dynasty into the right EMPIRES pillar.",
          categories: ["Economy", "Politics", "Innovations"],
          items: [
            { text: "Grand Canal barges shipped southern rice surpluses to northern tax granaries.", category: "Economy" },
            { text: "Civil service exams recruited trained officials instead of relying solely on nobles.", category: "Politics" },
            { text: "Woodblock printing multiplied books, law codes, and agricultural manuals rapidly.", category: "Innovations" }
          ],
          hint: "Match trade/food production to Economy, governance/officials to Politics, and new tech to Innovations.",
          explain: "Sorting evidence by EMPIRES pillars makes cross-empire comparisons organized and thorough."
        },
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "A student argues, 'The Western Roman Empire collapsed purely because its generals forgot how to fight.' You want to challenge this single-cause fallacy using the EMPIRES lens.",
          q: "Which thesis fixes the single-cause error by linking multiple EMPIRES pillars?",
          choices: [
            "Over-Expansion inflated Military payrolls, straining the Economy and fracturing Political succession.",
            "Roman legions lost several key frontier battles solely because opposing armies carried sharper swords.",
            "Rome's collapse had nothing to do with frontier warfare and stemmed exclusively from volcanic weather.",
            "Every ancient empire lasted the exact same number of centuries before collapsing from old age."
          ],
          answer: 0,
          hint: "Look for a multi-pillar explanation tracing how Expansion, Military costs, Economy, and Politics interacted.",
          explain: "Linking multiple EMPIRES pillars defeats single-cause fallacies and shows real historical causation."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "How did the Religion pillar often interact with the Politics pillar in pre-1500 empires like Mali or the Inca?",
          choices: [
            "Rulers supported temples, scholars, or sacred rituals to strengthen public legitimacy and unity.",
            "Religious leaders strictly prohibited empires from collecting taxes, building roads, or writing laws.",
            "Pre-1500 states separated religious belief completely from royal ceremonies and law courts.",
            "Every medieval empire banned trade with merchants who practiced any different faith tradition."
          ],
          answer: 0,
          hint: "Think about Mansa Musa funding Timbuktu mosques or Inca solar temples—why did rulers invest in them?",
          explain: "Across pre-1500 empires, rulers frequently aligned religious patronage with political legitimacy while navigating diverse subjects."
        }
      ]
    },
    {
      id: "g8-w-paraphrase",
      gradeGroup: "8",
      domain: "writing",
      ssDomain: "civics",
      constellationId: "c8-evidence-architect",
      tag: "Academic Integrity",
      title: "Paraphrasing Without Plagiarizing (Read–Cover–Write–Check)",
      summary: "Translate source facts into your own sentence structure and voice—and STILL cite your source!",
      steps: [
        "READ: Read the source passage twice until you genuinely understand the idea.",
        "COVER: Hide the source screen or flip the page over so you cannot copy its sentence skeleton.",
        "WRITE: Express the core idea completely in your own phrasing and sentence structure.",
        "CHECK & CITE: Uncover the source to verify accuracy (zero accidental word strings)—and ALWAYS add a Chicago footnote because borrowed ideas still require credit!"
      ],
      template: "Read → Cover source → Write fresh sentence structure → Check accuracy + add Chicago footnote.¹",
      example: "Original: 'Monsoon winds reversed predictably each season, lowering voyage risk.' Patchwork (plagiarism!): 'Seasonal winds flipped reliably every season, cutting trip danger.' True Paraphrase: Because Indian Ocean winds shifted on a reliable calendar, sailors could plan round-trip voyages safely.¹",
      tip: "Swapping 3 synonyms with a thesaurus ('patchwriting') is STILL plagiarism—change the sentence structure and cite the source!",
      reaction: "{pet} checked your Read–Cover–Write–Check pass—100% authentic voice AND properly cited!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "geography",
          criticalThinking: true,
          q: "Original source: 'High Andean altitudes forced Inca farmers to engineer terraced slopes that trapped soil and rainwater.' Pick the true, non-plagiarized paraphrase.",
          flawed: "Steep Andean heights made Inca growers build terraced hills that held dirt and rainfall.",
          choices: [
            "To farm steep mountain ridges without losing topsoil, Inca builders carved step-like terraces to retain moisture.¹",
            "High Andean altitudes forced Inca farmers to design terraced slopes that caught soil and rainwater.¹",
            "Inca farmers lived high in the Andes Mountains, where steep terrain made flat plowing nearly impossible.",
            "Because mountains were very tall, Inca farmers engineered terraced slopes that trapped soil and rainwater.¹"
          ],
          answer: 0,
          hint: "Reject 'patchwriting' that keeps the exact sentence skeleton with a few synonym swaps, AND remember the footnote!",
          explain: "True paraphrasing builds a fresh sentence structure in your own words AND retains the Chicago footnote."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "If you completely paraphrase a historian's statistics into your own original sentence structure, do you still need a Chicago footnote?",
          choices: [
            "Yes—borrowed facts, statistics, and non-common-knowledge ideas always require a footnote even when paraphrased.",
            "No—Chicago footnotes are only required when you place exact words inside quotation marks.",
            "Only if your paraphrase accidentally reuses more than two nouns from the original paragraph.",
            "No—paraphrasing turns the historian's research into your own original primary evidence."
          ],
          answer: 0,
          hint: "Citations credit the SOURCE of the idea or research, not merely the exact quotation marks.",
          explain: "Paraphrasing changes the wording, not the ownership of the research—always credit the source with a footnote."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: false,
          q: "Tap the step in this student's paraphrasing workflow that accidentally causes patchwriting.",
          segments: [
            "Read the encyclopedia paragraph carefully,",
            "keep the article open side-by-side and swap every second word with a synonym,",
            "verify that all historical dates remain accurate,",
            "and insert a Chicago footnote after the period."
          ],
          errorIndex: 1,
          hint: "Which step keeps the original sentence skeleton intact instead of using Read–Cover–Write–Check?",
          explain: "Swapping synonyms side-by-side is patchwriting (plagiarism); cover the source before drafting in your own syntax."
        }
      ]
    },

    /* ===================== THINKING (6) ===================== */
    {
      id: "g8-t-fallacies-1",
      gradeGroup: "8",
      domain: "thinking",
      ssDomain: "civics",
      constellationId: "c8-logic-guardian",
      tag: "Logical Fallacies",
      title: "Logical Fallacies I: Ad Hominem, Bandwagon, Emotion & Straw Man",
      summary: "Spot and dismantle four high-frequency reasoning traps in debates, ads, and civic media.",
      steps: [
        "Ad Hominem: Attacking the speaker's age, background, or personality instead of testing their evidence.",
        "Bandwagon: Claiming an idea is true or right solely because 'everyone' agrees or buys it.",
        "Appeal to Emotion: Substituting fear, guilt, or outrage for actual verifiable proof.",
        "Straw Man: Distorting someone's nuanced stance into an absurd extreme to knock it down easily."
      ],
      template: "Calm counter: 'My actual claim is [nuanced view], not [extreme Straw Man]—let's check the evidence directly.'",
      example: "'You can't trust Maya's water-quality data—she's only in eighth grade!' (Ad Hominem—age doesn't alter lab readings.)",
      tip: "Naming a fallacy calmly—and redirecting to evidence—wins far more listeners than shouting 'Gotcha!'",
      reaction: "{pet} is impressed—you spotted that logical fallacy before it tricked anyone!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "During a town budget debate, Elena proposes adding two protected bike lanes downtown. An opponent replies, 'Elena clearly wants to outlaw every pickup truck in Vermont and destroy local businesses!'",
          q: "Which logical fallacy is the opponent using, and how should Elena respond?",
          choices: [
            "Straw Man—clarify her actual two-lane proposal calmly and cite local retail foot-traffic data.",
            "Bandwagon—point out that most residents own bicycles and therefore drivers have no vote.",
            "Ad Hominem—question whether the opponent ever finished high school economics classes.",
            "Appeal to Emotion—describe how sad cyclists feel when town officials reject new paint."
          ],
          answer: 0,
          hint: "Notice how the opponent twisted 'two bike lanes' into 'outlaw every pickup truck.'",
          explain: "Twisting a modest proposal into an extreme cartoon is a Straw Man; calmly restating the real claim + proof neutralizes it."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Sort each flawed civic or economic argument into the exact logical fallacy it commits.",
          categories: ["Ad Hominem", "Bandwagon", "Appeal to Emotion"],
          items: [
            { text: "Ignore Dr. Patel's transit study—he rides a folding scooter to work!", category: "Ad Hominem" },
            { text: "Four million teens bought this energy drink, so its ingredients must be healthy.", category: "Bandwagon" },
            { text: "If you don't sign this petition today, you clearly don't care about puppies.", category: "Appeal to Emotion" }
          ],
          hint: "Attacking the person = Ad Hominem; 'everyone does it' = Bandwagon; guilt/fear without proof = Appeal to Emotion.",
          explain: "Naming the specific manipulation tactic keeps discussions anchored in real evidence."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: true,
          q: "In 1633, critics mocked Galileo's personality instead of checking his telescope observations of Jupiter's moons. Which fallacy did that tactic use?",
          choices: [
            "Ad Hominem—targeting the speaker's character to avoid confronting observable evidence.",
            "Straw Man—agreeing with Galileo's telescope data while debating unrelated maritime taxes.",
            "Bandwagon—measuring Jupiter's orbit using public opinion polls taken across Italian towns.",
            "Post Hoc—claiming the moons appeared solely because Galileo polished a glass lens."
          ],
          answer: 0,
          hint: "Focus on attacking the PERSON rather than evaluating the astronomical data.",
          explain: "Ad Hominem dodges observable proof by going after the speaker instead of the evidence."
        }
      ]
    },
    {
      id: "g8-t-socratic",
      gradeGroup: "8",
      domain: "thinking",
      ssDomain: "civics",
      constellationId: "c8-seminar-scholar",
      tag: "Discussion Questions",
      title: "Socratic Seminar & Harkness Question Stems",
      summary: "Keep student-led seminars text-anchored, respectful, and intellectually courageous.",
      steps: [
        "Launch: 'Which line or claim in the reading challenged your assumptions most, and why?'",
        "Anchor to Text: 'Where in the document do you see evidence backing that interpretation?'",
        "Bridge Voices: 'How does [Name]'s point connect to—or complicate—what [Name 2] observed?'",
        "Invite Quiet Voices: 'We haven't heard from this side of the table yet—what stood out to you?'"
      ],
      template: "Build: 'Building on [Name], look at line [X]...'  |  Push back kindly: 'I see [X], yet how do we explain [Y]?'",
      example: "Instead of 'Sam is wrong,' try: 'Sam raises a strong point about economic motives, yet paragraph 4 stresses religious duty—could both forces operate together?'",
      tip: "Seminars aim for deeper shared understanding, NOT 'winning' an argument over classmates.",
      reaction: "{pet} loved that text-anchored seminar bridge—that keeps Harkness discussions thriving!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "During a Harkness seminar on Athenian democracy, Jordan claims all Athens residents voted equally. You remember a quote on page 3 showing women and enslaved residents were excluded.",
          q: "Which seminar stem challenges Jordan's claim respectfully while anchoring the group in evidence?",
          choices: [
            "'Jordan highlights citizen voting, yet page 3 notes women and enslaved people were excluded—how does that shift our view?'",
            "'Jordan clearly didn't read page 3 carefully because everyone knows ancient Athens wasn't fair at all.'",
            "'Let's skip talking about voting rights and switch topics to Greek theater masks on page 6.'",
            "'I completely agree with Jordan because arguing in a seminar makes the circle feel tense.'"
          ],
          answer: 0,
          hint: "Acknowledge the classmate's point, cite the exact page evidence, and pose an open follow-up question.",
          explain: "Text-anchored bridging corrects inaccuracies warmly while deepening inquiry for the whole table."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "Three vocal students have spoken for ten straight minutes in a Socratic seminar while four classmates sit quietly with marked texts. What is the strongest leadership move?",
          choices: [
            "Pause and invite a quiet side of the table to share one line they annotated.",
            "Keep talking faster to cover every discussion prompt before the class bell rings.",
            "Wait silently until the teacher steps into the circle and assigns speaking turns.",
            "Grade the quiet students negatively without asking if they want to enter the conversation."
          ],
          answer: 0,
          hint: "Harkness leadership includes sharing airtime and drawing fresh evidence into the circle.",
          explain: "Inviting quieter peers brings new textual observations into the seminar and builds collaborative trust."
        },
        {
          type: "tap-the-error",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Tap the seminar habit that shifts a Socratic dialogue into an unhelpful ego battle.",
          segments: [
            "Citing a specific paragraph before disagreeing,",
            "interrupting peers to prove your personal opinion won,",
            "connecting two classmates' contrasting ideas,",
            "and asking clarifying follow-up questions."
          ],
          errorIndex: 1,
          hint: "Spot the behavior focused on 'winning' rather than shared inquiry.",
          explain: "Socratic seminars seek deeper collective understanding—interrupting to 'win' shuts down curiosity."
        }
      ]
    },
    {
      id: "g8-t-cornell",
      gradeGroup: "8",
      domain: "thinking",
      ssDomain: "history",
      constellationId: "c8-seminar-scholar",
      tag: "Exec Functioning",
      title: "Cornell Notes & Active Recall Study System",
      summary: "Turn class notes into a rapid self-quizzing engine that locks ideas into long-term memory.",
      steps: [
        "Divide the page into 3 zones: Wide Right (live class notes), Left Cue Column (quiz questions written after class), Bottom (2-sentence synthesis).",
        "Write 3–5 self-test questions in the left margin directly targeting your right-side notes.",
        "Study via Active Recall: Fold or cover the right column, answer left questions ALOUD from memory, then uncover to check gaps."
      ],
      template: "Left (Self-Test Questions) | Right (Notes + Diagrams) | Bottom (2-Sentence Big-Picture Summary).",
      example: "Left cue: 'How did monsoon winds shape Indian Ocean trade?' → Cover right side → Explain aloud → Check accuracy!",
      tip: "Passive rereading feels familiar ('fluency illusion') yet fades fast—Active Recall builds real retention.",
      reaction: "{pet} cheered for Active Recall—covering the right column beats passive rereading every time!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "Before a World History test, Alex rereads highlighted notes silently three times and feels confident—yet blanks on the exam. Maya covers her Cornell right column and quizzes herself aloud.",
          q: "Why does Maya's Active Recall beat Alex's repeated rereading?",
          choices: [
            "Retrieving answers from memory exposes real gaps instead of falling for the familiarity illusion.",
            "Reading notes silently never works for history unless you copy every sentence onto flashcards.",
            "Covering the right column works only because Cornell pages hold fewer vocabulary words overall.",
            "Studying aloud automatically doubles reading speed even if you never check wrong answers."
          ],
          answer: 0,
          hint: "Think about the difference between recognizing words on a page vs. pulling an explanation out of memory.",
          explain: "Passive rereading tricks your brain into mistaking familiarity for mastery; active retrieval strengthens memory."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Match each Cornell Notes zone to its exact purpose during and after a class lesson on Silk Road credit.",
          categories: ["Right Column", "Left Cue Margin", "Bottom Box"],
          items: [
            { text: "Bullet notes on flying cash, caravan insurance, and silver weights.", category: "Right Column" },
            { text: "Quiz prompt: 'Why did merchants invent paper credit notes?'", category: "Left Cue Margin" },
            { text: "Two-sentence summary explaining how credit lowered robbery risk and expanded trade.", category: "Bottom Box" }
          ],
          hint: "Right = live notes; Left = self-quiz questions; Bottom = brief synthesis.",
          explain: "Each Cornell zone plays a distinct role: capture on the right, quiz on the left, synthesize at the bottom."
        },
        {
          type: "mcq",
          ssDomain: "geography",
          criticalThinking: false,
          q: "When is the best time to fill in the Left Cue Questions and Bottom Summary on a Cornell Notes sheet?",
          choices: [
            "Within 24 hours after class while ideas are fresh, turning notes into a ready-made study quiz.",
            "Five minutes before the final semester exam so you don't forget what the questions ask.",
            "Never—leave the left margin blank so your notes stay uncluttered during lectures.",
            "Before the lesson starts, guessing every date and definition before the teacher speaks."
          ],
          answer: 0,
          hint: "Revisiting notes shortly after class strengthens memory consolidation and prepares future self-quizzing.",
          explain: "Adding cue questions and a 2-sentence summary soon after class locks in concepts and creates a fast review tool."
        }
      ]
    },
    {
      id: "g8-t-csq-cov",
      gradeGroup: "8",
      domain: "thinking",
      ssDomain: "civics",
      constellationId: "c8-seminar-scholar",
      tag: "Thinking Routines",
      title: "Claim–Support–Question & Circle of Viewpoints",
      summary: "Test historical claims rigorously and map multiple stakeholder perspectives before judging.",
      steps: [
        "Claim–Support–Question (CSQ): State a Claim → list concrete Support → ask a genuine Question probing missing evidence or counter-cases.",
        "Circle of Viewpoints (CoV): List 4+ stakeholders → step inside one ('From the viewpoint of [Role], I notice/value/fear...') → pose one question from their vantage point."
      ],
      template: "CSQ: Claim + Concrete Support + Probing Question  |  CoV: 'From [Role]'s viewpoint, [event] means [stakes].'",
      example: "Testing the Mongol Pax Mongolica via CoV compares Silk Road merchants, conquered artisans, peasant taxpayers, and Mongol horse-archers.",
      tip: "Historical empathy clarifies how people saw their stakes—it NEVER means excusing harm or injustice.",
      reaction: "{pet} stepped around the Circle of Viewpoints—you uncovered stakes most readers miss!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "A student runs Claim–Support–Question on the claim 'Mongol rule boosted Eurasian trade,' lists safer caravan routes as Support, and skips the Question step because 'my proof is already solid.'",
          q: "Why does skipping the 'Question' step weaken critical thinking?",
          choices: [
            "It leaves confirmation bias unchecked—missing counter-evidence like urban destruction or steep tribute burdens.",
            "Without a Question, the Claim automatically counts as an Ad Hominem personal attack.",
            "The Question step replaces needing any primary source Support inside an essay.",
            "Skipping questions is only allowed when studying European history rather than Asian trade."
          ],
          answer: 0,
          hint: "What happens when you only collect evidence that confirms your first guess without asking what's missing?",
          explain: "The 'Question' step fights confirmation bias by surfacing counter-evidence, limits, and missing voices."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "What is the true goal of stepping into a historical actor's shoes during Circle of Viewpoints?",
          choices: [
            "Understand what each group valued, feared, and risked without excusing harmful actions.",
            "Prove that every historical actor held morally identical motives during major conflicts.",
            "Replace primary source reading with creative fiction invented from modern assumptions.",
            "Agree fully with the perspective of whichever group held the strongest military army."
          ],
          answer: 0,
          hint: "Distinguish analytical empathy (understanding motives/stakes) from moral approval.",
          explain: "Circle of Viewpoints illuminates competing stakes and blind spots while keeping ethical judgment intact."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Sort each note about medieval European craft guilds into Claim, Support, or Question (CSQ).",
          categories: ["Claim", "Support", "Question"],
          items: [
            { text: "Urban guilds protected quality standards while restricting outside competition.", category: "Claim" },
            { text: "Florence wool ordinances fined workshops for using low-grade dyes or non-member labor.", category: "Support" },
            { text: "How did strict guild entry fees affect newly arrived rural migrants seeking jobs?", category: "Question" }
          ],
          hint: "Claim states the thesis; Support gives documentary proof; Question probes an unexamined consequence.",
          explain: "CSQ trains you to back every claim with proof and immediately ask who might have experienced it differently."
        }
      ]
    },
    {
      id: "g8-t-friction-flow",
      gradeGroup: "8",
      domain: "thinking",
      ssDomain: "geography",
      constellationId: "c8-empires-analyst",
      tag: "Systems Analysis",
      title: "Comparing Systems: Friction & Flow",
      summary: "Analyze what accelerates ('Flow') and what slows or blocks ('Friction') goods, ideas, and governance across geography.",
      steps: [
        "Map FLOW accelerators: navigable rivers, monsoon winds, shared currency, postal relays, common languages, and legal protections.",
        "Map FRICTION barriers: deserts, mountain passes, piracy, tolls, distrust, disease, or incompatible weights and laws.",
        "Compare two networks (e.g., Silk Road overland vs. Indian Ocean maritime) by showing how societies engineered solutions to lower friction."
      ],
      template: "While [geographic/political friction] slowed [movement], [society] increased flow by engineering [solution], transforming [outcome].",
      example: "Across the Sahara, extreme heat created huge friction; camel saddles, oasis waystations, and Islamic contract law dramatically boosted gold-salt flow.",
      tip: "Look for BOTH geographic friction (mountains, storms) AND human-made friction (tariffs, border wars)!",
      reaction: "{pet} mapped every trade bottleneck and breakthrough—systems thinking unlocked!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "geography",
          criticalThinking: false,
          q: "Classify each factor on the pre-1500 Trans-Saharan and Indian Ocean routes as Geographic Friction, Human Friction, or Flow Accelerator.",
          categories: ["Geographic Friction", "Human Friction", "Flow Accelerator"],
          items: [
            { text: "Arid stretches with hundreds of miles between reliable desert oasis wells.", category: "Geographic Friction" },
            { text: "Competing local rulers charging unpredictable transit tolls on visiting caravans.", category: "Human Friction" },
            { text: "Lateen triangular sails and shared credit contracts accepted across port cities.", category: "Flow Accelerator" }
          ],
          hint: "Separate natural terrain hurdles, political/social barriers, and innovations that sped movement.",
          explain: "Distinguishing natural vs. human-made friction reveals why political stability and technology mattered as much as terrain."
        },
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "A student claims, 'Geography is destiny—because the Sahara Desert is huge, West Africa stayed isolated from global trade before 1500.'",
          q: "How does Friction & Flow analysis refute that geographic determinism?",
          choices: [
            "Camels, Berber guides, oasis networks, and shared Islamic law overcame desert friction to create booming trade.",
            "The Sahara Desert was actually a lush tropical rainforest throughout the medieval period.",
            "West African kingdoms only traded by flying kites and never sent caravans across northern sands.",
            "Geographic barriers never slow down human travel once empires invent bronze coins."
          ],
          answer: 0,
          hint: "Think about how human technology, knowledge, and institutions overcome serious natural friction.",
          explain: "Geography creates real friction, not absolute destiny—human innovations turned the Sahara into a bustling commercial highway."
        },
        {
          type: "mcq",
          ssDomain: "geography",
          criticalThinking: true,
          q: "Why did bulk goods like timber, grain, and ceramics move more cheaply along Indian Ocean sea lanes than overland Silk Road caravans?",
          choices: [
            "Ships powered by monsoon winds carried far heavier cargo per crew member with lower friction.",
            "Overland Silk Road routes strictly banned merchants from carrying pottery or agricultural crops.",
            "Indian Ocean ships faced zero piracy, storms, or seasonal wind shifts during any month.",
            "Camel caravans could only travel five miles per week due to mountain snowstorms year-round."
          ],
          answer: 0,
          hint: "Compare payload capacity and energy cost of wind-powered ships versus pack animals crossing mountains and deserts.",
          explain: "Maritime wind power dramatically lowered transport friction per ton, favoring bulk goods while overland trails carried lighter luxuries."
        }
      ]
    },
    {
      id: "g8-t-cause-turning",
      gradeGroup: "8",
      domain: "thinking",
      ssDomain: "history",
      constellationId: "c8-logic-guardian",
      tag: "Historical Causation",
      title: "Cause, Consequence & Turning Points",
      summary: "Rank short-term triggers vs. long-term root causes while avoiding post hoc and single-cause traps.",
      steps: [
        "Separate Long-Term Root Causes (structural tensions built over decades) from Short-Term Triggers (the spark that set change off).",
        "Dodge Post Hoc ('happened before = caused it') and Single-Cause fallacies by testing whether multiple conditions had to align.",
        "Justify a Turning Point: Prove what concrete economic, civic, or geographic trajectory permanently shifted afterward."
      ],
      template: "Although [short-term trigger] sparked [event], deeper [long-term cause] made it a turning point because [lasting shift].",
      example: "The 1347 arrival of Genoese ships in Sicily triggered the Black Death, yet dense urbanization, trade integration, and prior famine magnified its demographic turning point.",
      tip: "Sequence alone never proves causation—always ask: 'What mechanism actually connected Event A to Outcome B?'",
      reaction: "{pet} caught that Post Hoc trap immediately—true historical causation beats coincidence!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "A classmate notices a bright comet crossed Europe's sky in 1347 right before the Black Death struck Italian ports, and jokes in a slide: 'Comet arrives → plague begins, so the comet triggered the plague.'",
          q: "Which logical fallacy does assuming 'A happened before B, therefore A caused B' represent?",
          choices: [
            "Post Hoc fallacy—confusing chronological sequence with an actual causal mechanism.",
            "Straw Man fallacy—exaggerating medieval astronomers' claims about planetary motion.",
            "Bandwagon fallacy—trusting the comet theory solely because peasants believed it.",
            "Ad Hominem fallacy—attacking Italian harbor guards instead of studying trade ships."
          ],
          answer: 0,
          hint: "Remember the Latin phrase 'post hoc ergo propter hoc' (after this, therefore because of this).",
          explain: "Post Hoc mistakes sequence for cause; historians trace real mechanisms like flea-bearing rats aboard trade galleys."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Sort each factor in the rise of Gutenberg's 1450s printing press into Long-Term Root Condition, Trigger Innovation, or Lasting Consequence.",
          categories: ["Root Condition", "Trigger Innovation", "Lasting Consequence"],
          items: [
            { text: "Growing urban literacy and cheaper linen paper mills spread across Europe.", category: "Root Condition" },
            { text: "Gutenberg combined durable metal movable type with oil-based ink and screw presses.", category: "Trigger Innovation" },
            { text: "Book prices plunged, accelerating scientific exchange and religious reform movements.", category: "Lasting Consequence" }
          ],
          hint: "Root conditions existed beforehand; Trigger is the breakthrough; Consequence is what shifted afterward.",
          explain: "Separating root conditions, triggers, and lasting shifts explains WHY a turning point transformed society."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "What makes a historical event a genuine 'Turning Point' rather than an ordinary memorable event?",
          choices: [
            "It permanently redirects political, economic, or social trajectories in ways observable decades later.",
            "It involved at least one famous royal battle that chroniclers described in dramatic poetry.",
            "It happened at the exact beginning or end of a clean hundred-year calendar century.",
            "Every person alive during that year immediately realized history had entered a new era."
          ],
          answer: 0,
          hint: "Focus on durable structural change before vs. after the event.",
          explain: "Turning points mark durable inflection points where politics, economies, or daily life follow a genuinely new path."
        }
      ]
    }
  ]
};
