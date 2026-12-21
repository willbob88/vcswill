/* ==========================================================================
   VCS SKILLS DATA — GRADE 9 (18 Skills · 6 Constellations · 54 Quick Checks)
   Global Studies 1450–1800 — Networks, Economics, Civics & Power.
   Heavy Critical Thinking & Logical Fallacy training (>=50%) across ALL 4 domains.
   ========================================================================== */
window.VCS_SKILLS_G9 = {
  gradeArea: {
    id: "9",
    label: "Grade 9",
    shortLabel: "Grade 9",
    focus: "Global Studies 1450–1800: Critical Lenses, Eurocentrism, SIFT & AI Verification, Nuanced Theses, Bridges, Counterarguments, Chicago Quotes, CCOT & Fallacies II."
  },
  constellations: [
    { id: "c9-critical-lenses", name: "Critical Lenses", gradeGroup: "9", skills: ["g9-r-economic-lens", "g9-r-gender-lens", "g9-r-race-lens"] },
    { id: "c9-global-verifier", name: "Global Verifier", gradeGroup: "9", skills: ["g9-r-eurocentrism", "g9-r-sift-ai", "g9-t-ccot"] },
    { id: "c9-deep-analysis", name: "Deep Analysis", gradeGroup: "9", skills: ["g9-w-summary-vs-analysis", "g9-w-commentary", "g9-w-bridge-synthesis"] },
    { id: "c9-argument-forge", name: "Argument Forge", gradeGroup: "9", skills: ["g9-w-5para-comp-arg", "g9-w-thesis-craft", "g9-w-counterargs"] },
    { id: "c9-debate-logic", name: "Debate & Logic", gradeGroup: "9", skills: ["g9-r-rhetoric", "g9-t-fallacies-2", "g9-t-debate-crossex"] },
    { id: "c9-scholar-systems", name: "Scholar Systems", gradeGroup: "9", skills: ["g9-t-backward-pomodoro", "g9-t-cec-tug", "g9-t-chicago-quoted"] }
  ],
  skills: [
    /* ===================== READING (6) ===================== */
    {
      id: "g9-r-economic-lens",
      gradeGroup: "9",
      domain: "reading",
      ssDomain: "economics",
      constellationId: "c9-critical-lenses",
      tag: "Critical Lens",
      title: "Critical Lens: Economic & Class (Marxist) Lens",
      summary: "Analyze who controls wealth, land, and labor—and how class power shapes choices in texts and history.",
      steps: [
        "Map ownership vs. labor: Who owns capital, land, silver mines, or shipping charters, and who performs the work?",
        "Trace incentives and constraints: How does wealth expand choices for elites while trapping lower classes?",
        "Test hidden premises: Does the source treat class inequality as 'natural order' or expose its human-made rules?"
      ],
      template: "Through an economic lens, [conflict] stems from unequal control of [resource], showing how [system] insulates [group A] over [group B].",
      example: "Viewing 16th-century Potosi silver mining through an economic lens reveals how forced mita labor enriched Spanish merchants and Ming tax vaults while devastating Andean villages.",
      tip: "Follow ownership, debt, and labor—even in texts that never explicitly mention 'economics.'",
      reaction: "{pet} followed the money and labor—your economic lens cut straight to the power structure!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "economics",
          criticalThinking: true,
          q: "When applying an Economic & Class Lens to 17th-century Dutch East India Company charters, which question uncovers the deepest structural insight?",
          choices: [
            "Who held shareholder monopolies versus who bore coercive plantation labor and maritime risk?",
            "Which bright colors did Amsterdam painters choose for portraits of wealthy shipping directors?",
            "How many wooden barrels of nutmeg fit inside the hull of an average spice merchant ship?",
            "What exact calendar month did Dutch diplomats sign their first coastal harbor treaty?"
          ],
          answer: 0,
          hint: "Focus on ownership of capital, distribution of labor, and who absorbs economic risk versus profit.",
          explain: "An economic lens investigates ownership, coerced labor, and asymmetric profit rather than surface trivia."
        },
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "An 18th-century estate owner argues that impoverished weavers simply lack 'work ethic,' ignoring newly enclosed common pastures and falling piece-rate wages.",
          q: "Which hidden premise does an Economic Lens expose in the owner's argument?",
          choices: [
            "It assumes economic outcomes stem purely from personal effort while erasing structural resource loss.",
            "It proves that rural weavers preferred urban factories over farming shared village fields.",
            "It demonstrates that landlords and spinners shared identical financial leverage over cloth prices.",
            "It relies on an economic lens by centering land enclosure and wage bargaining power."
          ],
          answer: 0,
          hint: "Look for what structural cause the speaker omits in order to blame individuals.",
          explain: "Exposing hidden premises reveals how blaming individuals masks shifts in land ownership and wage leverage."
        },
        {
          type: "tap-the-error",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Tap the part of this paragraph that slips out of an Economic Lens into unsupported moralizing.",
          segments: [
            "Through an economic lens, Atlantic sugar plantations relied on enslaved labor",
            "to keep European refinery profits artificially high.",
            "This proves every wealthy person in history has identical personal cruelty,",
            "and reveals how global commodity chains linked distant class systems."
          ],
          errorIndex: 2,
          hint: "Spot the hasty overgeneralization about every individual rather than systemic incentives.",
          explain: "Strong class analysis examines systemic incentives and structures without collapsing into Hasty Generalizations about individuals."
        }
      ]
    },
    {
      id: "g9-r-gender-lens",
      gradeGroup: "9",
      domain: "reading",
      ssDomain: "civics",
      constellationId: "c9-critical-lenses",
      tag: "Critical Lens",
      title: "Critical Lens: Gender & Feminist Lens",
      summary: "Examine gender norms, legal voice, property rights, and agency across all genders in history and literature.",
      steps: [
        "Track authority and voice: Who speaks publicly, inherits land, or governs—and who is restricted to private spheres?",
        "Inspect expectations on ALL genders: What unwritten rules police masculinity and femininity, and what penalties follow defiance?",
        "Distinguish whether the source reinforces norms, critiques them, or documents creative resistance."
      ],
      template: "Through a gender lens, [source] exposes how legal or social expectations of [norm] constrained [group] while shaping [response].",
      example: "Olympe de Gouges's 1791 *Declaration of the Rights of Woman* exposed the hidden gender restriction inside France's universal-sounding 1789 Rights of Man.",
      tip: "Remember: a Gender Lens examines social pressures placed on ALL genders—including expectations placed on men and boys.",
      reaction: "{pet} noticed the hidden norms affecting legal rights and voice—sharp gender-lens analysis!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "In 1791, French revolutionaries declared 'all citizens are born free and equal,' yet barred women from political clubs and property ownership. When Olympe de Gouges protested, critics mocked her 'unladylike ambition.'",
          q: "Which combination of Gender Lens + Logical Fallacy best explains the critics' response?",
          choices: [
            "Critics used Ad Hominem and gender norms to dodge the contradiction in universal rights claims.",
            "Critics offered strong legal evidence proving women voluntarily rejected citizenship in 1791.",
            "De Gouges committed a Post Hoc fallacy by writing two years after the 1789 declaration.",
            "Gender norms never interacted with Enlightenment legal codes during the French Revolution."
          ],
          answer: 0,
          hint: "Notice how attacking her 'unladylike' tone avoids answering her logical point about equal citizenship.",
          explain: "Pairing Gender Lens with Ad Hominem detection exposes how personal policing deflected a logical civic critique."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "Which observation correctly applies a Gender Lens to 16th-century Ottoman or West African royal courts?",
          choices: [
            "Analyzing how queen mothers and court women wielded diplomacy and patronage despite formal barriers.",
            "Counting solely how many times female pronouns appear in a single translated textbook page.",
            "Assuming women held zero political influence anywhere in the world prior to the twentieth century.",
            "Ignoring expectations placed on noblemen and soldiers because gender analysis only studies women."
          ],
          answer: 0,
          hint: "Strong gender analysis avoids sweeping stereotypes and examines real agency alongside structural limits.",
          explain: "Nuanced gender analysis traces both formal restrictions and concrete political agency across eras and cultures."
        },
        {
          type: "tap-the-error",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Tap the part of this student's analysis that falls into a stereotype rather than true Gender Lens inquiry.",
          segments: [
            "Applying a gender lens to Enlightenment salons shows",
            "hostesses curated political debates despite lacking voting rights.",
            "Because gender lenses only analyze women, pressures on men's honor duels do not count,",
            "yet salon letters prove women shaped revolutionary ideas directly."
          ],
          errorIndex: 2,
          hint: "Remember: does a Gender Lens study expectations placed on ALL genders or only one?",
          explain: "Gender lenses examine expectations, status, and pressures affecting ALL genders—including codes of masculinity."
        }
      ]
    },
    {
      id: "g9-r-race-lens",
      gradeGroup: "9",
      domain: "reading",
      ssDomain: "civics",
      constellationId: "c9-critical-lenses",
      tag: "Critical Lens",
      title: "Critical Lens: Race, Identity & Power Lens",
      summary: "Connect social categories and representation to structural laws, citizenship, and community agency.",
      steps: [
        "Ask whose identity or culture is framed as the 'neutral default' and whose is constructed as 'other.'",
        "Connect individual prejudice to legal and economic structures (colonial casta hierarchies, slave codes, citizenship statutes).",
        "Highlight community solidarity, legal petitions, maroon communities, and intellectual counter-narratives."
      ],
      template: "Through a race and power lens, [policy/text] reinforces [structural hierarchy], while [group] asserts agency through [action].",
      example: "Comparing colonial Spanish casta paintings with petitions from free Afro-descended artisans in Lima reveals both state racial categorization and grassroots legal resistance.",
      tip: "Always connect personal bias to institutions and laws—and never erase community agency!",
      reaction: "{pet} admired how you linked legal structures directly to grassroots resilience!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "How did 17th-century colonial slave codes (like the Barbados Slave Code of 1661) demonstrate the institutional focus of a Race & Power Lens?",
          choices: [
            "They legally codified racial categories to lock in hereditary labor and protect planter control.",
            "They reflected purely accidental personal habits with no connection to colonial sugar profits.",
            "They granted identical courtroom rights to indentured European servants and enslaved Africans.",
            "They proved racial hierarchies existed identically in every ancient society before 1600."
          ],
          answer: 0,
          hint: "Link legal codes directly to economic labor power rather than treating race as ahistorical or purely personal.",
          explain: "Tracing colonial laws shows how racial hierarchies were legally engineered to sustain economic power."
        },
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "A textbook chapter on the 1791 Haitian Revolution describes European diplomats' speeches at length but never quotes Toussaint Louverture or formerly enslaved soldiers.",
          q: "What blind spot does a Race, Identity & Power Lens immediately identify?",
          choices: [
            "Centering European voices as default actors erases Black political leadership and intellectual agency.",
            "The textbook is completely objective because diplomatic memos are always longer than speeches.",
            "Including Haitian primary voices would make the chapter less accurate about Caribbean geography.",
            "Revolutionary leaders in Saint-Domingue left zero written letters, constitutions, or proclamations."
          ],
          answer: 0,
          hint: "Ask: whose agency is treated as central and whose voices are left out of the narrative?",
          explain: "Auditing whose voices lead the story catches narrative erasure and prompts adding primary Haitian sources."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Upgrade this vague sentence into a rigorous Race, Identity & Power Lens claim.",
          flawed: "Colonial laws were unfair to different groups because people back then didn't get along.",
          choices: [
            "Colonial casta statutes restricted guild leadership by ancestry, yet free Afro-Latin artisans used court petitions to defend property rights.",
            "People living in colonial Latin American towns frequently disagreed over religious holidays and market taxes.",
            "Colonial empires passed many long legal documents that historians still read in archives today.",
            "Because colonial societies were diverse, everyone eventually decided to ignore official casta categories completely."
          ],
          answer: 0,
          hint: "Pair a specific institutional rule with concrete community agency instead of vague generalizations.",
          explain: "Naming exact legal structures alongside real community resistance makes race-and-power analysis rigorous."
        }
      ]
    },
    {
      id: "g9-r-rhetoric",
      gradeGroup: "9",
      domain: "reading",
      ssDomain: "civics",
      constellationId: "c9-debate-logic",
      tag: "Rhetorical Analysis",
      title: "Rhetorical Analysis (Exigence, Ethos, Pathos, Logos)",
      summary: "Analyze HOW a speaker's craft choices move a specific audience during an urgent historical moment.",
      steps: [
        "Pinpoint Exigence: What immediate crisis or turning point compelled the speaker to speak right then?",
        "Trace Ethos (credibility/shared values), Pathos (exact emotion—never just 'uses pathos'), and Logos (evidence/logic).",
        "Audit manipulative appeals: Separate honest rhetorical craft from logical fallacies (fearmongering, false authority, cherry-picking)."
      ],
      template: "Responding to [exigence], [Speaker] employs [specific craft choice] to evoke [exact value/emotion/logic], pushing [audience] to [action].",
      example: "In his 1789 autobiography, Olaudah Equiano builds ethos with British readers by citing shared Christian ethics before exposing the brutal logos of slave-ship mortality.",
      tip: "Never write 'the author uses pathos'—name the exact emotion (moral outrage, pride, empathy) and HOW specific words trigger it!",
      reaction: "{pet} caught both the exigence and the exact emotional strategy—elite rhetorical reading!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Replace this hollow 'device-spotting' sentence with real rhetorical analysis.",
          flawed: "Bartolomé de las Casas uses pathos in his 1542 treatise so the Spanish king feels emotional.",
          choices: [
            "By detailing forced tribute hardships before King Charles V, las Casas stirs moral urgency to end encomienda abuses.",
            "Las Casas uses strong pathos, logos, and ethos throughout all forty pages of his sixteenth-century book.",
            "The Spanish king read many long letters in 1542 because the Atlantic empire covered vast territories.",
            "Using pathos is always a logical fallacy because serious civic debates should avoid human stories entirely."
          ],
          answer: 0,
          hint: "Name the exact rhetorical move, the specific audience/emotion, and the concrete policy purpose.",
          explain: "True rhetorical analysis explains HOW a specific craft move shifts a specific audience toward a goal."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Classify each persuasive line from a 1776 colonial pamphlet into Exigence, Ethos, or Logos.",
          categories: ["Exigence", "Ethos", "Logos"],
          items: [
            { text: "Fresh naval blockades have shut port trade this week, demanding an immediate decision.", category: "Exigence" },
            { text: "As a lifelong merchant who served twelve years on our town council, I share your stakes.", category: "Ethos" },
            { text: "Customs ledgers prove annual shipping tariffs rose 40% while local farm income fell.", category: "Logos" }
          ],
          hint: "Exigence = urgent spark; Ethos = credibility/shared stake; Logos = structured data or logical proof.",
          explain: "Separating urgent spark, speaker credibility, and data reasoning makes rhetorical analysis surgical."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "When does an emotional appeal cross the line from legitimate Pathos into the 'Appeal to Emotion' logical fallacy?",
          choices: [
            "When fear or outrage completely replaces verifiable evidence to pressure an audience into agreement.",
            "Whenever a speaker tells a documented true story about a person harmed by a public policy.",
            "Whenever a historical speech uses vivid metaphors, repetition, or short rhetorical questions.",
            "Only when the speaker delivers the speech outdoors instead of inside a formal legislature."
          ],
          answer: 0,
          hint: "Strong rhetoric pairs human stakes WITH honest proof; fallacious emotion substitutes for missing proof.",
          explain: "Human impact grounded in proof is valid pathos; weaponizing fear to dodge evidence is a logical fallacy."
        }
      ]
    },
    {
      id: "g9-r-eurocentrism",
      gradeGroup: "9",
      domain: "reading",
      ssDomain: "geography",
      constellationId: "c9-global-verifier",
      tag: "Global Perspective",
      title: "Spotting Eurocentrism & Counter-Narratives",
      summary: "Detect subtle Europe-centered framing in 1450–1800 world history and rebalance it with global evidence.",
      steps: [
        "Spot Eurocentric habits: calling populated lands 'discovered,' treating Europe as the sole engine of invention, or measuring other empires only after Europeans arrive.",
        "Check global scale in 1450–1750: Ming/Qing China, Mughal India, Ottoman, Safavid, Songhai, and Inca networks drove the lion's share of global GDP and trade.",
        "Build Counter-Narratives using non-European primary sources, maps, and economic records to show multi-directional agency."
      ],
      template: "Rather than framing [event] purely through European initiative, [non-European evidence] shows [global agency/interdependence].",
      example: "Framing global silver solely as 'Spanish expansion' hides Ming China's Single Whip Tax reform—the massive Asian demand that actually pulled silver across the Pacific via Manila.",
      tip: "Ask: 'Who is the grammatical SUBJECT doing the acting in this chapter, and who is reduced to passive background?'",
      reaction: "{pet} caught that Eurocentric framing right away—global networks ran in every direction!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "A study guide says: 'European merchants single-handedly invented global trade in 1500 when Portuguese ships entered the quiet Indian Ocean.'",
          q: "Which evidence-based counter-narrative best corrects that Eurocentric distortion?",
          choices: [
            "Arab, Gujarati, Swahili, and Chinese merchants had operated thriving monsoon trade networks for centuries before 1498.",
            "Portuguese navigators never sailed past southern Africa until after steamships were invented in 1820.",
            "European kingdoms played zero role in Atlantic or Indian Ocean shipping between 1500 and 1800.",
            "Indian Ocean ports only traded decorative seashells until European silver coins arrived in Goa."
          ],
          answer: 0,
          hint: "Replace the 'empty/quiet ocean' myth with documented pre-existing Asian and African maritime commerce.",
          explain: "Portuguese ships entered an already booming Afro-Eurasian maritime economy built by Asian and East African networks."
        },
        {
          type: "tap-the-error",
          ssDomain: "geography",
          criticalThinking: true,
          q: "Tap the phrasing in this textbook blurb that sneaks in Eurocentric framing.",
          segments: [
            "In the sixteenth century,",
            "Mughal textile workshops supplied cotton across Asia,",
            "before European explorers discovered the empty spice islands of Maluku,",
            "where local sultans had negotiated clove trade for generations."
          ],
          errorIndex: 2,
          hint: "Spot the loaded verb and adjective that erase long-standing Indigenous populations and states.",
          explain: "Calling populated, self-governing islands 'discovered' and 'empty' is classic Eurocentric erasure."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: true,
          q: "Why did global historians challenge the old myth that Europe's post-1500 rise happened solely through 'unique European genius'?",
          choices: [
            "It commits cherry-picking by omitting borrowed Afro-Eurasian tech (compass, printing, gunpowder) and colonial silver.",
            "European scientists and navigators did not build ocean-going vessels or print books before 1750.",
            "Historians now refuse to use any European archives, shipping manifests, or diplomatic treaties.",
            "Economic output in Qing China and Mughal India was tiny compared to medieval Portugal in 1550."
          ],
          answer: 0,
          hint: "Think about selective omission (cherry-picking) of global tech diffusion and American resource windfalls.",
          explain: "Reintegrating Afro-Eurasian technological borrowings and American silver corrects cherry-picked Eurocentric narratives."
        }
      ]
    },
    {
      id: "g9-r-sift-ai",
      gradeGroup: "9",
      domain: "reading",
      ssDomain: "civics",
      constellationId: "c9-global-verifier",
      tag: "Digital Literacy",
      title: "Evaluating Digital Sources & AI Claims (SIFT Method)",
      summary: "Verify viral posts, websites, and AI-generated summaries with Stop, Investigate, Find better coverage, and Trace.",
      steps: [
        "S — Stop: Pause before sharing or citing anything that triggers instant outrage, awe, or confirmation bias.",
        "I — Investigate the source: Open a new tab to check who publishes/funds it before trusting its claims.",
        "F — Find better coverage: Look for corroboration from trusted journalism, peer-reviewed scholarship, or primary archives.",
        "T — Trace claims, quotes & AI citations back to the original primary source—AI chatbots frequently hallucinate realistic-looking books, quotes, and URLs!"
      ],
      template: "SIFT Audit: Stopped impulse → Investigated [publisher] → Corroborated via [trusted source] → Traced original quote/data to [primary record].",
      example: "An AI summary cites 'Dr. H. Mercer, *Maritime Silver*, 1998, p. 74.' Tracing the citation in library catalogs reveals the book does not exist—saving you from citing a fabricated source!",
      tip: "Never paste an AI-generated citation or quote into a paper without opening and reading the real underlying source yourself.",
      reaction: "{pet} caught that hallucinated AI footnote before it ever touched your bibliography!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "While drafting a Global Studies essay, a student asks an AI chatbot for a primary quote from Mughal Emperor Akbar. The chatbot supplies a crisp quote with a realistic book title, publisher, and page number.",
          q: "What does the 'T' (Trace) step of SIFT require before citing that quote?",
          choices: [
            "Verify the actual book and exact quote in a real archive or library database—chatbots often invent plausible citations.",
            "Trust the quote immediately because AI outputs that include exact page numbers are verified automatically.",
            "Keep the quote inside your paper but delete the footnote so nobody checks the publisher.",
            "Ask the exact same chatbot 'Are you sure this quote is real?' and accept 'Yes' as verification."
          ],
          answer: 0,
          hint: "Large language models predict plausible text patterns—they can hallucinate convincing titles and confirm their own errors!",
          explain: "Tracing back to the genuine primary or scholarly text is the only reliable defense against hallucinated AI citations."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Match each verification move on a viral economic video claiming 'Global tariffs doubled overnight' to the SIFT letter.",
          categories: ["S — Stop", "I — Investigate", "F — Find Better Coverage"],
          items: [
            { text: "Pause when the headline triggers panic instead of reposting right away.", category: "S — Stop" },
            { text: "Search who owns the anonymous channel posting the alarming chart.", category: "I — Investigate" },
            { text: "Check Reuters, WTO data, and official trade ministry tables for full context.", category: "F — Find Better Coverage" }
          ],
          hint: "Stop = pause emotional reaction; Investigate = check creator; Find = consult independent authoritative reporting.",
          explain: "SIFT takes under 60 seconds and shuts down viral misinformation and cherry-picked statistics."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Why does 'Stop' come FIRST in the SIFT verification method?",
          choices: [
            "Strong emotional reactions and confirmation bias bypass careful judgment unless you intentionally pause first.",
            "Web browsers block opening a second search tab until you wait at least sixty seconds.",
            "Stopping lets you decide whether you personally like the author's tone before checking facts.",
            "Viral clips lose their misleading statistics automatically if you refresh the feed twice."
          ],
          answer: 0,
          hint: "Think about what cognitive bias makes us share claims we already want to believe.",
          explain: "Pausing interrupts confirmation bias and emotional hijacking so your critical habits actually turn on."
        }
      ]
    },

    /* ===================== WRITING (6) ===================== */
    {
      id: "g9-w-summary-vs-analysis",
      gradeGroup: "9",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c9-deep-analysis",
      tag: "Analysis Craft",
      title: "Summary vs. Analysis: Breaking Out of Plot Retelling",
      summary: "Shift body paragraphs from chronological retelling to causal, thesis-driven historical analysis.",
      steps: [
        "Compress event context into ONE brief subordinate clause ('When silver flooded European markets...'), then pivot to analytical verbs: exposes, accelerates, destabilizes, reshapes.",
        "Apply the '3 Whys' to every fact: Why this wording/choice? Why at this moment? What broader system did it change?",
        "Color-audit your paragraph: yellow = summary, green = analysis—aim for at least 70% green!"
      ],
      template: "Rather than 'Then X happened...' → Write: 'By [brief context], [actor/policy] accelerated [mechanism], proving [thesis].'",
      example: "Summary: 'Tokugawa rulers closed most ports to foreign ships.' → Analysis: 'Restricting Dutch trade to Nagasaki's Dejima island let the shogunate capture foreign tech while insulating domestic politics from missionary influence.'",
      tip: "Spot 'Then...', 'Next...', and 'After that...'—they usually signal you slid back into summary.",
      reaction: "{pet} checked your yellow-vs-green ratio—over 75% pure analytical insight!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "history",
          criticalThinking: false,
          q: "Transform this pure plot summary about the Tokugawa Shogunate into sharp analytical writing.",
          flawed: "First, Tokugawa Ieyasu won at Sekigahara. Next, he moved the capital to Edo. Then he made daimyo lords live there every other year.",
          choices: [
            "By requiring daimyo lords to alternate residence in Edo, Tokugawa rulers drained regional rivals' budgets and prevented rebellions.",
            "After winning a major battle in 1600, Tokugawa Ieyasu became shogun and ruled Japan for several peaceful years.",
            "Daimyo lords traveled long distances along the Tokaido road with samurai retainers, porters, and baggage chests.",
            "Tokugawa Ieyasu was an important Japanese leader whose family governed from Edo Castle until the nineteenth century."
          ],
          answer: 0,
          hint: "Look for a brief contextual clause paired with an analytical verb showing HOW and WHY the policy worked.",
          explain: "Analysis explains the political mechanism (draining rivals' funds to secure stability) rather than listing chronology."
        },
        {
          type: "tap-the-error",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Tap the sentence that slips back into unnecessary chronological summary instead of analysis.",
          segments: [
            "Joint-stock charters reduced individual investor risk during long Asian voyages.",
            "Next, ships left Amsterdam in spring, stopped at Cape Town, and unloaded crates in autumn.",
            "Pooling capital across hundreds of buyers allowed trading companies to absorb shipwreck losses,",
            "accelerating state-backed commercial expansion across the Indian Ocean."
          ],
          errorIndex: 1,
          hint: "Spot the 'Next...' narrative retelling that adds zero analytical explanation.",
          explain: "Cutting pure travel chronology keeps the paragraph tightly focused on HOW joint-stock finance reshaped global trade."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "In a high-school History or ELA body paragraph, what is the ideal balance between brief context/summary and your own analysis?",
          choices: [
            "At least 70% analytical commentary unpacking mechanisms and significance, with concise context clauses.",
            "Roughly 75% detailed chronological summary so the reader never needs to read the original source.",
            "Zero historical context of any kind, using only abstract philosophical claims without dates or quotes.",
            "Half long block quotes and half paraphrased sentences repeating what each quote already stated."
          ],
          answer: 0,
          hint: "Think about the green-vs-yellow audit rule in the steps above.",
          explain: "Keeping summary brief frees at least 70% of each paragraph to prove HOW and WHY your evidence supports your thesis."
        }
      ]
    },
    {
      id: "g9-w-commentary",
      gradeGroup: "9",
      domain: "writing",
      ssDomain: "economics",
      constellationId: "c9-deep-analysis",
      tag: "Evidence & Analysis",
      title: "Writing Strong Analysis (3-Step Commentary Ladder)",
      summary: "Climb from Decoding evidence → explaining the Mechanism → proving broader Thesis Significance.",
      steps: [
        "Rung 1 — Decode: Clarify what the exact number, quote, or policy means beneath the surface.",
        "Rung 2 — Mechanism (How/Why): Trace the economic, civic, or social chain reaction it set off.",
        "Rung 3 — Significance (So What?): Connect upward directly to your essay's central thesis."
      ],
      template: "1) This detail reveals... → 2) Because [mechanism], it drove... → 3) Ultimately, this confirms [thesis].",
      example: "Evidence: Ming China required taxes in silver by 1581. Rung 1: Peasants had to sell goods for coin. Rung 2: Demand surged for Japanese and Andean silver. Rung 3: Domestic Chinese fiscal reform triggered the first truly global currency network.",
      tip: "Never end a body paragraph on a quotation—your own analytical voice always climbs to Rung 3 and closes!",
      reaction: "{pet} climbed all three commentary rungs with you—that significance closer landed hard!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Sort these three sentences following a fact about Ming China's 1581 Single Whip silver tax into Rung 1, Rung 2, and Rung 3.",
          categories: ["Rung 1 (Decode)", "Rung 2 (Mechanism)", "Rung 3 (Significance)"],
          items: [
            { text: "Collecting taxes strictly in silver forced rural households into cash markets.", category: "Rung 1 (Decode)" },
            { text: "Surging Chinese silver demand made Manila galleon voyages extraordinarily profitable.", category: "Rung 2 (Mechanism)" },
            { text: "Thus, Asian fiscal policy—not European ambition alone—anchored early modern globalization.", category: "Rung 3 (Significance)" }
          ],
          hint: "Decode = surface meaning; Mechanism = causal chain reaction; Significance = tie-back to the overarching thesis.",
          explain: "Climbing all three rungs turns a single economic fact into high-school-grade analytical proof."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: false,
          q: "This paragraph ends abruptly on a quote with zero Rung 2 or Rung 3 commentary. Pick the strongest closing commentary.",
          flawed: "In 1689, Parliament passed the English Bill of Rights declaring monarchs could not levy taxes 'without grant of Parliament.'¹",
          choices: [
            "By locking tax revenue behind elected approval, Parliament stripped kings of independent war funding, cementing constitutional limits.",
            "This famous quotation comes directly from the 1689 English Bill of Rights signed by William and Mary.",
            "Therefore, the English Bill of Rights was clearly one of the most important historical laws ever passed.",
            "Kings had previously collected many different customs fees and land taxes throughout medieval English history."
          ],
          answer: 0,
          hint: "Explain HOW controlling taxes constrained royal power (Mechanism) and connect to constitutional limits (Significance).",
          explain: "Closing in your own voice with Mechanism + Significance proves why the quote matters to your thesis."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "Why should a body paragraph NEVER end immediately after a direct quotation?",
          choices: [
            "Leaving a quote unanalyzed forces readers to guess its mechanism and connection to your thesis.",
            "Chicago Style forbids placing a superscript footnote on the final line of any paragraph.",
            "Ending on a quote automatically turns your body paragraph into a counterargument concession.",
            "Readers only trust evidence that appears in the first sentence of a five-paragraph essay."
          ],
          answer: 0,
          hint: "Think about whose analytical reasoning needs to hold the final word in every paragraph.",
          explain: "Your commentary must always decode the quote and climb to Rung 3 Significance before moving on."
        }
      ]
    },
    {
      id: "g9-w-5para-comp-arg",
      gradeGroup: "9",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c9-argument-forge",
      tag: "5-Paragraph Essays",
      title: "5-Paragraph Comparative & Argumentative Essays",
      summary: "Organize point-by-point comparative essays and counterargument-backed argumentative essays cleanly.",
      steps: [
        "Comparative (Point-by-Point): Intro + Comparative Thesis → Body 1 (Lens 1: A vs. B) → Body 2 (Lens 2: A vs. B) → Body 3 (Key Contrast: A vs. B) → Synthesis Conclusion.",
        "Argumentative: Intro + 'Although X, Y' Thesis → Body 1 (Pillar 1) → Body 2 (Pillar 2) → Body 3 (Fair Counterclaim + Concession + Rebuttal) → Implications Conclusion.",
        "Maintain tight alignment: Every topic sentence echoes one promised thread from your thesis."
      ],
      template: "Comparative: 3 Shared Lenses (A ↔ B in EVERY body para)  |  Argumentative: 2 Proof Pillars + 1 Steel-Man Rebuttal.",
      example: "Point-by-Point comparing Ottoman & Mughal governance: Body 1 = Religious Diversity · Body 2 = Tax Bureaucracy · Body 3 = Succession & Stability.",
      tip: "Never write a 'block comparative' essay (2 paragraphs on A, then 2 on B)—Point-by-Point forces real comparison in every paragraph!",
      reaction: "{pet} approved your point-by-point blueprint—both empires stay in dialogue start to finish!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: false,
          scenario: "For an essay comparing Ottoman and Mughal governance (1500–1700), Devon plans Body 1 & 2 solely on the Ottomans and Body 3 solely on the Mughals. You suggest switching to Point-by-Point organization.",
          q: "Why does Point-by-Point structure dramatically strengthen Devon's comparative essay?",
          choices: [
            "Organizing by shared lenses (like religious policy and taxation) puts both empires in direct conversation each paragraph.",
            "Point-by-Point essays allow Devon to skip writing a thesis statement until the final paragraph.",
            "Focusing on one lens per paragraph cuts the number of required Chicago footnotes in half.",
            "Point-by-Point guarantees both empires will look completely identical on every historical topic."
          ],
          answer: 0,
          hint: "Compare two disconnected mini-reports against direct, lens-by-lens analytical comparison.",
          explain: "Point-by-Point forces explicit bridges and contrasts inside every single body paragraph."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "In a 5-paragraph Argumentative Essay, what happens if Body Paragraph 3 ignores the strongest counterargument and only attacks a weak fringe claim?",
          choices: [
            "It commits a Straw Man error, making informed readers doubt your fairness and grasp of the debate.",
            "It makes your thesis twice as persuasive because readers prefer seeing zero valid counter-evidence.",
            "It transforms an argumentative essay cleanly into an objective informative summary.",
            "It automatically strengthens your Logos by keeping opposing statistics out of the essay."
          ],
          answer: 0,
          hint: "Think about how skeptical readers judge a debater who dodges the best opposing evidence.",
          explain: "Engaging the strongest real counterargument—not a Straw Man—proves credibility and makes your rebuttal decisive."
        },
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Match each structural element to a 5-Paragraph Comparative Essay vs. an Argumentative Essay vs. Both.",
          categories: ["Comparative Essay", "Argumentative Essay", "Both Essays"],
          items: [
            { text: "Each body paragraph pairs Subject A and Subject B through a shared lens.", category: "Comparative Essay" },
            { text: "Dedicates a full section to steel-manning, conceding, and refuting a rival policy view.", category: "Argumentative Essay" },
            { text: "Opens with an arguable thesis and backs every claim with woven, footnoted evidence.", category: "Both Essays" }
          ],
          hint: "Spot what is unique to comparative lenses, what defines policy rebuttal, and what anchors all academic essays.",
          explain: "Shared academic rigor anchors both forms, while their body structures match their distinct analytical jobs."
        }
      ]
    },
    {
      id: "g9-w-thesis-craft",
      gradeGroup: "9",
      domain: "writing",
      ssDomain: "civics",
      constellationId: "c9-argument-forge",
      tag: "Thesis Workshop",
      title: "Crafting Nuanced Thesis Statements ('Although X, Y')",
      summary: "Upgrade vague list theses into complex, arguable claims with built-in analytical tension.",
      steps: [
        "Run the 3-Part Check: (1) Debatable & Specific? (2) Answers ALL parts of the prompt? (3) Gives a concrete 'because / by' line of reasoning?",
        "Use 'Although [qualification/counter-factor], [defensible main claim] because [mechanism 1] and [mechanism 2].'",
        "Cut vague fillers ('many ways,' 'good and bad,' 'throughout history,' 'I believe') and dodge False Dilemmas."
      ],
      template: "Although [valid counter-factor], [specific arguable stance] because [reason 1] and [reason 2].",
      example: "Weak: 'The Columbian Exchange had good and bad effects.' → Strong: 'Although New World crops boosted Afro-Eurasian populations, the Columbian Exchange devastated Indigenous societies through epidemic collapse and coerced plantation economies.'",
      tip: "Your thesis is a contract—check that every body paragraph fulfills one exact promise inside it.",
      reaction: "{pet} loved that 'Although X, Y' tension—nuanced, specific, and airtight!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "geography",
          criticalThinking: true,
          q: "Upgrade this vague, filler-heavy thesis on the Columbian Exchange into a nuanced 'Although X, Y because Z' thesis.",
          flawed: "In many ways throughout history, the Columbian Exchange had both good and bad effects on people everywhere.",
          choices: [
            "Although American crops expanded Afro-Eurasian food calories, the Columbian Exchange triggered catastrophic Indigenous depopulation and forced Atlantic labor systems.",
            "The Columbian Exchange moved potatoes, maize, horses, sugar, smallpox, and silver back and forth across the Atlantic Ocean.",
            "I believe the Columbian Exchange was mostly harmful because European explorers brought many unfamiliar crops and diseases to new lands.",
            "Either the Columbian Exchange was a total blessing for world nutrition, or it produced zero positive agricultural changes anywhere."
          ],
          answer: 0,
          hint: "Eliminate vague fillers, bare inventory lists, and False Dilemmas ('Either total blessing or zero positives').",
          explain: "Acknowledging Afro-Eurasian caloric gains ('Although X') while weighing demographic and labor devastation creates sharp historical nuance."
        },
        {
          type: "tap-the-error",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Tap the part of this draft thesis that introduces vague filler instead of specific analytical reasoning.",
          segments: [
            "Although printing presses increased book access across Europe,",
            "early modern censorship laws still restricted public speech",
            "in many different good and bad ways throughout history",
            "by licensing royal printers and fining unlicensed pamphlet shops."
          ],
          errorIndex: 2,
          hint: "Spot the empty textbook filler phrase that adds zero concrete claim.",
          explain: "Cutting 'in many different good and bad ways throughout history' keeps the thesis sharp and testable."
        },
        {
          type: "mcq",
          ssDomain: "economics",
          criticalThinking: true,
          q: "How does opening a thesis with an 'Although [counter-factor]' clause protect you against cherry-picking and oversimplification?",
          choices: [
            "It proves you weighed complicating evidence honestly before defending why your central claim outweighs it.",
            "It lets you argue both sides equally so you never commit to one clear historical stance.",
            "It removes the need to cite concrete economic data or footnotes inside your body paragraphs.",
            "It guarantees that skeptical historians will drop every rival counterargument without checking your sources."
          ],
          answer: 0,
          hint: "Think about the difference between ignoring counter-evidence vs. integrating and outweighing it.",
          explain: "An 'Although' qualification shows intellectual honesty while still committing to a bold, defensible claim."
        }
      ]
    },
    {
      id: "g9-w-bridge-synthesis",
      gradeGroup: "9",
      domain: "writing",
      ssDomain: "geography",
      constellationId: "c9-deep-analysis",
      tag: "Comparative Craft",
      title: "Writing a Bridge & Synthesis Paragraph",
      summary: "Weave two distant regions, eras, or sources into one unified insight about larger global systems.",
      steps: [
        "Move past 'Both did X': Name the exact causal link or structural contrast connecting Region/Source A to Region/Source B.",
        "Build the Bridge sentence with analytical pivot syntax ('While A achieved stability through..., B confronted similar pressures by...').",
        "Close with Synthesis: Show how viewing A and B TOGETHER explains a larger global pattern (trade, governance, or geography) invisible from one case alone."
      ],
      template: "While [Case A] navigated [pressure] through [strategy A], [Case B] leveraged [strategy B]; viewed together, both reveal [global pattern].",
      example: "Bridging Japanese silver exports from Iwami Ginzan with Spanish Potosi silver reveals how independent mines across two hemispheres converged to finance Ming China's economy.",
      tip: "Test your Synthesis: Could you write that final sentence if you had only studied Case A? If yes, dig deeper!",
      reaction: "{pet} saw those two hemispheres click together—true global synthesis!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "geography",
          criticalThinking: true,
          q: "A student compared the Ottoman and Inca empires with a shallow closer. Pick the true Bridge & Synthesis upgrade.",
          flawed: "In conclusion, both the Ottoman and Inca empires were big and ruled lots of diverse peoples.",
          choices: [
            "Whereas Ottoman sultans balanced diverse faiths via millet courts, Inca rulers integrated mountain regions via mita labor—together showing empires survive by customizing local rule.",
            "The Ottoman Empire controlled Anatolia and the Balkans, while the Inca Empire stretched south along the Pacific coast of South America.",
            "Both empires built impressive stone architecture, collected annual taxes from farmers, and employed skilled messengers.",
            "Comparing these two empires proves geography had almost no influence on how early modern rulers kept order."
          ],
          answer: 0,
          hint: "Look for a specific mechanism contrast PLUS a broader pattern visible only by putting both cases together.",
          explain: "Pairing concrete contrasting mechanisms with a shared structural takeaway achieves true comparative synthesis."
        },
        {
          type: "mcq",
          ssDomain: "economics",
          criticalThinking: true,
          q: "How can you test whether your final Synthesis sentence genuinely synthesizes Cases A and B rather than merely summarizing Case B?",
          choices: [
            "Check whether that larger insight requires evidence from BOTH cases together to be visible.",
            "Count whether the sentence contains at least twenty-five words and two semicolons.",
            "Verify that the sentence avoids mentioning any economic, civic, or geographic patterns.",
            "Check that it repeats your opening hook word-for-word from Paragraph 1."
          ],
          answer: 0,
          hint: "True synthesis creates new meaning out of the intersection between A and B.",
          explain: "If your closing insight only emerges when A and B are viewed side-by-side, you have achieved authentic synthesis."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: true,
          q: "Tap the part of this synthesis paragraph that falls into a False Analogy by ignoring a critical structural difference.",
          segments: [
            "Both Songhai's Gao court and Tokugawa Edo regulated visiting foreign traders carefully.",
            "Songhai taxed trans-Saharan caravans to fund Timbuktu scholars and river fleets.",
            "Because both states monitored trade, Songhai and Japan obviously isolated themselves identically from outside faiths,",
            "when in reality Songhai actively welcomed Islamic scholars across North Africa."
          ],
          errorIndex: 2,
          hint: "Spot where the bridge erases a huge real contrast between Songhai's openness and Tokugawa seclusion.",
          explain: "Good bridges never flatten real contrasts into False Analogies—acknowledge both similarity AND key divergence."
        }
      ]
    },
    {
      id: "g9-w-counterargs",
      gradeGroup: "9",
      domain: "writing",
      ssDomain: "civics",
      constellationId: "c9-argument-forge",
      tag: "Argument Craft",
      title: "Integrating Counterarguments Smoothly (Zero Straw-Manning)",
      summary: "Weave credible rival perspectives directly into your argument, concede fairly, and outweigh them cleanly.",
      steps: [
        "Steel-Man First: Present a thoughtful critic's STRONGEST evidence fairly—never distort it into an easy Straw Man.",
        "Signal & Concede Narrowly: Use smooth academic pivots ('Skeptics rightly note that...', 'While it is true that...').",
        "Refute by Weighing: Pivot ('However, this perspective overlooks...') and show why your evidence has broader scope, stronger causality, or deeper long-term impact."
      ],
      template: "Some historians rightly note [strong counter-evidence]. While [narrow concession], this overlooks [decisive proof], demonstrating [rebuttal].",
      example: "Critics rightly observe that mercantilist tariffs protected fledgling domestic workshops; while early guilds benefited locally, rigid monopolies inflated consumer prices and provoked colonial smuggling.",
      tip: "A fair concession makes you sound like an authoritative scholar—never defensive or one-sided.",
      reaction: "{pet} respected that fair concession—your rebuttal outweighs the rival view cleanly!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Fix this Straw Man counterargument inside an essay critiquing 17th-century mercantilist monopolies.",
          flawed: "Supporters of royal trade monopolies are clueless and only want regular citizens to starve while paying crazy prices.",
          choices: [
            "Defenders of royal charters rightly argue monopolies funded risky long-distance fleets; however, closed markets inflated prices and triggered widespread smuggling.",
            "Some people liked mercantilist trade monopolies back in the 1600s, whereas other merchants strongly disagreed with them.",
            "Actually, royal trade monopolies were completely beneficial because state treasuries collected steady silver bullion every single year.",
            "Although royal charters existed in England and France, smuggling ships still crossed the Atlantic Ocean regularly."
          ],
          answer: 0,
          hint: "Pick the version that states the opponent's REAL rationale fairly before outweighing it with concrete evidence.",
          explain: "Steel-manning the rival logic (funding risky fleets) before weighing broader market harm creates airtight persuasion."
        },
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Order the three functional moves inside a smooth counterargument paragraph on Enlightenment press freedom.",
          categories: ["1. Fair Counterclaim", "2. Narrow Concession", "3. Outweighing Rebuttal"],
          items: [
            { text: "Royal censors argued unlicensed pamphlets could inflame urban riots during grain shortages.", category: "1. Fair Counterclaim" },
            { text: "Admittedly, false rumors sometimes escalated local panic in crowded eighteenth-century cities.", category: "2. Narrow Concession" },
            { text: "Yet suppressing open debate hid corruption and pushed dissent underground, fueling deeper revolution.", category: "3. Outweighing Rebuttal" }
          ],
          hint: "State the critic's real point → grant the valid grain → outweigh it with decisive long-term proof.",
          explain: "Counterclaim → Narrow Concession → Outweighing Rebuttal earns reader trust while reinforcing your thesis."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "Why does making a narrow, honest concession inside a counterargument paragraph actually STRENGTHEN your own argument?",
          choices: [
            "It builds Ethos by proving you examined tough evidence honestly before showing why your proof outweighs it.",
            "It confuses the reader enough that they forget to verify your primary source footnotes.",
            "It replaces the need to provide concrete evidence anywhere else in your essay.",
            "It allows you to avoid answering the essay prompt by agreeing with both opposing sides."
          ],
          answer: 0,
          hint: "Think about who you trust more in a debate: someone who admits nuance or someone who denies obvious facts?",
          explain: "Conceding a valid grain of truth builds scholarly ethos and highlights the greater weight of your rebuttal."
        }
      ]
    },

    /* ===================== THINKING (6) ===================== */
    {
      id: "g9-t-fallacies-2",
      gradeGroup: "9",
      domain: "thinking",
      ssDomain: "economics",
      constellationId: "c9-debate-logic",
      tag: "Logical Fallacies",
      title: "Logical Fallacies II: False Dilemma, Slippery Slope, Hasty Gen., Red Herring & Post Hoc",
      summary: "Dismantle distorted either/or traps, unproved chain reactions, bad samples, diversions, and fake causation.",
      steps: [
        "False Dilemma: Framing a complex civic/economic choice as ONLY two extreme options when middle paths exist.",
        "Slippery Slope: Claiming Step A inevitably triggers Disaster Z without proving the intermediate causal links.",
        "Hasty Generalization: Drawing a sweeping 'all/always' rule from a tiny or cherry-picked sample.",
        "Red Herring: Introducing an emotional side-issue to distract attention from the actual debate.",
        "Post Hoc: Assuming Event A caused Event B purely because A happened first (correlation ≠ causation)."
      ],
      template: "Probe: 'What 3rd option exists?' · 'Which middle link is unproved?' · 'Is that correlation or proven causation?'",
      example: "'Cities with more public libraries also have higher coffee sales, so libraries cause caffeine addiction!' (Correlation ≠ Causation / Post Hoc—urban population size drives both!)",
      tip: "Words like 'either/or,' 'inevitably,' 'always,' and 'proves it caused' are flashing neon alerts to test for a fallacy!",
      reaction: "{pet} is impressed—you spotted that fallacy across real-world data immediately!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Assign each flawed economic or civic claim to the exact fallacy it commits.",
          categories: ["False Dilemma", "Slippery Slope", "Red Herring"],
          items: [
            { text: "Either we cut all environmental rules today, or every Vermont town loses all jobs.", category: "False Dilemma" },
            { text: "If the city adds one compost bin rule, next year police will inspect everyone's kitchen drawers.", category: "Slippery Slope" },
            { text: "Why ask about my factory's river runoff when downtown parking meters charge too much?", category: "Red Herring" }
          ],
          hint: "Only 2 extremes = False Dilemma; unproved doom chain = Slippery Slope; changing the subject = Red Herring.",
          explain: "Separating distorted choices, unproved chains, and topic diversions keeps policy debates focused on real evidence."
        },
        {
          type: "scenario-choice",
          ssDomain: "geography",
          criticalThinking: true,
          scenario: "A coastal developer cites two mild winters in one county and declares, 'Global climate warming is completely over—and besides, ice cream sales rose whenever sea levels dipped!'",
          q: "Which TWO reasoning flaws appear in the developer's statement?",
          choices: [
            "Hasty Generalization (tiny two-winter local sample) and Post Hoc / correlation-vs-causation confusion.",
            "Steel-Manning rival climate data and checking independent satellite ocean measurements.",
            "Ad Hominem personal insult and proper Chicago Style attribution of regional weather records.",
            "Valid deductive proof backed by thirty-year global ocean temperature records across hemispheres."
          ],
          answer: 0,
          hint: "Check both the tiny sample size (2 winters in 1 county) and the unrelated coincidence (ice cream vs. sea levels).",
          explain: "Two local winters cannot refute 30-year global datasets (Hasty Generalization), and coincidental trends do not prove cause."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "When is a warning about future consequences a VALID causal forecast rather than a 'Slippery Slope' fallacy?",
          choices: [
            "When the speaker backs each intermediate step in the chain with concrete historical or empirical evidence.",
            "Whenever the predicted disaster sounds dramatic enough to make the audience vote immediately.",
            "Only when the speaker predicts events at least fifty years in the future without citing examples.",
            "Every warning about future policy consequences is automatically a Slippery Slope fallacy."
          ],
          answer: 0,
          hint: "The flaw in Slippery Slope isn't looking ahead—it is asserting inevitability with ZERO proof for the middle steps.",
          explain: "Documented step-by-step causal evidence makes a forecast valid; leaping to catastrophe without middle proof is a Slippery Slope."
        }
      ]
    },
    {
      id: "g9-t-debate-crossex",
      gradeGroup: "9",
      domain: "thinking",
      ssDomain: "civics",
      constellationId: "c9-debate-logic",
      tag: "Debate Questions",
      title: "Debate Cross-Examination & Probing Questions",
      summary: "Ask sharp, single-sentence questions that test definitions, hidden premises, sample bias, and trade-offs.",
      steps: [
        "Pin Down Definitions: 'When your team calls that trade policy \"successful,\" which exact metric measures success?'",
        "Expose Hidden Premises & Scope: 'Doesn't your claim assume rural towns face the exact same transit costs as major ports?'",
        "Force Trade-Off Weighing: 'If Plan A lowers consumer costs while hurting small producers, why does that gain outweigh the harm?'",
        "Keep every question to ONE tight sentence—never deliver a 60-second speech ending in 'right?'"
      ],
      template: "Hidden Premise: 'Doesn't your claim assume [untested premise]?'  |  Weighing: 'Why does [impact A] outweigh [impact B]?'",
      example: "'Your chart showed rising factory exports from 1750 to 1780—did your sample include rural household textile income during those same years?'",
      tip: "Listen closely to what your opponent actually answers—your sharpest rebuttal grows straight out of their concession!",
      reaction: "{pet} loved that 1-sentence cross-ex probe—it uncovered the hidden premise cleanly!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "economics",
          criticalThinking: true,
          q: "A debater delivers a rambling mini-speech disguised as cross-examination. Pick the sharpest 1-sentence probing question.",
          flawed: "Isn't it true that your tariff plan is totally flawed and ignores how workers and farms suffered in three different centuries, so shouldn't you withdraw it?",
          choices: [
            "How does your tariff model protect low-income families when imported food and clothing prices rise?",
            "Don't you feel embarrassed presenting a tariff proposal without reading every book in our library?",
            "Could you repeat your entire opening speech slower so our team can copy down more quotes?",
            "Why are we debating import tariffs today when school homework loads are also too heavy?"
          ],
          answer: 0,
          hint: "Choose a crisp, focused 1-sentence question that tests a real economic trade-off without Ad Hominem or Red Herring.",
          explain: "One sharp, neutral question pins your opponent down on an exact real-world trade-off they must answer."
        },
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "An opposing debate team claims, 'Strict curfew laws cut teen accidents by 30%,' citing a study of one tourist beach town during summer vacation.",
          q: "Which cross-examination question exposes the Hasty Generalization / sample bias cleanly?",
          choices: [
            "Does data from one summer beach resort accurately generalize to year-round rural Vermont towns?",
            "Why did your team bother reading any statistics instead of telling personal stories about driving?",
            "Are you claiming that teenagers should never be allowed outside their homes after sunset ever?",
            "Which font size did the researchers use when publishing that coastal town safety brochure?"
          ],
          answer: 0,
          hint: "Probe whether the narrow study sample matches the broader context they are trying to prove.",
          explain: "Testing sample scope in one clean question dismantles a Hasty Generalization without resorting to a Straw Man."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "What is the biggest tactical mistake students make right after asking a strong cross-examination question?",
          choices: [
            "Ignoring the opponent's actual answer because they are busy reading their next scripted question.",
            "Writing down an exact concession the opponent just admitted so they can use it in rebuttal.",
            "Keeping their follow-up question focused on a single unclear term or hidden assumption.",
            "Speaking calmly and letting the opponent finish their sentence before asking a follow-up."
          ],
          answer: 0,
          hint: "Great cross-examination is a real-time conversation—not reading a rigid grocery list.",
          explain: "Listening actively lets you catch concessions and ask decisive follow-ups that win the round."
        }
      ]
    },
    {
      id: "g9-t-backward-pomodoro",
      gradeGroup: "9",
      domain: "thinking",
      ssDomain: "history",
      constellationId: "c9-scholar-systems",
      tag: "Exec Functioning",
      title: "Backward Planning & Focus Blocks (Pomodoro)",
      summary: "Eliminate last-minute research crunches with reverse deadlines, buffer days, and 25-minute sprints.",
      steps: [
        "Backward Plan from the Due Date: Mark a 1-day Buffer Day (-1d) → Revision & Chicago Citations (-2d) → Full Draft (-4d) → Outline & Thesis (-6d) → Research Notes (-8d).",
        "Run clean 25/5 Focus Blocks: Phone out of reach, ONE working tab, ONE micro-goal for 25 minutes → genuine 5-minute stretch/water break.",
        "Use a 'Parking Lot' sticky note to capture stray distractions in 3 seconds without opening new tabs."
      ],
      template: "Due Date ← Buffer (-1d) ← Cite & Revise (-2d) ← Draft (-4d) ← Thesis/Outline (-6d)  |  25m Sprint + 5m Break.",
      example: "Sprint 1: Draft 'Although X, Y' thesis + 3 topic sentences. Break: walk + water. Sprint 2: Write Body 1 + verify 2 Chicago footnotes.",
      tip: "Multiply your first time estimate by 1.5x—checking Chicago footnotes and revising always take longer than we assume ('planning fallacy')!",
      reaction: "{pet} beat the planning fallacy with you—a 1-day buffer makes essay week calm!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "A 9th grader assumes writing a 5-page Global Studies research paper with 10 Chicago footnotes will take just two hours on Sunday night—a classic cognitive bias called the Planning Fallacy.",
          q: "Which Backward Planning move directly counters the Planning Fallacy?",
          choices: [
            "Multiply the time estimate by 1.5x, set milestone dates backward, and lock in a 1-day Buffer Day.",
            "Plan to work for six uninterrupted hours Sunday evening without taking any short rest breaks.",
            "Skip writing an outline or checking Chicago footnotes to save forty-five minutes at the end.",
            "Keep five social media tabs open while researching so writing feels less tiring."
          ],
          answer: 0,
          hint: "Counter optimistic underestimates with realistic padding (1.5x) plus an explicit Buffer Day before submission.",
          explain: "Backward milestones plus a 1-day buffer defeat the Planning Fallacy and absorb unexpected tech or citation snags."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "During a 25-minute Pomodoro Focus Block, an unrelated chore reminder pops into your head. What should you do?",
          choices: [
            "Jot it onto a 'Parking Lot' note in three seconds and stay locked on your sprint goal.",
            "Open a new browser tab immediately to resolve the reminder before returning to your essay.",
            "Stop the Pomodoro timer and restart a fresh twenty-five-minute countdown from zero.",
            "Try forcing yourself to memorize the reminder silently while juggling both tasks at once."
          ],
          answer: 0,
          hint: "Preserve cognitive flow while ensuring you won't forget the side task afterward.",
          explain: "A Parking Lot note offloads stray reminders safely in seconds without triggering costly tab-switching."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: false,
          q: "Tap the step in this student's backward schedule that removes their safety net.",
          segments: [
            "Research notes completed 8 days early,",
            "thesis and point-by-point outline done 6 days early,",
            "schedule first full draft and all Chicago citations for 11 p.m. the night before due date,",
            "and run 25-minute distraction-free sprints with a Parking Lot note."
          ],
          errorIndex: 2,
          hint: "Spot where drafting, citing, and revising collide with zero buffer time.",
          explain: "Leaving full drafting and citations to the final night destroys your revision pass and Buffer Day."
        }
      ]
    },
    {
      id: "g9-t-cec-tug",
      gradeGroup: "9",
      domain: "thinking",
      ssDomain: "economics",
      constellationId: "c9-scholar-systems",
      tag: "Thinking Routines",
      title: "Connect–Extend–Challenge & Tug-of-War",
      summary: "Link new readings to prior global patterns and visually weigh competing forces in complex dilemmas.",
      steps: [
        "Connect–Extend–Challenge (CEC): How does this CONNECT to prior units? How did it EXTEND or complicate your model? What still CHALLENGES or puzzles you?",
        "Tug-of-War (Dilemmas): Draw a rope between Side A ↔ Side B → place the STRONGEST evidence 'tugs' at the outer ends and weaker tugs near the center → add 'What If?' nuance flags."
      ],
      template: "CEC: Connect · Extend · Challenge  |  Tug-of-War: Strongest Side A Tugs ◄══ ROPE ══► Strongest Side B Tugs + 'What If?'",
      example: "Mapping 1750s industrial enclosure via Tug-of-War weighs higher farm output tugs against rural displacement tugs—forcing nuanced thesis tension.",
      tip: "Your strongest essays directly confront the heaviest 'tug' on the OPPOSITE end of the rope!",
      reaction: "{pet} weighed both ends of the Tug-of-War rope—zero blind spots left!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "economics",
          criticalThinking: true,
          q: "In the Tug-of-War routine, why do you map the STRONGEST evidence tugs on BOTH ends of the rope instead of only your preferred side?",
          choices: [
            "Weighing the heaviest opposing evidence defeats confirmation bias and shows which counterclaim your essay must answer.",
            "Placing equal numbers of stickers on both sides proves every historical debate has no defensible answer.",
            "Opposing tugs are only collected so you can mock them using Ad Hominem jokes in your conclusion.",
            "Tug-of-War ropes replace the need to write a debatable thesis statement at the end of Paragraph 1."
          ],
          answer: 0,
          hint: "Connect weighing the opposing end of the rope to overcoming confirmation bias and steel-manning.",
          explain: "Mapping the heaviest opposing tugs fights confirmation bias and identifies the exact counterargument worth addressing."
        },
        {
          type: "quick-sort",
          ssDomain: "history",
          criticalThinking: false,
          q: "Sort each post-reading reflection on a primary source about Safavid silk workshops into Connect, Extend, or Challenge.",
          categories: ["Connect", "Extend", "Challenge"],
          items: [
            { text: "Links to earlier Silk Road units showing state rulers taxing luxury textile routes.", category: "Connect" },
            { text: "Pushed my model further by showing Armenian merchant networks linking Isfahan to Amsterdam.", category: "Extend" },
            { text: "Still puzzles me how royal monopolies affected independent village weavers' incomes.", category: "Challenge" }
          ],
          hint: "Connect = links to prior knowledge; Extend = expands your thinking; Challenge = raises unresolved tension.",
          explain: "CEC transforms passive reading into active schema-building and genuine historical inquiry."
        },
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: true,
          scenario: "A seminar group runs Tug-of-War on whether early modern cities should cap grain prices during famines. Every student puts weak, generic tugs near the center and skips adding 'What If?' flags.",
          q: "How can the group upgrade their Tug-of-War map into deeper economic thinking?",
          choices: [
            "Rank high-impact tugs at the outer ends (preventing starvation vs. farmers withholding grain) and add 'What If?' safeguards.",
            "Erase the side with fewer sticky notes so the rope tilts cleanly toward one unanimous conclusion.",
            "Move every piece of evidence to the exact center so no single argument looks stronger than another.",
            "Avoid mentioning farmers or urban bakers and debate only abstract dictionary definitions of 'fairness.'"
          ],
          answer: 0,
          hint: "Force real prioritization at the ends of the rope AND test middle-ground 'What If?' policies.",
          explain: "Ranking the heaviest trade-offs at the outer ends plus adding 'What If?' flags moves debate past False Dilemmas."
        }
      ]
    },
    {
      id: "g9-t-chicago-quoted",
      gradeGroup: "9",
      domain: "thinking",
      ssDomain: "history",
      constellationId: "c9-scholar-systems",
      tag: "Chicago + Evidence",
      title: "Chicago Footnotes + Quoted Evidence",
      summary: "Combine seamless micro-quotes, exact punctuation inside quotes, and accurate Chicago footnote verification.",
      steps: [
        "American Punctuation + Footnote Order: Periods and commas sit INSIDE closing quotation marks; the Chicago superscript sits OUTSIDE right after the closing quote (e.g., ...\"silver rivers.\"¹).",
        "Quote Integrity: Use [brackets] for small grammar tweaks and ellipses (...) only when omitting words WITHOUT altering the author's real meaning (never 'quote-mine' out of context!).",
        "Verify exact page numbers: Tie each footnote to the exact sentence using that quote so readers can trace every claim."
      ],
      template: "[Speaker] argued that \"[faithful micro-quote].\"¹  ← Period inside quote, superscript immediately outside.",
      example: "Correct: Adam Smith warned that colonial monopolies \"cramp the industry\" of rivals.¹  |  Incorrect: ...\"cramp the industry\"¹.",
      tip: "Never trim a quote with '...' in a way that flips the author's original meaning—that is deceptive quote-mining!",
      reaction: "{pet} inspected your punctuation AND checked for quote-mining—scholar-grade integrity!",
      quizzes: [
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: false,
          q: "Tap the part of this quoted Chicago sentence that breaks quotation/footnote punctuation order.",
          segments: [
            "In 1789, Olaudah Equiano wrote",
            "that enslavers treated captives with \"cruelty beyond description\"",
            "¹",
            "."
          ],
          errorIndex: 2,
          hint: "Check where the period and closing quotation mark go relative to the superscript footnote number.",
          explain: "In American Chicago Style, the period sits inside the closing quote, and the superscript sits AFTER both (description.\"¹)."
        },
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "Original source: 'Although royal trade tariffs temporarily raised silver revenue, they severely damaged small coastal ports.' A student quotes it as: 'Royal trade tariffs ... raised silver revenue,'¹ leaving out the warning to prove tariffs worked great.",
          q: "What critical thinking and citation error did the student commit?",
          choices: [
            "Contextomy / quote-mining—using an ellipsis to distort the author's actual nuanced conclusion.",
            "Proper micro-quoting—ellipses allow writers to keep any four words that match their thesis.",
            "Ad Hominem—quoting an economist without mentioning their university department first.",
            "Plagiarism—forgetting to place quotation marks around exact borrowed phrases from a book."
          ],
          answer: 0,
          hint: "Did trimming the sentence with '...' keep the author's real argument intact or flip it upside down?",
          explain: "Never use ellipses to invert an author's real claim—faithful quoting preserves original context and meaning."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Pick the sentence that weaves the quote grammatically with brackets and places the Chicago punctuation and superscript correctly.",
          flawed: "Montesquieu warns \"Power should be a check to power\"¹.",
          choices: [
            "Montesquieu warns that \"[p]ower should be a check to power.\"¹",
            "Montesquieu warns that, \"Power should be a check to power\"¹.",
            "Montesquieu warns that \"[p]ower should be a check to power¹.\"",
            "Montesquieu warns that \"Power should be a check to power.\" (Montesquieu, 1748)."
          ],
          answer: 0,
          hint: "Check all three details: bracketed lowercase [p], period inside closing quote, and Chicago superscript outside.",
          explain: "Square brackets signal clean capitalization adjustments, periods go inside quotes, and Chicago superscripts sit outside."
        }
      ]
    },
    {
      id: "g9-t-ccot",
      gradeGroup: "9",
      domain: "thinking",
      ssDomain: "geography",
      constellationId: "c9-global-verifier",
      tag: "Historical Thinking",
      title: "Change & Continuity Over Time (CCOT)",
      summary: "Trace what truly transformed—and what quietly endured—across 1450–1800 economic, geographic, and political shifts.",
      steps: [
        "Set clear bookends: Establish the baseline at the START date (e.g., 1450) and compare directly against the END date (e.g., 1750).",
        "Identify BOTH genuine Change (new crops, global silver, maritime empires) AND durable Continuity (monsoon wind calendars, agrarian peasant base, overland regional trade).",
        "Explain the WHY behind BOTH: Don't just list what changed or stayed—explain what economic or geographic force drove the change or preserved the continuity!"
      ],
      template: "From [Start] to [End], [major change] transformed [domain] because [driver], yet [continuity] persisted due to [enduring force].",
      example: "From 1450 to 1750, European armed trading posts altered Indian Ocean politics, yet Asian merchants and seasonal monsoon rhythms continued driving most regional commerce.",
      tip: "Students often forget to explain WHY a continuity lasted—continuity isn't 'nothing happened,' it takes real forces to persist!",
      reaction: "{pet} tracked both transformation and endurance—your CCOT framing dodged all-or-nothing traps!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "A student writes a CCOT essay on Indian Ocean trade from 1450 to 1750 claiming: 'Once European caravels arrived in 1498, every older Asian trade pattern vanished completely overnight.'",
          q: "What CCOT reasoning error weakens that statement?",
          choices: [
            "All-or-nothing oversimplification—ignoring huge continuities like monsoon sailing seasons and thriving Gujarati, Arab, and Chinese merchant networks.",
            "Failing to argue that Indian Ocean shipping remained 100% unchanged after Portuguese forts appeared.",
            "Focusing too heavily on geographic wind patterns instead of memorizing individual royal birthdays.",
            "Including too much continuity without mentioning any European voyages during the 1500s."
          ],
          answer: 0,
          hint: "Strong CCOT weighs BOTH genuine disruption AND persistent regional continuities.",
          explain: "History rarely flips overnight; pairing armed European disruption with enduring Asian commercial networks captures true CCOT."
        },
        {
          type: "quick-sort",
          ssDomain: "geography",
          criticalThinking: false,
          q: "Classify each trend in the Americas between 1450 and 1750 as Major Change, Enduring Continuity, or Causal Driver.",
          categories: ["Major Change", "Enduring Continuity", "Causal Driver"],
          items: [
            { text: "Introduction of horses, wheat, cattle, and plantation sugar remade landscapes.", category: "Major Change" },
            { text: "Indigenous languages like Quechua and Nahuatl survived across Andean and Mexican communities.", category: "Enduring Continuity" },
            { text: "Trans-Atlantic shipping connected Afro-Eurasian and American ecosystems permanently.", category: "Causal Driver" }
          ],
          hint: "Separate what shifted, what persisted despite pressure, and the engine propelling the era.",
          explain: "Separating change, continuity, and underlying drivers builds rock-solid CCOT thesis statements."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: true,
          q: "What makes an advanced Grade 9 CCOT paragraph stronger than simply listing 'two things changed and one thing stayed the same'?",
          choices: [
            "Explaining the specific economic, geographic, or political forces driving BOTH the change and the continuity.",
            "Listing at least fifteen chronological dates in strict order from 1450 through 1800.",
            "Arguing that continuities matter far less than sudden military battles or royal decrees.",
            "Avoiding any comparison between the opening baseline year and the closing year."
          ],
          answer: 0,
          hint: "Focus on analyzing WHY change occurred AND WHY enduring practices held firm.",
          explain: "Explaining causal drivers behind both transformation and persistence elevates CCOT from listing into analysis."
        }
      ]
    }
  ]
};
