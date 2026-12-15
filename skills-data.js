/* ==========================================================================
   VCS GRADES 6–12 SOCIAL STUDIES & ELA SKILLS DIRECTORY DATA
   Covers Reading (Main Idea, Thesis, Critical Lenses, Close/Source Reading),
   Writing (CER, RACE, Comparative C-E-A-B-E-A-S, Evidence & Analysis, Summary,
   Chicago Format, 5-Paragraph Essays), and Thinking (Logical Fallacies,
   Discussion & Debate Questions, Executive Functioning, Thinking Routines).
   ========================================================================== */
window.VCS_SKILLS_DATA = (function () {
  "use strict";

  var CATEGORIES = {
    "main-idea-thesis":   { label: "Main Idea & Thesis", domain: "reading" },
    "critical-lenses":    { label: "Critical Lenses",    domain: "reading" },
    "close-source":       { label: "Close & Source Reading", domain: "reading" },
    "cer-race":           { label: "CER & RACE",         domain: "writing" },
    "evidence-summary":   { label: "Evidence, Analysis & Summary", domain: "writing" },
    "comparative-essays": { label: "Comparative & 5-Para Essays",  domain: "writing" },
    "chicago-format":     { label: "Chicago Format",     domain: "writing" },
    "logical-fallacies":  { label: "Logical Fallacies",  domain: "thinking" },
    "discussion-debate":  { label: "Discussion & Debate", domain: "thinking" },
    "exec-functioning":   { label: "Executive Functioning", domain: "thinking" },
    "thinking-routines":  { label: "Thinking Routines",  domain: "thinking" }
  };

  var SKILLS = [
    /* ====================================================================
       DOMAIN 1: READING SKILLS (16 Skills across Grades 6–12)
       ==================================================================== */
    {
      id: "r-main-idea",
      domain: "reading",
      category: "main-idea-thesis",
      grades: [6, 7],
      band: "6-8",
      level: "Foundations · Gr 6–7",
      title: "Finding the Main Idea (Topic + Point Test)",
      summary: "Separate a broad topic from the specific point the author is making about it.",
      steps: [
        "Ask: 'Who or what is this whole section mostly about?' That 1–3 word answer is the Topic.",
        "Ask: 'What is the single most important thing the author wants me to know about that topic?' Turn it into one complete sentence—that is the Main Idea.",
        "Check the first sentence, last sentence, headings, and repeated ideas; then confirm that at least 2–3 supporting details directly prove your sentence."
      ],
      template: "Topic: [who/what] → Main Idea: The author shows that [topic] [specific point/action/effect].",
      example: "Topic: Ancient Nile flooding. Main Idea: Predictable annual flooding of the Nile allowed Egyptian farmers to produce reliable surpluses that supported stable cities.",
      tip: "If your sentence only names a subject ('The Nile River'), it's a topic, not a main idea yet!"
    },
    {
      id: "r-topic-detail-theme",
      domain: "reading",
      category: "main-idea-thesis",
      grades: [6, 7, 8],
      band: "6-8",
      level: "Core ELA/SS · Gr 6–8",
      title: "Main Idea vs. Supporting Details vs. Theme",
      summary: "Keep central claims, concrete evidence, and universal literary themes distinct.",
      steps: [
        "Main Idea (Informational): A specific, text-bound summary of what the passage proves about its topic.",
        "Supporting Details: Facts, dates, statistics, anecdotes, or quotes that explain or prove the main idea.",
        "Theme (Literature): A universal insight about human nature or society—never a one-word topic and never tied to just one character's name."
      ],
      template: "Main Idea = text-specific point · Detail = specific proof · Theme = universal statement about life.",
      example: "Topic: Courage. Detail: The narrator speaks up at the town meeting despite threats. Theme: Standing up to injustice often requires risking personal comfort for community dignity.",
      tip: "Test any theme by asking: 'Could this sentence also apply to another book or real-life situation?'"
    },
    {
      id: "r-find-thesis",
      domain: "reading",
      category: "main-idea-thesis",
      grades: [7, 8, 9, 10],
      band: "6-8",
      level: "Argument Reading · Gr 7–10",
      title: "Locating & Testing an Author's Thesis",
      summary: "Find the central arguable claim in essays, op-eds, speeches, and historical arguments.",
      steps: [
        "Scan the end of the introduction and the conclusion first—authors usually anchor their thesis there.",
        "Look for 'claim signals': therefore, argues that, must, ultimately, reveals that, although X, Y.",
        "Apply the Debatable Test: Could a reasonable person disagree with this sentence? If yes, you found the thesis rather than background context.",
        "Underline the 'Because / Line of Reasoning' clauses to map how the rest of the text will be organized."
      ],
      template: "Author's Thesis: [Author] argues that [debatable claim] because [key reasons/mechanisms].",
      example: "In an article on Roman roads, 'Rome built over 50,000 miles of roads' is a fact; 'Roman roads unified the empire more effectively than military garrisons because they accelerated trade, taxation, and law' is the thesis.",
      tip: "Some complex essays use an implied thesis—combine the topic sentences of each body section to reconstruct it."
    },
    {
      id: "r-close-annotation",
      domain: "reading",
      category: "close-source",
      grades: [6, 7, 8],
      band: "6-8",
      level: "Active Reading · Gr 6–8",
      title: "Purposeful Annotation & Close Reading Marks",
      summary: "Read with a pen in hand so you remember claims, evidence, shifts, and questions without over-highlighting.",
      steps: [
        "Read once for gist, then mark sparingly—never highlight more than 20% of a page.",
        "Use a consistent margin code: [★] Main Claim/Thesis · [E] Key Evidence · [?] Confusing Point or Question · [!] Surprising Shift or Turning Point · [C] Connection to another text.",
        "At the end of every 2–3 paragraphs, write a 5-word margin summary in your own words."
      ],
      template: "Margin Code: ★ = Claim | E = Evidence | ? = Question | ! = Shift | 5-word gist every section.",
      example: "Next to a paragraph on the Printing Press, a student writes 'E: book prices drop 80%' and margins '5-word gist: cheaper books spread new ideas fast.'",
      tip: "Highlighting without a margin note makes you forget WHY you highlighted it five minutes later."
    },
    {
      id: "r-soapstone",
      domain: "reading",
      category: "close-source",
      grades: [7, 8, 9, 10],
      band: "6-8",
      level: "Primary Sources · Gr 7–10",
      title: "Sourcing Primary Texts with SOAPSTone",
      summary: "Interrogate a document's origin, audience, and purpose before trusting its claims.",
      steps: [
        "S — Speaker: Who created this? What is their social position, role, or stake?",
        "O — Occasion: When and where was it written, and what event triggered it?",
        "A — Audience: Who was meant to read or hear this (private diary vs. public speech)?",
        "P — Purpose & S — Subject: What action or belief does the author want to cause?",
        "Tone: What attitude (urgent, mocking, defensive, formal) shows through word choice?"
      ],
      template: "Because [Speaker] wrote to [Audience] during [Occasion] in order to [Purpose], the text emphasizes [X] and leaves out [Y].",
      example: "A 1776 pamphlet by Thomas Paine targets everyday colonists (Audience) to rally independence (Purpose), so its tone is urgent and plainspoken rather than neutral.",
      tip: "Always read the source attribution line at the top or bottom BEFORE reading paragraph one."
    },
    {
      id: "r-optic-visuals",
      domain: "reading",
      category: "close-source",
      grades: [6, 7, 8, 9],
      band: "6-8",
      level: "Visual Literacy · Gr 6–9",
      title: "Analyzing Political Cartoons, Art & Maps (OPTIC)",
      summary: "Decode visual primary sources, charts, and political cartoons step-by-step.",
      steps: [
        "O — Overview: Write one quick sentence describing the whole visual at a glance.",
        "P — Parts: List specific symbols, labels, exaggerations, facial expressions, captions, and foreground/background details.",
        "T — Title: Read the title, date, publication, and legend to anchor the historical moment.",
        "I — Interrelationships: Connect how the parts interact (who looks huge/small, active/trapped?).",
        "C — Conclusion: State the creator's overall message or argument about the issue."
      ],
      template: "By portraying [symbol A] as [visual detail] next to [symbol B], the artist argues that [message].",
      example: "In a Gilded Age cartoon showing corporate trusts towering over senators, scale (Parts + Interrelationships) argues that monopolies overpowered democratic lawmakers.",
      tip: "In cartoons, nothing is accidental—check labels on pockets, hats, doors, and background signs."
    },
    {
      id: "r-lens-historical",
      domain: "reading",
      category: "critical-lenses",
      grades: [8, 9, 10],
      band: "6-8",
      level: "Critical Lens · Gr 8–10",
      title: "Critical Lens: Historical & Contextual Lens",
      summary: "Examine how the era's events, laws, values, and crises shaped what a text says and assumes.",
      steps: [
        "Identify the exact year, region, and historical backdrop of the text's creation (and its setting, if different).",
        "Ask: What fears, conflicts, technologies, or debates dominated society when the author wrote this?",
        "Avoid 'presentism'—explain how audiences of that era would have understood the text, then evaluate its lasting significance."
      ],
      template: "Viewed through a historical lens, [text/detail] reflects [era's condition/conflict] by showing how people grappled with [issue].",
      example: "Reading Arthur Miller's 'The Crucible' through a 1953 historical lens reveals that its Salem witch trials directly critique McCarthy-era Red Scare loyalty hearings.",
      tip: "Separate TWO dates: when the story is SET vs. when the author WROTE it."
    },
    {
      id: "r-lens-economic",
      domain: "reading",
      category: "critical-lenses",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "Critical Lens · Gr 9–12",
      title: "Critical Lens: Economic & Class (Marxist) Lens",
      summary: "Analyze who owns resources, who performs labor, and how wealth shapes power and choices in a text.",
      steps: [
        "Map the socioeconomic classes in the text: Who controls land, capital, jobs, or goods? Who depends on wages or labor?",
        "Ask: How does money or class status expand some characters' freedom while limiting others?",
        "Examine whether the text challenges class inequality or makes it appear 'natural' or inevitable."
      ],
      template: "Through an economic/class lens, [character/group]'s conflict stems from unequal access to [resource/wealth], exposing how [system] rewards [group A] over [group B].",
      example: "In 'The Great Gatsby', an economic lens highlights how 'old money' (East Egg) insulates Tom and Daisy from consequences while working-class George and Myrtle Wilson bear the fatal cost.",
      tip: "Follow the money, property, and labor—even in texts that never explicitly mention 'economics'."
    },
    {
      id: "r-lens-gender",
      domain: "reading",
      category: "critical-lenses",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "Critical Lens · Gr 9–12",
      title: "Critical Lens: Gender & Feminist Lens",
      summary: "Investigate gender roles, expectations, voice, and power dynamics within historical and literary texts.",
      steps: [
        "Track who gets to speak, make decisions, own property, or drive the plot—and who is silenced or judged by appearance/domestic roles.",
        "Ask: What unwritten rules define 'proper' masculinity or femininity in this society, and what happens when someone breaks them?",
        "Notice whether the text reinforces stereotypes, subtly critiques them, or offers counter-models of agency."
      ],
      template: "Through a gender lens, [text] exposes how expectations of [gender norm] restrict [group/character] while granting authority to [other group].",
      example: "Examining Abigail Adams's 1776 'Remember the Ladies' letter through a gender lens shows early revolutionary rhetoric promised universal liberty while legally excluding women under coverture.",
      tip: "Gender lenses examine expectations placed on ALL genders—including pressures on men and boys."
    },
    {
      id: "r-lens-race-power",
      domain: "reading",
      category: "critical-lenses",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "Critical Lens · Gr 9–12",
      title: "Critical Lens: Race, Identity & Power Lens",
      summary: "Analyze how racial categories, legal structures, representation, and resistance operate in a text.",
      steps: [
        "Ask: Whose perspective is treated as the 'default' or universal experience, and whose is treated as 'other'?",
        "Look for structural forces (laws, housing, citizenship, schooling, media framing) alongside individual prejudice.",
        "Highlight moments of agency, dignity, solidarity, and counter-storytelling by marginalized communities."
      ],
      template: "Applying a race and power lens reveals that [policy/narrative] relies on [assumption/structure], while [voice/source] reclaims agency by [action].",
      example: "Comparing mainstream 1950s news coverage with Black press accounts of the Montgomery Bus Boycott shows how framing either minimizes or centers disciplined grassroots organizing.",
      tip: "Connect individual attitudes to larger institutions and historical laws rather than treating bias as purely personal."
    },
    {
      id: "r-lens-psychological",
      domain: "reading",
      category: "critical-lenses",
      grades: [10, 11, 12],
      band: "9-12",
      level: "Critical Lens · Gr 10–12",
      title: "Critical Lens: Psychological Lens",
      summary: "Unpack hidden fears, desires, defense mechanisms, trauma, and internal conflict driving choices.",
      steps: [
        "Look past stated excuses to ask: What unspoken fear, guilt, insecurity, or desire is actually motivating this person or character?",
        "Spot defense mechanisms: denial, projection (blaming others for your own flaw), rationalization, or repression.",
        "Track recurring dreams, symbols, slips, or contradictions between what a narrator claims and what they actually do."
      ],
      template: "Through a psychological lens, [character/figure]'s insistence on [behavior] masks an underlying fear of [fear/trauma], revealed when [evidence].",
      example: "In 'Macbeth', Lady Macbeth's obsessive sleepwalking hand-washing exposes repressed guilt that directly contradicts her earlier rationalizations.",
      tip: "Always anchor psychological claims in observable text evidence—never invent backstory the text doesn't support."
    },
    {
      id: "r-lens-postcolonial",
      domain: "reading",
      category: "critical-lenses",
      grades: [10, 11, 12],
      band: "9-12",
      level: "Critical Lens · Gr 10–12",
      title: "Critical Lens: Postcolonial & Global Lens",
      summary: "Question how empire, borders, language, and cultural dominance shape narratives and resistance.",
      steps: [
        "Ask: Who has the power to map, name, or tell the history of a land and its people?",
        "Examine how colonial narratives portray colonized peoples (e.g., 'civilizing mission' myths) vs. how indigenous and postcolonial voices write back.",
        "Track cultural hybridity, language loss or preservation, and lasting economic/political legacies after independence."
      ],
      template: "Through a postcolonial lens, [text] challenges/reflects imperial hierarchy by showing how [language/law/representation] reshapes identity in [region].",
      example: "Reading Chinua Achebe's 'Things Fall Apart' through a postcolonial lens shows how shifting to the District Commissioner's cold summary at the end exposes the erasure inside colonial history-writing.",
      tip: "Ask: 'Whose map and whose vocabulary are we using to describe this event?'"
    },
    {
      id: "r-rhetoric-analysis",
      domain: "reading",
      category: "close-source",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "Rhetoric · Gr 9–12",
      title: "Rhetorical Analysis (Exigence, Ethos, Pathos, Logos)",
      summary: "Move beyond WHAT a speaker argues to analyze HOW language choices persuade a specific audience.",
      steps: [
        "Identify the Exigence: What urgent problem or moment forced the speaker to write right now?",
        "Track appeals: Ethos (credibility/shared values), Pathos (emotion/imagery), and Logos (data/reasoning/structure).",
        "Zoom in on specific craft moves—anaphora (repetition), contrast, concession, loaded diction—and tie each move directly to its effect on the audience."
      ],
      template: "By using [rhetorical choice], [Speaker] appeals to the audience's [value/emotion/logic], moving them toward [purpose].",
      example: "In 'Letter from Birmingham Jail', MLK Jr. establishes ethos with moderate clergy by citing Augustine, Aquinas, and biblical precedent before calling inaction unjust.",
      tip: "Never just say 'the author uses pathos'—name the exact emotion (urgency, pride, empathy) and WHY it works on that audience."
    },
    {
      id: "r-lateral-corroborate",
      domain: "reading",
      category: "close-source",
      grades: [8, 9, 10, 11, 12],
      band: "9-12",
      level: "Media & History · Gr 8–12",
      title: "Corroboration & Lateral Reading (Fact-Checking)",
      summary: "Verify credibility by leaving a single page and cross-checking independent sources.",
      steps: [
        "Lateral Reading (Digital): Don't just scroll an unfamiliar site's 'About' page—open a new tab to search who funds it, what experts say about it, and whether reputable outlets confirm the claim.",
        "Corroboration (History): Place 2–3 sources side by side and ask where they agree, where they clash, and which account is closer to the event with less incentive to distort.",
        "Weight reliability based on expertise, transparency of evidence, and independent confirmation."
      ],
      template: "Source A's claim is strengthened/weakened because independent Source B [confirms/contradicts] [specific detail].",
      example: "An anonymous viral graph about inflation loses credibility when lateral reading traces it to a partisan ad firm and Bureau of Labor Statistics data shows a different y-axis scale.",
      tip: "Professional fact-checkers spend LESS time reading a sketchy site closely and MORE time checking what other trusted sources say about it."
    },
    {
      id: "r-subtext-silences",
      domain: "reading",
      category: "critical-lenses",
      grades: [11, 12],
      band: "9-12",
      level: "Advanced Reading · Gr 11–12",
      title: "Reading Against the Grain: Subtext & Archival Silences",
      summary: "Detect what a text leaves unsaid, who is missing from the record, and what assumptions hide beneath the surface.",
      steps: [
        "Identify every group affected by the event or story—then circle who actually gets to speak in the document.",
        "Notice euphemisms, passive voice ('mistakes were made'), or sudden topic changes that hide accountability.",
        "Ask: What other types of evidence (oral history, census rolls, artifacts, letters) would recover the missing perspective?"
      ],
      template: "While the document foregrounds [stated focus], its silence on [omitted group/fact] exposes [assumption or power imbalance].",
      example: "A 19th-century factory owner's ledger celebrates record output per loom while omitting worker injury rates—a silence historians fill using hospital logs and union testimonies.",
      tip: "What is ABSENT from a primary source is often as revealing as what is printed."
    },
    {
      id: "r-synthesize-theses",
      domain: "reading",
      category: "main-idea-thesis",
      grades: [11, 12],
      band: "9-12",
      level: "Seminar Synthesis · Gr 11–12",
      title: "Synthesizing Competing Theses Across Multiple Texts",
      summary: "Put 3+ authors in conversation to map consensus, tension, and your own original position.",
      steps: [
        "Create a 3-column Conversation Matrix: Author/Source · Core Thesis · Strongest Evidence or Blind Spot.",
        "Group sources by perspective rather than summarizing them one by one.",
        "Identify the exact 'hinge point' where authors disagree (e.g., disagreeing over causes vs. disagreeing over values), then position your own thesis in relation to them."
      ],
      template: "While [Author A] emphasizes [factor X] and [Author B] attributes the outcome to [factor Y], combining their evidence reveals that [synthesized claim].",
      example: "Historian A credits economic pressure for the fall of the Berlin Wall while Historian B credits grassroots civic protest; synthesizing both shows economic crisis created the opening that civic courage turned into collapse.",
      tip: "Synthesis is a dinner-table conversation among sources, NOT a grocery list of separate summaries."
    },

    /* ====================================================================
       DOMAIN 2: WRITING SKILLS (18 Skills across Grades 6–12)
       ==================================================================== */
    {
      id: "w-race",
      domain: "writing",
      category: "cer-race",
      grades: [6, 7, 8],
      band: "6-8",
      level: "Core Paragraph · Gr 6–8",
      title: "RACE Short-Response Formula",
      summary: "Build complete, evidence-backed reading and social studies responses every time.",
      steps: [
        "R — Restate: Turn the prompt question into the opening of your topic sentence.",
        "A — Answer: Directly answer ALL parts of the prompt clearly and specifically.",
        "C — Cite: Bring in a specific quote, fact, or detail from the text with attribution ('According to...').",
        "E — Explain: Spend 2+ sentences explaining HOW your cited evidence proves your answer."
      ],
      template: "[R+A] [Restated prompt + direct answer]. [C] According to [Source], \"[short quote/fact].\" [E] This demonstrates that [explanation tying back to answer].",
      example: "Prompt: Why did early cities form near rivers? → Early cities formed near rivers because waterways supplied fertile soil and fast transport. According to the Mesopotamia reading, annual river silt 'doubled grain harvests compared to dry plains.' This reliable food surplus meant fewer people had to farm, freeing residents to specialize as builders, scribes, and leaders.",
      tip: "The 'E' (Explain) should always be LONGER than the 'C' (Cite)!"
    },
    {
      id: "w-cer",
      domain: "writing",
      category: "cer-race",
      grades: [6, 7, 8, 9, 10],
      band: "6-8",
      level: "Evidence Writing · Gr 6–10",
      title: "CER Argument Structure (Claim–Evidence–Reasoning)",
      summary: "Construct airtight analytical paragraphs across Social Studies, ELA, and Science.",
      steps: [
        "C — Claim: Make one clear, defensible assertion that answers the prompt (no 'I think' or vague fluff).",
        "E — Evidence: Provide concrete, verifiable proof—specific quotes, historical facts, or data points.",
        "R — Reasoning: Build the logical bridge explaining WHY that evidence proves your claim and what principle or cause links them."
      ],
      template: "Claim: [Assertion]. Evidence: For example, [specific fact/quote]. Reasoning: This proves [claim] because [logical link/significance].",
      example: "Claim: The trans-Saharan salt-gold trade transformed West African empires into centers of global scholarship. Evidence: Under Mansa Musa, tax revenue from trade routes funded Timbuktu's Sankore University, housing hundreds of thousands of manuscripts. Reasoning: Commercial wealth directly paid for scholars, libraries, and international intellectual exchange.",
      tip: "If you can replace your Reasoning sentence with 'This proves my claim,' rewrite it—explain the MECHANISM!"
    },
    {
      id: "w-objective-summary",
      domain: "writing",
      category: "evidence-summary",
      grades: [6, 7, 8],
      band: "6-8",
      level: "Summary Skill · Gr 6–8",
      title: "How to Summarize Text Accurately & Concisely",
      summary: "Distill a long article, chapter, or speech into its core meaning in your own words without bias.",
      steps: [
        "Identify the text's title, author, and central main idea/thesis in your very first sentence.",
        "For narratives/history events, use SWBST (Somebody · Wanted · But · So · Then); for informational texts, pull one key point per major section.",
        "Cut minor examples, direct long quotes, and personal opinions ('I liked', 'this was unfair').",
        "Keep your summary around 15–25% of the original length—strictly in your own phrasing."
      ],
      template: "In [Title], [Author] explains/argues that [central idea]. First, [key point 1]. Next, [key point 2]. Ultimately, [key outcome/conclusion].",
      example: "In her 1962 book 'Silent Spring', Rachel Carson documents how indiscriminate synthetic pesticide spraying harmed bird populations, water systems, and human health, urging stricter ecological regulation.",
      tip: "Good summary answers 'What did the text say?'—save 'What do I think about it?' for analysis."
    },
    {
      id: "w-summary-vs-analysis",
      domain: "writing",
      category: "evidence-summary",
      grades: [8, 9, 10, 11],
      band: "9-12",
      level: "Essay Upgrade · Gr 8–11",
      title: "Summary vs. Analysis: Breaking Out of Plot Retelling",
      summary: "Shift your paragraphs from retelling what happened to explaining HOW and WHY it matters.",
      steps: [
        "Limit context/summary to ONE quick clause ('When the truce collapses...'), then pivot immediately to an analytical verb: reveals, exposes, underscores, challenges, intensifies, illustrates.",
        "Ask the '3 Whys' about any quote or event: Why this exact word/decision? Why at this moment? What larger consequence does it prove?",
        "Color-code your draft: highlight summary in yellow and analysis in green—aim for at least 70% green!"
      ],
      template: "Instead of 'Then X happened...' → Write: 'By [brief context], [Author/Figure] reveals [deeper meaning/cause], demonstrating that [impact on thesis].'",
      example: "Summary: 'Frederick Douglass learned to read from Mrs. Auld and then traded bread with boys for lessons.' → Analysis: 'Douglass's decision to trade scarce bread for reading lessons reveals that he prized literacy as the mental foundation of liberation—even above immediate physical comfort.'",
      tip: "Watch out for 'Then...', 'Next...', and 'After that...'—they usually signal you slipped back into summary."
    },
    {
      id: "w-strong-evidence",
      domain: "writing",
      category: "evidence-summary",
      grades: [7, 8, 9, 10],
      band: "6-8",
      level: "Evidence Craft · Gr 7–10",
      title: "Selecting & Weaving Strong Evidence (No Quote Bombs)",
      summary: "Choose precision micro-quotes and embed them smoothly into your own grammar.",
      steps: [
        "Choose 'gold nugget' phrases (3–12 words) that carry strong wording, data, or proof—skip long 4-line quotes when a crisp phrase hits harder.",
        "Never drop a 'quote bomb' (a quote standing alone as its own sentence). Always introduce who spoke/wrote it and weave it into your sentence.",
        "Pair every quote with immediate unpacking of 1–2 specific words or numbers inside it."
      ],
      template: "Contextual lead-in + [Author] notes that \"[short micro-quote]\" (or footnote¹), highlighting [specific word/detail].",
      example: "Weak (Quote Bomb): 'Food was scarce. \"We boiled shoe leather for broth.\"' → Strong (Woven): Describing the winter siege, Private Martin recalled that soldiers 'boiled shoe leather for broth,'¹ an image that underscores how supply collapse pushed troops to the edge of starvation.",
      tip: "Read the sentence aloud without saying 'quote/unquote'—it should sound like one smooth, grammatical sentence."
    },
    {
      id: "w-deep-analysis",
      domain: "writing",
      category: "evidence-summary",
      grades: [8, 9, 10, 11, 12],
      band: "9-12",
      level: "Commentary Craft · Gr 8–12",
      title: "Writing Strong Analysis (The 3-Step Commentary Ladder)",
      summary: "Turn one piece of evidence into compelling, college-ready analytical commentary.",
      steps: [
        "Rung 1 — Decode: Explain what the specific evidence shows or implies beneath the surface.",
        "Rung 2 — Mechanism (How/Why): Explain the cause-and-effect or rhetorical logic connecting this proof to your paragraph's claim.",
        "Rung 3 — Significance (So What?): Zoom out one notch to link back to your overarching thesis or broader historical/human pattern."
      ],
      template: "1) This wording/fact reveals... → 2) Because [mechanism], it forced/caused... → 3) Ultimately, this confirms [thesis idea].",
      example: "Evidence: After 1919, German war reparations totaled 132 billion gold marks. Rung 1: This debt crushed Weimar fiscal recovery. Rung 2: Printing money to pay obligations triggered hyperinflation that wiped out middle-class savings. Rung 3: Economic despair directly eroded trust in democratic parties, supporting the thesis that treaty design destabilized interwar Europe.",
      tip: "Never end a body paragraph on a quote—your own analytical voice must always have the final word."
    },
    {
      id: "w-comparative-ceabeas",
      domain: "writing",
      category: "comparative-essays",
      grades: [8, 9, 10, 11],
      band: "9-12",
      level: "VCS Signature Formula · Gr 8–11",
      title: "Comparative Writing: The C-E-A-B-E-A-S Formula",
      summary: "Master VCS's signature comparative paragraph structure so both subjects stay in direct conversation.",
      steps: [
        "C — Comparative Claim (Topic Sentence): Name BOTH subjects AND the shared analytical lens/category you're comparing.",
        "E — Evidence A: Give one specific, concrete fact or quote for Subject A.",
        "A — Analysis A: Explain HOW Evidence A proves your lens for Subject A.",
        "B — Bridge (The Pivot): Use a sharp comparative transition (Similarly, Conversely, While X relied on..., Y adapted...) linking Subject A directly to Subject B.",
        "E — Evidence B & A — Analysis B: Provide concrete proof and analysis for Subject B.",
        "S — Synthesis (The 'So What?'): Zoom out—what larger pattern or difference does comparing A and B reveal?"
      ],
      template: "[C] Both A and B [shared/contrasting lens]. [E-A] + [A-A]. [B] While A..., B... [E-B] + [A-B]. [S] Ultimately, comparing A and B reveals that...",
      example: "[C] Both Stalin in the 1930s and modern authoritarian regimes consolidate power by controlling information. [E/A] Stalin's Glavlit agency pre-approved all print and radio, blocking citizens from verifying dissent. [B] While Stalin relied on print monopolies, modern regimes adapt censorship to digital platforms. [E/A] Blocking independent outlets and social platforms similarly isolates public opinion. [S] Across eras, technology shifts, yet information control remains central to authoritarian survival.",
      tip: "The Bridge (B) and Synthesis (S) are what separate true comparative writing from two disconnected mini-summaries!"
    },
    {
      id: "w-chicago-basics",
      domain: "writing",
      category: "chicago-format",
      grades: [6, 7, 8],
      band: "6-8",
      level: "VCS School Format · Gr 6–8",
      title: "Chicago Format I: VCS Footnotes in Google Docs",
      summary: "Use Vermont Commons School's official Chicago Style footnote system cleanly in every paper.",
      steps: [
        "When to Cite: Cite every direct quote, specific statistic, image, or paraphrased idea that isn't common knowledge.",
        "Insert Automatically: Place your cursor right AFTER the period at the end of the sentence, then press Ctrl+Alt+F (Cmd+Option+F on Mac) or Insert → Footnote in Google Docs. Never type superscript numbers by hand!",
        "Tied to Specific Lines: Footnotes point to the exact moment in your paper where you used a source.",
        "VCS Rule on Bibliographies: For shorter assignments, if EVERY source you used appears in a footnote, you do NOT need a separate Bibliography unless your teacher asks for one."
      ],
      template: "Sentence with borrowed fact or quote ends with period.¹   ← Footnote number goes AFTER the period/quotation mark.",
      example: "Correct: Historians estimate the city's population reached 100,000 by 1200 CE.¹  |  Incorrect: ...100,000 by 1200 CE¹.",
      tip: "Always check citation generators—'EasyBib did it wrong' is never an excuse, and Google's built-in citation tool uses the wrong style!"
    },
    {
      id: "w-chicago-books-web",
      domain: "writing",
      category: "chicago-format",
      grades: [7, 8, 9, 10],
      band: "6-8",
      level: "VCS School Format · Gr 7–10",
      title: "Chicago Format II: Footnotes for Books & Online Articles",
      summary: "Format exact Chicago Style notes for books, articles, and websites using VCS conventions.",
      steps: [
        "Book Footnote Pattern: Author First Last, *Title of Book* (Publication City: Publisher, Year), page number.",
        "Online Article / Website Pattern: Author First Last, \"Article Title,\" *Newspaper, Magazine, or Website Name*, Publication Date, URL.",
        "Notice key punctuation: Footnotes use First Name LAST Name (not reversed!) and separate parts with COMMAS, ending with a single period.",
        "Italics vs. Quotes: Book titles and website/newspaper names are *italicized*; article and chapter titles go in \"quotation marks.\""
      ],
      template: "Book: First Last, *Book Title* (City: Publisher, Year), 42.  |  Web: First Last, \"Article Title,\" *Site Name*, Month Day, Year, https://...",
      example: "Book: Eric Foner, *Give Me Liberty!* (New York: W. W. Norton, 2020), 118.  |  Web: Jill Lepore, \"The Meaning of the Constitution,\" *The New Yorker*, October 12, 2022, https://www.newyorker.com/...",
      tip: "If no author is listed on a reputable site, start the footnote with the \"Article Title\" or sponsoring organization."
    },
    {
      id: "w-chicago-advanced",
      domain: "writing",
      category: "chicago-format",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "VCS School Format · Gr 9–12",
      title: "Chicago Format III: Shortened Notes, Bibliography & Layout",
      summary: "Polish upper-school essays and research papers with proper Chicago page setup, shortened notes, and bibliography entries.",
      steps: [
        "Shortened Repeat Notes: After citing a source in full once, subsequent footnotes only need: Last Name, *Shortened Title*, page. (e.g., Foner, *Give Me Liberty!*, 124.)",
        "Footnotes vs. Bibliography Differences: Footnotes use First Last + commas + specific page. Bibliography entries are alphabetized by Last, First + periods + hanging indent (0.5 in), covering ALL sources that informed your thinking.",
        "Standard Chicago Layout: 12 pt Times New Roman (or clean serif), double-spaced body text, 1-inch margins, single-spaced 10 pt footnotes, page numbers in top right (starting page 2 if using a title page)."
      ],
      template: "1st Note: Eric Foner, *Give Me Liberty!* (New York: Norton, 2020), 118.  |  2nd Note: Foner, *Give Me Liberty!*, 124.  |  Bib: Foner, Eric. *Give Me Liberty!* New York: Norton, 2020.",
      example: "Long quotes (5+ lines or 100+ words) become a single-spaced block quote indented 0.5 inches from the left with NO quotation marks and the footnote right at the end.",
      tip: "Remember the philosophical difference: Footnotes = specific evidence points; Bibliography = every source that shaped your research."
    },
    {
      id: "w-5para-informative",
      domain: "writing",
      category: "comparative-essays",
      grades: [6, 7, 8],
      band: "6-8",
      level: "5-Paragraph Essay · Gr 6–8",
      title: "5-Paragraph Informative / Explanatory Essay Blueprint",
      summary: "Organize clear, objective essays that teach a reader how or why something works.",
      steps: [
        "Paragraph 1 (Introduction): Engaging Hook → 2–3 sentences of essential background → Clear Explanatory Thesis Previewing your 3 main subtopics.",
        "Paragraphs 2, 3 & 4 (Body Paragraphs): One focused subtopic per paragraph using Topic Sentence → 2 pieces of concrete factual Evidence → Clear Explanation → Transition.",
        "Paragraph 5 (Conclusion): Revisit thesis in fresh words → Synthesize how all 3 subtopics fit together → End with lasting relevance (no brand-new facts!)."
      ],
      template: "Intro (Hook + Context + 3-Part Thesis) → Body 1 (Factor A) → Body 2 (Factor B) → Body 3 (Factor C) → Conclusion (Synthesis + Bigger Picture).",
      example: "Thesis: The Silk Road reshaped Afro-Eurasia by accelerating luxury trade, spreading major religions, and transmitting transformative technologies like papermaking.",
      tip: "Keep tone objective and precise—informative essays explain and illuminate rather than taking a partisan side."
    },
    {
      id: "w-5para-persuasive",
      domain: "writing",
      category: "comparative-essays",
      grades: [7, 8, 9],
      band: "6-8",
      level: "5-Paragraph Essay · Gr 7–9",
      title: "5-Paragraph Persuasive Essay Blueprint",
      summary: "Convince a specific audience to adopt a viewpoint or take action using logic and resonant appeals.",
      steps: [
        "Paragraph 1 (Intro): Vivid real-world hook or question → Why this issue matters NOW (urgency) → Bold Persuasive Thesis stating your position + call to action.",
        "Paragraphs 2 & 3 (Core Reasons): Present your two strongest supporting reasons backed by facts, relatable examples, and audience-focused appeals (logos + ethical pathos).",
        "Paragraph 4 (Address the Skeptic / Strongest Reason): Acknowledge a common concern your reader might have, resolve it fairly, and reinforce your best proof.",
        "Paragraph 5 (Conclusion): Restate your stance powerfully → Paint the positive future if acted upon → End with a memorable call to action."
      ],
      template: "Hook → Stakes → Persuasive Thesis → Reason 1 → Reason 2 → Anticipate Skeptic + Reason 3 → Call to Action.",
      example: "Thesis: Middle and high schools should start after 8:30 AM because later bells align with adolescent sleep biology, raise academic focus, and reduce morning commute accidents.",
      tip: "Respect your reader—persuasive writing wins people over through clear stakes and fairness, never insults."
    },
    {
      id: "w-5para-comparative",
      domain: "writing",
      category: "comparative-essays",
      grades: [8, 9, 10, 11],
      band: "9-12",
      level: "5-Paragraph Essay · Gr 8–11",
      title: "5-Paragraph Comparative Essay (Point-by-Point vs. Block)",
      summary: "Structure high-scoring comparative essays that weigh similarities and differences analytically.",
      steps: [
        "Introduction: Introduce BOTH subjects + shared historical/literary context → Write a Comparative Thesis stating BOTH a key similarity AND a key difference (with the 'why').",
        "Point-by-Point Structure (Recommended!): Body 1 = Lens/Theme 1 (Subject A vs. B via C-E-A-B-E-A-S) · Body 2 = Lens/Theme 2 (A vs. B) · Body 3 = Lens/Theme 3 or Turning-Point Contrast (A vs. B).",
        "Alternative Block Structure: Body 1 = Subject A · Body 2 = Subject B (explicitly referencing A) · Body 3 = Direct Synthesis weighing WHY they diverged.",
        "Conclusion: Explain the bigger takeaway—what does juxtaposing A and B teach us that studying just one never could?"
      ],
      template: "Thesis: Although [A] and [B] both [meaningful similarity], they differed sharply in [key contrast] because [underlying cause].",
      example: "Point-by-Point comparing Athenian and Roman governance: Body 1 = Citizenship & Exclusion · Body 2 = Direct vs. Representative Institutions · Body 3 = Response to Crisis.",
      tip: "Avoid the 'two separate mini-essays stapled together' trap—Point-by-Point forces real comparison in every body paragraph!"
    },
    {
      id: "w-5para-argumentative",
      domain: "writing",
      category: "comparative-essays",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "5-Paragraph Essay · Gr 9–12",
      title: "5-Paragraph Argumentative Essay (with Counterclaim)",
      summary: "Defend an evidence-driven academic claim while directly testing and refuting opposing evidence.",
      steps: [
        "Paragraph 1 (Introduction): Context & scholarly debate → Complex, Debatable Thesis with a clear line of reasoning ('Although X, Y because A and B').",
        "Paragraphs 2 & 3 (Proof Pillars): Each paragraph proves one pillar of your line of reasoning using multiple cited sources (CER + Chicago footnotes) and deep commentary.",
        "Paragraph 4 (Counterclaim & Rebuttal): Present the strongest rival argument fairly ('Critics contend that...'), concede any valid grain of truth, then refute it with stronger evidence.",
        "Paragraph 5 (Synthesis Conclusion): Re-anchor your thesis without copy-pasting it, then explore broader implications or unresolved questions."
      ],
      template: "Intro (Debate + 'Although X, Y' Thesis) → Pillar 1 → Pillar 2 → Counterclaim + Concession + Rebuttal → Implications Conclusion.",
      example: "Thesis: Although New Deal work programs did not immediately end unemployment in 1933, they fundamentally transformed American democracy by establishing federal social safety nets and restoring public faith in civic institutions.",
      tip: "Argumentative essays rely primarily on verifiable evidence and counter-evidence—not emotional persuasion alone."
    },
    {
      id: "w-thesis-craft",
      domain: "writing",
      category: "comparative-essays",
      grades: [8, 9, 10, 11, 12],
      band: "9-12",
      level: "Thesis Workshop · Gr 8–12",
      title: "Crafting Defensible, Nuanced Thesis Statements",
      summary: "Upgrade vague 'list theses' into sharp, arguable claims with tension and line of reasoning.",
      steps: [
        "Pass the 3-Part Thesis Test: (1) Specific & Debatable? (2) Answers ALL parts of the prompt? (3) Gives a 'Because / How' Line of Reasoning?",
        "Use the 'Although X, Y because Z' complex formula to build built-in nuance and counter-argument tension.",
        "Cut weak filler words: 'many ways', 'good and bad', 'throughout history', 'I believe'."
      ],
      template: "Although [counter-factor / qualification], [main defensible claim] because [analytical reason 1] and [analytical reason 2].",
      example: "Weak: 'Social media has both good and bad effects on teens.' → Strong: 'Although social platforms help teens build niche communities, algorithmic engagement feeds undermine focus and mental health by rewarding social comparison and constant notification checking.'",
      tip: "Your thesis is a promise to the reader—every body paragraph must keep a piece of that promise."
    },
    {
      id: "w-counterclaim-rebuttal",
      domain: "writing",
      category: "cer-race",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "Advanced Argument · Gr 9–12",
      title: "Steel-Manning Counterclaims, Concessions & Rebuttals",
      summary: "Strengthen your own credibility by engaging the strongest version of the opposing argument.",
      steps: [
        "Steel-Man (Don't Straw-Man): State the opposing side's BEST evidence accurately and respectfully.",
        "Concede Narrowly: Acknowledge where their point has merit ('Admittedly, ...' or 'While it is true that...').",
        "Pivot & Refute: Use a sharp turn ('However, this view overlooks...') and outweigh their point with broader scope, stronger data, or long-term impact."
      ],
      template: "Skeptics rightly note that [strong counterclaim]. While [narrow concession], this argument overlooks [decisive evidence], proving instead that [rebuttal].",
      example: "Critics rightly point out that building bike lanes reduces street parking along commercial blocks. While merchants worry about short-term convenience, city retail studies show protected bike lanes increase foot traffic and local spending over time.",
      tip: "Conceding a small valid point makes you sound like a fair expert rather than a biased salesperson."
    },
    {
      id: "w-transitions-flow",
      domain: "writing",
      category: "evidence-summary",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "Cohesion · Gr 9–12",
      title: "Idea-Based Transitions & Line of Reasoning",
      summary: "Replace mechanical 'First / Second / Third' transitions with logical bridges between ideas.",
      steps: [
        "Echo a key concept from the previous paragraph in the opening clause of your new topic sentence.",
        "Signal the exact logical relationship: Cause (Consequently), Escalation (Even more decisively), Contrast (Yet this progress stalled when...), Comparison (A parallel pattern emerged in...).",
        "Read ONLY your thesis and the first sentence of each body paragraph in a row—they should read like a mini-story of your argument."
      ],
      template: "Beyond [concept from previous paragraph], [new claim] further demonstrates that [link to thesis].",
      example: "Weak: 'Secondly, propaganda also helped control citizens.' → Strong: 'Beyond censoring independent news, the regime actively manufactured loyalty through youth organizations and state cinema.'",
      tip: "If your essay works just as well if you shuffle Paragraphs 2, 3, and 4 randomly, tighten your line of reasoning!"
    },
    {
      id: "w-reverse-outline",
      domain: "writing",
      category: "comparative-essays",
      grades: [10, 11, 12],
      band: "9-12",
      level: "Revision Lab · Gr 10–12",
      title: "Reverse Outlining & Precision Revision",
      summary: "Diagnose hidden structural drift, repetition, and weak evidence in finished drafts.",
      steps: [
        "Read your completed draft and write a 1-sentence summary in the margin of what each paragraph ACTUALLY proves (not what you meant it to prove).",
        "Check every paragraph against your thesis: Cut tangents, merge duplicate paragraphs, and split any overloaded paragraph trying to make two different claims.",
        "Do a final 'Read Aloud Pass' to catch run-ons, clunky phrasing, missing Chicago footnotes, and passive verbs."
      ],
      template: "Margin Check per Paragraph: (1) What is its real main point? (2) How does it prove my thesis? (3) Where is the analysis?",
      example: "A senior's reverse outline reveals Paragraphs 2 and 4 both argue economic causes; merging them opens room for a sharper counterclaim paragraph.",
      tip: "Revision means 're-seeing' structure and logic—proofreading commas comes LAST."
    },

    /* ====================================================================
       DOMAIN 3: THINKING SKILLS (21 Skills across Grades 6–12)
       ==================================================================== */
    {
      id: "t-fallacies-1",
      domain: "thinking",
      category: "logical-fallacies",
      grades: [6, 7, 8],
      band: "6-8",
      level: "Logical Fallacies I · Gr 6–8",
      title: "Fallacies of Distraction: Ad Hominem, Bandwagon & Emotion",
      summary: "Spot arguments that attack people or push feelings instead of proving the actual claim.",
      steps: [
        "Ad Hominem ('To the Person'): Attacking someone's character, age, or identity instead of refuting their evidence.",
        "Bandwagon (Ad Populum): Claiming an idea must be true or right solely because 'everyone does it' or it's popular.",
        "Appeal to Emotion (Fear/Pity): Manipulating feelings to force agreement without offering real proof.",
        "How to Counter: Calmly ask, 'Putting personalities and popularity aside, what evidence proves the claim itself?'"
      ],
      template: "Spot it → Name it → Refocus: 'That attacks the speaker (Ad Hominem) rather than addressing their evidence about [topic].'",
      example: "'You can't trust Maya's climate presentation—she's only in 7th grade!' (Ad Hominem — age doesn't change whether her NASA data is accurate.)",
      tip: "Emotions matter in ethics, but an emotion by itself is not proof of a factual claim."
    },
    {
      id: "t-fallacies-2",
      domain: "thinking",
      category: "logical-fallacies",
      grades: [7, 8, 9, 10],
      band: "6-8",
      level: "Logical Fallacies II · Gr 7–10",
      title: "Fallacies of Distortion: Straw Man, False Dilemma & Slippery Slope",
      summary: "Catch exaggerated caricatures, artificial two-choice traps, and unproven chain-reaction fears.",
      steps: [
        "Straw Man: Twisting an opponent's reasonable position into an extreme, easy-to-knock-down caricature.",
        "False Dilemma (Either/Or): Pretending only two extreme options exist when practical middle paths exist.",
        "Slippery Slope: Claiming Step A will inevitably snowball into Disaster Z without proving each intermediate link.",
        "How to Counter: Restate the real nuanced position, name a 3rd option, or ask for proof of each causal step."
      ],
      template: "Counter Straw Man: 'My actual claim is [nuanced view], not [extreme caricature].'  |  Counter False Dilemma: 'A third option is...'",
      example: "'If we move school start times back 20 minutes, soon kids will never wake up before noon and society will collapse!' (Slippery Slope)",
      tip: "In debates, catching a Straw Man politely earns massive credibility with judges and peers."
    },
    {
      id: "t-fallacies-3",
      domain: "thinking",
      category: "logical-fallacies",
      grades: [8, 9, 10, 11],
      band: "9-12",
      level: "Logical Fallacies III · Gr 8–11",
      title: "Fallacies of Evidence: Hasty Generalization, Red Herring & Post Hoc",
      summary: "Test whether claims actually follow from representative evidence and real causation.",
      steps: [
        "Hasty Generalization: Jumping to a sweeping conclusion ('all', 'always') from a tiny or unrepresentative sample.",
        "Red Herring: Dropping an unrelated dramatic topic to distract attention away from the real question.",
        "Post Hoc ('After This, Therefore Because of This'): Assuming that because Event B happened after Event A, A caused B (confusing correlation with causation).",
        "How to Counter: Ask for sample size, steer back to the main question, or check for confounding third factors."
      ],
      template: "Check: (1) Is the sample big & fair? (2) Does this stay on topic? (3) Did A truly cause B, or just happen first?",
      example: "'Ice cream sales rise in July and shark attacks rise in July, so ice cream causes shark attacks!' (Post Hoc / Correlation ≠ Causation — hot weather drives both.)",
      tip: "Watch out for 'sweeping generalizations' using words like 'every', 'never', or 'always' without data."
    },
    {
      id: "t-fallacies-4",
      domain: "thinking",
      category: "logical-fallacies",
      grades: [10, 11, 12],
      band: "9-12",
      level: "Logical Fallacies IV · Gr 10–12",
      title: "Advanced Fallacies: Circular Reasoning, False Analogy, Tu Quoque & False Authority",
      summary: "Dissect subtle reasoning errors in editorials, political speeches, and complex debates.",
      steps: [
        "Circular Reasoning (Begging the Question): Using your conclusion as your own proof ('This law is fair because it treats everyone fairly').",
        "False Analogy: Comparing two things that differ in the exact way that matters most.",
        "Tu Quoque ('You Too' / Whataboutism): Dodging criticism by accusing the critic of hypocrisy instead of answering the claim.",
        "Appeal to False Authority: Citing a celebrity or expert from an unrelated field as decisive proof."
      ],
      template: "Expose the hidden gap: 'Comparing X to Y breaks down because [critical structural difference].'",
      example: "'A famous actor says this new economic tariff will fix inflation, so it must work.' (Appeal to False Authority — acting fame is not economic expertise.)",
      tip: "Remember the 'Fallacy Fallacy': even if someone commits a fallacy, their conclusion isn't automatically false—it just hasn't been PROVEN yet!"
    },
    {
      id: "t-q-costas",
      domain: "thinking",
      category: "discussion-debate",
      grades: [6, 7, 8],
      band: "6-8",
      level: "Question Craft · Gr 6–8",
      title: "Costa's 3 Levels of Discussion Questions",
      summary: "Level up from basic recall questions to open-ended seminar questions that spark real dialogue.",
      steps: [
        "Level 1 — Gathering (On the Page): Facts directly stated in the text (Who, What, When, Define). Great for quick warm-ups, weak for long discussions.",
        "Level 2 — Processing (Between the Lines): Compare, infer, analyze motives, or trace cause and effect (Why did..., How does X contrast with Y?).",
        "Level 3 — Applying & Evaluating (Beyond the Page): Judge ethics, imagine alternatives, or connect to today (To what extent..., What if..., Should...?).",
        "Bring at least ONE Level 2 and ONE Level 3 question to every seminar!"
      ],
      template: "L1: What happened when...? → L2: How does [detail] reveal...? → L3: To what extent should [principle] apply today?",
      example: "L1: What law did Antigone break? → L2: How does Creon's language show fear of losing authority? → L3: When, if ever, is breaking an unjust law a civic duty?",
      tip: "If a question can be answered in 3 words and then the room goes silent, upgrade it to Level 2 or 3!"
    },
    {
      id: "t-q-socratic-harkness",
      domain: "thinking",
      category: "discussion-debate",
      grades: [7, 8, 9, 10],
      band: "6-8",
      level: "Seminar Skills · Gr 7–10",
      title: "Effective Questions for Socratic Seminars & Harkness Tables",
      summary: "Keep student-led discussions text-anchored, collaborative, and inclusive.",
      steps: [
        "Opening Launchers: 'Which specific line in the text challenged your thinking most, and why?'",
        "Text-Anchoring Probes: 'Where in the document do you see evidence for that interpretation?'",
        "Building & Bridging: 'How does [Name]'s point connect to—or complicate—what [Name 2] said earlier?'",
        "Inviting Quiet Voices: 'We haven't heard from this side of the table yet—what stood out to you in paragraph 3?'"
      ],
      template: "Build: 'Building on [Name]'s point about [X], look at line [Y]...'  |  Challenge: 'I see why you say [X], yet how do we account for [Y]?'",
      example: "Instead of 'I disagree with Sam,' try: 'Sam makes a strong point about economic motives, yet on page 4 the author emphasizes religious fear—how might both factors be interacting?'",
      tip: "In Harkness/Socratic seminars, the goal is deeper shared understanding, NOT 'winning' the conversation."
    },
    {
      id: "t-q-debate-crossex",
      domain: "thinking",
      category: "discussion-debate",
      grades: [8, 9, 10, 11, 12],
      band: "9-12",
      level: "Debate Strategy · Gr 8–12",
      title: "Debate & Cross-Examination Questioning",
      summary: "Ask crisp, strategic questions in formal debates to expose assumptions, trade-offs, and evidence gaps.",
      steps: [
        "Clarifying Definitions: 'When your team says \"effective,\" what exact metric are you using to measure success?'",
        "Testing Evidence & Scope: 'Does your study apply to small rural communities as well as major cities, or only one?'",
        "Exposing Trade-Offs (Weighing): 'If your policy achieves Goal A, what cost does it impose on Group B, and why is that trade-off worth it?'",
        "Keep cross-ex questions SHORT (1 sentence)—never give a mini-speech disguised as a question."
      ],
      template: "Assumption Check: 'Doesn't your argument assume that [hidden premise]?'  |  Weighing: 'Even if [X] is true, why does it outweigh [Y]?'",
      example: "In a Younger Dryas or historical policy debate: 'Your team cited climate shift as the sole cause—how do you account for sites where settlement began centuries before the cooling event?'",
      tip: "Listen closely to your opponent's actual answer; your best follow-up question comes from what they just conceded!"
    },
    {
      id: "t-q-fishbowl-synthesis",
      domain: "thinking",
      category: "discussion-debate",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "Advanced Dialogue · Gr 9–12",
      title: "Fishbowl, Devil's Advocate & Synthesis Prompts",
      summary: "Break groupthink and elevate high-school discussions toward genuine synthesis.",
      steps: [
        "Devil's Advocate (When everyone agrees too fast): 'What would the strongest thoughtful critic of our consensus argue right now?'",
        "Perspective Shift: 'How would this policy look to someone with zero political power in that era?'",
        "Fishbowl Observation Prompts (Outer Circle): Track which claims had evidence, which voices bridged ideas, and what question remains unanswered.",
        "Closing Synthesis: 'What single idea shifted your mind today, and what new question are we leaving with?'"
      ],
      template: "Devil's Advocate: 'To test our agreement, how would [opposing perspective] push back?'  |  Synthesis: 'It sounds like we agree on [A], while our core tension is [B].'",
      example: "When a class unanimously agrees a treaty failed, asking 'What constraints forced the negotiators to sign it anyway?' unlocks richer historical empathy.",
      tip: "Naming the exact 'core tension' in the final 5 minutes transforms a scattered chat into real insight."
    },
    {
      id: "t-ef-chunking",
      domain: "thinking",
      category: "exec-functioning",
      grades: [6, 7, 8, 9],
      band: "6-8",
      level: "Executive Functioning · Gr 6–9",
      title: "Task Chunking & The 5-Minute Launch",
      summary: "Beat overwhelm and procrastination by shrinking giant assignments into tiny, concrete first actions.",
      steps: [
        "Never write 'Write Essay' on a to-do list—your brain sees a wall and stalls. Break it into 15-minute physical micro-steps.",
        "Example micro-steps: (1) Open doc & paste prompt (2 min) → (2) Highlight 3 quotes (10 min) → (3) Draft rough thesis (5 min) → (4) Outline 3 bullet topic sentences (10 min).",
        "Use the 5-Minute Launch: Tell yourself you only have to work for 5 focused minutes. Starting breaks friction; momentum usually carries you forward."
      ],
      template: "Big Task → Micro-Step 1 (5 min) → Micro-Step 2 (10 min) → Micro-Step 3 (15 min). Check off each tiny win!",
      example: "Instead of 'Study for History Test', write: '1. Quiz myself on 8 vocab flashcards (7 min). 2. Explain 2 causes aloud without notes (5 min).'",
      tip: "Start with an 'ugly rough draft'—you can always edit a messy page, you can't edit a blank screen!"
    },
    {
      id: "t-ef-digital-org",
      domain: "thinking",
      category: "exec-functioning",
      grades: [6, 7, 8, 9, 10],
      band: "6-8",
      level: "Executive Functioning · Gr 6–10",
      title: "Google Drive, Binder & File-Naming Organization",
      summary: "Build a frictionless system so you never lose a draft, rubric, or handout before a deadline.",
      steps: [
        "Create one master Google Drive folder per year → inside it, one folder per class (Social Studies, English, Math, Science, Languages, Arts).",
        "Use a consistent file-naming pattern: `Class_Unit_Assignment_Name` (e.g., `8SS_Debate_YoungerDryas_Alex`). Never leave files named 'Untitled document'!",
        "Do a 3-minute 'Friday Reset': file loose papers, clear your downloads/backpack trash, star active current-week docs, and check next week's planner."
      ],
      template: "Folder Tree: 2026-27 → [Class] → [Unit]  |  File Name: [GradeClass]_[Topic]_[YourName]",
      example: "`9SS_ComparativeEssay_StalinPutin_Jordan` can be found in 2 seconds via Drive search—'Untitled document (14)' wastes 15 minutes.",
      tip: "A 3-minute Friday Reset saves hours of panic before exams and parent conferences."
    },
    {
      id: "t-ef-cornell-recall",
      domain: "thinking",
      category: "exec-functioning",
      grades: [7, 8, 9, 10, 11],
      band: "6-8",
      level: "Executive Functioning · Gr 7–11",
      title: "Cornell Notes & Active Recall Study System",
      summary: "Turn class notes into a built-in self-quizzing engine that sticks in long-term memory.",
      steps: [
        "Divide your page into 3 zones: Wide Right Column (class notes & key facts), Narrow Left Column (study questions & vocab cues added after class), Bottom Strip (2-sentence summary).",
        "Within 24 hours, write 3–5 quiz questions in the left margin that match your right-side notes.",
        "Study via Active Recall: Cover the right column, answer the left-column questions OUT LOUD from memory, then uncover to check gaps."
      ],
      template: "Left (Cue Questions) | Right (Concise Notes & Diagrams) | Bottom (2-Sentence Takeaway Summary).",
      example: "Left cue: 'How do footnotes differ from a bibliography in Chicago style?' → Cover right side, answer aloud, verify!",
      tip: "Re-reading highlighted notes feels easy (illusion of mastery); testing yourself with the right side covered actually builds memory."
    },
    {
      id: "t-ef-backward-planning",
      domain: "thinking",
      category: "exec-functioning",
      grades: [8, 9, 10, 11, 12],
      band: "9-12",
      level: "Executive Functioning · Gr 8–12",
      title: "Backward Planning & Project Calendars",
      summary: "Map long essays, debates, and research projects backward from the due date to avoid midnight crunches.",
      steps: [
        "Start on the Due Date in your planner/calendar and build a 1-day 'Buffer Day' right before it for printing, footnotes, or surprises.",
        "Work backward assigning mini-deadlines: Day -2 Revise & Chicago Check → Day -4 Full Rough Draft → Day -6 Outline & Thesis → Day -8 Sources & Notes.",
        "Block specific 25-minute work appointments into your real week (around sports, music, and rest) rather than hoping for 'free time'."
      ],
      template: "Due Date (D) ← D-1 Buffer/Polish ← D-3 Complete Draft ← D-5 Outline/Thesis ← D-7 Research Notes.",
      example: "For a paper due Friday the 18th: Research done Mon 11th, Outline Wed 13th, Rough Draft Sat 15th, Revision & Footnotes Tue 16th, Buffer Wed 17th.",
      tip: "Always multiply your first time estimate by 1.5x—most humans underestimate how long writing and citing take!"
    },
    {
      id: "t-ef-focus-blocks",
      domain: "thinking",
      category: "exec-functioning",
      grades: [8, 9, 10, 11, 12],
      band: "9-12",
      level: "Executive Functioning · Gr 8–12",
      title: "Focus Blocks (Pomodoro) & Distraction Shields",
      summary: "Protect deep attention during homework and reading with intentional sprints and environmental design.",
      steps: [
        "Clear the friction zone BEFORE starting: close unrelated browser tabs, put your phone in another room or face-down on Do Not Disturb, keep only 1 task open.",
        "Run a 20–25 minute Focus Sprint on ONE defined micro-goal, followed by a real 5-minute movement/water break (not endless doomscrolling).",
        "Keep a 'Parking Lot' sticky note beside you: whenever a random thought pops up ('check soccer schedule'), jot it down in 3 seconds and stay in the sprint."
      ],
      template: "1 Clear Goal + Phone Away + 25 Min Timer → 5 Min Walk/Stretch → Repeat 2–3x.",
      example: "Sprint 1: Annotate pages 1–3 of primary source packet. Break: stretch + water. Sprint 2: Draft C-E-A-B-E-A-S paragraph.",
      tip: "Switching tabs 'just for 10 seconds' costs minutes of mental refocus time—one tab at a time is a superpower."
    },
    {
      id: "t-ef-metacognition",
      domain: "thinking",
      category: "exec-functioning",
      grades: [10, 11, 12],
      band: "9-12",
      level: "Executive Functioning · Gr 10–12",
      title: "Metacognitive Self-Monitoring & Rubric Auditing",
      summary: "Think about your own thinking before, during, and after major papers or exams.",
      steps: [
        "Before Starting: Read the grading rubric FIRST and translate the top column into a 4-item personal checklist.",
        "Mid-Check: Pause halfway through and ask, 'Am I actually answering the prompt, or drifting into a side story?'",
        "After Feedback (Error Log): Whenever you get an essay or quiz back, write 1 strength to repeat and 1 concrete habit to fix next time."
      ],
      template: "Plan (Rubric Checklist) → Monitor (Halfway Prompt Check) → Reflect (1 Keep + 1 Fix for Next Assignment).",
      example: "After losing points for 'dropped quotes' on Essay 1, a student puts 'Highlight every quote & check lead-in' at the top of Essay 2's checklist.",
      tip: "Treating feedback as data rather than a personal label is the fastest way to level up from B to A writing."
    },
    {
      id: "t-routine-stw",
      domain: "thinking",
      category: "thinking-routines",
      grades: [6, 7, 8],
      band: "6-8",
      level: "Thinking Routine · Gr 6–8",
      title: "See – Think – Wonder (Observation Before Interpretation)",
      summary: "Slow down judgment on primary sources, artifacts, photos, and opening scenes to build sharp inquiry.",
      steps: [
        "SEE: List 5+ purely concrete, observable details (colors, objects, words, expressions) WITHOUT guessing what they mean yet.",
        "THINK: Based strictly on what you observed, form 2–3 tentative hypotheses ('Because I see X, I think...').",
        "WONDER: Ask 2–3 genuine curiosity questions that would require research or reading further to answer."
      ],
      template: "I SEE [concrete detail]... That makes me THINK [inference]... And now I WONDER [open inquiry question]...",
      example: "Analyzing a Dust Bowl photograph: SEE = cracked soil, covered faces, leaning porch. THINK = prolonged drought forced families to adapt indoors. WONDER = What federal aid reached rural tenants vs. landowners?",
      tip: "Resist jumping straight to 'Think'—careful 'See' observations uncover clues everyone else misses."
    },
    {
      id: "t-routine-csq",
      domain: "thinking",
      category: "thinking-routines",
      grades: [6, 7, 8, 9],
      band: "6-8",
      level: "Thinking Routine · Gr 6–9",
      title: "Claim – Support – Question (Testing Truth)",
      summary: "Evaluate any historical interpretation, literary claim, or news headline systematically.",
      steps: [
        "CLAIM: State a clear claim or interpretation about the topic or text.",
        "SUPPORT: Gather specific observations, facts, quotes, or data that back up the claim.",
        "QUESTION: Ask what isn't fully explained yet—what counter-evidence, edge case, or doubt challenges this claim?"
      ],
      template: "Claim: [Statement] → Support: [Evidence backing it] → Question: [What makes me hesitate or wonder what's missing?]",
      example: "Claim: The invention of the cotton gin reduced enslaved labor. Support: It cleaned cotton 50x faster. Question: Wait—did faster cleaning actually make cotton MORE profitable and expand slavery instead? (Checking data proves yes!)",
      tip: "Always push yourself to generate a real 'Question' even for claims you already agree with."
    },
    {
      id: "t-routine-cov",
      domain: "thinking",
      category: "thinking-routines",
      grades: [7, 8, 9, 10],
      band: "6-8",
      level: "Thinking Routine · Gr 7–10",
      title: "Circle of Viewpoints (Perspective-Taking)",
      summary: "Explore multiple stakeholders in a historical dilemma, novel, or civic debate before judging.",
      steps: [
        "Brainstorm 4–6 distinct perspectives involved (including bystanders, marginalized groups, or future generations).",
        "Pick one viewpoint and step into it: 'I am thinking of [topic] from the viewpoint of [role]...'",
        "Describe what this person notices, values, fears, and wants—then write one question they would ask from their perspective."
      ],
      template: "From the viewpoint of [Role], I think [topic] looks like [perspective] because [stakes]. A question from this viewpoint is: [question]?",
      example: "Examining the Transcontinental Railroad from the viewpoints of Chinese laborers, Plains Indigenous nations, railroad financiers, and homesteaders reveals radically different stakes.",
      tip: "Understanding a historical viewpoint is empathy for analysis—it does NOT mean excusing harm."
    },
    {
      id: "t-routine-cec",
      domain: "thinking",
      category: "thinking-routines",
      grades: [8, 9, 10, 11],
      band: "9-12",
      level: "Thinking Routine · Gr 8–11",
      title: "Connect – Extend – Challenge (Deep Reading Reflection)",
      summary: "Link new readings, lectures, or films directly to prior knowledge and unresolved puzzles.",
      steps: [
        "CONNECT: How do the ideas in this text connect to something we already studied or something in the world today?",
        "EXTEND: What new idea, detail, or perspective pushed your thinking in a fresh direction?",
        "CHALLENGE: What still feels puzzling, controversial, or difficult to reconcile with what you thought before?"
      ],
      template: "Connect: This links to... | Extend: This broadened my view by... | Challenge: I'm still wrestling with...",
      example: "After reading about medieval guilds: Connect = modern labor unions. Extend = guilds also regulated product quality and apprenticeships. Challenge = how did exclusion from guilds affect women and outsiders?",
      tip: "Use Connect–Extend–Challenge for 3 minutes right after reading to generate effortless seminar talking points!"
    },
    {
      id: "t-routine-tug",
      domain: "thinking",
      category: "thinking-routines",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "Thinking Routine · Gr 9–12",
      title: "Tug-of-War (Mapping Complex Dilemmas)",
      summary: "Visualize competing forces on an ethical, historical, or policy dilemma—and weigh which 'tugs' pull hardest.",
      steps: [
        "Draw a horizontal rope representing a real dilemma (e.g., Free Speech Protections ↔ Preventing Online Harm).",
        "Brainstorm specific 'tugs' (reasons/evidence) pulling toward Side A and Side B.",
        "Rank the tugs by strength—place strongest tugs at the far ends, weaker ones near the middle—and add 'What If?' flags above the rope."
      ],
      template: "Side A Tugs (Strongest → Moderate) ◄═══ ROPE ═══► Side B Tugs (Moderate → Strongest) + 'What If?' nuance flags.",
      example: "Mapping Reconstruction's dilemma between rapid national reconciliation vs. full enforcement of civil rights clarifies why federal withdrawal in 1877 had lasting consequences.",
      tip: "Strongest essays acknowledge the biggest tug on the OTHER side of the rope before making their judgment."
    },
    {
      id: "t-routine-compass-step",
      domain: "thinking",
      category: "thinking-routines",
      grades: [9, 10, 11, 12],
      band: "9-12",
      level: "Thinking Routine · Gr 9–12",
      title: "Compass Points (E–W–N–S) & Step Inside",
      summary: "Evaluate big proposals, civic decisions, or characters' choices from four balanced angles.",
      steps: [
        "E — Excited: What is promising or positive about this idea/event?",
        "W — Worrisome: What risks, downsides, or unintended harms concern you?",
        "N — Need to Know: What missing facts, voices, or data do you need before deciding?",
        "S — Stance / Suggestion: Based on E–W–N, what is your current informed stance or next move?"
      ],
      template: "E (Excited) · W (Worrisome) · N (Need to Know) · S (Stance/Next Step).",
      example: "Evaluating AI tools in classrooms via Compass Points prevents knee-jerk 'ban it / love it' reactions and surfaces concrete Need-to-Know questions about learning and attribution.",
      tip: "Never skip 'N (Need to Know)'—it turns snap opinions into genuine research questions."
    },
    {
      id: "t-routine-4cs",
      domain: "thinking",
      category: "thinking-routines",
      grades: [10, 11, 12],
      band: "9-12",
      level: "Thinking Routine · Gr 10–12",
      title: "The 4 C's Routine (Connections, Challenges, Concepts, Changes)",
      summary: "Structure high-level nonfiction and literature discussions around four analytical pillars.",
      steps: [
        "Connections: What links do you draw between the text and other history, literature, or personal experience?",
        "Challenge: Which claims, assumptions, or positions in the text do you want to push back on?",
        "Concepts: Which 1–2 key concepts or big ideas from the text are worth holding onto permanently?",
        "Changes: What shifts in attitude, thinking, or action does the text suggest for you or society?"
      ],
      template: "1) Connection · 2) Challenge · 3) Key Concept · 4) Change in thinking or action.",
      example: "Discussing 'The New Jim Crow' or an essay on climate policy through the 4 C's ensures students don't only summarize—they interrogate concepts and implications.",
      tip: "Assign each table member one 'C' to kick off a fast, energetic small-group discussion."
    }
  ];

  return {
    categories: CATEGORIES,
    skills: SKILLS
  };
})();
