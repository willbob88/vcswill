/* ==========================================================================
   SOCIAL STUDIES SKILLS DATA — GRADES 11/12 (18 Skills · 6 Constellations · 54 Quick Checks)
   U.S. Constitutional Foundations, Federal Fiscal Policy, Media & Historical Inquiry (C3 & VT-AOE).
   Heavy Critical Thinking & Logical Fallacy training (>=55%) across ALL 4 domains.
   ========================================================================== */
window.VCS_SKILLS_G12 = {
  gradeArea: {
    id: "11-12",
    label: "Grades 11/12 (Combined Elective)",
    shortLabel: "Grades 11/12",
    focus: "Seminar & Research Mastery: Historiography, Propaganda & Media Framing, Archival Silences, Annotated Bibliographies, Chicago III, Systems Thinking & Advanced Fallacies."
  },
  constellations: [
    { id: "c12-upper-lenses", name: "Upper Lenses", gradeGroup: "11-12", skills: ["g1112-r-psych-lens", "g1112-r-postcolonial-lens", "g1112-r-historiography"] },
    { id: "c12-media-auditor", name: "Media Auditor", gradeGroup: "11-12", skills: ["g1112-r-propaganda", "g1112-w-media-framing", "g1112-t-fallacies-3"] },
    { id: "c12-archive-sleuth", name: "Archive Sleuth", gradeGroup: "11-12", skills: ["g1112-r-silences", "g1112-t-archival-counter", "g1112-w-annotated-bib"] },
    { id: "c12-research-craft", name: "Research Craft", gradeGroup: "11-12", skills: ["g1112-r-synthesis", "g1112-w-chicago-mastery", "g1112-w-reverse-outline"] },
    { id: "c12-cohesion-master", name: "Cohesion Master", gradeGroup: "11-12", skills: ["g1112-w-counterclaim", "g1112-w-transitions", "g1112-t-metacognition"] },
    { id: "c12-systems-seminar", name: "Systems Seminar", gradeGroup: "11-12", skills: ["g1112-t-fishbowl-devil", "g1112-t-compass-4cs", "g1112-t-systems-thinking"] }
  ],
  skills: [
    /* ===================== READING (6) ===================== */
    {
      id: "g1112-r-psych-lens",
      gradeGroup: "11-12",
      domain: "reading",
      ssDomain: "history",
      constellationId: "c12-upper-lenses",
      tag: "Critical Lens",
      title: "Critical Lens: Psychological Lens",
      summary: "Unpack unspoken fears, cognitive biases, trauma, and defense mechanisms grounded in observable text proof.",
      steps: [
        "Look beneath surface justifications: What anxiety, moral injury, status threat, or desire shapes the speaker's framing?",
        "Identify defense mechanisms and cognitive biases: projection, rationalization, cognitive dissonance, or sunk-cost persistence.",
        "Maintain rigor: Anchor EVERY psychological claim in concrete textual evidence—recurring metaphors, contradictions, or tone shifts—never invented backstory."
      ],
      template: "Through a psychological lens, [figure]'s insistence on [claim] masks [underlying dissonance/fear], evidenced by [textual contradiction].",
      example: "In wartime memoirs, soldiers' abrupt shifts from heroic slogans to stark physical detail expose cognitive dissonance between official rhetoric and lived trauma.",
      tip: "Textual grounding separates sharp psychological analysis from armchair speculation.",
      reaction: "{pet} admired how tightly you anchored that psychological claim in real textual contradictions!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "After mounting battlefield losses in 1967, a policymaker argues in a memo, 'We have already sacrificed too much treasure and too many lives to negotiate withdrawal now.'",
          q: "Which psychological / cognitive bias drives that policymaker's reasoning?",
          choices: [
            "Sunk-cost fallacy—escalating commitment to justify past losses instead of weighing future costs objectively.",
            "Confirmation bias—refusing to read any intelligence memo written by military generals.",
            "False analogy—comparing diplomatic negotiations directly to nineteenth-century maritime trade treaties.",
            "Post hoc error—assuming peace treaties automatically caused earlier battlefield casualties."
          ],
          answer: 0,
          hint: "Notice the reasoning: continuing a failing course purely because of irreversible past sacrifices.",
          explain: "The sunk-cost fallacy locks leaders into escalating losses by treating past sacrifices as a reason to spend even more."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Which safeguard keeps a Psychological Lens interpretation academically rigorous in upper-school seminars?",
          choices: [
            "Ground every claim about defense mechanisms or dissonance in observable contradictions, diction, or recurring symbols.",
            "Diagnose historical authors freely using modern clinical labels even when their letters show no evidence.",
            "Ignore public laws and economic stakes because internal psychology explains every war single-handedly.",
            "Accept a narrator's self-justifying diary statements literally without checking actions against words."
          ],
          answer: 0,
          hint: "Rigorous literary and historical psychology always cites observable textual patterns.",
          explain: "Observable textual evidence—contradictions, euphemisms, and shifts in tone—prevents speculative armchair psychology."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: true,
          q: "Tap the part of this analysis that crosses from textual psychology into unsupported speculation.",
          segments: [
            "The general's diary repeatedly labels retreats as 'strategic realignments,'",
            "revealing defensive rationalization that protects his self-image.",
            "He almost certainly had a strict childhood tutor who punished him for losing chess games,",
            "and this euphemistic framing masked mounting supply failures from civilian leaders."
          ],
          errorIndex: 2,
          hint: "Spot the invented biographical backstory that has zero evidence in the text.",
          explain: "Analyze observable language ('strategic realignments') rather than inventing undocumented childhood motives."
        }
      ]
    },
    {
      id: "g1112-r-postcolonial-lens",
      gradeGroup: "11-12",
      domain: "reading",
      ssDomain: "geography",
      constellationId: "c12-upper-lenses",
      tag: "Critical Lens",
      title: "Critical Lens: Postcolonial & Global Lens",
      summary: "Interrogate how imperial borders, language, cartography, and representation shape authority and resistance.",
      steps: [
        "Ask: Who holds institutional power to map territory, rename places, and narrate another society's history?",
        "Deconstruct imperial tropes ('civilizing mission,' 'empty frontier,' 'protectorate') alongside Indigenous and postcolonial counter-narratives.",
        "Trace enduring economic, legal, and cartographic legacies that persist long after formal decolonization."
      ],
      template: "Through a postcolonial lens, [text/map] exposes how imperial [vocabulary/borders] reshaped authority while [local voices] reclaimed [agency].",
      example: "In Chinua Achebe's *Things Fall Apart*, closing with the British Commissioner shrinking Okonkwo's life to 'a reasonable paragraph' exposes colonial historical erasure.",
      tip: "Ask: 'Whose map lines and whose vocabulary are treated as natural in this source?'",
      reaction: "{pet} caught that imperial framing right away—whose map tells the story matters!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "geography",
          criticalThinking: true,
          scenario: "An 1899 editorial defends overseas annexation by declaring, 'Either we administer these islands under our tutelage, or they will descend into permanent chaos.'",
          q: "Which pairing of Postcolonial Lens + Logical Fallacy best dissects that editorial?",
          choices: [
            "It pairs imperial 'tutelage' paternalism with a False Dilemma erasing local self-governance traditions.",
            "It demonstrates objective geographic neutrality by citing balanced local constitutional conventions.",
            "It commits a Tu Quoque fallacy by accusing rival island newspapers of environmental pollution.",
            "It relies on postcolonial critique to challenge imperial border drawing across the Pacific."
          ],
          answer: 0,
          hint: "Spot both the paternalistic framing ('tutelage') and the distorted 'either empire or chaos' trap.",
          explain: "Imperial rhetoric frequently weaponized False Dilemmas to erase viable local sovereignty and justify intervention."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "Why do postcolonial historians scrutinize the straight-line borders drawn at events like the 1884–85 Berlin Conference or 1916 Sykes-Picot Agreement?",
          choices: [
            "Arbitrary imperial boundaries split linguistic communities and created enduring post-independence civic and economic tensions.",
            "Straight geometric lines always follow natural mountain watersheds and ancient pastoral migration paths accurately.",
            "Cartographers lacked curved rulers in the nineteenth century and accidentally drew straight segments.",
            "Once former colonies gained independence, colonial infrastructure and export trade patterns disappeared immediately."
          ],
          answer: 0,
          hint: "Connect cartographic power to lasting political, ethnic, and economic realities decades later.",
          explain: "Colonial borders prioritized European resource extraction over local geography and identity, leaving deep postcolonial legacies."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Upgrade this simplistic summary into an upper-school Postcolonial Lens analytical claim.",
          flawed: "Colonial officers wrote mean things about colonized people because they were from different countries.",
          choices: [
            "By framing Indigenous land stewardship as 'unimproved waste,' colonial legal treatises justified dispossession while erasing centuries of ecological management.",
            "Colonial officers traveled thousands of miles by steamship and kept detailed journals about unfamiliar climates.",
            "Different countries around the world naturally hold different opinions whenever they trade goods across oceans.",
            "Postcolonial literature proves that geography and economics mattered very little compared to personal etiquette."
          ],
          answer: 0,
          hint: "Tie specific imperial vocabulary ('unimproved waste') directly to legal/economic power over land.",
          explain: "Showing how imperial language served concrete legal and economic dispossession defines sharp postcolonial analysis."
        }
      ]
    },
    {
      id: "g1112-r-silences",
      gradeGroup: "11-12",
      domain: "reading",
      ssDomain: "history",
      constellationId: "c12-archive-sleuth",
      tag: "Advanced Reading",
      title: "Reading Against the Grain: Subtext & Archival Silences",
      summary: "Detect passive evasion, omitted stakeholders, and institutional biases hidden inside official documents.",
      steps: [
        "Map everyone affected by the policy or war—then circle who actually speaks inside the official archive.",
        "Spot linguistic evasion: passive voice ('errors occurred,' 'collateral damage') that deletes the human actor responsible.",
        "Read 'against the grain': Extract unintended clues from an elite record (e.g., runaway notices revealing enslaved resistance) before pairing with counter-archives."
      ],
      template: "While [document] foregrounds [official narrative], reading against the grain exposes [omitted voice/actor] via [textual clue].",
      example: "A 1775 plantation ledger listing extra guard wages unintendedly proves widespread self-emancipation and wartime resistance despite claiming 'quiet order.'",
      tip: "Passive voice in official war and policy reports almost always hides WHO made the decision!",
      reaction: "{pet} caught that passive-voice dodge—reading against the grain exposed the silence!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "An official wartime press briefing states: 'Unfortunate civilian infrastructure impacts occurred during overnight operations in Sector 4.' No affected residents or local doctors are quoted.",
          q: "What does reading this briefing 'against the grain' expose?",
          choices: [
            "Passive phrasing ('impacts occurred') and euphemism obscure agency and omit civilian human costs.",
            "The briefing gives transparent, complete causal accountability by naming every responsible decision-maker.",
            "Official military press summaries always eliminate the need to consult hospital logs or independent journalism.",
            "Using neutral bureaucratic jargon guarantees a government report contains zero framing bias."
          ],
          answer: 0,
          hint: "Ask: WHO caused the 'impacts,' and what real human reality does 'infrastructure impacts' soften?",
          explain: "Euphemisms and actor-less passive voice conceal accountability; auditing silences directs you to civilian and medical sources."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: true,
          q: "What does it mean for a historian to read an elite colonial tax roll or runaway advertisement 'against the grain'?",
          choices: [
            "Mining a biased record against its author's intent to recover suppressed details about marginalized people's agency.",
            "Reading the document upside down from the final page backward to check for hidden ink.",
            "Rejecting all government archives completely because only completely unbiased documents belong in history.",
            "Assuming the exact opposite of every numeric date and dollar figure printed inside an official ledger."
          ],
          answer: 0,
          hint: "Even biased official records unintentionally leak vital clues about the people they tried to control.",
          explain: "Reading against the grain extracts evidence of everyday life, skill, and resistance embedded unintentionally inside elite archives."
        },
        {
          type: "tap-the-error",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Tap the part of this corporate safety report that uses linguistic evasion to hide causal responsibility.",
          segments: [
            "During the third quarter, factory output rose 18% across two textile mills.",
            "Overtime shifts expanded from ten to thirteen hours per day.",
            "Regrettably, elevated hand-injury incidents happened to materialize on Floor 2,",
            "prompting local union organizers to publish independent clinic tallies."
          ],
          errorIndex: 2,
          hint: "Spot the phrasing that makes preventable workplace injuries sound like mysterious weather.",
          explain: "'Happened to materialize' strips away causal links to 13-hour shifts and missing guards—classic framing evasion."
        }
      ]
    },
    {
      id: "g1112-r-synthesis",
      gradeGroup: "11-12",
      domain: "reading",
      ssDomain: "economics",
      constellationId: "c12-research-craft",
      tag: "Synthesis Reading",
      title: "Synthesizing Competing Theses Across Texts",
      summary: "Place 3+ scholars or sources in direct intellectual debate to carve out an original, nuanced thesis.",
      steps: [
        "Build a Conversation Matrix: Scholar/Source · Core Claim · Evidence Type · Blind Spot or Limit.",
        "Cluster sources by analytical hinge point—NEVER march through 'Source 1 says... Source 2 says... Source 3 says...'",
        "Stake your own synthesized position explaining how combining their evidence resolves or reframes the debate."
      ],
      template: "While [Author A] emphasizes [driver X] and [Author B] counters with [driver Y], synthesizing their evidence with [Source C] reveals [original thesis].",
      example: "Putting economic war-debt historians in conversation with veteran oral histories and congressional budgets proves wartime costs outlive ceasefires for decades.",
      tip: "Think of synthesis as hosting a roundtable seminar where YOU moderate the scholars toward a sharper conclusion!",
      reaction: "{pet} loved seeing those three scholars debating on the same page—zero grocery-list summary!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Replace this 'grocery-list summary' of three sources on Federal Fiscal Policy & Long-Term Public Budgets with authentic multi-source synthesis.",
          flawed: "Source A talks about federal appropriations. Source B talks about long-term healthcare obligations. Source C talks about inflation after deficit spending.",
          choices: [
            "Pairing Source A's appropriations data with Sources B and C proves long-term healthcare obligations and inflation compound the true fiscal cost of deficit spending.",
            "Source A, Source B, and Source C are all credible scholarly articles published by university presses during the past decade.",
            "First, Source A gives budget tables; second, Source B discusses healthcare obligations; third, Source C tracks postwar consumer prices.",
            "Because Source A focuses strictly on immediate congressional appropriations, Sources B and C completely invalidate Source A's economic figures."
          ],
          answer: 0,
          hint: "Weave all three sources around one integrated insight—never summarize them in isolated boxes.",
          explain: "True synthesis shows how combining immediate appropriations, long-term obligations, and inflation reframes the total fiscal impact of federal policy."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Two historians disagree on the main motive behind the 1787 U.S. Constitutional Convention: Beard stresses economic debt/property protection, while Bailyn stresses republican political ideology. What is a genuine Synthesis move?",
          choices: [
            "Show how fiscal crisis and republican ideology reinforced one another—delegates viewed stable credit as essential to preserving a republic.",
            "Declare that since two renowned scholars disagree, neither argument can be evaluated using primary evidence.",
            "Summarize Beard in Paragraph 2 and Bailyn in Paragraph 3 without ever connecting their arguments.",
            "Side with whichever historian published more pages without checking primary Federalist and Anti-Federalist debates."
          ],
          answer: 0,
          hint: "Identify the hinge point where economic interest and political ideology intersect rather than forcing a False Dilemma.",
          explain: "Synthesis breaks False Dilemmas by showing how competing drivers interacted in the primary historical record."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: true,
          q: "Tap the habit that turns a synthesis paper into a weak 'annotated book report.'",
          segments: [
            "Mapping each scholar's core claim and blind spot in a matrix,",
            "organizing body paragraphs strictly as 'Author 1,' 'Author 2,' and 'Author 3' with no cross-talk,",
            "pinpointing the exact evidentiary hinge point where scholars diverge,",
            "and advancing an original thesis supported across multiple archives."
          ],
          errorIndex: 1,
          hint: "How should body paragraphs in a synthesis essay be organized—by author name or by shared analytical theme?",
          explain: "Grouping by theme or hinge point puts authors into conversation; one-author-per-paragraph isolates them into summaries."
        }
      ]
    },
    {
      id: "g1112-r-historiography",
      gradeGroup: "11-12",
      domain: "reading",
      ssDomain: "history",
      constellationId: "c12-upper-lenses",
      tag: "Historiography",
      title: "Historiography: Comparing Historians' Arguments",
      summary: "Analyze WHY historians' interpretations of the same event evolve across generations, methods, and newly opened archives.",
      steps: [
        "Distinguish History (what happened in the past) from Historiography (how and why historians' interpretations debate and shift over time).",
        "Audit 3 levers behind historiographical shifts: (1) Newly opened sources/methods (social history, cliometrics, oral history), (2) The historian's own era's questions, and (3) Scope (top-down elite vs. bottom-up social focus).",
        "Critique the argument—not just the person—by testing which evidence each school prioritizes or leaves out."
      ],
      template: "Whereas earlier [School A] historians emphasized [focus] using [sources], recent [School B] scholarship reframes [event] by incorporating [new evidence/lens].",
      example: "Early 20th-century Dunning School historians distorted Reconstruction as 'failure'; W. E. B. Du Bois and later Eric Foner reframed it through Black political organizing and newly foregrounded Freedmen's Bureau archives.",
      tip: "History isn't a fixed list of settled dates—historiography shows it is an evidence-driven debate that sharpens as archives widen!",
      reaction: "{pet} compared those historiographical schools like a graduate seminar scholar!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "A student reads a 1920 textbook praising Andrew Jackson's Indian Removal Act alongside a 2022 monograph centering Cherokee legal petitions and treaty records, and asks: 'If historians change their minds, does that mean history is just made-up opinion?'",
          q: "What is the sharpest historiographical response to that false either/or question?",
          choices: [
            "Scholars revise claims by adding excluded archives like Cherokee petitions, making history more evidence-based.",
            "Because historians revise claims over decades, every interpretation holds equal accuracy regardless of evidence.",
            "Historians rarely revise earlier textbook conclusions once university publishers print the very first edition.",
            "The 1920 textbook remains more accurate purely because it was published closer to the 1830s."
          ],
          answer: 0,
          hint: "Refute the 'either 100% static OR purely made-up' False Dilemma by explaining how wider archives improve accuracy.",
          explain: "Historiographical revision strengthens accuracy when scholars widen the archive and correct earlier ideological blind spots."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "What distinguishes a true 'historiographical question' from a standard factual history question?",
          choices: [
            "It examines how and why historians' interpretations of an event shifted across eras and source methods.",
            "It asks strictly for the exact calendar day, casualty tally, and treaty location of a single battle.",
            "It ignores all secondary scholarship and relies solely on memorizing one primary speech word-for-word.",
            "It attacks older historians' personal characters using Ad Hominem instead of evaluating their archives."
          ],
          answer: 0,
          hint: "Remember: historiography is the study of how history itself is researched, argued, and revised.",
          explain: "Historiography investigates the evolving scholarly conversation—comparing methods, lenses, and source selection."
        },
        {
          type: "quick-sort",
          ssDomain: "history",
          criticalThinking: true,
          q: "Match each historiographical approach to the Early U.S. Republic to its analytical focus.",
          categories: ["Top-Down Political", "Economic/Materialist", "Bottom-Up Social"],
          items: [
            { text: "Centers presidential cabinet debates, Supreme Court rulings, and diplomatic treaties.", category: "Top-Down Political" },
            { text: "Traces bondholders, frontier land speculation, tariffs, and plantation credit chains.", category: "Economic/Materialist" },
            { text: "Recovers petitions of free Black sailors, mill girls, and Haudenosaunee diplomats.", category: "Bottom-Up Social" }
          ],
          hint: "Match state leaders to Top-Down, money/property incentives to Economic, and ordinary/marginalized voices to Bottom-Up.",
          explain: "Recognizing each school's lens explains why different books about the same decade highlight wildly different evidence."
        }
      ]
    },
    {
      id: "g1112-r-propaganda",
      gradeGroup: "11-12",
      domain: "reading",
      ssDomain: "civics",
      constellationId: "c12-media-auditor",
      tag: "Media Literacy",
      title: "Deconstructing Propaganda, Framing & Visual Rhetoric",
      summary: "Dissect wartime posters, political ads, and viral media to expose emotional engineering and hidden omissions.",
      steps: [
        "Name the Technique: Dehumanization/us-vs-them binary, glittering generalities ('freedom,' 'security' left undefined), fearmongering, transfer (borrowing sacred symbols), or card-stacking (cherry-picking).",
        "Analyze Visual Rhetoric: Camera angle (low angle = heroic/menacing), color palette (red alarm vs. warm gold), composition, and what is cropped OUT of the frame.",
        "Separate Persuasion from Propaganda: Honest persuasion invites scrutiny with verifiable evidence; propaganda shuts down questioning through engineered emotion and selective omission."
      ],
      template: "Through [visual/verbal technique], this piece transfers [emotion/symbol] onto [cause] while cropping out [counter-reality] to bypass critical scrutiny.",
      example: "A 1917 war-bond poster using towering dark shadows over a silhouette of the Statue of Liberty deploys fear appeal and symbol transfer to turn financial hesitation into moral betrayal.",
      tip: "Always ask: 'What would happen to this message's emotional pull if the creator zoomed the camera out 10 feet?'",
      reaction: "{pet} saw right past the glitter and fear framing—propaganda can't bypass your radar!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Match each wartime or campaign tactic to the exact propaganda technique it deploys.",
          categories: ["Glittering Generality", "Transfer", "Card-Stacking (Cherry-Picking)"],
          items: [
            { text: "Slogan repeats 'Stand for Pure Destiny and Glory!' without defining any real policy details.", category: "Glittering Generality" },
            { text: "A controversial bill ad places an unrelated beloved national monument directly behind the sponsor.", category: "Transfer" },
            { text: "A brochure cites two booming factories while hiding twenty-four closed workshops in the same county.", category: "Card-Stacking (Cherry-Picking)" }
          ],
          hint: "Vague virtue buzzwords = Glittering Generality; borrowed sacred prestige = Transfer; selective data = Card-Stacking.",
          explain: "Naming exact propaganda mechanisms lets you evaluate the real policy beneath the emotional packaging."
        },
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "Two news outlets cover the exact same 200-person downtown protest. Outlet A zooms tight onto one broken trash can with a low-angle dark filter ('Chaos Engulfs City'). Outlet B shoots wide showing peaceful marchers holding signs ('Residents Rally for Housing').",
          q: "What does visual-rhetoric framing analysis reveal here?",
          choices: [
            "Cropping, lens choice, and headline diction construct radically different perceived realities from the exact same event.",
            "Outlet A's camera must have digitally fabricated the trash can because photographs never frame selectively.",
            "Neither photograph has any evidentiary value because visual journalism can never be verified.",
            "A tight close-up lens always captures more accurate civic context than a wide-angle crowd photograph."
          ],
          answer: 0,
          hint: "Focus on what each photographer chose to frame IN versus crop OUT—even without faking a single pixel.",
          explain: "Framing shapes interpretation powerfully through selection and cropping; checking multiple angles restores proportional truth."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: true,
          q: "What is the clearest line separating legitimate democratic persuasion from manipulative propaganda?",
          choices: [
            "Persuasion invites evidence-checking and counter-debate, whereas propaganda engineers emotion and selective omission to shut down scrutiny.",
            "Persuasion uses only black-and-white text, whereas propaganda always uses colorful posters or video.",
            "Only wartime foreign governments produce propaganda; domestic political campaigns and corporations never use framing.",
            "Persuasion never expresses a strong moral value, whereas propaganda always cites accurate government statistics."
          ],
          answer: 0,
          hint: "Test whether the message welcomes open verification or pressures you to stop questioning.",
          explain: "Propaganda bypasses rational verification through engineered binaries, fear, and deliberate omission."
        }
      ]
    },

    /* ===================== WRITING (6) ===================== */
    {
      id: "g1112-w-chicago-mastery",
      gradeGroup: "11-12",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c12-research-craft",
      tag: "Chicago Format",
      title: "VCS Chicago Format III: Shortened Notes, Bibliography & Layout",
      summary: "Polish upper-school seminar and research papers to publication-grade Chicago Style.",
      steps: [
        "Shortened Repeat Notes: After citing a source in full once, use: Last Name, *Short Title*, page. (e.g., Foner, *Give Me Liberty!*, 124.)",
        "Footnotes vs. Bibliography: Footnotes = First Last + commas + specific page. Bibliography = alphabetized Last, First + periods + 0.5\" hanging indent (ALL consulted sources).",
        "Paper Setup: 12 pt serif font, double-spaced body, 1\" margins, single-spaced 10 pt footnotes, page numbers top right; block-quote 5+ lines single-spaced, indented 0.5\", NO quotation marks."
      ],
      template: "Repeat Note: Last, *Short Title*, 124.  |  Bib: Last, First. *Book Title*. City: Publisher, Year.",
      example: "Note 1: Eric Foner, *Give Me Liberty!* (New York: Norton, 2020), 118.  |  Note 2: Foner, *Give Me Liberty!*, 124.",
      tip: "Footnotes anchor specific claims to exact pages; your Bibliography credits the entire intellectual trail behind your research.",
      reaction: "{pet} checked your repeat notes and hanging indents—college-seminar Chicago Style!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "history",
          criticalThinking: false,
          q: "You already cited Eric Foner's *Give Me Liberty!* in full in Footnote 1. Pick the exact Chicago shortened repeat note for page 124 in Footnote 2.",
          flawed: "Eric Foner, *Give Me Liberty!* (New York: Norton, 2020), p. 124.",
          choices: [
            "Foner, *Give Me Liberty!*, 124.",
            "Eric Foner. *Give Me Liberty!*. 124.",
            "Foner (2020), p. 124.",
            "Foner, \"Give Me Liberty!\" page 124."
          ],
          answer: 0,
          hint: "Shortened repeat notes drop first name and publication facts: Last, *Short Title*, bare page + period.",
          explain: "Chicago shortened repeat notes stay sleek: Last Name, *Short Title*, bare page number, period."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: false,
          q: "Tap the part of this Chicago Bibliography entry that mixes up footnote rules with bibliography rules.",
          segments: [
            "Foner, Eric.",
            "*Give Me Liberty!*.",
            "(New York: Norton, 2020),",
            "118."
          ],
          errorIndex: 2,
          hint: "Does a Chicago Bibliography wrap City: Publisher, Year in parentheses with commas, or drop parentheses and use periods?",
          explain: "Bibliography entries omit parentheses and specific book page numbers: Foner, Eric. *Give Me Liberty!*. New York: Norton, 2020."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "How should a 6-line primary-source block quote be formatted in VCS Chicago Style III?",
          choices: [
            "Single-spaced, indented 0.5 inches from the left margin, with NO surrounding quotation marks and a footnote at the end.",
            "Double-spaced inside regular margins wrapped in bold quotation marks with the footnote before the quote.",
            "Italicized completely in 10-point font centered on the page with parenthetical author-year citations.",
            "Shortened forcibly to one line because Chicago Style prohibits quotes longer than three lines."
          ],
          answer: 0,
          hint: "Indentation itself signals the block quote, so quotation marks become redundant.",
          explain: "Block quotes (5+ lines) are single-spaced, indented 0.5 inches, unquoted, and closed with a footnote superscript."
        }
      ]
    },
    {
      id: "g1112-w-counterclaim",
      gradeGroup: "11-12",
      domain: "writing",
      ssDomain: "civics",
      constellationId: "c12-cohesion-master",
      tag: "Advanced Argument",
      title: "Steel-Manning Counterclaims, Concessions & Rebuttals",
      summary: "Construct the strongest rival case fairly so your rebuttal commands seminar-level authority.",
      steps: [
        "Steel-Man: Present the opposing argument in its MOST compelling, evidence-backed form—stronger than a casual critic would state it.",
        "Concede Precisely: Grant the exact scope where that argument holds valid weight ('Admittedly...', 'Within narrow short-term horizons...').",
        "Outweigh Decisively: Pivot ('However, this overlooks...') using broader empirical scope, deeper systemic causality, or higher long-term stakes."
      ],
      template: "Proponents compellingly note [strongest counter-proof]. While valid for [narrow scope], this underestimates [systemic factor], proving [rebuttal].",
      example: "While defenders of wartime censorship cite operational secrecy to protect troop movements, historical audits show broad political censorship shielded strategic blunders from democratic correction.",
      tip: "If an opponent reading your counterclaim paragraph says 'Yes, that represents my view accurately,' you nailed the Steel-Man!",
      reaction: "{pet} applauded that Steel-Man—refuting the strongest rival view makes your essay bulletproof!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "In a policy essay arguing for carbon pricing, a senior needs to rebut the strongest economic objection fairly without dodging real costs to rural Vermont commuters.",
          q: "Which passage exemplifies true Steel-Manning + Concession + Outweighing Rebuttal?",
          choices: [
            "Critics rightly warn fuel fees burden rural commuters, yet monthly household rebates offset costs while cutting emissions.",
            "Opponents of carbon pricing simply dislike clean rivers and refuse to accept basic atmospheric science findings.",
            "Some economists criticize carbon pricing, so writers should avoid taking any firm stance on energy taxes.",
            "Fuel prices rise and fall naturally anyway, so rural commuting distances hold zero relevance to policy."
          ],
          answer: 0,
          hint: "Look for fair naming of the real rural stake, honest concession, and a concrete policy mechanism that outweighs/solves it.",
          explain: "Addressing real rural commuter costs honestly—and weighing rebate safeguards—builds unmatched argumentative authority."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "What is the exact opposite of a Straw Man fallacy in advanced academic writing?",
          choices: [
            "Steel-Manning—reconstructing the strongest, most charitable version of a rival claim before testing and refuting it.",
            "Tu Quoque—pointing out personal hypocrisy in the critic's past writing to dismiss their evidence.",
            "Circular Reasoning—repeating your thesis in grander vocabulary whenever counter-evidence appears.",
            "Appeal to Popularity—surveying classmates to prove your stance holds a clear majority vote."
          ],
          answer: 0,
          hint: "If Straw Man tears down an artificially weak dummy, what builds the strongest armored version first?",
          explain: "Steel-Manning confronts the toughest version of rival reasoning head-on so your thesis survives serious scrutiny."
        },
        {
          type: "tap-the-error",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Tap the part of this rebuttal paragraph that undermines its own Steel-Man with an Ad Hominem jab.",
          segments: [
            "Proponents of strict originalism argue constitutional stability prevents shifting judicial agendas.",
            "Admittedly, clear textual anchors guard against arbitrary courtroom rulings.",
            "Yet only stubborn elites living in the past could ever take that legal philosophy seriously,",
            "when rigid readings struggle to govern digital privacy technologies unimaginable in 1787."
          ],
          errorIndex: 2,
          hint: "Spot the personal insult that weakens an otherwise strong constitutional rebuttal.",
          explain: "Cutting the Ad Hominem jab keeps the rebuttal razor-focused on the substantive challenge of modern technology."
        }
      ]
    },
    {
      id: "g1112-w-transitions",
      gradeGroup: "11-12",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c12-cohesion-master",
      tag: "Essay Cohesion",
      title: "Idea-Based Transitions & Line of Reasoning",
      summary: "Replace mechanical 'First / Second / Also' signposts with logical bridges driving an inevitable argument.",
      steps: [
        "Echo a core concept from the prior paragraph inside the opening clause of your next topic sentence.",
        "Signal exact logical progression: Escalation ('Even more decisively...'), Causation ('This fiscal strain directly triggered...'), Tension ('Yet legal reform stalled once...').",
        "Run the Skeleton Test: Read ONLY your thesis + topic sentences back-to-back—if shuffling paragraphs doesn't break the logic, tighten the chain!"
      ],
      template: "Beyond [prior paragraph's concept], [new claim] escalates/complicates [thesis thread] by [mechanism].",
      example: "Weak: 'Secondly, newspapers also pushed war fever.' → Strong: 'Beyond diplomatic miscalculation in capitals, sensationalist tabloid framing narrowed leaders' political room to de-escalate.'",
      tip: "If your essay works equally well when Paragraphs 2, 3, and 4 are shuffled randomly, you wrote a list—not a Line of Reasoning!",
      reaction: "{pet} ran the Skeleton Test—every paragraph locks into the next like clockwork!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "history",
          criticalThinking: false,
          q: "Paragraph 2 analyzed how wartime drafts drained rural farm labor. Replace this mechanical transition opening Paragraph 3 on urban food inflation.",
          flawed: "Secondly, another major cost of the war was that grocery prices went way up in cities.",
          choices: [
            "As rural conscription shrank grain harvests, urban households absorbed the shock through surging food inflation.",
            "In addition to farms, cities also faced many different wartime problems during the conflict.",
            "Next, this essay will discuss urban grocery prices and rationing boards in major northern ports.",
            "Moving on from agricultural labor, let us examine how wartime city markets operated."
          ],
          answer: 0,
          hint: "Pick the sentence that directly echoes Paragraph 2's concept and links it causally to Paragraph 3's claim.",
          explain: "Causal echoing ('As rural conscription shrank harvests → surging food inflation') builds an unbreakable line of reasoning."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "What does the 'Paragraph Shuffle Test' reveal about an essay's Line of Reasoning?",
          choices: [
            "If rearranging paragraphs causes zero logical loss, ideas are listed instead of building cumulatively.",
            "Strong essays remain equally clear regardless of which random order body paragraphs appear in.",
            "Shuffling paragraphs quickly verifies whether every Chicago footnote stays numbered in ascending sequential order.",
            "Opening paragraphs with 'First,' 'Second,' and 'Third' automatically guarantees a cohesive line of reasoning."
          ],
          answer: 0,
          hint: "In a tight argument, Paragraph 3 depends logically on what Paragraph 2 just established.",
          explain: "True cohesion makes order matter—each paragraph escalates, qualifies, or builds causally on the one before it."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Match each idea-based transition stem to the exact logical relationship it signals.",
          categories: ["Escalation", "Causal Consequence", "Analytical Tension"],
          items: [
            { text: "Even more decisively than tariff losses, sovereign debt reshaped postwar diplomacy.", category: "Escalation" },
            { text: "This prolonged credit freeze directly accelerated small-bank collapses across farm states.", category: "Causal Consequence" },
            { text: "Yet despite booming factory output, real household wages lagged behind housing rents.", category: "Analytical Tension" }
          ],
          hint: "Match rising weight to Escalation, direct effect to Consequence, and contrast/paradox to Tension.",
          explain: "Choosing precise logical stems guides the reader effortlessly through complex multi-causal arguments."
        }
      ]
    },
    {
      id: "g1112-w-reverse-outline",
      gradeGroup: "11-12",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c12-research-craft",
      tag: "Revision Lab",
      title: "Reverse Outlining & Precision Revision",
      summary: "Diagnose hidden thesis drift, overloaded paragraphs, and weak evidence chains in completed drafts.",
      steps: [
        "Read your finished draft cold and write a 1-sentence margin label stating what each paragraph ACTUALLY proves (not what you hoped it proved).",
        "Audit every label against your thesis: Cut tangents, merge repetitive paragraphs, split two-idea paragraphs, and reorder for causal escalation.",
        "Finish with a slow Read-Aloud Pass to catch clunky cadence, passive evasion, and Chicago citation gaps."
      ],
      template: "Audit per Paragraph: (1) Single clear claim? (2) Advances thesis? (3) 70%+ analysis? (4) Accurate Chicago notes?",
      example: "A senior's reverse outline reveals Paragraphs 2 and 5 both prove economic mobilization—merging them frees space for a sharp counterclaim paragraph.",
      tip: "Revision means re-seeing architecture and logic; proofreading commas comes LAST so you don't polish sentences you end up cutting!",
      reaction: "{pet} caught that hidden duplicate paragraph—reverse outlining saved your whole structure!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "After completing a 6-page Early U.S. History draft, Elena runs a Reverse Outline and discovers Paragraph 4 argues a stronger, more specific claim than the vague thesis she wrote in Paragraph 1.",
          q: "What is the smartest revision move upon spotting that thesis drift?",
          choices: [
            "Upgrade Paragraph 1's thesis to match the sharper insight uncovered during drafting, then align earlier topic sentences.",
            "Delete Paragraph 4 completely because writers should never refine their initial thesis once drafting begins.",
            "Leave both paragraphs untouched and simply run spellcheck so the word count stays high.",
            "Copy Paragraph 4 verbatim into the conclusion without adjusting Paragraphs 1 through 3."
          ],
          answer: 0,
          hint: "Writing itself clarifies thinking—reverse outlining lets you promote your best insight up to the thesis!",
          explain: "Discovering a sharper claim mid-draft is a feature of real research; revising the thesis upward unifies the entire essay."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Why should structural Reverse Outlining always happen BEFORE line-level proofreading for commas and typos?",
          choices: [
            "Reorganizing, cutting, or merging whole paragraphs first prevents wasting time polishing prose you later delete.",
            "Proofreading punctuation early automatically locks Google Docs from moving paragraphs around.",
            "Grammar and Chicago footnote accuracy do not matter once a reverse outline looks balanced.",
            "Reverse outlining checks spelling errors faster than reading your finished draft out loud."
          ],
          answer: 0,
          hint: "Think about architecture first, paint second.",
          explain: "Fixing global structure and argument flow before sentence polish makes revision faster and far more impactful."
        },
        {
          type: "tap-the-error",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Tap the margin finding in this Reverse Outline that signals an overloaded paragraph needing a split.",
          segments: [
            "Para 1: Sharp 'Although X, Y' thesis on postwar fiscal policy.",
            "Para 2: Proves bond debt raised taxes cleanly using treasury data.",
            "Para 3: Covers GI Bill college access, suburban zoning laws, AND Cold War space rockets all at once.",
            "Para 4: Steel-mans fiscal hawk counterclaims and rebuts with productivity gains."
          ],
          errorIndex: 2,
          hint: "Spot the paragraph trying to juggle three separate topics without one unified claim.",
          explain: "Paragraph 3 packs three distinct topics; splitting or pruning restores tight, evidence-backed focus."
        }
      ]
    },
    {
      id: "g1112-w-media-framing",
      gradeGroup: "11-12",
      domain: "writing",
      ssDomain: "civics",
      constellationId: "c12-media-auditor",
      tag: "Media Analysis",
      title: "Analyzing Media Framing & Persuasion Loops",
      summary: "Write rigorous analyses of how headlines, lexical choices, algorithmic amplification, and echo chambers steer public perception.",
      steps: [
        "Compare 2+ outlets covering the exact same event: Contrast headline verbs ('clashed' vs. 'protested'), passive vs. active agency, and quoted experts.",
        "Trace the Persuasion Loop: Emotional trigger → engagement/clicks → algorithmic boost → narrowing information feed (confirmation bias reinforcement).",
        "Keep your own analytical tone disciplined and evidence-based—prove framing through concrete textual contrasts, never partisan name-calling."
      ],
      template: "By choosing [loaded term/headline frame] over [neutral alternative], Outlet A nudges audiences toward [interpretation], reinforcing [cognitive bias/loop].",
      example: "Comparing 'Tax Relief Package' vs. 'Revenue Cut Proposal' shows how a single noun ('relief' vs. 'cut') pre-frames a budget bill before a single statistic is read.",
      tip: "Audit your OWN feed too—asking 'Why did an algorithm show me this outrage clip?' breaks persuasion loops immediately.",
      reaction: "{pet} exposed that algorithmic outrage loop—your media framing essay is surgical!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "Headline A reads: 'Lawmakers Pass Sweeping Tax Relief for Families.' Headline B reads: 'Bill Slashes Public School Funding via Revenue Cuts.' Both cover the exact same state budget vote.",
          q: "Which analytical statement best dissects this media framing contrast?",
          choices: [
            "Loaded nouns ('relief' vs. 'slashes') pre-load emotional judgment before readers examine actual budget brackets or school allocations.",
            "Headline A is completely neutral because every taxpayer naturally welcomes lower tax rates without trade-offs.",
            "Headline B proves journalism is useless, so citizens should avoid reading any state budget reporting.",
            "Because both headlines describe the same legislative vote, their wording differences have zero effect on readers."
          ],
          answer: 0,
          hint: "Analyze HOW exact lexical choices steer interpretation rather than picking a partisan team or giving up on news.",
          explain: "Dissecting word choice ('relief' vs. 'slashes') shows how framing guides judgment before voters check raw numbers."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Map the three stages of an algorithmic Media Persuasion Loop in a modern social feed.",
          categories: ["1. Emotional Hook", "2. Engagement Signal", "3. Echo Reinforcement"],
          items: [
            { text: "Outrageous cherry-picked clip provokes instant anger or smug agreement.", category: "1. Emotional Hook" },
            { text: "Rapid comments, shares, and watch-time signal high retention to ranking systems.", category: "2. Engagement Signal" },
            { text: "Feeds serve narrower, increasingly extreme clips confirming prior beliefs.", category: "3. Echo Reinforcement" }
          ],
          hint: "Trace trigger emotion → platform metric reward → narrowed information bubble.",
          explain: "Understanding engagement incentives explains why sensational clips outrun calm nuanced reporting online."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Fix this biased, partisan media critique into disciplined academic framing analysis.",
          flawed: "Channel X is total garbage propaganda because they constantly lie about every economic story.",
          choices: [
            "In three March broadcasts, Channel X paired falling unemployment with alarmist graphics, framing stability as crisis.",
            "Channel X broadcasts twenty-four hours daily and sells commercial time slots to major national advertisers.",
            "Every national television channel uses identical visual framing whenever anchors cover monthly economic jobs reports.",
            "Viewers should ignore media framing studies because audiences already know which news channels they trust."
          ],
          answer: 0,
          hint: "Replace sweeping insults with concrete, verifiable comparisons of visuals, wording, and source selection.",
          explain: "Academic media critique cites specific dates, visuals, and omitted voices instead of sweeping partisan labels."
        }
      ]
    },
    {
      id: "g1112-w-annotated-bib",
      gradeGroup: "11-12",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c12-archive-sleuth",
      tag: "Research Craft",
      title: "Chicago-Style Annotated Bibliographies",
      summary: "Pair exact Chicago bibliography entries with concise 3-part annotations that evaluate credibility, bias, and research fit.",
      steps: [
        "Citation First: Exact alphabetized Chicago Bibliography entry (Last, First. *Title*. City: Publisher, Year.) with 0.5\" hanging indent.",
        "3-Part Annotation Paragraph (100–150 words): (1) Summarize the author's core thesis/archive; (2) Evaluate authority, method, and blind spots/bias; (3) Explain HOW this source advances or complicates your specific research question.",
        "Avoid fluff: Never write 'This source was very helpful and gave me lots of good facts'—name the exact analytical role it plays!"
      ],
      template: "[Chicago Bib Entry] → (1) Core thesis/sources + (2) Credibility/limitations + (3) Exact role in my research argument.",
      example: "Annotation evaluates a 1968 congressional hearing transcript: summarizes testimony, notes partisan committee framing, and explains how it pairs with independent CBO cost tables.",
      tip: "The Evaluation sentence (strengths + blind spots) is what turns a plain summary into an A-level annotated bibliography!",
      reaction: "{pet} checked all three annotation parts—summary, credibility audit, AND exact project fit!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "history",
          criticalThinking: false,
          q: "Match each sentence inside a Chicago Annotated Bibliography entry on Early U.S. trade to its required component.",
          categories: ["1. Summary", "2. Evaluation/Limit", "3. Research Role"],
          items: [
            { text: "Using customs manifests, Lin argues New England shipbuilders depended on Caribbean timber trade.", category: "1. Summary" },
            { text: "While rich in port ledgers, Lin rarely examines enslaved plantation workers supplying colonial molasses.", category: "2. Evaluation/Limit" },
            { text: "I will pair Lin's shipping data with Barbados estate records to prove Atlantic economic interdependence.", category: "3. Research Role" }
          ],
          hint: "Summary = author's thesis/evidence; Evaluation = credibility/blind spot; Role = how YOU will deploy it.",
          explain: "Hitting all three moves proves you interrogated each source before building your research paper."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Replace this hollow 'Research Role' sentence in an annotated bibliography with concrete scholarly precision.",
          flawed: "This book was super informative and helpful because it had lots of interesting facts for my paper.",
          choices: [
            "This monograph anchors my second body section by quantifying postwar VA hospital funding gaps, balancing congressional speeches.",
            "The author of this book holds a doctorate degree and teaches university history classes in Massachusetts.",
            "Overall, this book contains three hundred pages, a long index, and twenty black-and-white photographs.",
            "I found this source quickly on the library shelf and decided to include it in my final bibliography."
          ],
          answer: 0,
          hint: "Explain EXACTLY where and how the source contributes to—or balances—your argument.",
          explain: "Naming the exact evidence and analytical function proves thoughtful source curation."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: true,
          q: "Why must an annotated bibliography evaluate a source's limitations or blind spots—even for an award-winning historian?",
          choices: [
            "Every archive and lens has scope limits; identifying them shows you know which complementary sources to pair alongside it.",
            "Finding a single blind spot proves the historian committed plagiarism and must be cut from your paper.",
            "Annotated bibliographies only exist to criticize secondary books while praising primary sources uncritically.",
            "Pointing out limitations lets you skip using Chicago formatting rules in the citation line above."
          ],
          answer: 0,
          hint: "Think about how historians build a balanced multi-perspective source base.",
          explain: "Spotting scope limits isn't nitpicking—it tells you precisely what counter-evidence or archive fills the gap."
        }
      ]
    },

    /* ===================== THINKING (6) ===================== */
    {
      id: "g1112-t-fallacies-3",
      gradeGroup: "11-12",
      domain: "thinking",
      ssDomain: "civics",
      constellationId: "c12-media-auditor",
      tag: "Logical Fallacies",
      title: "Logical Fallacies III: Circular Reasoning, False Analogy, Tu Quoque & False Authority",
      summary: "Dissect sophisticated reasoning errors in policy debates, editorials, and expert commentary.",
      steps: [
        "Circular Reasoning (Begging the Question): Restating your conclusion in slightly different words as its own proof.",
        "False Analogy: Comparing two systems that differ in the exact structural trait that decides the issue.",
        "Tu Quoque ('Whataboutism'): Dodging accountability by pointing at the critic's flaws instead of answering the evidence.",
        "False Authority: Citing prestige from an unrelated field—and beware the 'Fallacy Fallacy' (a bad argument doesn't automatically prove the opposite claim!)."
      ],
      template: "Expose the structural gap: 'Comparing X to Y breaks down because [critical difference]; let's test the direct evidence.'",
      example: "'Running a national economy is just like balancing a family kitchen checkbook!' (False Analogy—households cannot mint currency, levy taxes, or issue 30-year sovereign bonds.)",
      tip: "Remember the Fallacy Fallacy: spotting a flawed argument proves the REASONING failed—you still need independent proof for your own claim!",
      reaction: "{pet} spotted that False Analogy and dodged the Fallacy Fallacy—elite logic defense!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "In a Senate fiscal debate, a commentator insists: 'The federal budget works identically to my household credit card—zero borrowing is ever sustainable.'",
          q: "Which advanced logical fallacy weakens that economic claim?",
          choices: [
            "False Analogy—ignoring key structural differences like sovereign taxation, currency issuance, and multi-decade infrastructure returns.",
            "Tu Quoque—accusing rival senators of mismanaging their own family vacation budgets last year.",
            "Circular Reasoning—defining federal treasury bonds as legal documents issued by the federal treasury.",
            "False Authority—quoting a Nobel Prize macroeconomist on inflation and bond interest rates."
          ],
          answer: 0,
          hint: "Compare the two systems being equated (household card vs. national treasury) on the exact traits that drive borrowing capacity.",
          explain: "Equating a household budget with a sovereign currency-issuing nation is a classic False Analogy overlooking core structural differences."
        },
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Assign each policy-debate statement to Circular Reasoning, Tu Quoque (Whataboutism), or False Authority.",
          categories: ["Circular Reasoning", "Tu Quoque", "False Authority"],
          items: [
            { text: "This surveillance bill is constitutionally sound because its wording respects constitutional limits.", category: "Circular Reasoning" },
            { text: "Why investigate our agency's contract overruns when your party wasted money five years ago?", category: "Tu Quoque" },
            { text: "A famous action-movie actor endorsed this trade pact, proving economists' warnings are wrong.", category: "False Authority" }
          ],
          hint: "Conclusion as proof = Circular; deflecting with 'what about you' = Tu Quoque; unrelated fame = False Authority.",
          explain: "Diagnosing these subtler fallacies keeps upper-school policy debates anchored to verifiable substance."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "What error does the 'Fallacy Fallacy' warn critical thinkers NOT to commit?",
          choices: [
            "Assuming a conclusion MUST be completely false purely because one advocate defended it with a bad argument.",
            "Refusing to point out a clear Straw Man or Ad Hominem during a formal classroom debate.",
            "Checking whether an expert's credentials actually match the topic they are commenting on.",
            "Asking follow-up questions when an editorial relies on cherry-picked economic statistics."
          ],
          answer: 0,
          hint: "Poor reasoning means a claim is UNPROVEN by that argument—not automatically proven false!",
          explain: "Exposing a fallacy invalidates that specific proof, not necessarily the underlying conclusion—always test the real evidence."
        }
      ]
    },
    {
      id: "g1112-t-fishbowl-devil",
      gradeGroup: "11-12",
      domain: "thinking",
      ssDomain: "civics",
      constellationId: "c12-systems-seminar",
      tag: "Seminar Leadership",
      title: "Fishbowl, Devil's Advocate & Synthesis Prompts",
      summary: "Break premature groupthink and steer upper-school seminars toward genuine intellectual breakthroughs.",
      steps: [
        "Devil's Advocate: 'Our table agreed quickly—what evidence from the text would the strongest thoughtful critic use to challenge us?'",
        "Power/Voice Shift: 'How does this policy look to someone holding zero institutional leverage?'",
        "Fishbowl Coaching (Outer Circle): Track textual citations, cross-talk balance, logical fallacies caught, and unresolved tensions.",
        "Closing Synthesis: 'We seem aligned on [A], while our core unresolved tension remains [B].'"
      ],
      template: "Devil's Advocate: 'To pressure-test our consensus, how would [strong critic] interpret [exact passage]?'",
      example: "When a seminar unanimously condemns a 1787 compromise, asking 'What political collapse did delegates fear if ratification failed?' unlocks deeper structural debate.",
      tip: "Naming the room's 'core unresolved tension' in the final 5 minutes transforms good talk into unforgettable synthesis!",
      reaction: "{pet} watched groupthink vanish—your Devil's Advocate prompt elevated the whole room!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "Ten minutes into an 11/12 seminar on wartime press restrictions, everyone agrees quickly and silence settles over the table. You notice a key paragraph in the dissenting Supreme Court opinion nobody has read aloud.",
          q: "What is the strongest seminar leadership intervention?",
          choices: [
            "Play text-anchored Devil's Advocate by citing that dissent and asking what strongest counter-case it poses.",
            "Wrap up discussion early because unanimous agreement proves the issue holds no further nuance.",
            "Provoke the room with an absurd extreme opinion you invent without referencing any reading.",
            "Repeat the majority view slightly louder so quieter classmates nod along faster."
          ],
          answer: 0,
          hint: "Genuine Devil's Advocate pressure-tests consensus using credible textual evidence—not random trolling.",
          explain: "Anchoring a Devil's Advocate challenge in primary dissenting text breaks groupthink productively."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "In a Fishbowl seminar, what should outer-circle observers track to give high-value coaching feedback?",
          choices: [
            "Textual grounding, equitable airtime, idea-bridging, and which core tension remained under-explored.",
            "Solely who spoke the loudest and interrupted the most classmates during the twenty-minute round.",
            "Only how many times each student glanced down at their printed notes or highlighter.",
            "Whether everyone inside the inner circle arrived at one identical opinion before the bell."
          ],
          answer: 0,
          hint: "Focus on collective inquiry habits—evidence, inclusion, bridging, and intellectual depth.",
          explain: "Observing evidence use, air-time balance, and unresolved tensions helps inner-circle scholars level up rapidly."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Upgrade this generic seminar wrap-up into a true Closing Synthesis prompt.",
          flawed: "Well, everyone made some really great points today and we talked a lot about the treaty.",
          choices: [
            "We agree reparations strained Weimar politics, yet our unresolved tension is whether Allies had viable alternatives.",
            "Thanks everyone for participating kindly in today's seminar—remember our finished essays are due Friday morning.",
            "Clearly Maya's side won today's debate because she brought up three more quotes than anyone else.",
            "Since we did not reach unanimous agreement on the treaty, our seminar discussion solved very little."
          ],
          answer: 0,
          hint: "Name BOTH shared ground AND the exact live intellectual tension remaining.",
          explain: "Articulating shared consensus alongside the core unresolved tension crystallizes what the seminar discovered."
        }
      ]
    },
    {
      id: "g1112-t-metacognition",
      gradeGroup: "11-12",
      domain: "thinking",
      ssDomain: "civics",
      constellationId: "c12-cohesion-master",
      tag: "Exec Functioning",
      title: "Metacognitive Self-Monitoring & Rubric Auditing",
      summary: "Self-direct complex research papers from rubric translation to halfway drift audits and feedback error logs.",
      steps: [
        "Plan (Rubric Conversion): Translate the top rubric column into a concrete 4-point personal checklist BEFORE opening your draft.",
        "Monitor (Halfway Audit): Pause at 50% completion to ask: 'Am I directly proving my thesis or drifting into narrative background?'",
        "Reflect (Error Log): After teacher/peer feedback, log 1 strength to repeat and 1 concrete habit fix atop your NEXT assignment."
      ],
      template: "Plan (4-Item Rubric Checklist) → Monitor (50% Thesis-Drift Audit) → Reflect (1 Keep + 1 Target Fix).",
      example: "Noting 'vague transitions' in Paper 1's Error Log and pinning 'Run Skeleton Test on topic sentences' atop Paper 2 eliminates the habit permanently.",
      tip: "Treating critical feedback as neutral diagnostic data—never as a personal verdict—accelerates college-level growth.",
      reaction: "{pet} logged that diagnostic fix—self-monitoring makes every draft sharper than the last!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "history",
          criticalThinking: false,
          q: "Assign each independent scholar habit to Plan, Monitor, or Reflect in Metacognitive Self-Monitoring.",
          categories: ["Plan", "Monitor", "Reflect"],
          items: [
            { text: "Turn top rubric criteria into a four-item pre-draft checklist before researching.", category: "Plan" },
            { text: "Pause halfway through drafting to test whether Body 2 drifts off the prompt.", category: "Monitor" },
            { text: "Log 'check shortened Chicago notes' from returned feedback atop your next outline.", category: "Reflect" }
          ],
          hint: "Plan = before starting; Monitor = mid-course check; Reflect = turning feedback into next-time upgrades.",
          explain: "Closing the Plan → Monitor → Reflect loop converts teacher feedback into permanent writing skill."
        },
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "After receiving an essay back with comments pointing out two dropped quotes and a weak counterclaim, Marcus glances only at the letter grade and closes the tab, feeling discouraged.",
          q: "How does a Metacognitive Error Log transform Marcus's outcome on the very next paper?",
          choices: [
            "Treating comments as neutral data—logging 1 strength and 2 concrete checklist checks—prevents repeating the exact same deductions.",
            "Avoiding returned comments protects confidence so writers naturally fix citation errors by instinct next time.",
            "Memorizing the letter grade helps predict future grades without changing any drafting habits.",
            "Skipping the rubric until after turning in the final draft reduces anxiety during research week."
          ],
          answer: 0,
          hint: "Shift from emotional grading reactions to actionable, repeatable diagnostic habits.",
          explain: "Converting critique into a neutral 2-item checklist atop your next draft breaks recurring habits immediately."
        },
        {
          type: "mcq",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Why is conducting a 'Halfway Audit' at 50% completion dramatically more efficient than waiting until the final night?",
          choices: [
            "Catching thesis drift or missing counter-evidence midway lets you steer right before writing three off-target pages.",
            "Halfway audits let you stop writing early once your draft hits fifty percent of the word count.",
            "Rubrics only evaluate the first half of upper-school research papers closely anyway.",
            "Checking alignment midway removes the need to run a Reverse Outline after finishing the draft."
          ],
          answer: 0,
          hint: "Compare correcting course after 2 pages vs. rewriting 6 pages at midnight.",
          explain: "Early course-correction saves hours of rework and keeps your evidence locked onto the actual prompt."
        }
      ]
    },
    {
      id: "g1112-t-compass-4cs",
      gradeGroup: "11-12",
      domain: "thinking",
      ssDomain: "economics",
      constellationId: "c12-systems-seminar",
      tag: "Thinking Routines",
      title: "Compass Points (E–W–N–S) & The 4 C's Routine",
      summary: "Evaluate complex policies and dense seminar readings from balanced angles before committing to a stance.",
      steps: [
        "Compass Points (Policy/Dilemmas): E = Excited (upside/promise) · W = Worrisome (risks/unintended harm) · N = Need to Know (missing data/voices) · S = Stance / Next Step.",
        "The 4 C's (Seminar Texts): Connections (links to history/world) · Challenges (claims/premises to question) · Concepts (durable big ideas) · Changes (shifts in thought or civic action)."
      ],
      template: "E–W–N–S (Weighing Proposals)  |  4 C's: Connections · Challenges · Concepts · Changes (Complex Readings).",
      example: "Running Compass Points on urban zoning reform or classroom AI blocks knee-jerk reactions and pinpoints exact Need-to-Know empirical data first.",
      tip: "Always fill 'N' (Need to Know) BEFORE locking in 'S' (Stance)—informed judgment beats snap certainty!",
      reaction: "{pet} checked all four compass directions—asking 'Need to Know' first stopped a snap judgment!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "In the Compass Points (E–W–N–S) routine, why does 'N' (Need to Know) deliberately come BEFORE 'S' (Stance)?",
          choices: [
            "Identifying missing evidence, costs, and stakeholder voices prevents jumping to premature bias-driven conclusions.",
            "You can skip identifying any risks ('W') as long as you list enough unanswered questions.",
            "Stance ('S') means refusing to ever form an opinion until every fact in the universe is known.",
            "Alphabetical order requires placing 'N' before 'S' regardless of how inquiry actually works."
          ],
          answer: 0,
          hint: "Think about what cognitive bias kicks in when people lock onto a Stance before checking missing data.",
          explain: "Surfacing what you 'Need to Know' first interrupts snap confirmation bias and grounds your eventual stance in proof."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Sort each seminar note on an essay about automated port cranes into the right 4 C's category.",
          categories: ["Connections", "Challenges", "Concepts"],
          items: [
            { text: "Echoes 19th-century textile loom clashes over productivity gains versus worker security.", category: "Connections" },
            { text: "Questions the author's assumption that displaced dockworkers automatically find higher-pay tech roles.", category: "Challenges" },
            { text: "Highlights 'creative destruction' and bargaining power as lasting economic forces.", category: "Concepts" }
          ],
          hint: "Connections = historical parallels; Challenges = pushing back on premises; Concepts = enduring analytical frameworks.",
          explain: "The 4 C's ensure seminar discussion pairs historical context, sharp pushback, and enduring ideas."
        },
        {
          type: "scenario-choice",
          ssDomain: "geography",
          criticalThinking: true,
          scenario: "A town considers expanding wind turbines along a high mountain ridgeline. Half the class lists only Exciting ('E') clean-energy benefits, while the other half lists only Worrisome ('W') wildlife and ridge impacts.",
          q: "Which Compass Points move breaks the polarization and upgrades the discussion?",
          choices: [
            "Have both groups map 'E' and 'W' together, then list concrete 'Need to Know' ridge studies.",
            "Hold an immediate hands-up vote so whichever side holds more students ends the classroom debate.",
            "Eliminate 'W' (Worrisome) from the board because clean energy goals always outweigh local habitats.",
            "Skip 'Need to Know' completely since every student already feels confident about their initial side."
          ],
          answer: 0,
          hint: "Break partisan False Dilemmas by making everyone engage upside, risk, AND missing empirical data.",
          explain: "Requiring every scholar to weigh E, W, and N dissolves binary polarization into genuine evidence-based policy inquiry."
        }
      ]
    },
    {
      id: "g1112-t-archival-counter",
      gradeGroup: "11-12",
      domain: "thinking",
      ssDomain: "history",
      constellationId: "c12-archive-sleuth",
      tag: "Counter-Research",
      title: "Archival Silences & Counter-Research",
      summary: "Actively hunt down omitted counter-archives—oral histories, pension files, petitions, and local press—to correct one-sided histories.",
      steps: [
        "Diagnose the Archive Gap: Ask WHO funded, preserved, or destroyed the collection you are reading (power shapes what survives!).",
        "Design a Counter-Research Query: Target non-official records—veteran pension letters, Black/immigrant newspapers, municipal court dockets, folk songs, or material artifacts.",
        "Triangulate honestly: Note what remains genuinely unknowable instead of filling archival silences with invented fiction."
      ],
      template: "Because [official archive] omits [group/impact], counter-researching [alternative record] recovers [evidence], while acknowledging [remaining gap].",
      example: "Pairing official 1865 Union military dispatches with Freedmen's Bureau labor contracts and veteran widow pension files recovers Black families' postwar land and legal struggles.",
      tip: "Saying 'the surviving archive cannot confirm X, yet Y records strongly indicate Z' is a hallmark of true scholarly honesty!",
      reaction: "{pet} dug into the counter-archives—recovering missing voices transforms history!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "Researching the home-front costs of the War of 1812 in Vermont, a student finds plenty of congressional speeches but almost nothing from borderland farm families or Abenaki communities.",
          q: "Which counter-research strategy best addresses that archival silence?",
          choices: [
            "Cross-check town poor-relief rolls, probate records, regional newspapers, and Abenaki oral/tribal historical archives.",
            "Conclude that borderland families and Abenaki nations were unaffected because Congress never quoted them.",
            "Write fictional diary entries imagining how families probably felt and cite them as primary sources.",
            "Restrict the entire research paper exclusively to Washington speeches since they are easiest to search online."
          ],
          answer: 0,
          hint: "Look for authentic alternative primary records that capture non-elite and Indigenous lived realities.",
          explain: "Triangulating local civic rolls, regional press, and tribal archives recovers vital perspectives missing from federal speeches."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Why do historians study 'survivorship bias' when evaluating historical archives?",
          choices: [
            "Wealthy institutions preserved their own paper trails while poorer or repressed groups' records were frequently lost or destroyed.",
            "Every historical document ever written survives intact in equal proportion inside national libraries.",
            "Survivorship bias only applies to military casualty statistics and never affects written letters or newspapers.",
            "Checking which records survived proves older primary sources are always less biased than modern ones."
          ],
          answer: 0,
          hint: "Think about what kind of evidence is most likely to survive 200 years in stone buildings versus precarious circumstances.",
          explain: "Survivorship bias skews history toward well-funded record-keepers unless researchers actively seek counter-archives."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: true,
          q: "Tap the step in this counter-research plan that violates historical honesty.",
          segments: [
            "Note that factory board minutes omit injured mill workers' voices,",
            "search county hospital logs and mutual-aid society minutes for corroboration,",
            "invent specific dialogue for an unnamed worker to fill remaining archival gaps,",
            "and explicitly state where surviving evidence remains incomplete."
          ],
          errorIndex: 2,
          hint: "How should historians handle gaps that remain genuinely undocumented?",
          explain: "Never invent primary evidence to plug an archival silence; state clearly what records confirm and what remains unknown."
        }
      ]
    },
    {
      id: "g1112-t-systems-thinking",
      gradeGroup: "11-12",
      domain: "thinking",
      ssDomain: "economics",
      constellationId: "c12-systems-seminar",
      tag: "Policy & Systems",
      title: "Systems Thinking & Unintended Consequences",
      summary: "Trace second-order effects, feedback loops, economic incentives, and civic trade-offs across complex policies.",
      steps: [
        "Go past First-Order Intent: Ask 'And THEN what?'—how will real people, markets, and institutions adapt to the new rule or incentive?",
        "Map Feedback Loops: Reinforcing loops accelerate change (e.g., arms races, bank runs); Balancing loops push back or stabilize (e.g., price signals, constitutional checks).",
        "Audit Cobra Effects & Trade-Offs: Spot perverse incentives where a well-meaning rule accidentally rewards the exact problem it tried to solve."
      ],
      template: "While [policy] intends [1st-order goal], it shifts incentives for [actors], triggering [2nd-order feedback loop or trade-off] unless paired with [safeguard].",
      example: "The classic 'Cobra Effect': Paying bounties for dead cobras in colonial Delhi accidentally incentivized people to breed cobras for cash—and when bounties ended, breeders released them, worsening the problem.",
      tip: "Whenever someone promises a policy has 'zero downsides,' run a 2nd-order incentive check!",
      reaction: "{pet} traced that second-order feedback loop—you spotted the unintended consequence before launch!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "To reduce traffic congestion, a city bans cars with even-numbered license plates on Mondays and odd-numbered plates on Tuesdays. Within a year, affluent commuters buy cheap second used cars with opposite plate numbers, increasing pollution.",
          q: "Which systems-thinking concept explains why this policy backfired?",
          choices: [
            "Second-order unintended consequences—people adapted rationally to the rule's incentive in a way that defeated its goal.",
            "Post Hoc fallacy—commuters coincidentally bought second cars for reasons totally unrelated to plate rules.",
            "Circular reasoning—the city defined traffic congestion using the total number of licensed vehicles.",
            "Survivorship bias—only clean electric vehicles remained on highways during weekday mornings."
          ],
          answer: 0,
          hint: "Trace 'And THEN what?'—how did rational actors respond once the plate restriction took effect?",
          explain: "Systems thinking predicts how human incentives adapt around simple rules, guiding smarter designs like transit + congestion pricing."
        },
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Classify each real-world dynamic as a Reinforcing Feedback Loop, Balancing Feedback Loop, or Perverse Incentive.",
          categories: ["Reinforcing Loop", "Balancing Loop", "Perverse Incentive"],
          items: [
            { text: "Country A expands missiles → Country B doubles missiles → Country A triples spending.", category: "Reinforcing Loop" },
            { text: "Independent press and judicial review check executive overreach back toward constitutional limits.", category: "Balancing Loop" },
            { text: "Grading hospitals purely on low mortality rates pushes clinics to turn away the sickest patients.", category: "Perverse Incentive" }
          ],
          hint: "Escalating spiral = Reinforcing; stabilizing counter-force = Balancing; metric gaming = Perverse Incentive.",
          explain: "Spotting loops and metric gaming equips citizens to design resilient civic and economic institutions."
        },
        {
          type: "mcq",
          ssDomain: "geography",
          criticalThinking: true,
          q: "In 20th-century river engineering, why did building ever-higher concrete levees along one town's riverbank sometimes worsen flooding downstream?",
          choices: [
            "Channeling fast water between walls removes natural floodplain absorption, shifting greater flood energy onto downstream communities.",
            "Concrete levees absorb rainwater so quickly that downstream rivers dry up permanently every spring.",
            "Downstream towns always receive twice as much annual rainfall whenever upstream bridges are built.",
            "Systems thinking proves physical infrastructure has zero impact on river hydrology or flood risk."
          ],
          answer: 0,
          hint: "View the entire watershed as one connected system rather than a single isolated town border.",
          explain: "A watershed is a coupled system: squeezing water tightly upstream speeds flow and magnifies risk downstream unless floodplains are preserved."
        }
      ]
    }
  ]
};
