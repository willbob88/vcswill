/* ==========================================================================
   HARVARD PROJECT ZERO THINKING ROUTINES TOOLBOX — COMPLETE 10-CATEGORY BANK
   83 unique, deduplicated routines mapped across all 10 official PZ categories
   with plain-English steps, copyable sentence frames, grounded Social Studies
   examples, and balanced 3-option Quick Checks (+25 XP & +15 Coins).
   ========================================================================== */
window.VCS_PZ_ROUTINES = (function () {
  "use strict";

  var CATEGORIES = [
    { id: "core",          label: "Core Thinking Routines",                  short: "Core Routines" },
    { id: "intro",         label: "Introducing & Exploring Ideas",           short: "Intro & Explore" },
    { id: "digging",       label: "Digging Deeper Into Ideas",               short: "Digging Deeper" },
    { id: "synthesizing",  label: "Synthesizing & Organizing Ideas",         short: "Synthesizing" },
    { id: "systems",       label: "Investigating Objects & Systems",         short: "Objects & Systems" },
    { id: "perspective",   label: "Perspective-Taking",                      short: "Perspective-Taking" },
    { id: "controversies", label: "Considering Controversies & Dilemmas",    short: "Controversies" },
    { id: "possibilities", label: "Generating Possibilities & Analogies",    short: "Possibilities" },
    { id: "art",           label: "Exploring Art, Images & Objects",         short: "Art & Images" },
    { id: "global",        label: "Global Thinking",                         short: "Global Thinking" }
  ];

  /* Compact factory keeps file clean while ensuring every routine has full structure */
  function r(id, title, categories, grades, gradeLabel, steps, frame, example, q, choices, answer, feedback) {
    return {
      id: id,
      title: title,
      categories: categories,
      grades: grades,
      gradeLabel: gradeLabel,
      steps: steps,
      frame: frame,
      example: example,
      quiz: { q: q, choices: choices, answer: answer, feedback: feedback }
    };
  }

  var ROUTINES = [
    /* ===================== 1. CORE THINKING ROUTINES ===================== */
    r("pz-circle-of-viewpoints", "Circle of Viewpoints", ["core", "perspective"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Brainstorm all stakeholders affected by a historical event, law, or geographic change.",
        "Choose one viewpoint and speak from inside that person's interests and limits.",
        "State a question this stakeholder would ask that other groups might overlook."
      ],
      "I am thinking of [event/issue] from the viewpoint of [stakeholder]. I think [claim] because [reason]. A question I have from this viewpoint is [question].",
      "Debating the 1765 Stamp Act from the viewpoints of a Boston printer, a British Parliament member, and an enslaved dockworker reveals conflicting economic stakes.",
      "What is the primary goal of the Circle of Viewpoints routine?",
      [
        "Exploring multiple stakeholders' distinct reasons and questions around an issue",
        "Deciding which single historical speaker had the most polite argument",
        "Summarizing the textbook's timeline without adding any human voices"
      ], 0, "Circle of Viewpoints surfaces how different stakeholders experience the same event differently."),

    r("pz-claim-support-question", "Claim, Support, Question", ["core"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Make a clear, debatable claim interpreting a primary source, map, or trend.",
        "Identify concrete evidence (quotes, data, artifacts) that supports your claim.",
        "Ask one tough question that challenges your claim or asks what evidence is still missing."
      ],
      "Claim: [interpretation]. Support: This is backed by [source/data], which shows [detail]. Question: What remains uncertain is [critical question]?",
      "Claim: Monsoon winds drove Indian Ocean prosperity. Support: Ship logs show seasonal voyages between Kilwa and Calicut. Question: How did inland farmers fare?",
      "Why does Claim, Support, Question end with a Question step?",
      [
        "It tests the limits of your claim and identifies evidence you still need",
        "It lets you avoid taking a clear position until someone else answers",
        "It replaces the need for citing specific primary source evidence"
      ], 0, "Asking a probing follow-up question prevents overclaiming and drives deeper historical inquiry."),

    r("pz-compass-points", "Compass Points", ["core"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "E (Excited): Note what excites you or seems promising about a proposal or policy.",
        "W (Worrisome): Note potential downsides, risks, or unintended consequences.",
        "N (Need to Know): List facts or data you still need before deciding.",
        "S (Stance / Suggestion): State your current stance or next step forward."
      ],
      "Excited: [upside]. Worrisome: [risk]. Need to Know: [missing data]. Stance: Based on this, I suggest [action].",
      "Evaluating a Vermont town's proposal to fund a new bike path: E = safer student commutes; W = winter plowing cost; N = ridership data; S = pilot a 1-mile lane first.",
      "In Compass Points, what does the 'N' (North) prompt ask students to identify?",
      [
        "Additional information or evidence needed before reaching a judgment",
        "Names of every historical figure who lived in the northern hemisphere",
        "Negative criticisms that prove the policy can never succeed"
      ], 0, "North stands for 'Need to Know'—spotting information gaps before locking in a civic decision."),

    r("pz-connect-extend-challenge", "Connect, Extend, Challenge", ["core"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Connect: How does this new source or concept link to something you already studied?",
        "Extend: What new idea pushed your thinking in a fresh or deeper direction?",
        "Challenge: What still feels puzzling, contradictory, or difficult to reconcile?"
      ],
      "This connects to [prior topic] because [link]. It extended my thinking by showing [new insight]. I am still challenged by [puzzle/tension].",
      "Reading Bartolomé de las Casas connects to prior study of Spanish mines, extends awareness of internal colonial dissent, and challenges how reforms were ignored.",
      "When is Connect, Extend, Challenge most effective in Social Studies?",
      [
        "Right after reading a new source to bridge prior knowledge with fresh complexity",
        "Before reading anything so students can guess dates from memory",
        "Only when memorizing vocabulary definitions with exact textbook wording"
      ], 0, "Connect, Extend, Challenge anchors new evidence to prior learning while surfacing tensions."),

    r("pz-i-used-to-think", "I Used to Think... Now I Think...", ["core", "synthesizing"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Recall what you originally assumed about a topic before investigating the evidence.",
        "Describe specifically how your understanding shifted after examining sources.",
        "Name the exact piece of evidence or perspective that caused the shift."
      ],
      "I used to think that [initial assumption]. Now I think that [revised understanding] because [specific source/evidence] showed [reason].",
      "I used to think the Silk Road was one paved highway; now I think it was a shifting web of relay merchants, oasis towns, and maritime routes linking Afro-Eurasia.",
      "What makes a strong 'Now I Think...' reflection?",
      [
        "Naming the exact misconception that changed and the evidence behind the shift",
        "Repeating your original opinion louder to show consistency",
        "Listing five unrelated facts without mentioning how your view evolved"
      ], 0, "Metacognition works best when you pinpoint both the conceptual shift and the evidence that drove it."),

    r("pz-see-think-wonder", "See, Think, Wonder", ["core"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "See: List only concrete, observable details in the image, map, or artifact (no guessing yet).",
        "Think: Share evidence-based inferences about what those details mean.",
        "Wonder: Ask open-ended questions that spark further research."
      ],
      "I see [literal observation]. That makes me think [inference] because [clue]. I wonder [open historical question]?",
      "Inspecting the 1375 Catalan Atlas: See = Mansa Musa holding a golden orb and crown; Think = Europeans viewed Mali as extraordinarily wealthy; Wonder = How did travelers verify this?",
      "Which statement belongs strictly in the 'See' step of See, Think, Wonder?",
      [
        "A figure sits on a golden throne holding a round yellow disc and staff",
        "The ruler is clearly proud of controlling the West African gold trade",
        "The mapmaker probably wanted European kings to invade Mali"
      ], 0, "The 'See' step sticks strictly to observable details before making interpretations."),

    r("pz-think-pair-share", "Think, Pair, Share", ["core"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Think: Spend 1–2 quiet minutes writing your own independent answer first.",
        "Pair: Compare reasoning with a partner, noting agreements and differences.",
        "Share: Report one sharpened insight—or your partner's strongest point—to the group."
      ],
      "My initial thought was [idea]. After talking with my partner, we noticed [shared insight / new tension] supported by [evidence].",
      "Before a Harkness seminar on checks and balances, students silently draft which branch is strongest, test it with a partner, and share one synthesized example.",
      "Why is silent 'Think' time essential before pairing up?",
      [
        "It ensures every student forms independent reasoning before hearing louder voices",
        "It gives faster writers time to finish the whole essay alone",
        "It guarantees both partners will automatically agree on one answer"
      ], 0, "Quiet think time improves equity and depth so every voice brings genuine ideas to the pair."),

    r("pz-think-puzzle-explore", "Think, Puzzle, Explore", ["core"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Think: What do you think you already know about this historical topic or civic issue?",
        "Puzzle: What genuine puzzles or contradictions make you curious?",
        "Explore: How could you actually investigate those puzzles (archives, data, interviews)?"
      ],
      "I think I know [prior idea]. A puzzle I have is [question]. To explore this, I could examine [specific source type].",
      "Starting a unit on Vermont History Day: Think = Vermont joined in 1791; Puzzle = Why was it an independent republic for 14 years?; Explore = Check the 1777 Constitution.",
      "How does 'Explore' differ from 'Puzzle' in Think, Puzzle, Explore?",
      [
        "Explore names concrete research strategies and sources to answer your puzzles",
        "Explore asks you to list random trivia facts you memorized last year",
        "Explore requires guessing the final answer before reading any sources"
      ], 0, "Explore turns curiosity into an actionable research plan with real primary and secondary sources."),

    r("pz-what-makes-you-say-that", "What Makes You Say That?", ["core"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "State a clear interpretation of a document, graph, political cartoon, or event.",
        "Answer 'What makes you say that?' by pointing to exact words, numbers, or visual clues.",
        "Explain the reasoning connecting that specific clue to your interpretation."
      ],
      "I think [interpretation]. What makes me say that is [exact clue/quote/data], which suggests [reasoning].",
      "Looking at a 1917 propaganda poster: 'The artist wants viewers to feel guilty—what makes me say that is the pointing finger and dark shadow over the viewer.'",
      "What habit of mind does 'What Makes You Say That?' build?",
      [
        "Backing every claim with observable evidence instead of unsupported assertions",
        "Changing your opinion whenever someone asks a follow-up question",
        "Memorizing expert interpretations word-for-word from footnotes"
      ], 0, "This core prompt trains students to ground every historical or civic claim in concrete proof."),

    /* ===================== 2. INTRODUCING & EXPLORING IDEAS ===================== */
    r("pz-3-2-1-bridge", "3-2-1 Bridge", ["intro"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Before learning: write 3 thoughts/words, 2 questions, and 1 metaphor/simile about the topic.",
        "Engage deeply with primary sources, readings, or a simulation.",
        "After learning: write a fresh 3-2-1, then build a 'Bridge' explaining how your thinking shifted."
      ],
      "Before: [3 words / 2 Qs / 1 metaphor]. After: [new 3-2-1]. Bridge: My thinking shifted from [old view] to [new view] because [evidence].",
      "Topic: 'Empire.' Before metaphor = 'a giant castle.' After studying Rome and the Ottoman Empire, new metaphor = 'a trading web held by roads, taxes, and bargaining.'",
      "What is the purpose of the 'Bridge' step in 3-2-1 Bridge?",
      [
        "Explaining specifically how and why your thinking evolved between the two 3-2-1 lists",
        "Copying your original three words onto the bottom of the page neatly",
        "Ranking which classmate invented the funniest opening metaphor"
      ], 0, "The Bridge connects initial schemas to new evidence-based understanding."),

    r("pz-chalk-talk", "Chalk Talk", ["intro"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Write a compelling question or primary source quote in the center of a shared chart.",
        "In complete silence, write responses, draw arrows to peers' ideas, and pose follow-up questions.",
        "Step back together to spot clusters, surprises, and emerging themes."
      ],
      "Building on [peer's idea], I notice [connection/evidence]. However, what about [counter-question]?",
      "Silent Chalk Talk around Frederick Douglass's 1852 speech quote lets quieter analysts connect constitutional clauses directly to peers' questions on paper.",
      "Why is Chalk Talk conducted in silence?",
      [
        "It lets every thinker reflect and respond directly to peers' ideas without interruption",
        "It prevents students from reading each other's comments on the chart",
        "It ensures only the fastest speaker gets to answer the central question"
      ], 0, "Silent written conversation makes thinking visible and gives all voices equal floor space."),

    r("pz-creative-question-starts", "Creative Question Starts", ["intro"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Generate at least 6–8 questions about a topic using stems like 'Why?', 'What if...?', 'How would it be different if...?', or 'Suppose that...'",
        "Star the 1–2 questions with the richest historical or civic depth.",
        "Discuss or research the starred questions together."
      ],
      "What if [historical factor] had changed? How would [group/system] be different if [condition]? What are the reasons behind [pattern]?",
      "Studying the Columbian Exchange: 'How would European economies have been different if New World silver had never reached Spain or Ming China?'",
      "Which question stem best sparks inquiry in Creative Question Starts?",
      [
        "How would it be different if...? (opens causal and counterfactual analysis)",
        "What exact page number is this mentioned on? (closed lookup question)",
        "Did this event happen in Europe? (simple yes/no recall)"
      ], 0, "Open-ended counterfactual stems push students past recall into cause, effect, and systems."),

    r("pz-imagine-if", "Imagine If...", ["intro"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Select an existing civic system, law, map, or community practice.",
        "Brainstorm bold 'Imagine if...' possibilities to make it more effective, fair, or sustainable.",
        "Test one possibility by weighing its practical benefits and trade-offs."
      ],
      "Imagine if [system/policy] worked by [new idea]. That could improve [outcome], though we would need to address [trade-off].",
      "Civics design lab: 'Imagine if our town budget held a youth participatory ballot for 10% of park funds—how would turnout and priorities shift?'",
      "What does the 'Imagine If...' routine encourage students to practice?",
      [
        "Creative civic and systems redesign while weighing real-world possibilities",
        "Inventing fictional dates to replace events you forgot on a quiz",
        "Accepting current institutions as permanent and unchangeable"
      ], 0, "Imagine If... unlocks constructive innovation grounded in how real systems operate."),

    r("pz-lenses", "Lenses", ["intro"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Examine an event or artifact through 2–3 distinct disciplinary lenses (Economic, Geographic, Civic, Cultural).",
        "Note what each lens magnifies and what it leaves blurry or out of frame.",
        "Synthesize how combining lenses yields a truer historical explanation."
      ],
      "Through a [Lens 1] lens, [event] looks like [insight]. Switching to a [Lens 2] lens reveals [new factor] that the first lens missed.",
      "Viewing the Erie Canal through a Geographic lens highlights elevation locks; through an Economic lens, shipping costs plunge 90%; through an Indigenous lens, Haudenosaunee land loss accelerates.",
      "Why do historians deliberately switch analytical 'Lenses'?",
      [
        "Every single lens highlights some causes while leaving other vital factors invisible",
        "Each lens produces the exact same thesis using slightly different synonyms",
        "Using only one lens guarantees complete neutrality and objectivity"
      ], 0, "Combining economic, civic, geographic, and cultural lenses prevents single-cause blind spots."),

    r("pz-name-describe-act", "Name, Describe, Act", ["intro"], ["6", "8"], "Grades 6–8",
      [
        "Name: List every distinct element, person, or feature you notice in a source or scene.",
        "Describe: Add vivid, concrete adjectives and details for each named item.",
        "Act: Explain what each element is actively doing or contributing to the scene."
      ],
      "I notice [element], which looks [concrete description] and is actively [action/role in the system].",
      "Analyzing a medieval manor map: Name = mill, strips, church; Describe = stone waterwheel by the stream; Act = grinds grain while generating fees for the lord.",
      "What does the 'Act' step add beyond simply listing objects?",
      [
        "It identifies the function, motion, or power role each element plays in the scene",
        "It turns the worksheet into a silent spelling quiz",
        "It ignores physical details in favor of personal opinions"
      ], 0, "Moving from Name → Describe → Act reveals how parts function inside a historical setting."),

    r("pz-outside-in", "Outside In", ["intro"], ["6", "8", "9"], "Grades 6–9",
      [
        "Look closely at the visible outer features of an object, law, or historical monument ('Outside').",
        "Infer the hidden beliefs, values, or struggles inside the society that created it ('In').",
        "Check your inference against contextual evidence from the era."
      ],
      "On the outside, [artifact/law] displays [observable feature]. Looking inside, this reflects [cultural value/tension] during [era].",
      "Outside: Inca stone walls in Cusco interlock tightly without mortar. Inside: this reflects seismic engineering mastery and centralized mita labor organization.",
      "In the Outside In routine, what does the 'In' step represent?",
      [
        "Inferring underlying values, motives, and social structures behind observable clues",
        "Measuring the exact interior weight of a museum artifact",
        "Memorizing only the outside caption without reading the document"
      ], 0, "Outside In bridges tangible artifacts or texts to the invisible values that produced them."),

    r("pz-parts-purposes-complexities", "Parts, Purposes, Complexities", ["intro", "systems"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Parts: Break the system, document, or institution into its core components.",
        "Purposes: Explain what job each part performs and who it serves.",
        "Complexities: Identify tensions, trade-offs, or questions about how the parts interact."
      ],
      "Key parts of [system] include [parts]. Their purpose is to [goals]. A major complexity arises when [part A] conflicts with [part B].",
      "Analyzing the U.S. Electoral College: Parts = electors, winner-take-all state rules, 270 threshold; Purposes = federal state representation; Complexities = popular vs. electoral splits.",
      "What makes the 'Complexities' step crucial in Parts, Purposes, Complexities?",
      [
        "It exposes real tensions, unintended effects, and interactions inside the system",
        "It proves the system is broken and has no clear parts at all",
        "It simply repeats the list of parts in alphabetical order"
      ], 0, "Systems become truly understandable when you see how parts create trade-offs and friction."),

    r("pz-peel-the-fruit", "Peel the Fruit", ["intro"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Skin (Surface): Capture initial observations and surface facts.",
        "Under the Skin (Questions): Uncover puzzles and mysteries worth exploring.",
        "Substance (Connections & Viewpoints): Gather evidence, patterns, and diverse perspectives.",
        "Core (Big Idea): Distill the deepest central theme or takeaway."
      ],
      "Surface: [fact]. Under the skin: [puzzle]. Substance: [key evidence & viewpoints]. Core takeaway: [big conceptual truth].",
      "Peeling the Industrial Revolution: Skin = factories & steam; Under = why Britain first?; Substance = coal, enclosures, child labor; Core = tech transforms labor and power.",
      "In Peel the Fruit, what belongs at the 'Core'?",
      [
        "The deepest central concept or enduring takeaway synthesized from all layers",
        "The very first quick guess you wrote before reading any sources",
        "A minor date or footnote detail that only applies to one paragraph"
      ], 0, "Peel the Fruit guides learners steadily from surface facts inward to enduring conceptual core."),

    r("pz-step-in-out-back", "Step In, Step Out, Step Back", ["intro", "global"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Step In: Imagine what a person in a historical or global situation sees, believes, and cares about.",
        "Step Out: Ask what else you need to learn or verify to understand their world accurately.",
        "Step Back: Reflect on how your own background and assumptions shape what you noticed."
      ],
      "Step In: From [person's] position, they might feel [view]. Step Out: I still need to verify [context]. Step Back: My own lens shaped this because [reflection].",
      "Reading a 19th-century textile mill girl's letter: Step In = pride in wages + exhaustion; Step Out = check boardinghouse rules; Step Back = avoid assuming modern labor laws existed.",
      "Why does Step In, Step Out, Step Back include the 'Step Back' phase?",
      [
        "It builds awareness of how our own modern perspective and biases filter interpretation",
        "It encourages ignoring the historical speaker's feelings entirely",
        "It tells students to step away from evidence and trust intuition alone"
      ], 0, "Stepping back reveals our own positionality, guarding against presentism in global and historical study."),

    r("pz-explanation-game", "The Explanation Game", ["intro"], ["6", "8", "9"], "Grades 6–9",
      [
        "Name a specific feature of an artifact, map, law, or historical trend ('I notice that...').",
        "Propose a plausible explanation for why it exists or works that way ('Why is it that way?').",
        "Give evidence-backed reasons for your hypothesis, then brainstorm alternative explanations."
      ],
      "I notice [specific feature]. One explanation is [hypothesis A] because [evidence]. An alternative explanation could be [hypothesis B].",
      "Observing wide paved roads across the Roman Empire: Hypothesis A = rapid legion deployment; Hypothesis B = standardized taxation and grain commerce.",
      "Why does The Explanation Game ask for alternative explanations?",
      [
        "Historical and geographic features often serve multiple purposes or have rival causes",
        "Having multiple guesses guarantees you never have to check primary sources",
        "It proves there are no factual answers in Social Studies"
      ], 0, "Generating rival hypotheses trains historians to test competing causal explanations with evidence."),

    r("pz-walk-the-week", "Walk the Week", ["intro"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Pause mid-week or end-of-week to scan everything covered across readings, notes, and talks.",
        "Highlight one turning-point insight, one recurring pattern, and one lingering question.",
        "Use that map to guide next week's research or seminar focus."
      ],
      "Walking this week's evidence: A pattern I noticed was [pattern]. My biggest aha was [insight]. Next, I want to investigate [question].",
      "After a week studying early U.S. compromises, a student spots the recurring pattern of delaying conflict over slavery and flags a question on Vermont's 1777 stance.",
      "What does the Walk the Week routine help students accomplish?",
      [
        "Connecting separate daily lessons into patterns and setting focus for upcoming inquiry",
        "Deleting earlier notes once a quiz is finished on Friday",
        "Listing class dates chronologically without identifying any ideas"
      ], 0, "Walk the Week turns isolated daily lessons into cumulative conceptual synthesis."),

    /* ===================== 3. DIGGING DEEPER INTO IDEAS ===================== */
    r("pz-beauty-and-truth", "Beauty and Truth", ["digging"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Examine a historical artwork, speech, monument, or photograph closely.",
        "Ask: Can beauty reveal truth here—or does aesthetic polish conceal painful realities?",
        "Support both sides with specific details from the work and its historical context."
      ],
      "In [work], aesthetic beauty illuminates truth by [way], yet it risks concealing [hidden reality] because [context].",
      "Examining neoclassical marble murals of westward expansion: heroic beauty conveys settler optimism while concealing Indigenous displacement.",
      "What tension does the Beauty and Truth routine help students investigate?",
      [
        "How artistic polish or rhetoric can simultaneously illuminate and obscure historical truth",
        "Whether colorful paintings are always more reliable than black-and-white documents",
        "How to grade artwork strictly on neatness without historical context"
      ], 0, "Beauty and Truth builds critical media and art literacy by questioning what beauty reveals or hides."),

    r("pz-facts-or-fiction", "Facts or Fiction", ["digging"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Identify specific claims in a viral post, historical film, or persuasive article.",
        "Separate verifiable facts from unverified spin, exaggeration, or fabricated details.",
        "Verify questionable claims using lateral reading and trusted primary/secondary sources."
      ],
      "Claim: [statement]. Verification check: [credible source] confirms/refutes this because [evidence], making it [Fact / Spin / Fiction].",
      "Checking a meme claiming 'Medieval people all believed Earth was flat': primary texts from Bede and Aquinas prove educated Europeans knew Earth was spherical.",
      "What is the best step after spotting a suspicious claim in Facts or Fiction?",
      [
        "Corroborate the claim laterally across independent, credible primary and scholarly sources",
        "Accept the claim if the website uses professional fonts and charts",
        "Reject the entire document automatically without checking any details"
      ], 0, "Facts or Fiction pairs healthy skepticism with active corroboration across independent sources."),

    r("pz-hotspots", "Hotspots", ["digging"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Scan a claim, reading, or speech for 'Hotspots'—moments where truth is disputed, tricky, or emotionally charged.",
        "Place each hotspot on a spectrum from Clear Truth to Uncertain / Contested.",
        "Explain why that exact spot deserves careful investigation before accepting it."
      ],
      "A key hotspot in [text] is '[quote/claim]'. It feels contested because [missing context / bias / conflicting data], so we should verify [check].",
      "Reading a colonial governor's report claiming 'complete local peace,' students mark it a high-intensity hotspot because tax records show widespread boycotts that same month.",
      "In the Hotspots routine, what makes a sentence a 'hotspot'?",
      [
        "It contains contested claims, hidden assumptions, or loaded language worth verifying",
        "It is the longest sentence in the paragraph regardless of its meaning",
        "It states an uncontroversial date agreed upon by all archives"
      ], 0, "Hotspots trains students to detect high-stakes points of spin, ambiguity, or controversy."),

    r("pz-layers", "Layers", ["digging"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Analyze a rich text, speech, or historical artifact across 5 distinct layers: Narrative, Aesthetic, Mechanical (craft), Dynamic (tension/energy), and Connections.",
        "Pick the 2–3 layers most revealing for your source.",
        "Explain how those layers work together to influence the audience."
      ],
      "Narrative layer: [story]. Craft/Dynamic layer: [rhetorical choice] builds tension by [effect]. Connection layer: This echoes [broader historical theme].",
      "Analyzing Lincoln's Gettysburg Address: Narrative = honoring fallen soldiers; Mechanical = brief 272-word rhythm; Dynamic = reframing the Declaration's 'all men are created equal.'",
      "How does the Layers routine deepen close reading of primary sources?",
      [
        "It examines not just what a source says, but how its craft, tensions, and context work together",
        "It limits analysis strictly to summarizing the plot in one bullet",
        "It ranks sources solely by how many paragraphs they contain"
      ], 0, "Layers reveals how structure, word craft, and historical resonance combine to create meaning."),

    r("pz-options-diamond", "Options Diamond", ["digging"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Identify the two competing poles of a tough civic or historical dilemma (left and right corners).",
        "Brainstorm creative compromise or synthesis options that draw from both sides (top and bottom).",
        "Weigh which path best balances competing values and constraints."
      ],
      "Pole A: [option A]. Pole B: [option B]. Synthesis Option: We could combine [strength of A] with [safeguard from B] to address [tension].",
      "Framing 1787 Constitutional Convention representation: Pole A = population-based (Virginia Plan); Pole B = equal per state (New Jersey Plan); Synthesis = bicameral Great Compromise.",
      "How does the Options Diamond counter the False Dilemma fallacy?",
      [
        "It pushes thinkers to generate nuanced middle-ground and synthesis paths beyond two extremes",
        "It forces every debate to pick only one extreme side immediately",
        "It removes all disagreement by ignoring stakeholder concerns"
      ], 0, "Options Diamond breaks binary thinking by mapping creative compromises and hybrid solutions."),

    r("pz-options-explosion", "Options Explosion", ["digging"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "List the obvious options already on the table for a historical or civic problem.",
        "Brainstorm hidden, creative, or unconventional options nobody has mentioned yet.",
        "Review the expanded list to spot overlooked solutions and evaluate feasibility."
      ],
      "Obvious choices: [A or B]. Hidden options we uncovered: [C, D, E]. The most promising overlooked option is [choice] because [reason].",
      "Addressing Lake Champlain phosphorus runoff: Obvious = ban fertilizer or do nothing; Explosion = wetland buffers, farmer tax incentives, rain gardens, and municipal stormwater capture.",
      "What is the main goal of Options Explosion?",
      [
        "Uncovering creative, overlooked possibilities before narrowing down to a decision",
        "Proving that the first obvious idea is always the best solution",
        "Eliminating every option that requires community collaboration"
      ], 0, "Options Explosion widens the decision space so policy and historical analysis aren't trapped in narrow choices."),

    r("pz-projecting-across-distance", "Projecting Across Distance", ["digging"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Examine a local policy, trend, or event in your community or region.",
        "Project how this same issue looks in a distant geographic region or different culture.",
        "Compare what stays universal and what shifts because of local geography or governance."
      ],
      "Here in [local place], [issue] plays out as [pattern]. Projected to [distant region], it shifts because [geographic/civic factor].",
      "Comparing Vermont watershed conservation with Mekong River basin governance reveals how international borders complicate shared-river agreements.",
      "What geographic skill does Projecting Across Distance strengthen?",
      [
        "Comparing how scale, place, and local institutions reshape shared global challenges",
        "Assuming every region on Earth faces identical economic constraints",
        "Measuring straight-line mileage on a globe without context"
      ], 0, "Projecting Across Distance trains spatial perspective-taking across scales and regions."),

    r("pz-projecting-across-time", "Projecting Across Time", ["digging"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Analyze how an issue, technology, or norm functions today.",
        "Project backward (50–200 years ago) and forward (50 years ahead) to trace continuity and change.",
        "Identify what forces drive change and what deeper patterns endure."
      ],
      "In the past ([era]), [topic] worked by [past norm]. Today it is [present]. Looking ahead, [driver] may transform it while [continuity] endures.",
      "Projecting news media across time: 1850s partisan print broadsheets → today's algorithmic feeds → future AI-verified civic journalism, with persistent battles over trust.",
      "Which core historical thinking concept aligns directly with Projecting Across Time?",
      [
        "Continuity and Change Over Time (CCOT) across past, present, and future",
        "Treating every historical century as completely unrelated to today",
        "Focusing solely on memorizing single-day battle dates"
      ], 0, "Projecting Across Time makes Continuity and Change Over Time concrete and forward-looking."),

    r("pz-red-light-yellow-light", "Red Light, Yellow Light", ["digging"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Read an argument, news article, or speech looking for signs of questionable reasoning.",
        "Mark 'Yellow Lights' (mild bias, vague wording, missing context) and 'Red Lights' (clear logical fallacies, cherry-picked stats, unsupported leaps).",
        "Explain why each flagged spot requires pausing before believing the claim."
      ],
      "Yellow Light: '[phrase]' needs context because [reason]. Red Light: '[claim]' commits [fallacy/flaw] because [explanation].",
      "Auditing a campaign flyer: Yellow Light = 'many experts agree' (unnamed); Red Light = 'if we pass this zoning rule, every business will close' (Slippery Slope).",
      "In Red Light, Yellow Light, what warrants a 'Red Light' flag?",
      [
        "A clear logical fallacy, fabricated statistic, or major unsupported leap in reasoning",
        "Any sentence that uses a vocabulary word you had to look up",
        "A well-cited primary quote that disagrees with your first guess"
      ], 0, "Red Lights mark serious falsehoods or fallacies, while Yellow Lights signal bias or missing nuance."),

    r("pz-reporters-notebook", "Reporter's Notebook", ["digging"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Split your notes into two columns: 'Facts & Events' (verifiable) vs. 'Thoughts & Feelings' (perspectives/interpretations).",
        "Mark each item as Clear (verified) or Needs Checking (uncertain).",
        "Draft a fair, balanced report distinguishing confirmed facts from contested viewpoints."
      ],
      "Verified Facts: [events]. Contested Perspectives/Feelings: [views]. Still Needs Checking: [open fact check].",
      "Investigating the 1770 Boston Massacre: Facts = shots fired on King Street, 5 colonists killed; Perspectives = Paul Revere's engraving vs. Captain Preston's trial testimony.",
      "Why does Reporter's Notebook separate Facts from Thoughts & Feelings?",
      [
        "It prevents partisan spin or emotional reactions from masquerading as verified fact",
        "It proves that people's perspectives have no value in history",
        "It removes the need to double-check uncertain claims"
      ], 0, "Like investigative journalism, history requires separating corroborated facts from interpretive viewpoints."),

    r("pz-see-think-me-we", "See, Think, Me, We", ["digging"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "See & Think: Observe closely and interpret a photograph, artwork, or primary text.",
        "Me: Name a personal connection, question, or feeling the work sparks in you.",
        "We: Zoom out—how does this connect to bigger human, civic, or global stories?"
      ],
      "I see [detail] and think [meaning]. For Me, this connects to [personal reflection]. For We, it speaks to [larger human/civic theme].",
      "Viewing Dorothea Lange's Migrant Mother: See/Think = strain and resilience in 1936; Me = imagining family worry; We = how economic safety nets shape dignity.",
      "What shift happens when moving from 'Me' to 'We'?",
      [
        "Connecting personal empathy outward to shared civic, historical, and human themes",
        "Forgetting everything observed in the image during the See step",
        "Replacing evidence with a private diary entry unrelated to the source"
      ], 0, "Me → We bridges personal resonance with broader historical and civic significance."),

    r("pz-step-inside", "Step Inside", ["digging"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Choose a person, group, or even an object inside a historical scene or primary source.",
        "Ask three questions in character: What can this person perceive? What might they know or believe? What might they care about?",
        "Anchor every answer to historical evidence from the period (avoiding modern anachronisms)."
      ],
      "Stepping inside [person/role]: I perceive [clue]. I believe [period-accurate view] and care deeply about [priority] because [context].",
      "Stepping inside a 14th-century Timbuktu manuscript scribe: perceives caravan arrivals, knows Islamic jurisprudence, and cares about preserving family libraries across generations.",
      "What keeps 'Step Inside' historically accurate rather than pure fiction?",
      [
        "Grounding the character's perceptions and priorities in period-specific evidence",
        "Giving historical figures modern 21st-century slang and technology",
        "Ignoring the historical context so any guess is equally valid"
      ], 0, "Evidence-based historical empathy distinguishes true perspective-taking from anachronism."),

    r("pz-take-a-stand", "Take a Stand", ["digging", "controversies"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Read a complex civic or ethical dilemma and take an initial position backed by reasons.",
        "Listen actively to peers with opposing or nuanced stances.",
        "Stand back and note whether your stance shifted, deepened, or stayed firm—and why."
      ],
      "My stance is [position] primarily because [evidence/value]. After hearing [counter-view], I [refined/maintained] my stance by [explanation].",
      "Debating whether historical monuments to controversial leaders should be contextualized, relocated to museums, or removed, students track how peer evidence shifts their reasoning.",
      "In Take a Stand, why is revisiting your position after discussion encouraged?",
      [
        "Updating your stance in response to stronger evidence is a hallmark of critical thinking",
        "Changing your mind proves your original preparation was a waste of time",
        "Good debaters must always repeat their opening sentence unchanged"
      ], 0, "Intellectual courage includes revising a claim when compelling new evidence or values emerge."),

    r("pz-the-3-whys", "The 3 Whys", ["digging", "global"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Why might this topic, event, or issue matter to ME?",
        "Why might it matter to the PEOPLE AROUND ME (my school, town, or state)?",
        "Why might it matter to the WORLD (globally or across generations)?"
      ],
      "1) To me: [personal stake]. 2) To my community: [local impact]. 3) To the world: [global/long-term significance].",
      "Analyzing clean energy grids: Me = lower family utility bills; Community = Vermont winter resilience; World = cutting global carbon emissions and supply-chain shifts.",
      "How do the 3 Whys expand student thinking?",
      [
        "They scale significance outward from personal stakes to local community to global impact",
        "They ask the exact same trivia question three times in a row",
        "They focus strictly on international politics while ignoring local communities"
      ], 0, "The 3 Whys builds concentric civic awareness connecting self, community, and world."),

    r("pz-the-story-routine", "The Story Routine (Main, Side, Hidden)", ["digging"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Main Story: Summarize the dominant, textbook, or headline account of an event.",
        "Side Story: Identify quieter parallel storylines happening alongside the main narrative.",
        "Hidden Story: Uncover voices, causes, or archival silences left out of the dominant account."
      ],
      "Main Story: [dominant narrative]. Side Story: Meanwhile, [parallel group/event]. Hidden Story: Often left out is [marginalized voice/factor], shown by [source].",
      "American Revolution: Main = colonial leaders & battles; Side = Haudenosaunee diplomatic splits; Hidden = Black Loyalists and enslaved people seeking freedom via Dunmore's Proclamation.",
      "What does the 'Hidden Story' layer push historians to look for?",
      [
        "Archival silences, overlooked causes, and marginalized perspectives missing from headlines",
        "Secret conspiracy theories with zero historical documentation",
        "A shorter version of the exact same Main Story"
      ], 0, "Distinguishing Main, Side, and Hidden stories develops sophisticated historiographical awareness."),

    r("pz-think-feel-care", "Think, Feel, Care", ["digging"], ["6", "8", "9"], "Grades 6–9",
      [
        "Choose a person situated within a complex social or historical system.",
        "Ask: How do they understand this system (Think)? What emotional response do they have (Feel)? What values or priorities matter most to them (Care)?",
        "Compare two actors inside the same system to see why conflict arises."
      ],
      "Inside [system], [person] thinks [belief], feels [emotion], and cares most about [core priority], which explains why they acted by [action].",
      "Inside the 19th-century Lowell Mill system: a mill worker thinks wages bring independence, feels worn down by 13-hour shifts, and cares about fair hours and family support.",
      "How does Think, Feel, Care help explain historical conflict?",
      [
        "It reveals how different roles inside one system shape competing beliefs, emotions, and priorities",
        "It assumes everyone inside a system shares identical feelings and goals",
        "It replaces institutional analysis with guessing random moods"
      ], 0, "Mapping Think, Feel, and Care humanizes actors inside structural economic and political systems."),

    r("pz-tug-for-truth", "Tug for Truth", ["digging", "controversies"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Identify a contested truth claim (e.g., 'Did Policy X actually cause Outcome Y?').",
        "Gather 'tugs' (pieces of evidence) pulling toward True and tugs pulling toward False/Uncertain.",
        "Rank strongest vs. weakest tugs based on source reliability, and flag 'What If' questions."
      ],
      "Claim under test: [claim]. Strongest tug for True: [evidence]. Strongest tug against: [counter-evidence]. Verdict: Evidence leans [direction] because [reasoning].",
      "Testing 'The Treaty of Versailles alone caused WWII': Tugs for True = German economic/political resentment; Tugs against = Great Depression, ideological choices, appeasement.",
      "How is Tug for Truth different from a pure opinion poll?",
      [
        "It weighs the strength and reliability of concrete evidence pulling on both sides of a truth claim",
        "It counts whichever side shouts the largest number of unsupported opinions",
        "It avoids examining any counter-evidence that weakens your favorite thesis"
      ], 0, "Tug for Truth teaches students to weigh evidentiary quality rather than mere opinion count."),

    r("pz-tug-of-war", "Tug of War", ["digging", "controversies"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Draw a tug-of-war rope representing two opposing sides of a fairness or policy dilemma.",
        "Place strong reasons ('tugs') on BOTH ends of the rope—even for the side you disagree with.",
        "Place 'What if...?' questions above the rope to capture tricky gray areas."
      ],
      "Side A Tug: [strongest argument for A]. Side B Tug: [strongest argument for B]. Gray-Area Question: What if [nuanced scenario]?",
      "Dilemma: 'Should cities ban gas leaf blowers?' Side A tugs = noise & air health; Side B tugs = landscaper equipment cost; What if = rebate subsidies for electric gear?",
      "Why must students place strong tugs on BOTH sides in Tug of War?",
      [
        "It prevents straw-manning and forces honest engagement with the strongest counterarguments",
        "It ensures nobody can ever take a reasoned stance at the end",
        "It makes both sides look equally weak and unconvincing"
      ], 0, "Steel-manning both sides of the rope builds fair civic deliberation and stronger rebuttals."),

    r("pz-unveiling-stories", "Unveiling Stories", ["digging", "global"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Examine a global news photo, artifact, or headline through 5 questions: What is the story? What is the human story? What is the world story? What is the new story? What is the untold story?",
        "Connect the intimate human detail to larger global systems.",
        "Flag whose voices still need to be heard."
      ],
      "Human story: [individual experience]. World story: This connects to [global force]. Untold story: We still need to hear from [missing voice].",
      "Examining a photo of a cobalt miner's family: Human = daily livelihood & school hopes; World = global smartphone/EV battery supply chains; Untold = local union organizers.",
      "What makes Unveiling Stories especially powerful for Global Studies?",
      [
        "It links individual human experiences directly to global systems while exposing untold voices",
        "It reduces complex international events to a single 3-word caption",
        "It ignores human impact to focus only on GDP totals"
      ], 0, "Unveiling Stories reveals how local lives and global networks intertwine."),

    r("pz-values-identities-actions", "Values, Identities, Actions", ["digging", "controversies"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Values: What core values does this text, monument, or policy invite us to think about?",
        "Identities: Who is this work speaking about—and who is left out?",
        "Actions: What civic or personal actions might this inspire people to take?"
      ],
      "Values: [work] highlights [value]. Identities: It centers [group] while leaving out [group]. Actions: It invites us to [concrete civic action].",
      "Analyzing the 1963 March on Washington program: Values = civil equality & economic justice; Identities = coalition of labor, youth, and faith groups; Actions = legislative advocacy.",
      "Which three dimensions does Values, Identities, Actions ask students to examine?",
      [
        "Core ethical values, whose identities are represented or excluded, and resulting actions",
        "Dollar prices, textbook chapter numbers, and quiz point totals",
        "Artistic brush strokes, canvas dimensions, and gallery admission fees"
      ], 0, "Values, Identities, Actions links civic ideals directly to inclusion and real-world agency."),

    r("pz-what-can-be", "What Can Be", ["digging"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Review a real-world historical or current problem carefully ('What is').",
        "Explore what might become possible if key barriers changed ('What can be').",
        "Identify concrete steps and allies needed to move from 'What is' toward 'What can be.'"
      ],
      "What is: [current reality]. What can be: [hopeful, realistic vision]. One concrete bridge between them is [action/policy].",
      "Studying municipal composting: What is = 30% landfill food waste; What can be = neighborhood soil hubs; Bridge = Vermont Act 148 curbside collection.",
      "How does What Can Be balance idealism with critical thinking?",
      [
        "It pairs imaginative civic vision with concrete steps grounded in current realities",
        "It ignores present obstacles to write pure science fiction",
        "It focuses only on listing problems without exploring solutions"
      ], 0, "What Can Be channels analytical understanding into constructive civic problem-solving."),

    r("pz-who-am-i", "Who Am I?", ["digging"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Consider a historical actor, community, or yourself across multiple overlapping identities (role, place, beliefs, heritage, generation).",
        "Notice how different contexts bring certain identities to the foreground.",
        "Reflect on how identity shapes choices, loyalties, and perspective."
      ],
      "In [context], [person/group]'s identity as [role/belonging] shaped their choices by [effect], especially when interacting with [other identity].",
      "Examining a 1776 Vermont settler who was simultaneously a New Hampshire land-grant farmer, former British subject, and town meeting voter shows why loyalties were complex.",
      "What insight does the Who Am I? routine reveal about historical actors?",
      [
        "People hold multiple overlapping identities that shape their decisions in different contexts",
        "Every person in a historical era can be summed up by one single label",
        "Identity has zero influence on how people write primary sources"
      ], 0, "Recognizing layered identities prevents stereotyping historical and contemporary groups."),

    /* ===================== 4. SYNTHESIZING & ORGANIZING IDEAS ===================== */
    r("pz-plus-one", "+1 Routine", ["synthesizing"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "After a reading or lesson, write down 3–4 key ideas you remember from memory (no notes!).",
        "Pass your paper to a classmate, who reads your list and adds ONE ('+1') important missing detail, connection, or nuance.",
        "Rotate 2–3 times, then review your enriched synthesis sheet."
      ],
      "My core recalls: [3 ideas]. Peer +1 addition: Don't forget [key connection/evidence] because [why it matters].",
      "After studying the Trans-Saharan trade, a student recalls gold, salt, and camels; peers add '+1: Timbuktu libraries' and '+1: spread of Islam along merchant networks.'",
      "Why do students write their initial list from memory first in the +1 Routine?",
      [
        "Retrieval strengthens memory and shows peers exactly which gaps their +1 can fill",
        "It prevents classmates from reading each other's notes",
        "It replaces the need to check accuracy after the rotation"
      ], 0, "Combining retrieval practice with peer '+1' additions deepens retention and fills blind spots."),

    r("pz-color-symbol-image", "Color, Symbol, Image", ["synthesizing"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "After reading a rich source, choose 1 Color that captures its emotional tone or essence.",
        "Choose 1 Symbol that represents its core concept.",
        "Sketch or describe 1 Image (scene) encapsulating the big idea—and explain each choice with evidence."
      ],
      "Color: [color] because [tone/evidence]. Symbol: [symbol] representing [concept]. Image: [scene] capturing [central theme].",
      "Synthesizing the Enlightenment: Color = bright gold (reason); Symbol = a balanced scale (natural rights & checks); Image = a crowded salon table debating pamphlets.",
      "What makes a Color, Symbol, Image response analytically strong?",
      [
        "Explaining clearly how each visual choice connects back to specific ideas in the text",
        "Picking your favorite color without explaining why it fits the source",
        "Copying an illustration straight from the textbook margin"
      ], 0, "Metaphorical synthesis works when every color, symbol, and image is justified with textual meaning."),

    r("pz-gsce", "Generate-Sort-Connect-Elaborate", ["synthesizing"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Generate: Brainstorm 10–15 key terms, people, and concepts around a unit theme.",
        "Sort: Place the most central ideas near the center of your map and minor ones toward the edges.",
        "Connect & Elaborate: Draw labeled arrows explaining HOW ideas cause, contradict, or reinforce each other."
      ],
      "Central concept: [core idea]. It connects to [concept B] because [causal/thematic link], which elaborates into [example].",
      "Concept-mapping 'Mercantilism': center = state bullion & trade balance; arrows connect to colonies (raw materials), Navigation Acts (tariffs), and enslaved labor.",
      "What turns a brainstorm list into true synthesis in Generate-Sort-Connect-Elaborate?",
      [
        "Sorting by centrality and labeling the exact causal or conceptual links between ideas",
        "Writing all vocabulary words neatly in a single vertical column",
        "Drawing unlabeled lines randomly between every box on the page"
      ], 0, "Sorting hierarchy and naming relationships transforms isolated facts into connected understanding."),

    r("pz-headlines", "Headlines", ["synthesizing"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Ask: If you had to write a sharp newspaper headline capturing the heart of today's topic, what would it be?",
        "Keep it concise (6–12 words) yet conceptually precise—not vague clickbait.",
        "Write 2 sentences explaining why your headline captures the core takeaway."
      ],
      "Headline: '[Crisp 6–12 word synthesis headline].' This captures the core issue because [key evidence/tension].",
      "After studying the Printing Press: 'Movable Type Shatters Information Monopolies, Fueling Reform and Scientific Debate Across Europe.'",
      "Which headline best fulfills the Headlines thinking routine?",
      [
        "Silver Flows Link Potosí Mines to Ming Markets, Reshaping Global Trade",
        "History Stuff Happened in the 1500s Around the World",
        "Chapter 4 Reading Notes About Trade and Money"
      ], 0, "A strong Headline distills the core causal or thematic essence in crisp, specific language."),

    r("pz-micro-lab", "Micro Lab Protocol", ["synthesizing"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Form trios. Person 1 speaks uninterrupted for 1–2 minutes while Peers 2 and 3 listen silently.",
        "Pause for 20 seconds of silence to absorb what was said before Person 2 speaks, then Person 3.",
        "Open full group discussion connecting overlapping insights and tensions."
      ],
      "During my turn: [core argument + evidence]. Connecting to what [Peer] shared, I noticed [shared pattern or contrast].",
      "Preparing for a Grade 9 Harkness debate on imperialism, trios use timed uninterrupted turns so every student articulates a full evidence-backed claim before open cross-talk.",
      "Why does the Micro Lab Protocol include brief silence between speakers?",
      [
        "It lets listeners truly process the speaker's reasoning instead of rehearsing an interruption",
        "It fills extra class time when nobody has prepared notes",
        "It forces every member of the trio to repeat the exact same point"
      ], 0, "Structured listening and short reflective pauses produce far deeper, more equitable discussions."),

    r("pz-take-note", "Take Note", ["synthesizing"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Listen or read attentively WITHOUT frantically transcribing every word.",
        "At the end (or after a key chunk), pause and jot down ONE of four prompts: What is the most important point? What are you finding challenging/puzzling? What question would you love to discuss? What is something you found interesting?",
        "Compare your Take Note with a partner to capture what matters most."
      ],
      "Most important point: [core idea]. Lingering puzzle/question for discussion: [open question].",
      "After watching a 10-minute documentary clip on decolonization, students put pens down during viewing, then synthesize the single most pivotal turning point and one seminar question.",
      "Why does Take Note ask students to pause and write AFTER listening or reading?",
      [
        "Listening fully first lets your brain filter for big ideas instead of mindlessly transcribing",
        "Writing during class is never useful for studying",
        "It ensures you only remember the final sentence of a video"
      ], 0, "Delayed synthesis trains selective attention and conceptual note-taking over verbatim copying."),

    r("pz-the-4-cs", "The 4 Cs", ["synthesizing"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Connections: What links do you see between this text and your life, other texts, or history?",
        "Challenge: Which claim, assumption, or perspective in the text do you want to argue with?",
        "Concepts: Which 1–2 big ideas from the text are most important to hold onto?",
        "Changes: What shifts in attitude, thinking, or action does the text suggest?"
      ],
      "Connection: [link]. Challenge: I question [claim] because [reason]. Key Concept: [big idea]. Change: This nudges us toward [shift].",
      "Discussing an op-ed on AI and journalism: Connection = SIFT lateral reading; Challenge = assumes schools can't teach verification; Concept = provenance; Change = check sources first.",
      "What does the 'Challenge' step in The 4 Cs invite students to do?",
      [
        "Push back thoughtfully on an idea, bias, or assumption in the text using reasoning",
        "Skip any paragraph in the reading that feels difficult",
        "Agree completely with the author to keep seminar polite"
      ], 0, "The 4 Cs balances empathy and synthesis with rigorous critical pushback."),

    r("pz-word-phrase-sentence", "Word-Phrase-Sentence", ["synthesizing"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Read a primary source or rich article independently.",
        "Select: 1 WORD that struck you as powerful, 1 PHRASE that moved or provoked you, and 1 SENTENCE that captures a core meaning of the text.",
        "Share choices in small groups to spot patterns, omissions, and themes across the whole text."
      ],
      "Word: '[word]' (signals [tone]). Phrase: '[phrase]' (shows [tension]). Sentence: '[sentence]' (captures [central claim]).",
      "Reading the 1777 Vermont Constitution: Word = 'inherently'; Phrase = 'free and independent'; Sentence = clause abolishing adult slavery—revealing revolutionary ideals and limits.",
      "Why does sharing Word-Phrase-Sentence choices in a group work so well?",
      [
        "Comparing what different readers highlighted uncovers recurring themes and contrasting angles",
        "It replaces the need to read more than one sentence of the document",
        "It guarantees every student picks the exact same word"
      ], 0, "Aggregating individual textual anchors quickly maps a complex document's emotional and thematic core."),

    /* ===================== 5. INVESTIGATING OBJECTS & SYSTEMS ===================== */
    r("pz-creative-hunt", "Creative Hunt", ["systems"], ["6", "8", "9"], "Grades 6–9",
      [
        "Pick an everyday or historical object/system (a compass, printing press, city bus network, or ballot).",
        "Hunt for its Main Purpose, its Parts & Purposes, what is especially clever/creative about its design, and who it serves or leaves out.",
        "Propose one design improvement inspired by your hunt."
      ],
      "Main purpose of [object/system]: [goal]. Clever design feature: [part] works by [how]. Overlooked user or flaw: [gap].",
      "Investigating the magnetic compass & astrolabe: Main purpose = open-ocean navigation; Clever feature = latitude + heading without coastline; Gap = longitude still required marine chronometers.",
      "What does Creative Hunt train students to notice about human inventions and institutions?",
      [
        "How purposeful design choices solve real problems while still leaving trade-offs or gaps",
        "That historical inventions appeared by pure accident without human needs",
        "Only the monetary cost of raw materials in an object"
      ], 0, "Creative Hunt blends systems analysis with design thinking for historical and civic innovations."),

    r("pz-parts-people-interactions", "Parts, People, Interactions", ["systems"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Parts: List the physical pieces, rules, or institutions inside a system.",
        "People: Identify every group of people connected to or affected by the system.",
        "Interactions: Trace how those people and parts influence each other—and what happens if one piece changes."
      ],
      "Parts: [rules/tools]. People: [stakeholders]. Interaction: When [Part A] shifts, [Group B] responds by [behavior], creating [system outcome].",
      "Mapping a school cafeteria food system: Parts = budget, farms, trays; People = cooks, farmers, students; Interaction = local VT farm contracts shift menus and seasonal costs.",
      "How does adding 'People' and 'Interactions' improve basic systems mapping?",
      [
        "It shows how human incentives, power, and feedback loops drive how rules play out in reality",
        "It removes all institutional rules from the diagram",
        "It lists names of people without showing how they affect one another"
      ], 0, "Real social systems are powered by how people interact with rules and resources."),

    r("pz-slow-complexity-capture", "Slow Complexity Capture", ["systems"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Find: Notice a complex object, map, policy, or historical photograph and spend quiet time observing.",
        "Capture: Sketch or diagram its layers, connections, and hidden mechanics.",
        "Explain & Wonder: Explain how its pieces interact and ask what deeper forces keep it complex."
      ],
      "At first glance, [subject] looks simple, yet slowing down reveals [hidden layer/interaction]. I now wonder [systems question].",
      "Slowly diagramming a 1930s redlining map of a U.S. city captures how bank risk grades, highway routes, and school funding interlocked across decades.",
      "Why does Slow Complexity Capture emphasize slowing down before explaining?",
      [
        "Rushed glances miss nested layers, subtle details, and interlocking system causes",
        "Slowing down helps you avoid noticing contradictions in the evidence",
        "It is meant only for memorizing dates rather than understanding systems"
      ], 0, "Slow observation uncovers structural complexity that snap judgments overlook."),

    r("pz-ways-things-complex", "Ways Things Can Be Complex", ["systems"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Examine a historical event or civic problem through 4 kinds of complexity: Complexity of Parts (many moving pieces), Complexity of Interactions (feedback loops), Complexity of Perspectives (clashing values), and Complexity Over Time (shifting causes).",
        "Identify which types of complexity dominate your topic.",
        "Explain why a simplistic one-sentence fix fails."
      ],
      "[Topic] is complex in [type of complexity] because [specific evidence], which explains why simple fixes often create [unintended consequence].",
      "Housing affordability in Burlington: Parts = zoning, wages, transit; Perspectives = renters vs. homeowners; Time = decades of underbuilding and demographic shifts.",
      "What is the benefit of naming the specific 'Ways Things Can Be Complex'?",
      [
        "It helps analysts diagnose exactly why an issue is hard rather than calling everything 'complicated'",
        "It proves that complex social problems can never be studied or improved",
        "It reduces every historical crisis to a single villain"
      ], 0, "Diagnosing parts, interactions, perspectives, and time turns vague complexity into sharp analysis."),

    /* ===================== 6. PERSPECTIVE-TAKING ===================== */
    r("pz-feelings-and-options", "Feelings and Options", ["perspective"], ["6", "8", "9"], "Grades 6–9",
      [
        "Identify everyone involved in a digital, school, or community dilemma.",
        "Feel: Name what each person might be feeling and why.",
        "Imagine & Say: Brainstorm respectful options and decide what constructive action to take."
      ],
      "In this dilemma, [Person A] may feel [emotion] while [Person B] feels [emotion]. A constructive option that respects both is [action].",
      "Handling a heated class rumor posted online: students map feelings of the targeted peer, bystanders, and poster, then choose verification and private de-escalation.",
      "How does Feelings and Options support healthy civic and digital citizenship?",
      [
        "It pairs emotional empathy with practical, respectful problem-solving options",
        "It tells students to ignore everyone's feelings and win the argument fast",
        "It focuses only on punishing mistakes without brainstorming solutions"
      ], 0, "Feelings and Options builds empathetic, solution-oriented civic decision-making."),

    r("pz-my-perspective-other", "My Perspective, Other Perspectives", ["perspective"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "State your own perspective on a topic and trace what experiences or values shaped it.",
        "Identify someone with a genuinely different perspective and articulate their strongest reasoning fairly.",
        "Compare where your two perspectives overlap and where they genuinely diverge."
      ],
      "My perspective is [view], shaped by [value/experience]. Someone from [other background] might view this as [other view] because [reason]. We overlap on [shared ground].",
      "Comparing urban vs. rural perspectives on gas taxes: urban commuters prioritize transit funding, rural drivers worry about long essential commutes, yet both value reliable roads.",
      "What key step distinguishes My Perspective, Other Perspectives from simple debate?",
      [
        "Examining what shaped your own lens while fairly articulating another group's strongest reasons",
        "Proving your own perspective has zero personal influence or bias",
        "Summarizing the other side using their weakest possible quote"
      ], 0, "Self-awareness plus fair representation of others unlocks constructive civic dialogue."),

    r("pz-pass-the-parcel", "Pass the Parcel", ["perspective"], ["6", "8", "9"], "Grades 6–9",
      [
        "Present a historical event, artifact, or dilemma as a 'parcel' wrapped in layers of interpretation.",
        "Each student peels one layer by adding a fresh perspective, stakeholder voice, or hidden context before passing it on.",
        "Review all unwrapped layers together to see the fuller picture."
      ],
      "Peeling back another layer of [event]: Adding [stakeholder/context] changes how we understand [detail] because [reason].",
      "Unwrapping the 1893 Chicago World's Fair layer by layer: architectural marvels → industrial labor strikes → Ida B. Wells's protest pamphlet on exclusion.",
      "What metaphor drives the Pass the Parcel thinking routine?",
      [
        "Every perspective added peels back another layer toward a richer, multi-sided understanding",
        "Only the final person holding the paper gets to speak in class",
        "Historical events have just one outer wrapper and nothing underneath"
      ], 0, "Collaborative layering reveals how no single viewpoint holds the entire story."),

    r("pz-same-and-different", "Same and Different", ["perspective"], ["6", "8"], "Grades 6–8",
      [
        "Compare two historical groups, primary sources, or communities.",
        "List genuine similarities ('Same') AND meaningful differences ('Different')—avoiding shallow stereotypes.",
        "Explain why spotting both similarities and differences matters for fairness."
      ],
      "[Group/Source A] and [Group/Source B] share [meaningful similarity], yet they differ in [key difference] because of [context].",
      "Comparing ancient Athens and Han Dynasty governance: Same = civic hierarchies and written laws; Different = direct citizen assembly vs. merit-based civil service exams.",
      "Why does Same and Different insist on examining BOTH similarities and differences?",
      [
        "Focusing only on differences creates stereotypes, while focusing only on similarities erases context",
        "It guarantees both historical societies were identical in every way",
        "It fills two columns equally without requiring any historical evidence"
      ], 0, "Balanced comparison builds nuance without stereotyping or erasing distinct contexts."),

    r("pz-same-diff-connect-engage", "Same, Different, Connect, Engage", ["perspective"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Same & Different: Identify ways a person or community in a source is similar to and different from you.",
        "Connect: Notice ways you and they are linked as human beings or via shared systems.",
        "Engage: Ask what you would want to ask, listen for, or learn directly from them."
      ],
      "Same: [shared trait]. Different: [distinct context]. Connect: We are linked through [shared humanity/system]. Engage: I would love to ask them [curious question].",
      "Studying oral histories from Vermont's New American communities: Same = family hopes; Different = migration journeys; Connect = shared neighborhoods; Engage = respectful interview questions.",
      "What does the 'Engage' step cultivate in students?",
      [
        "Respectful curiosity and readiness to listen and learn directly from other perspectives",
        "Judging unfamiliar cultures quickly from a distance",
        "Ending inquiry once you list two surface differences"
      ], 0, "Engage turns passive comparison into active empathy and inquiry."),

    r("pz-seek-to-see", "Seek to See", ["perspective"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Look closely at a person or community represented in a photo, text, or history unit.",
        "Identify multiple facets of their lived humanity (strengths, hopes, daily routines, challenges) beyond a single headline.",
        "Ask: What might outsiders easily overlook if they only glance briefly?"
      ],
      "Looking beyond the headline of [group/person], I see [strengths/daily life/agency]. Outsiders might overlook [nuance] unless they examine [source].",
      "Studying medieval West Africa through Timbuktu astronomy manuscripts lets students see intellectual agency rather than reducing the region to gold trade alone.",
      "How does Seek to See combat the 'Danger of a Single Story'?",
      [
        "It intentionally looks for full human agency, complexity, and overlooked dimensions beyond stereotypes",
        "It replaces primary sources with fictional biographies",
        "It focuses only on tragic headlines to create quick sympathy"
      ], 0, "Seek to See trains learners to look past reductive labels toward full human complexity."),

    r("pz-stop-look-listen", "Stop, Look, Listen", ["perspective"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Stop: Pause your quick judgment or assumptions about a claim or source.",
        "Look: Examine what evidence, creator clues, and visual framing are actually present.",
        "Listen: Tune in to what voices are speaking—and whose voices are quiet or absent."
      ],
      "Stopping my first assumption, I look closely at [clue] and listen to [voice present], while noticing that [absent voice] is not heard here.",
      "Reviewing a 19th-century railroad brochure advertising western land: Stop = check sales bias; Look = idealized farm sketches; Listen = corporate voice loud, Indigenous voices absent.",
      "What does the 'Listen' step remind students to check in historical and media sources?",
      [
        "Both the voices being amplified and the voices missing or silenced from the source",
        "Only the volume of background music in a documentary",
        "Whether the author agrees with your personal opinion"
      ], 0, "Stop, Look, Listen slows snap reactions so students notice framing and missing voices."),

    r("pz-stories", "Stories", ["perspective"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Ask: What story is being told here—and who is the storyteller?",
        "Ask: What other accounts or counter-stories exist about these same events?",
        "Ask: How does the storyteller's purpose shape which details get emphasized or omitted?"
      ],
      "Story told: [account] by [narrator]. Counter-story: [other group] frames this as [alternative account] because [purpose/experience].",
      "Comparing Spanish conquistador chronicles with Nahua accounts in the Florentine Codex reveals two dramatically different stories of the fall of Tenochtitlan.",
      "Why do historians ask 'Who is the storyteller?' in the Stories routine?",
      [
        "A narrator's position, audience, and purpose shape which facts are spotlighted or omitted",
        "Every primary source author lies deliberately on every page",
        "Only secondary textbook authors count as real storytellers"
      ], 0, "Sourcing the narrator reveals how point of view constructs historical narrative."),

    r("pz-true-for-who", "True for Who?", ["perspective"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Examine a bold claim (e.g., 'Industrialization improved life for everyone').",
        "Test it from multiple social positions: Who was this true for? Who was it partially true or false for?",
        "Revise the broad claim into a precise, nuanced historical thesis."
      ],
      "The claim '[broad claim]' was largely true for [Group A] because [evidence], yet false or costly for [Group B] because [evidence].",
      "Testing 'The Roaring Twenties brought universal prosperity': True for booming urban investors and auto executives; false for struggling farmers and Black sharecroppers.",
      "How does asking 'True for Who?' improve historical thesis writing?",
      [
        "It transforms overgeneralizations into nuanced, evidence-backed claims accounting for different groups",
        "It proves that objective historical facts do not exist",
        "It lets you dismiss any claim without looking at data"
      ], 0, "True for Who? sharpens sweeping generalizations into nuanced, accurate historical arguments."),

    /* ===================== 7. CONSIDERING CONTROVERSIES & DILEMMAS ===================== */
    r("pz-sticking-points", "Sticking Points", ["controversies"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Diagnose WHY a civic debate or historical conflict stays stuck by checking 4 roots: Disagreement over Facts, Values, Interests, or Policies/Strategies.",
        "Sort the debate's arguments into those 4 buckets.",
        "Identify which sticking point could actually be resolved with better data vs. value compromise."
      ],
      "This debate is stuck mainly on [Facts / Values / Interests / Policies] because [Side A] prioritizes [X] while [Side B] prioritizes [Y].",
      "Debating school phone bans: Fact sticking point = test-score studies; Value sticking point = student autonomy vs. focus; Policy sticking point = lockable pouches vs. classroom bins.",
      "Why is distinguishing a 'Fact' sticking point from a 'Value' sticking point useful?",
      [
        "Fact disputes can be tested with better evidence, whereas value clashes require empathy and compromise",
        "Value disputes can always be solved instantly with a calculator",
        "Fact disputes mean both sides are automatically making things up"
      ], 0, "Pinpointing the exact root of a deadlock prevents unproductive shouting matches."),

    r("pz-here-now-there-then", "Here Now / There Then", ["controversies"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Here Now: Write honestly about how people judge a controversial practice or belief using today's norms.",
        "There Then: Research how people at the time understood, defended, or protested that same practice in its historical context.",
        "Compare both columns to avoid presentism while still holding clear ethical judgment."
      ],
      "Here Now: Today we judge [practice] as [modern view]. There Then: In [era], supporters argued [period view] while contemporary critics argued [period dissent].",
      "Examining 18th-century indenture and slavery: Here Now = clear human rights violation; There Then = economic rationalizations existed alongside fierce abolitionist resistance like Vermont's 1777 ban.",
      "What trap does Here Now / There Then help history students avoid?",
      [
        "Presentism—judging the past blindly without understanding historical context or contemporary dissent",
        "Citing any primary sources written more than 50 years ago",
        "Recognizing that people in the past also argued about justice"
      ], 0, "Here Now / There Then separates modern judgment from historical context—including voices of dissent in that era."),

    /* ===================== 8. GENERATING POSSIBILITIES & ANALOGIES ===================== */
    r("pz-creative-comparisons", "Creative Comparisons", ["possibilities"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Choose a Social Studies concept (e.g., Federalism, Inflation, Cultural Diffusion).",
        "Compare it to an unexpected category (an ecosystem, sports game, kitchen recipe, or machine).",
        "Explain 2 ways the analogy fits accurately AND 1 place where the analogy breaks down."
      ],
      "[Concept] is like [unexpected analogy] because [similarity 1] and [similarity 2]; however, the analogy breaks down where [key limit].",
      "Checks and balances is like a three-person rock-paper-scissors team where no single player dominates—though it breaks down because branches must also cooperate to govern.",
      "Why should a strong Creative Comparison include where the analogy breaks down?",
      [
        "Identifying an analogy's limits prevents false equivalence and proves deep conceptual mastery",
        "It shows the analogy was completely wrong and should be erased",
        "It makes the comparison shorter without explaining the concept"
      ], 0, "Testing both fit and limits turns creative analogies into sharp analytical models."),

    r("pz-creative-questions", "Creative Questions", ["possibilities"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Brainstorm a rapid list of at least 8 questions about an event, policy, or artifact—welcoming bold, unusual angles.",
        "Transform one basic factual question into a deeper 'Why', 'How', or 'What if' inquiry question.",
        "Pick the most fertile question to anchor a research mini-project."
      ],
      "Starter fact question: [basic Q]. Upgraded creative inquiry question: What might happen if [shift], and how does [factor] influence [outcome]?",
      "Upgrading 'When did the Silk Road end?' into 'How did ocean caravels shift power away from Central Asian oasis cities after 1500?'",
      "What transforms a closed factual question into a compelling Creative Question?",
      [
        "Opening it to causation, perspective, or counterfactual possibilities requiring evidence",
        "Making sure it can be answered with a single date or yes/no",
        "Adding unnecessary jargon so classmates cannot understand it"
      ], 0, "Upgrading recall questions into open causal or counterfactual inquiries drives authentic research."),

    r("pz-does-it-fit", "Does It Fit?", ["possibilities"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Examine a proposed solution, historical analogy, or piece of evidence.",
        "Test fit across 4 checkpoints: Does it fit the Problem? The Context/Era? The People affected? Our Core Values?",
        "Decide whether to adopt, adapt, or reject the proposal based on your fit check."
      ],
      "Testing [idea/evidence]: It fits [criterion] well because [reason], yet it falls short on [criterion] because [gap], so we should [adapt/reject].",
      "Testing a proposed quote for a Grade 9 essay: Does it fit the claim? Yes. Does it fit the 1600s time period? Wait—it's from 1840! Reject and find a period-accurate source.",
      "In Does It Fit?, what happens if an idea passes one checkpoint but fails another?",
      [
        "You pinpoint the exact mismatch so you can adapt the solution or select stronger evidence",
        "You ignore the failing checkpoint as long as you like the idea",
        "You assume no solution or evidence can ever work"
      ], 0, "Multi-criteria fit testing catches anachronistic evidence and flawed policy solutions early."),

    r("pz-how-else-and-why", "How Else and Why?", ["possibilities"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Take an existing claim, policy, or way of communicating an idea (e.g., an essay, speech, or law).",
        "Ask 'How else?'—generate 2–3 alternative ways to express, solve, or frame it for a different audience.",
        "Ask 'Why?'—explain why each alternative would change the impact or outcome."
      ],
      "Original approach: [method]. How else? We could reframe it as [alternative] because [audience/purpose reason].",
      "Presenting Vermont town-meeting findings: How else? Turn a 5-page report into an infographic map + 2-minute public comment so busy residents can evaluate budget trade-offs quickly.",
      "What rhetorical and civic skill does How Else and Why? build?",
      [
        "Adapting strategy and communication deliberately to fit different audiences and purposes",
        "Repeating the exact same argument louder when people aren't persuaded",
        "Choosing a random format without thinking about who will read it"
      ], 0, "How Else and Why? fosters flexible problem-solving and audience-aware communication."),

    r("pz-portable-surprise", "Portable Surprise", ["possibilities"], ["6", "8", "9"], "Grades 6–9",
      [
        "Identify the single most surprising fact, twist, or counterintuitive discovery from a lesson.",
        "Explain WHY it surprised you (what expectation did it overturn?).",
        "Package it as a 2-sentence 'portable' insight you could teach a family member at dinner."
      ],
      "Portable Surprise: I expected [assumption], yet evidence showed [surprising discovery]! This matters because [bigger takeaway].",
      "Portable Surprise: 'I assumed medieval world maps always put North at the top—actually, al-Idrisi's 1154 map put South at the top, showing map orientation is a cultural choice!'",
      "Why does explaining what surprised you strengthen learning?",
      [
        "Highlighting violated expectations locks new evidence into long-term memory and sparks curiosity",
        "It lets you skip studying anything that already felt familiar",
        "It focuses only on shock value without connecting to meaning"
      ], 0, "Surprise signals a genuine prediction error—one of the strongest triggers for lasting learning."),

    /* ===================== 9. EXPLORING ART, IMAGES & OBJECTS ===================== */
    r("pz-beginning-middle-end", "Beginning, Middle, End", ["art"], ["6", "8", "9"], "Grades 6–9",
      [
        "Study a historical painting, photograph, or editorial cartoon closely.",
        "Choose whether the scene represents the Beginning, Middle, or End of a story.",
        "Use concrete visual clues to infer what happened just before and what might unfold next."
      ],
      "If this image is the [Middle] of the story, visual clues like [detail] suggest [prior event] happened before and [likely next event] may follow.",
      "Studying Emanuel Leutze's 'Washington Crossing the Delaware': treating it as the Middle highlights desperate winter conditions before and the surprise attack at Trenton after.",
      "What historical skill does Beginning, Middle, End practice with visual sources?",
      [
        "Placing a frozen visual moment into causal sequence using observable clues and context",
        "Writing a fictional story that ignores the actual people in the painting",
        "Listing only the colors visible in the center of the frame"
      ], 0, "Framing an image within sequence connects visual evidence to cause and consequence."),

    r("pz-colors-shapes-lines", "Colors, Shapes, Lines", ["art"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Slow down and catalogue the dominant Colors, repeated Shapes, and directional Lines in a visual source or map.",
        "Notice where those visual choices pull the viewer's eye first.",
        "Explain how those design elements convey mood, hierarchy, or propaganda messaging."
      ],
      "The artist uses [colors], [shapes], and [lines] to pull attention toward [focal point], reinforcing the message that [interpretation].",
      "Analyzing a 1930s WPA poster: bold diagonal lines and warm gold triangles guide the eye upward toward a heroic worker, projecting optimism and collective strength.",
      "Why do historians analyze Colors, Shapes, and Lines in propaganda and cartoons?",
      [
        "Visual composition steers emotion and power hierarchies before the viewer even reads the caption",
        "Colors and shapes have no persuasive effect in political media",
        "It replaces the need to identify who published the poster"
      ], 0, "Visual rhetoric works through color, shape, and leading lines just as much as words."),

    r("pz-elaboration-game", "Elaboration Game", ["art"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Divide an image, map, or artifact into quadrants and pick one section to examine closely.",
        "Person 1 describes one literal detail; Person 2 elaborates by adding further nuance on that same detail; Person 3 extends it even deeper—without jumping to conclusions too fast.",
        "Move to the next section, then synthesize what all details reveal together."
      ],
      "Focusing on [section]: Building on [detail], I also observe [finer nuance], which adds to the scene by [observation].",
      "Examining a Dutch East India Company harbor engraving: student 1 spots ships → student 2 notes warehouse cranes → student 3 spots enslaved dock laborers and foreign flags.",
      "How does the Elaboration Game deepen visual primary-source analysis?",
      [
        "It pushes groups past quick glances to notice fine details that unlock hidden historical clues",
        "It rewards the first person who guesses the painting's title fastest",
        "It encourages ignoring background figures in favor of the center only"
      ], 0, "Layered elaboration uncovers background details that often carry the richest historical evidence."),

    r("pz-listening-ten-times-two", "Listening: Ten Times Two", ["art"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Listen quietly to a historical speech recording, oral history, or protest song for 30–60 seconds and list 10 words/observations you notice.",
        "Listen a SECOND time and push yourself to add 10 brand-new observations (tone, pacing, crowd reaction, background sounds, word emphasis).",
        "Reflect on what only became audible on the second listen."
      ],
      "First listen: [initial cues]. Second listen revealed [deeper tone/emphasis/crowd clue], changing my understanding by [insight].",
      "Listening twice to an archival civil rights freedom song: first listen catches lyrics and clapping; second listen catches call-and-response solidarity and echoing church acoustics.",
      "Why does Listening: Ten Times Two require a second full pass?",
      [
        "The second pass moves past surface words to catch vocal tone, pacing, silence, and emotion",
        "The first listen is meant to be skipped completely",
        "It tests how fast you can copy down a full transcript"
      ], 0, "Repeated close listening reveals rhetorical and emotional evidence invisible in print alone."),

    r("pz-looking-ten-times-two", "Looking: Ten Times Two", ["art"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Study a historical photograph, map, or artifact quietly for 30 seconds and write 10 distinct observations.",
        "Look a SECOND time and add 10 NEW observations you missed on your first scan.",
        "Star the 2 details from your second list that raise the biggest historical questions."
      ],
      "First scan noticed [obvious features]. My second 10 observations uncovered [subtle clues], which suggest [historical inference].",
      "Looking twice at an 1869 Transcontinental Railroad 'Golden Spike' photo: first 10 list locomotives and cheering men; second 10 notice bottles, attire, and the absence of Chinese workers.",
      "What usually happens during the SECOND set of 10 observations in Looking: Ten Times Two?",
      [
        "Viewers move past obvious focal points and catch subtle clues, margins, and absences",
        "Students run out of details and simply repeat the first 10 words",
        "The image loses all historical relevance"
      ], 0, "Pushing to 20 observations trains patient eye-discipline—where the best primary-source clues hide."),

    r("pz-see-feel-think-wonder", "See, Feel, Think, Wonder", ["art"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "See: Name concrete visual details in an artwork or historical photo.",
        "Feel: Notice the immediate emotional response the visual evokes in you (and what triggered it).",
        "Think & Wonder: Interpret the creator's message and pose deeper questions."
      ],
      "I see [visual clue], which makes me feel [emotion] because [visual trigger]. This makes me think [meaning] and wonder [question]?",
      "Examining Picasso's Guernica (1937): See = fractured monochrome figures; Feel = shock and chaos; Think = condemns aerial bombing of civilians; Wonder = how did audiences react in Paris?",
      "Why does See, Feel, Think, Wonder add an explicit 'Feel' step?",
      [
        "Recognizing how an image triggers emotion helps you analyze visual persuasion instead of being swayed blindly",
        "It tells students to rely solely on feelings instead of visual evidence",
        "It removes the need to observe literal details in the image"
      ], 0, "Naming emotional impact lets students dissect how artists and media producers move audiences."),

    r("pz-see-think-make-discuss", "See, Think, Make, Discuss", ["art"], ["6", "8", "9"], "Grades 6–9",
      [
        "See & Think: Observe and interpret a historical artifact, map, or poster closely.",
        "Make: Create a quick sketch, counter-poster, diagram, or tactile model responding to the work.",
        "Discuss: Share what making the response taught you about the original creator's choices."
      ],
      "After seeing [detail] and thinking [meaning], I made [creative response] to highlight [choice/perspective].",
      "After examining a Mercator world map, students sketch an equal-area map centered on the Pacific and discuss how centering changes perceived geopolitics.",
      "What does the 'Make' step add to visual and historical inquiry?",
      [
        "Hands-on creation reveals the deliberate design choices and trade-offs original creators faced",
        "It turns history into an art contest graded purely on drawing talent",
        "It skips discussing the original primary source"
      ], 0, "Making an informed visual response deepens comprehension of perspective and media craft."),

    r("pz-see-wonder-connect-x2", "See Wonder Connect x2", ["art"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Round 1 (Image A): Note what you See, Wonder, and Connect in the first primary image or map.",
        "Round 2 (Image B): Do See, Wonder, Connect on a paired contrasting image from another era or viewpoint.",
        "Synthesize: Compare how pairing both images reveals continuity, change, or competing propaganda."
      ],
      "Image A shows [detail] while Image B shows [detail]. Pairing them connects [shared theme] and makes me wonder [comparative question]?",
      "Pairing a 1900 factory postcard with a Lewis Hine child-labor photograph exposes how corporate PR and muckraking photojournalism framed the exact same industry oppositely.",
      "What is the advantage of running See Wonder Connect 'x2' with paired visuals?",
      [
        "Side-by-side juxtaposition immediately exposes bias, framing differences, and historical change",
        "It doubles the number of dates students have to memorize",
        "It proves both images must have been created by the same photographer"
      ], 0, "Paired visual analysis sharpens corroboration and comparative historical thinking."),

    r("pz-thinking-with-images", "Thinking with Images", ["art"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Select 1 image from a curated set that best represents a complex concept (e.g., Justice, Power, Scarcity, Freedom).",
        "Explain specifically how visual elements in the image embody that concept.",
        "Compare your chosen image with a peer's different choice to expand the concept's boundaries."
      ],
      "I chose [image] to represent [concept] because [visual element] mirrors [idea], whereas [peer's image] highlights [different dimension].",
      "Choosing images for 'Civic Power': one student picks a ballot box (formal votes), another picks a packed town-hall listening circle (deliberative voice).",
      "How does Thinking with Images deepen understanding of abstract Social Studies concepts?",
      [
        "Anchoring abstract ideals like power or justice in concrete visuals surfaces multiple dimensions",
        "It narrows complex concepts down to one rigid dictionary sentence",
        "It avoids discussing why classmates chose different images"
      ], 0, "Visual metaphors make abstract civic and economic ideas concrete and open to rich comparison."),

    r("pz-zoom-in", "Zoom In", ["art"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "Look closely at ONLY one small cropped corner of an image and form an initial hypothesis.",
        "Reveal a wider crop and ask: What new details appeared? Does this confirm or overturn your hypothesis?",
        "Reveal the full image and reflect on how limited evidence can mislead hasty viewers."
      ],
      "At Zoom 1, I hypothesized [early guess] from [crop]. Zooming out revealed [new evidence], forcing me to revise my claim to [revised view].",
      "Zooming into a crowd of smiling people → zooming out reveals protest signs → full reveal shows a 1965 voting-rights march guarded along the highway.",
      "What critical thinking lesson does the Zoom In routine teach vividly?",
      [
        "Partial or cropped evidence can mislead us—strong thinkers revise hypotheses as fuller context emerges",
        "Your very first guess from a tiny detail should never be changed",
        "Cropped photographs always show the full truth of an event"
      ], 0, "Zoom In dramatizes how framing and missing context transform interpretation."),

    /* ===================== 10. GLOBAL THINKING ===================== */
    r("pz-circles-of-action", "Circles of Action", ["global"], ["6", "8", "9", "11-12"], "Grades 6–12",
      [
        "After investigating a civic or global issue, map realistic actions across 3 concentric circles:",
        "Inner Circle (Me): One concrete habit or choice I can make personally.",
        "Middle Circle (My Community): One step with classmates, family, or town.",
        "Outer Circle (The World): One way to connect with or support broader regional/global efforts."
      ],
      "Inner Circle (Me): [personal step]. Middle Circle (Community): [school/town action]. Outer Circle (World): [broader civic/global connection].",
      "Responding to fast-fashion waste: Me = mend & thrift clothes; Community = host a VCS clothing swap; World = research supply-chain labor standards and write companies.",
      "Why does Circles of Action organize civic action into three concentric rings?",
      [
        "It turns overwhelming global challenges into doable, connected steps from personal habits to wider civic impact",
        "It insists students must solve an entire global crisis alone overnight",
        "It claims local community action has zero connection to global issues"
      ], 0, "Circles of Action builds civic efficacy by pairing local agency with global awareness."),

    r("pz-reflect-connect-project", "Reflect, Connect, Project", ["global"], ["8", "9", "11-12"], "Grades 8–12",
      [
        "Reflect: Pause to examine how an experience, reading, or global case study affected your thinking.",
        "Connect: Link that reflection to wider historical patterns, coursework, or community challenges.",
        "Project: Envision a concrete next step—what will you investigate, create, or do differently next?"
      ],
      "Reflect: [key realization]. Connect: This ties to [broader pattern/course theme]. Project: Moving forward, I will apply this by [concrete next step].",
      "Closing a unit on Constitutional Democracy & Civic Action: Reflect = how primary testimony shapes policy; Connect = recurring media framing patterns; Project = interview a local town-meeting leader or civic archivist for oral history.",
      "What does the 'Project' step add at the end of Reflect, Connect, Project?",
      [
        "It turns passive reflection into a forward-looking plan for future inquiry or civic action",
        "It asks students to repeat yesterday's vocabulary quiz",
        "It focuses strictly on looking backward without considering next steps"
      ], 0, "Reflect, Connect, Project bridges past learning to intentional future action.")
  ];

  var byId = {};
  ROUTINES.forEach(function (item) { byId[item.id] = item; });

  return {
    CATEGORIES: CATEGORIES,
    ROUTINES: ROUTINES,
    byId: byId
  };
})();
