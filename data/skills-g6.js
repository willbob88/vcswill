/* ==========================================================================
   VCS SKILLS DATA — GRADE 6 (18 Skills · 6 Constellations · 54 Quick Checks)
   Balanced across Civics, Economics, Geography & History.
   ========================================================================== */
window.VCS_SKILLS_G6 = {
  gradeArea: {
    id: "6",
    label: "Grade 6",
    shortLabel: "Grade 6",
    focus: "Foundations across Geography, Civics, Economics & History: Main Idea, Maps & Charts, RACE, CER, Chicago Footnotes, Oral History & Stakeholder Inquiry."
  },
  constellations: [
    { id: "c6-text-decoder", name: "Text Decoder", gradeGroup: "6", skills: ["g6-r-main-idea", "g6-r-theme-details", "g6-r-annotation"] },
    { id: "c6-visual-navigator", name: "Visual Navigator", gradeGroup: "6", skills: ["g6-r-optic", "g6-r-maps-bias", "g6-r-charts-timelines"] },
    { id: "c6-evidence-builder", name: "Evidence Builder", gradeGroup: "6", skills: ["g6-w-race", "g6-w-cer", "g6-w-chicago-basics"] },
    { id: "c6-clear-communicator", name: "Clear Communicator", gradeGroup: "6", skills: ["g6-w-summary", "g6-w-fact-opinion-claim", "g6-w-topic-concluding"] },
    { id: "c6-curious-inquirer", name: "Curious Inquirer", gradeGroup: "6", skills: ["g6-t-stw", "g6-t-costas", "g6-t-oral-history"] },
    { id: "c6-civic-organizer", name: "Civic Organizer", gradeGroup: "6", skills: ["g6-t-chunking", "g6-t-drive-org", "g6-t-stakeholders"] }
  ],
  skills: [
    /* ===================== READING (6) ===================== */
    {
      id: "g6-r-main-idea",
      gradeGroup: "6",
      domain: "reading",
      ssDomain: "history",
      constellationId: "c6-text-decoder",
      tag: "Main Idea",
      title: "Finding the Main Idea (Topic + Point Test)",
      summary: "Turn a broad topic into the exact point the author proves in one full sentence.",
      steps: [
        "Ask: 'Who or what is this section mostly about?' That 1–3 word answer is the Topic.",
        "Ask: 'What is the #1 point the author proves about that topic?' Write it as one full sentence—that is the Main Idea.",
        "Check the title, headings, and opening/closing lines to ensure at least 2–3 facts directly support your sentence."
      ],
      template: "Topic: [who/what] → Main Idea: The author shows that [topic] [specific point/effect].",
      example: "Topic: Nile flooding. Main Idea: Predictable Nile flooding allowed ancient Egyptian farmers to grow surpluses that sustained growing cities.",
      tip: "If your answer is just 2–3 words ('The Nile River'), it is still a topic—add what the author PROVES about it.",
      reaction: "Nice work—{pet} can already tell the difference between a short topic and a full main idea!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "A chapter explains how Nile floods deposited fertile silt, letting farmers feed builders and scribes. Which sentence states the true Main Idea?",
          choices: [
            "Predictable Nile floods produced grain surpluses that supported Egypt's cities and jobs.",
            "Ancient Egyptian farmers lived along the banks of the long Nile River valley.",
            "The Nile River flooded every summer after heavy rains fell upstream in eastern Africa.",
            "Scribes in ancient Egypt kept careful written records of royal taxes and temple stores."
          ],
          answer: 0,
          hint: "Watch out for sentences that are only a single supporting detail instead of covering the whole section's big point.",
          explain: "A strong main idea combines the topic (Nile floods) with the central point proven across the whole passage."
        },
        {
          type: "quick-sort",
          ssDomain: "geography",
          criticalThinking: false,
          q: "Sort each statement about Lake Champlain into Topic, Main Idea, or Supporting Detail.",
          categories: ["Topic", "Main Idea", "Supporting Detail"],
          items: [
            { text: "Lake Champlain water quality", category: "Topic" },
            { text: "Runoff limits have improved lake health by reducing summer algae blooms.", category: "Main Idea" },
            { text: "Towns planted 4,200 native shoreline trees along three local creeks.", category: "Supporting Detail" }
          ],
          hint: "Topics are brief noun phrases, Main Ideas state the overarching point, and Details give concrete facts or numbers.",
          explain: "Separating topics, big points, and concrete facts keeps your reading notes sharp and accurate."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: false,
          q: "A student wrote a vague main idea for an article on Vermont Town Meeting Day. Pick the clearest Main Idea revision.",
          flawed: "This article is mostly about Town Meeting Day and how people go to meetings in March.",
          choices: [
            "Town Meeting Day lets local Vermont voters directly debate budgets and pass town ordinances.",
            "Town Meeting Day takes place on the first Tuesday of March in many Vermont gymnasiums.",
            "Many towns in Vermont have held annual spring meetings since the late eighteenth century.",
            "Some Vermont residents prefer mailing paper ballots instead of attending daytime floor debates."
          ],
          answer: 0,
          hint: "Skip sentences that only state a date or one side fact; pick the one that captures the author's overarching civic point.",
          explain: "Replacing 'is mostly about' with an active claim about direct democracy creates a clear, provable main idea."
        }
      ]
    },
    {
      id: "g6-r-theme-details",
      gradeGroup: "6",
      domain: "reading",
      ssDomain: "civics",
      constellationId: "c6-text-decoder",
      tag: "Main Idea & Theme",
      title: "Main Idea vs. Supporting Details vs. Theme",
      summary: "Keep text-specific claims, concrete facts, and universal life lessons clearly separated.",
      steps: [
        "Main Idea (Nonfiction): One text-specific sentence summarizing the passage's central argument.",
        "Supporting Details: Concrete facts, dates, quotes, or examples that back up the main idea.",
        "Theme (Literature): A universal insight about human nature or community—always a full sentence, never one word."
      ],
      template: "Main Idea = text-specific point · Detail = concrete proof · Theme = universal insight about people/life.",
      example: "Topic: Civic courage. Detail: Maya speaks at the town budget hearing despite nervousness. Theme: Speaking up for fairness often requires risking personal comfort.",
      tip: "Theme check: Could this exact sentence also apply to a completely different story or real-world moment?",
      reaction: "{pet} loves how cleanly you separate text facts from universal themes!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Assign each example from a story about a youth voting drive to Topic, Supporting Detail, or Theme.",
          categories: ["Topic", "Supporting Detail", "Theme"],
          items: [
            { text: "Civic participation", category: "Topic" },
            { text: "Sixth-graders handed out 150 bilingual voting guides outside the library.", category: "Supporting Detail" },
            { text: "Lasting community change begins when young people organize around shared needs.", category: "Theme" }
          ],
          hint: "A Theme never names specific characters or numbers—it states a broader truth about people.",
          explain: "Topics are short labels, Details are story-specific evidence, and Themes express universal human lessons."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "Which statement is a true literary THEME rather than a topic, plot summary, or specific detail?",
          choices: [
            "Protecting shared resources succeeds when neighbors trust fair rules over short-term greed.",
            "In chapter four, Eli convinced three fishermen to share nets during the storm.",
            "Community cooperation, honesty, and shared responsibility during difficult winter weather.",
            "The fishing village in northern Maine recorded twelve inches of snow in November."
          ],
          answer: 0,
          hint: "A theme must be a complete sentence that applies beyond one character or setting.",
          explain: "True themes state a universal insight in a complete sentence without naming story-specific characters."
        },
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: false,
          scenario: "Your reading partner writes 'Generosity' as the theme of a fable about two merchants sharing grain during a drought. You want to help them upgrade it without turning it into a plot summary.",
          q: "Which feedback best guides your partner toward a strong Theme?",
          choices: [
            "Turn that single word into a full sentence explaining what generosity achieves in hard times.",
            "Add the names of both merchants and the exact amount of grain they shared.",
            "Replace 'Generosity' with two more one-word labels like 'Drought' and 'Trade.'",
            "Copy the last sentence of the fable word-for-word as the universal theme."
          ],
          answer: 0,
          hint: "Remember the difference between a one-word topic, a character-specific summary, and a universal lesson.",
          explain: "Expanding a topic word into a complete universal insight transforms it into an authentic literary theme."
        }
      ]
    },
    {
      id: "g6-r-annotation",
      gradeGroup: "6",
      domain: "reading",
      ssDomain: "economics",
      constellationId: "c6-text-decoder",
      tag: "Close Reading",
      title: "Active Annotation & Margin Marks",
      summary: "Read with a pencil so claims, proof, and questions stand out when you review.",
      steps: [
        "Read for the gist first and keep highlights under 20% of the page so key lines actually stand out.",
        "Use 4 consistent margin symbols: [★] Claim/Main Idea · [E] Strong Evidence · [?] Question · [!] Surprise or Turning Point.",
        "Write a 3–5 word margin gist beside every 2–3 paragraphs in your own words."
      ],
      template: "Margin Code: ★ = Claim | E = Evidence | ? = Question | ! = Shift + 4-word margin gist.",
      example: "Beside a paragraph on the Printing Press: '[E] book prices fell 80%' + margin gist: 'Cheaper books spread literacy.'",
      tip: "Never leave a bare highlight—always jot 2–4 words explaining WHY you marked that line.",
      reaction: "{pet} noticed your crisp margin marks—no more over-highlighted pages!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: false,
          scenario: "While reading an article on how solar microgrids cut rural electricity costs, Jordan highlights almost every sentence in yellow. Before the seminar, Jordan cannot locate the strongest statistic.",
          q: "Which annotation habit will fix this problem on Jordan's next reading?",
          choices: [
            "Limit highlights to under 20% and add [E] plus a 3-word note beside key data.",
            "Switch to using four different highlighter colors across every single paragraph.",
            "Stop marking the text altogether and try memorizing each statistic in your head.",
            "Copy every highlighted paragraph word-for-word onto the back of the worksheet."
          ],
          answer: 0,
          hint: "Effective annotation makes claims and evidence scannable in seconds rather than coloring the whole page.",
          explain: "Selective marking paired with short margin labels lets you find proof fast during writing and discussion."
        },
        {
          type: "quick-sort",
          ssDomain: "history",
          criticalThinking: false,
          q: "Match each short student margin note on a Silk Road reading to the best annotation symbol.",
          categories: ["★ Claim", "E Evidence", "? Question"],
          items: [
            { text: "Caravan cities grew wealthy by taxing silk and spice trade.", category: "★ Claim" },
            { text: "Samarkand collected 5% customs duties from 300 monthly caravans.", category: "E Evidence" },
            { text: "Did small local farmers benefit from taxes, or only elites?", category: "? Question" }
          ],
          hint: "Claims state big points, Evidence gives concrete figures/facts, and Questions probe gaps or motives.",
          explain: "Using consistent symbols helps your brain sort arguments, proof, and inquiry questions as you read."
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Why does Active Annotation pair a short margin gist with every key underlined line?",
          choices: [
            "Putting the idea in your own words locks in meaning and shows why it matters.",
            "Writing extra notes in the margins guarantees your teacher sees more ink on paper.",
            "Margin notes replace the need to cite page numbers or authors in your essay.",
            "Copying the exact sentence into the margin makes reading twice as fast overall."
          ],
          answer: 0,
          hint: "Think about what helps you actually remember and reuse evidence later when writing a paragraph.",
          explain: "A brief margin gist forces active comprehension so you immediately recall why you marked that line."
        }
      ]
    },
    {
      id: "g6-r-optic",
      gradeGroup: "6",
      domain: "reading",
      ssDomain: "civics",
      constellationId: "c6-visual-navigator",
      tag: "Visual Reading",
      title: "Reading Cartoons & Visual Sources (OPTIC)",
      summary: "Decode political cartoons, photographs, and posters step-by-step using OPTIC.",
      steps: [
        "O — Overview: Summarize the whole image in one neutral sentence.",
        "P — Parts: List specific visual details—objects, expressions, labels, sizes, and light.",
        "T — Title: Check the title, caption, creator, and date for historical context.",
        "I — Interrelationships: Examine how parts interact (who looks towering, boxed-in, or ignored?).",
        "C — Conclusion: State the creator's main message in one evidence-backed sentence."
      ],
      template: "By portraying [symbol A] as [visual detail] beside [symbol B], the creator argues that [message].",
      example: "A 1900 cartoon showing a towering factory smokestack dwarfing tiny cottages argues industrial power overwhelmed neighborhood health.",
      tip: "Check tiny labels on bags, doors, hats, and signs in cartoons—artists place every label on purpose.",
      reaction: "{pet} spotted every hidden symbol—your OPTIC eyes are razor-sharp!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "In the OPTIC visual analysis method, what does 'I' (Interrelationships) specifically ask you to inspect?",
          choices: [
            "How visual elements interact—such as scale, contrast, posture, and power between symbols.",
            "How many total background objects appear in the upper corners of the frame.",
            "Whether the artist drew the cartoon using ink pens, charcoal, or digital brushes.",
            "Which textbook chapter prints the cartoon alongside the main vocabulary definitions."
          ],
          answer: 0,
          hint: "Think about the root word 'relationship'—how two or more parts of an image act on one another.",
          explain: "Interrelationships reveal the cartoon's argument by showing how scale, positioning, and contrast relate the parts."
        },
        {
          type: "quick-sort",
          ssDomain: "history",
          criticalThinking: false,
          q: "Match each student observation on a 1915 suffrage poster to the right OPTIC step.",
          categories: ["P — Parts", "T — Title/Context", "C — Conclusion"],
          items: [
            { text: "A marching woman holds a bright torch beside a dark stone wall.", category: "P — Parts" },
            { text: "Printed in New York in 1915 ahead of a state ballot vote.", category: "T — Title/Context" },
            { text: "The artist argues women's voting rights bring progress to democracy.", category: "C — Conclusion" }
          ],
          hint: "Parts are visible objects, Title/Context gives time/place, and Conclusion states the overall argument.",
          explain: "Moving from observable Parts and Context to Conclusion keeps visual analysis grounded in evidence."
        },
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: false,
          scenario: "A political cartoon shows a tiny shopper carrying a giant grocery bag labeled '2025 Prices' while a huge billboard above says 'Record Corporate Profits.' Your classmate jumps straight to saying 'The artist hates grocery stores.'",
          q: "Which OPTIC move gives a more accurate, evidence-backed Conclusion?",
          choices: [
            "Connect the tiny shopper and giant billboard to argue the artist critiques unequal economic burdens.",
            "Ignore the labels on the bag and billboard and focus only on the shopper's shoes.",
            "Assume the cartoon is an advertisement encouraging families to buy larger grocery bags.",
            "State that political cartoons never express an opinion about prices or business profits."
          ],
          answer: 0,
          hint: "Use Interrelationships (scale contrast) plus exact labels to state the creator's specific message.",
          explain: "Reading scale contrast alongside the exact labels prevents snap guesses and reveals the artist's real critique."
        }
      ]
    },
    {
      id: "g6-r-maps-bias",
      gradeGroup: "6",
      domain: "reading",
      ssDomain: "geography",
      constellationId: "c6-visual-navigator",
      tag: "Spatial Literacy",
      title: "Reading Maps & Spatial Bias",
      summary: "Check scale, legend, orientation, and projection distortion before drawing geographic conclusions.",
      steps: [
        "Inspect TODALS basics first: Title, Orientation (compass), Date, Author, Legend (key), and Scale bar.",
        "Spot projection distortion: Flattening a 3D globe onto 2D paper always distorts size, shape, or distance—Mercator preserves angles for sailing but vastly inflates Greenland and Europe near the poles.",
        "Compare with equal-area projections (like Gall-Peters or Equal Earth) and ask what the mapmaker chose to center, color, or omit."
      ],
      template: "Because this map uses a [projection/legend choice], it emphasizes [feature] while distorting or omitting [feature].",
      example: "On a Mercator map, Greenland looks as large as Africa, even though Africa is actually about 14 times larger in land area.",
      tip: "Every map is a selective model—always check the projection name and legend scale before comparing sizes.",
      reaction: "{pet} checked the compass rose and caught that Mercator size distortion right away!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "geography",
          criticalThinking: true,
          q: "Why does Greenland look nearly as big as Africa on a standard Mercator classroom map, even though Africa is 14 times larger?",
          choices: [
            "Mercator preserves compass angles for ocean navigation by stretching land areas near the poles.",
            "Cartographers measured Greenland during winter when sea ice extended its official borders.",
            "Africa sits closer to the South Pole where flat projections shrink tropical landmasses.",
            "Satellite cameras capture northern continents from a closer orbit than equatorial regions."
          ],
          answer: 0,
          hint: "Remember the trade-off of flattening a sphere: preserving angles for ships stretches polar land size.",
          explain: "Mercator keeps compass directions accurate for sailing, which dramatically exaggerates high-latitude land sizes."
        },
        {
          type: "scenario-choice",
          ssDomain: "geography",
          criticalThinking: true,
          scenario: "You are designing a report comparing forest area in Brazil, Canada, and the Democratic Republic of the Congo. Two teammates debate whether to use a Mercator map or an Equal Earth projection.",
          q: "Which map choice prevents spatial distortion in your forest-area comparison?",
          choices: [
            "Choose an Equal Earth projection so countries' true land areas stay visually proportional.",
            "Choose a Mercator map because straight compass lines make forest borders look sharper.",
            "Remove the scale bar and legend so viewers focus only on the green shading.",
            "Use a local street map projection because flat grids eliminate all global distortion."
          ],
          answer: 0,
          hint: "When comparing true area or size across latitudes, you need an equal-area projection.",
          explain: "Equal-area projections preserve proportional land sizes so readers can compare tropical and northern regions fairly."
        },
        {
          type: "tap-the-error",
          ssDomain: "geography",
          criticalThinking: true,
          q: "Tap the part of this student's map analysis that makes a spatial-bias error.",
          segments: [
            "The map's legend",
            "uses dark red for high rainfall,",
            "and since Greenland looks wider than India on this Mercator map,",
            "Greenland must have far more usable farmland."
          ],
          errorIndex: 2,
          hint: "Look for where the student treats Mercator polar stretching as real-world size.",
          explain: "You cannot compare true land sizes visually on a Mercator map because polar regions are heavily stretched."
        }
      ]
    },
    {
      id: "g6-r-charts-timelines",
      gradeGroup: "6",
      domain: "reading",
      ssDomain: "economics",
      constellationId: "c6-visual-navigator",
      tag: "Data Reading",
      title: "Decoding Charts, Timelines & Infographics",
      summary: "Read titles, axis baselines, intervals, and units carefully so misleading graphics never fool you.",
      steps: [
        "Read the title, x-axis, y-axis, and units BEFORE looking at the tallest bar or steepest line.",
        "Audit the y-axis baseline and intervals: Does the vertical axis start at zero, or is it truncated to make a tiny change look huge?",
        "On timelines, check spacing and BCE/CE labels (remember BCE counts down toward 1 BCE, then CE counts up) and note whether intervals are evenly scaled."
      ],
      template: "From [start date] to [end date], [metric] rose/fell by [exact unit], though the [axis/scale detail] affects how steep it appears.",
      example: "A town budget bar chart starting its y-axis at $95,000 makes a 3% increase look like spending tripled overnight.",
      tip: "Always check the bottom number on the y-axis—if it isn't 0, calculate the real percentage change yourself!",
      reaction: "{pet} spotted that truncated y-axis immediately—data can't trick you!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "A local flyer shows a bar chart where town library spending jumps from $100,000 to $104,000, yet the second bar looks five times taller than the first. Looking closely, you see the y-axis starts at $99,000.",
          q: "What is the most accurate conclusion about this infographic?",
          choices: [
            "The truncated y-axis exaggerates a modest 4% budget increase to look dramatic.",
            "The library actually quintupled its annual budget compared to the previous fiscal year.",
            "Bar charts should never display dollar values larger than one thousand dollars.",
            "The x-axis must be missing dates because budget charts always require line graphs."
          ],
          answer: 0,
          hint: "Compare the actual dollar numbers ($100k to $104k) against how tall the cropped bars look.",
          explain: "Starting a bar chart y-axis above zero visually exaggerates small changes; checking the actual numbers reveals a 4% rise."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "On a world history timeline, how many years separate an event in 300 BCE from an event in 100 BCE?",
          choices: [
            "200 years, because BCE dates count downward toward 1 BCE as time moves forward.",
            "400 years, because historians always add two BCE years together to find duration.",
            "200 years, with 100 BCE occurring earlier in history than 300 BCE.",
            "100 years, because ancient timelines skip every second century by standard convention."
          ],
          answer: 0,
          hint: "Picture BCE years like negative numbers moving right toward zero—300 BCE happened before 100 BCE.",
          explain: "BCE counts down as time moves forward, so 300 BCE to 100 BCE spans 200 years forward in time."
        },
        {
          type: "tap-the-error",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Tap the part of this student's chart reading that misreads the data.",
          segments: [
            "Between 2015 and 2020,",
            "Vermont maple syrup output rose from 1.4 to 2.2 million gallons,",
            "so because the line rises sharply on a 1.3–2.3 axis,",
            "output must have increased by more than 400 percent."
          ],
          errorIndex: 3,
          hint: "Check whether going from 1.4 to 2.2 million gallons is really a 400% jump or closer to 57%.",
          explain: "Going from 1.4 to 2.2 is roughly a 57% rise; the steep slope was caused by a zoomed-in y-axis, not a 400% leap."
        }
      ]
    },

    /* ===================== WRITING (6) ===================== */
    {
      id: "g6-w-race",
      gradeGroup: "6",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c6-evidence-builder",
      tag: "RACE Formula",
      title: "RACE Short-Response Formula",
      summary: "Build complete, evidence-backed reading and social studies responses every time.",
      steps: [
        "R — Restate: Turn the prompt question into the opening of your first sentence.",
        "A — Answer: Directly answer EVERY part of the prompt in plain language.",
        "C — Cite: Include a specific quote or fact from the text ('According to...').",
        "E — Explain: Write 2+ sentences showing HOW your evidence proves your answer."
      ],
      template: "[R+A] [Restated prompt + direct answer]. [C] According to [Source], \"[short proof].\" [E] This demonstrates that [explanation].",
      example: "Early cities formed near rivers because waterways gave fertile soil and easy trade. According to the Mesopotamia reading, river silt 'doubled grain harvests.' This surplus let residents specialize as builders, artisans, and leaders.",
      tip: "Make your 'E' (Explain) LONGER than your 'C' (Cite)—quotes never speak for themselves.",
      reaction: "{pet} cheered for that RACE response—your Explanation really carried the proof!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "history",
          criticalThinking: false,
          q: "Prompt: 'Why did early Mesopotamian cities form near rivers?' Fix this incomplete RACE draft that stops after the quote.",
          flawed: "Because of rivers. \"River silt doubled grain harvests.\"",
          choices: [
            "Early Mesopotamian cities formed near rivers for fertile soil; as the text notes, silt 'doubled grain harvests,' letting large populations settle.",
            "The text mentions Mesopotamia and rivers in paragraph two, where it also talks about irrigation canals and clay tablets.",
            "\"River silt doubled grain harvests,\" which is a very interesting quote from the Mesopotamia reading we studied in class today.",
            "Early cities formed near rivers, and ancient farmers also grew barley, raised sheep, and traded timber with nearby mountains."
          ],
          answer: 0,
          hint: "Look for the version that Restates, Answers directly, Cites concisely, AND Explains how the proof connects.",
          explain: "Complete RACE responses weave R+A, a crisp citation, and clear explanation showing why the proof matters."
        },
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Match each sentence from a student's response on school solar panels to its RACE step.",
          categories: ["R+A (Restate/Answer)", "C (Cite)", "E (Explain)"],
          items: [
            { text: "Solar panels help schools save money while cutting carbon emissions.", category: "R+A (Restate/Answer)" },
            { text: "According to the district report, rooftop arrays cut electric bills by 32%.", category: "C (Cite)" },
            { text: "Those utility savings free up funds for science labs and field trips.", category: "E (Explain)" }
          ],
          hint: "R+A states the core answer, C brings in the source fact, and E unpacks what that fact causes or proves.",
          explain: "Knowing each RACE part's exact job ensures you never drop a quote without explaining it."
        },
        {
          type: "mcq",
          ssDomain: "geography",
          criticalThinking: false,
          q: "Why should the 'E' (Explain) portion of a RACE response usually be longer than the 'C' (Cite) portion?",
          choices: [
            "Your own reasoning must connect the text evidence directly back to your prompt answer.",
            "Short citations earn lower grades unless you paraphrase the entire article twice.",
            "Readers prefer skipping quotes completely whenever a paragraph has more than three sentences.",
            "Explaining first removes the need to restate the original prompt in sentence one."
          ],
          answer: 0,
          hint: "Think about whose analytical voice proves the point—the quoted text alone, or your reasoning about it?",
          explain: "Evidence only becomes persuasive when your explanation unpacks HOW and WHY it supports your answer."
        }
      ]
    },
    {
      id: "g6-w-cer",
      gradeGroup: "6",
      domain: "writing",
      ssDomain: "economics",
      constellationId: "c6-evidence-builder",
      tag: "CER Writing",
      title: "CER Paragraphs (Claim–Evidence–Reasoning)",
      summary: "Write clear, persuasive proof paragraphs across Social Studies, ELA, and Science.",
      steps: [
        "C — Claim: Make one clear, debatable assertion answering the prompt (skip 'I think').",
        "E — Evidence: Provide concrete proof—a quote, historical fact, or economic data point.",
        "R — Reasoning: Build the logical bridge explaining HOW and WHY your evidence proves your claim."
      ],
      template: "Claim: [Assertion]. Evidence: For example, [specific proof]. Reasoning: This proves [claim] because [cause/logic link].",
      example: "Claim: Trans-Saharan trade fueled Mali's scholarship. Evidence: Gold and salt tariffs funded Timbuktu's Sankore University and vast manuscript libraries. Reasoning: Steady trade revenue paid for scholars, paper, and books.",
      tip: "Never stop at 'This proves my claim'—spell out the exact cause-and-effect bridge!",
      reaction: "{pet} loved that Reasoning bridge—your CER logic is rock-solid!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Assign each sentence about West African trade in Mali to Claim, Evidence, or Reasoning.",
          categories: ["Claim", "Evidence", "Reasoning"],
          items: [
            { text: "Salt and gold trade directly powered Timbuktu's rise as a center of learning.", category: "Claim" },
            { text: "Royal tariffs on caravan routes funded Sankore schools and over 100,000 manuscripts.", category: "Evidence" },
            { text: "Reliable tax income allowed Mali to attract scholars and import rare paper.", category: "Reasoning" }
          ],
          hint: "Claim = overall argument; Evidence = concrete fact/number; Reasoning = how/why the fact proves the claim.",
          explain: "CER works best when Reasoning explains the mechanism connecting concrete Evidence to your Claim."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: false,
          q: "A student wrote weak Reasoning after citing a fact about public transit. Pick the strongest Reasoning fix.",
          flawed: "Claim: Free buses help commuters. Evidence: Ridership grew 28% after fares ended. Reasoning: This proves my claim is right.",
          choices: [
            "Removing ticket costs lowered a daily barrier, encouraging more residents to ride buses to work.",
            "This statistic shows that the town owns forty-two buses that run on six downtown routes.",
            "Therefore, everyone in the city clearly agrees that free buses are the best possible policy.",
            "As you can see from the 28% number, my evidence matches the exact claim I wrote."
          ],
          answer: 0,
          hint: "Avoid circular restatements ('proves my claim') or unrelated facts; explain WHY removing fares increased ridership.",
          explain: "Strong reasoning spells out the cause-and-effect link—why eliminating ticket costs drove higher ridership."
        },
        {
          type: "tap-the-error",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Tap the part of this CER paragraph that weakens the formal Claim.",
          segments: [
            "I kinda think that",
            "local farmers' markets strengthen rural economies.",
            "Surveys show 80% of market dollars stay inside the county,",
            "which helps nearby growers hire seasonal workers."
          ],
          errorIndex: 0,
          hint: "Spot the informal filler phrase that undermines a confident, objective Claim.",
          explain: "Dropping 'I kinda think that' makes your claim direct, confident, and ready for evidence."
        }
      ]
    },
    {
      id: "g6-w-summary",
      gradeGroup: "6",
      domain: "writing",
      ssDomain: "geography",
      constellationId: "c6-clear-communicator",
      tag: "Summarizing",
      title: "How to Summarize Text Accurately & Concisely",
      summary: "Distill an article or chapter into its core ideas in your own words without personal opinions.",
      steps: [
        "Open with the title, author, and central main idea in sentence one.",
        "Use SWBST (Somebody · Wanted · But · So · Then) for narratives, or one key point per section for articles.",
        "Leave out tiny side details, long quotes, and personal reactions ('I liked this').",
        "Keep your summary brief—roughly 15–25% of the original length in your own phrasing."
      ],
      template: "In [Title], [Author] explains that [central idea]. First, [key point 1]. Next, [key point 2]. Finally, [outcome].",
      example: "In *Silent Spring*, Rachel Carson documents how unregulated pesticides harmed ecosystems and urges stronger environmental safeguards.",
      tip: "Summary answers 'What did the text say?'—save personal judgments for analysis or opinion pieces.",
      reaction: "{pet} admired how concise and objective your summary was—zero fluff!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "geography",
          criticalThinking: false,
          q: "Fix this biased, opinion-heavy summary of an article on beaver dams restoring wetlands.",
          flawed: "This awesome article proves beavers are the cutest engineers ever, and I really loved the part about pond frogs.",
          choices: [
            "In 'Wetland Builders,' Dr. Ortiz explains how beaver dams slow floodwaters and restore habitats for amphibians.",
            "Beavers have orange front teeth that never stop growing, and they build wooden lodges out of birch branches.",
            "In 'Wetland Builders,' Dr. Ortiz writes an inspiring piece that every student should enjoy reading this week.",
            "Beavers cut down trees near Vermont streams, which sometimes floods nearby driveways and frustrates local road crews."
          ],
          answer: 0,
          hint: "Pick the sentence that names the source, captures the central idea objectively, and drops personal reactions.",
          explain: "Objective summaries attribute the source and report core ideas accurately without injecting personal praise."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: false,
          q: "Tap the part of this summary that breaks the objective-summary rule.",
          segments: [
            "In 'Crossing the Alps,' historian Marcus Lin",
            "explains how Hannibal moved troops and supplies through mountain passes.",
            "Honestly, I found the march super boring to read about,",
            "yet it surprised Roman generals by opening a northern front."
          ],
          errorIndex: 2,
          hint: "Look for where personal opinion sneaks into an objective text summary.",
          explain: "Summaries report what the author presented without adding personal opinions like 'super boring.'"
        },
        {
          type: "mcq",
          ssDomain: "civics",
          criticalThinking: false,
          q: "When summarizing a 4-page article on Vermont's bottle-redemption law, which strategy works best?",
          choices: [
            "Combine the article's main idea with one concise point from each major section in your own words.",
            "Copy the opening sentence of every paragraph so your summary stays 100% faithful to the wording.",
            "Include every dollar figure and side anecdote so readers never need to open the original text.",
            "Share your own stance on whether deposit fees should double before explaining the article's content."
          ],
          answer: 0,
          hint: "A good summary is short, objective, and captures the main structure in your own phrasing.",
          explain: "Distilling one core idea per major section in your own words keeps a summary brief, accurate, and balanced."
        }
      ]
    },
    {
      id: "g6-w-chicago-basics",
      gradeGroup: "6",
      domain: "writing",
      ssDomain: "history",
      constellationId: "c6-evidence-builder",
      tag: "Chicago Format",
      title: "VCS Chicago Format I: Google Docs Footnotes",
      summary: "Insert clean, automatic Chicago footnotes right after ending punctuation in Google Docs.",
      steps: [
        "Cite every quote, specific fact/stat, image, or borrowed idea that is not common knowledge.",
        "Place your cursor right AFTER the period or closing quote at the end of the sentence, then click Insert → Footnote (Ctrl+Alt+F / Cmd+Option+F).",
        "Never type superscript numbers by hand—Google Docs auto-numbers and updates them if you move paragraphs.",
        "VCS Rule: On shorter assignments, if every consulted source appears in a footnote, you do not need a Bibliography unless requested."
      ],
      template: "Borrowed fact or quote ends with a period.¹  ← Superscript sits AFTER punctuation.",
      example: "Correct: Cahokia reached roughly 20,000 residents by 1150 CE.¹  |  Incorrect: ...by 1150 CE¹.",
      tip: "Never trust 'EasyBib' blindly—and remember Google's built-in citation tool does not format Chicago footnotes.",
      reaction: "{pet} checked your superscript placement—right after the period, textbook Chicago Style!",
      quizzes: [
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: false,
          q: "Tap the part of this sentence that violates VCS Chicago footnote punctuation rules.",
          segments: [
            "The ancient city of Cahokia",
            "grew into a major trade hub by 1150 CE",
            "¹",
            "."
          ],
          errorIndex: 2,
          hint: "Look closely at whether the footnote number sits BEFORE or AFTER the ending period.",
          explain: "In Chicago Style, the superscript footnote number always sits AFTER the period (or closing quote), never before it."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: false,
          q: "A student cited a quote from the Vermont Constitution incorrectly. Pick the proper Chicago footnote placement.",
          flawed: "Vermont's 1777 constitution was the first state charter to ban adult slavery¹.",
          choices: [
            "Vermont's 1777 constitution was the first state charter to ban adult slavery.¹",
            "Vermont's 1777¹ constitution was the first state charter to ban adult slavery.",
            "Vermont's 1777 constitution was the first state charter to ban adult slavery (1).",
            "¹Vermont's 1777 constitution was the first state charter to ban adult slavery."
          ],
          answer: 0,
          hint: "Check where the superscript sits relative to the final period and avoid parenthetical numbers.",
          explain: "Chicago footnotes place an auto-generated superscript immediately after the sentence's closing punctuation."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "Why should you always use Google Docs 'Insert → Footnote' instead of typing superscript numbers manually?",
          choices: [
            "Google Docs automatically renumbers and links every footnote if you edit or reorder paragraphs.",
            "Manual superscript numbers are too large to fit inside standard one-inch paper margins.",
            "Insert → Footnote automatically writes the author's name, publisher, and page number for you.",
            "Typing numbers by hand prevents Google Docs from saving your document to Google Drive."
          ],
          answer: 0,
          hint: "Think about what happens to footnote #2 if you later add a new source in paragraph one.",
          explain: "Auto-footnotes stay synced to their matching lines and renumber automatically when you revise."
        }
      ]
    },
    {
      id: "g6-w-fact-opinion-claim",
      gradeGroup: "6",
      domain: "writing",
      ssDomain: "civics",
      constellationId: "c6-clear-communicator",
      tag: "Argument Foundations",
      title: "Fact vs. Opinion vs. Civics Claim",
      summary: "Distinguish verifiable facts and personal tastes from evidence-backed civic claims.",
      steps: [
        "Fact: A statement anyone can verify as true or false using reliable records, measurements, or data.",
        "Personal Opinion: A preference or feeling ('Winter is the best season') that cannot be proven right or wrong.",
        "Civics Claim: A debatable, evidence-supported stance on a public rule, policy, or responsibility ('Our town should add crosswalk beacons near the middle school because evening traffic rose 22%')."
      ],
      template: "Fact = verifiable data · Opinion = personal taste · Civics Claim = debatable public stance + evidence-based reason.",
      example: "Fact: Burlington has 12 miles of bike path. Opinion: Biking is fun. Civics Claim: Expanding protected bike lanes lowers commuter injury rates and cuts car traffic.",
      tip: "If someone can reply 'Well, that's just your taste,' upgrade your opinion into a Civics Claim by adding public impact and evidence!",
      reaction: "{pet} noticed you turned a personal taste into a real evidence-backed Civics Claim!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Sort each statement about community parks into Fact, Personal Opinion, or Civics Claim.",
          categories: ["Fact", "Personal Opinion", "Civics Claim"],
          items: [
            { text: "Three town parks close their drinking fountains from November through April.", category: "Fact" },
            { text: "Picnic tables painted forest green look much nicer than gray metal benches.", category: "Personal Opinion" },
            { text: "The town should install year-round water stations because winter trail use doubled.", category: "Civics Claim" }
          ],
          hint: "Facts can be checked directly, Opinions reflect taste, and Civics Claims argue for a public choice with reasons.",
          explain: "Separating verifiable facts, tastes, and debatable civic claims makes public writing far more persuasive."
        },
        {
          type: "spot-the-fix",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Upgrade this personal opinion into an evidence-ready Civics Claim for a school board letter.",
          flawed: "School lunches would be way cooler if we got extra time because rushing stinks.",
          choices: [
            "Extending lunch by ten minutes would reduce food waste and improve afternoon classroom focus.",
            "Lunch currently lasts twenty-five minutes from 11:45 a.m. until 12:10 p.m. on weekdays.",
            "Almost every sixth grader agrees that cafeteria pasta tastes better than cold sandwiches.",
            "Students really dislike waiting in line when everyone walks into the cafeteria together."
          ],
          answer: 0,
          hint: "Pick the debatable policy proposal backed by measurable community outcomes—not a bare schedule fact or feeling.",
          explain: "A strong civics claim proposes a clear action and links it to testable, shared community benefits."
        },
        {
          type: "mcq",
          ssDomain: "economics",
          criticalThinking: false,
          q: "What makes a Civics Claim different from both an undisputed Fact and a Personal Opinion?",
          choices: [
            "It takes a debatable public position that can be tested and defended with shared evidence.",
            "It uses stronger exclamation marks so readers understand how deeply the writer cares.",
            "It avoids using any statistics or dates so the argument feels accessible to every voter.",
            "It states something everyone already agrees on so nobody can raise a counterargument."
          ],
          answer: 0,
          hint: "Think about what separates a policy debate from a dictionary lookup or a favorite ice cream flavor.",
          explain: "Civics claims are arguable positions on shared decisions that rely on verifiable proof rather than mere taste."
        }
      ]
    },
    {
      id: "g6-w-topic-concluding",
      gradeGroup: "6",
      domain: "writing",
      ssDomain: "geography",
      constellationId: "c6-clear-communicator",
      tag: "Paragraph Structure",
      title: "Strong Topic & Concluding Sentences",
      summary: "Frame every paragraph with a clear roadmap opener and a synthesis closer—never 'That is why.'",
      steps: [
        "Topic Sentence (Opener): Name the paragraph's single focused claim in one crisp sentence—avoid starting with a tiny detail or quote.",
        "Alignment Audit: Check that EVERY fact in the middle directly supports that opening promise.",
        "Concluding Sentence (Closer): Zoom out to state the larger significance or bridge smoothly to the next idea—never write 'In conclusion, that is why I wrote about X.'"
      ],
      template: "Topic: [Focused claim for this paragraph]. ... Closer: Ultimately, [pattern shown] reveals [bigger significance].",
      example: "Topic: Mountain geography shaped how ancient Greek city-states governed independently. ... Closer: Because rugged ridges separated valleys, local citizens built distinct political identities rather than one single empire.",
      tip: "Read ONLY your topic sentence and concluding sentence back-to-back—they should bookend one tight idea!",
      reaction: "{pet} loved those crisp paragraph bookends—no awkward 'That is why' endings!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "geography",
          criticalThinking: false,
          q: "A student opened a paragraph about how the Green Mountains affect Vermont travel with a tiny fact. Pick the best Topic Sentence.",
          flawed: "Route 108 through Smugglers' Notch closes every winter because snow piles up on the narrow curves.",
          choices: [
            "Vermont's Green Mountain spine shapes transportation by channeling roads through steep seasonal gaps.",
            "I am going to write this paragraph about Vermont mountains and several winding winter roads.",
            "Smugglers' Notch has large boulders beside the pavement that slow down large delivery trucks.",
            "In 1922, state crews widened several mountain passes to help early automobiles cross east to west."
          ],
          answer: 0,
          hint: "Choose a claim broad enough to cover the whole paragraph without announcing 'I am going to write about.'",
          explain: "Strong topic sentences preview the paragraph's controlling idea so specific examples like Route 108 fit underneath."
        },
        {
          type: "spot-the-fix",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Replace this clunky concluding sentence at the end of a paragraph on how canal locks sped up Lake Champlain lumber trade.",
          flawed: "So that is all I know about the Champlain Canal and why boats liked using it.",
          choices: [
            "By slashing shipping times to New York, the canal turned Vermont forests into a regional trade engine.",
            "The Champlain Canal officially opened in 1823 and ran sixty miles south toward the Hudson River.",
            "In conclusion, canals are neat historical inventions that I enjoyed studying for this assignment.",
            "Next, I will write a different paragraph about railroads that came later in the nineteenth century."
          ],
          answer: 0,
          hint: "A great closer synthesizes the economic 'So what?' instead of announcing 'that is all I know' or adding a stray date.",
          explain: "Closing with the broader consequence ties your paragraph's evidence directly back to the bigger historical takeaway."
        },
        {
          type: "tap-the-error",
          ssDomain: "geography",
          criticalThinking: false,
          q: "Tap the sentence that breaks paragraph unity because it drifts off the Topic Sentence.",
          segments: [
            "Coastal trade ports thrived in ancient Phoenicia because cedar forests supplied sturdy ships.",
            "Sailors carried purple dye and glassware across the Mediterranean basin.",
            "Cedar trees also smell pleasant inside modern wooden storage closets.",
            "This sea network linked distant markets and spread the Phoenician alphabet."
          ],
          errorIndex: 2,
          hint: "Spot the off-topic trivia sentence that does not support the paragraph's historical trade claim.",
          explain: "Every middle sentence should serve the Topic Sentence; modern closet trivia breaks focus and should be cut."
        }
      ]
    },

    /* ===================== THINKING (6) ===================== */
    {
      id: "g6-t-chunking",
      gradeGroup: "6",
      domain: "thinking",
      ssDomain: "civics",
      constellationId: "c6-civic-organizer",
      tag: "Exec Functioning",
      title: "Task Chunking & The 5-Minute Launch",
      summary: "Beat overwhelm by breaking big projects into small, concrete micro-actions.",
      steps: [
        "Replace vague tasks ('Do Civics Project') with 10-minute physical steps: (1) Create & name doc → (2) Gather 3 facts → (3) Draft 1 claim.",
        "Use the 5-Minute Launch: promise yourself just 5 focused minutes on Step 1—starting breaks friction.",
        "Check off each completed micro-step so your progress stays visible."
      ],
      template: "Big Project → Micro-Step 1 (5 min) → Micro-Step 2 (10 min) → Micro-Step 3 (10 min) → Quick break.",
      example: "Instead of 'Study for Civics Quiz': '1. Quiz 6 terms aloud (5m). 2. Sketch the 3 branches from memory (5m).'",
      tip: "Write an 'ugly first draft'—you can always revise messy words, but you cannot revise a blank screen.",
      reaction: "{pet} is cheering—shrinking giant projects into 5-minute launches stops stress cold!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: false,
          scenario: "Noah has a three-paragraph Civics Report due Friday, stares at a blank document for twenty minutes, and feels stuck. He wants a concrete plan for tonight's 25-minute homework block.",
          q: "Which chunked plan best uses the 5-Minute Launch?",
          choices: [
            "Spend 5 minutes titling the doc and listing 3 facts, then 10 minutes drafting Paragraph 1.",
            "Wait until Thursday evening so deadline urgency forces him to finish the whole essay at once.",
            "Write 'Finish entire Civics Report' at the top of a sticky note and reread the rubric.",
            "Spend 25 minutes picking custom fonts and cover borders before looking at any research notes."
          ],
          answer: 0,
          hint: "Pick the concrete, low-friction first action that gets real words onto the page immediately.",
          explain: "Small, observable micro-steps remove blank-page paralysis and turn five minutes of action into steady momentum."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "Why does the 5-Minute Launch work so effectively against procrastination?",
          choices: [
            "Lowering the starting barrier gets your brain past initial resistance so momentum takes over.",
            "Five minutes is usually enough time to finish researching and citing a full history paper.",
            "Stopping strictly after five minutes prevents you from ever needing to check your rubric.",
            "It lets you skip outlining completely and copy sentences straight from class slides."
          ],
          answer: 0,
          hint: "Think about what part of a big task feels hardest psychologically: minute one or minute ten?",
          explain: "Getting started creates the biggest mental friction; committing to 5 tiny minutes unlocks focus."
        },
        {
          type: "spot-the-fix",
          ssDomain: "geography",
          criticalThinking: false,
          q: "A student wrote a vague planner entry for a Geography Map Poster. Pick the best chunked version.",
          flawed: "Tonight: Work on South America map project.",
          choices: [
            "Tonight: Label 6 capitals (10m) → Shade Andes & Amazon basin (10m) → Add scale bar (5m).",
            "Tonight: Do as much of the South America project as possible until bedtime feels close.",
            "Tonight: Think carefully about South America and remember to bring colored pencils tomorrow.",
            "Tonight: Make the whole poster look super neat and double-check all spelling at the end."
          ],
          answer: 0,
          hint: "Strong chunks specify exact observable actions and realistic mini-timers.",
          explain: "Specific physical actions with short time estimates make it obvious where to start and when you are done."
        }
      ]
    },
    {
      id: "g6-t-drive-org",
      gradeGroup: "6",
      domain: "thinking",
      ssDomain: "history",
      constellationId: "c6-civic-organizer",
      tag: "Exec Functioning",
      title: "Google Drive, Binder & File-Naming Organization",
      summary: "Use clean folders and consistent filenames so you can find any draft in two seconds.",
      steps: [
        "Create one school-year folder in Google Drive, then one subfolder inside it for every class.",
        "Name every doc BEFORE typing paragraph one: Class_Topic_YourName (e.g., 6SS_CivicsProfile_Sam).",
        "Run a 3-minute Friday Reset: file stray handouts, clear backpack clutter, and star next week's active docs."
      ],
      template: "Folder: 2026-27 → [Class] → [Unit]  |  Doc Name: 6SS_[Topic]_[YourName]",
      example: "6SS_VermontHistoryDay_Jordan pops up instantly in search, while 'Untitled document (12)' wastes class time.",
      tip: "Never leave a single 'Untitled document' in Drive—naming it takes 4 seconds and saves 10 minutes later.",
      reaction: "{pet} tidied up its virtual desk—zero 'Untitled documents' on your watch!",
      quizzes: [
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "Which Google Doc filename follows the VCS organization habit so both you and your teacher can locate it instantly?",
          choices: [
            "6SS_OralHistoryNotes_Maya (Class + Topic + Name)",
            "SocialStudies_DraftFinal_VersionTwo (No Class or Name)",
            "Untitled_Document_14 (Default Blank Drive Name)",
            "Homework_For_FridayClass (Missing Topic and Name)"
          ],
          answer: 0,
          hint: "Check for the three key pieces: Class code, specific Topic, and Your Name.",
          explain: "Using Class_Topic_YourName makes every draft searchable in two seconds for both student and teacher."
        },
        {
          type: "scenario-choice",
          ssDomain: "civics",
          criticalThinking: false,
          scenario: "Every Monday morning, Sam spends five minutes digging through 40 loose files in Google Drive to find last week's Civics notes. Sam wants one quick weekly routine to fix this permanently.",
          q: "Which habit directly prevents loose digital clutter week after week?",
          choices: [
            "Do a 3-minute Friday Reset moving loose docs into class folders and starring Monday's files.",
            "Delete all documents older than three days so the main Drive screen always looks empty.",
            "Keep every school assignment inside one giant shared document for the entire school year.",
            "Email every new assignment link to yourself instead of creating organized class folders."
          ],
          answer: 0,
          hint: "Pick the sustainable weekly maintenance habit built into the skill steps.",
          explain: "A brief Friday Reset keeps folders clean and puts Monday's active work right at your fingertips."
        },
        {
          type: "tap-the-error",
          ssDomain: "history",
          criticalThinking: false,
          q: "Tap the step in this student's workflow that causes lost drafts right before class.",
          segments: [
            "Open the 2026-27 folder,",
            "click into the 6SS History subfolder,",
            "start drafting inside 'Untitled document' to name it later,",
            "and star the rubric for quick reference."
          ],
          errorIndex: 2,
          hint: "Spot the habit that leaves dozens of identical unnamed files scattered across Drive.",
          explain: "Always name your document with Class_Topic_YourName BEFORE typing paragraph one."
        }
      ]
    },
    {
      id: "g6-t-stw",
      gradeGroup: "6",
      domain: "thinking",
      ssDomain: "geography",
      constellationId: "c6-curious-inquirer",
      tag: "Thinking Routine",
      title: "See – Think – Wonder (Observation to Inquiry)",
      summary: "Slow down on photos, artifacts, and maps so you catch clues others rush past.",
      steps: [
        "SEE: List 5+ purely observable details (shapes, tools, words, clothes, landscape) WITHOUT guessing yet.",
        "THINK: Form tentative interpretations backed by what you saw ('Because I see X, I think...').",
        "WONDER: Ask 2–3 genuine, open questions you would need more evidence to answer."
      ],
      template: "I SEE [concrete detail]... That makes me THINK [inference]... Now I WONDER [open question]...",
      example: "1930s Dust Bowl photo: SEE = cracked soil, cloth masks. THINK = dust storms threatened lungs and harvests. WONDER = How did towns keep drinking water clean?",
      tip: "Spend extra time in SEE—sharp observations automatically unlock smarter THINK and WONDER ideas.",
      reaction: "{pet} paused and looked closer too—great observation beats fast guessing every time!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "geography",
          criticalThinking: false,
          q: "Sort each student note on a 1927 Vermont flood photograph into SEE, THINK, or WONDER.",
          categories: ["SEE (Observation)", "THINK (Inference)", "WONDER (Question)"],
          items: [
            { text: "Wooden bridge planks sit twisted beside muddy water reaching porch steps.", category: "SEE (Observation)" },
            { text: "Fast floodwaters probably cut off wagon and car travel between nearby towns.", category: "THINK (Inference)" },
            { text: "How long did it take communities to rebuild roads and food supplies?", category: "WONDER (Question)" }
          ],
          hint: "SEE is strictly visible with your eyes; THINK infers meaning; WONDER asks what you still want to investigate.",
          explain: "Keeping observation separate from interpretation stops snap assumptions and leads to deeper historical questions."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "While looking at an ancient bronze coin, which statement belongs strictly in the 'SEE' step?",
          choices: [
            "One side shows stamped wheat stalks and faded letters around a raised rim.",
            "This coin must have belonged to a wealthy merchant who feared local bandits.",
            "Why did the ruler put farm crops on currency instead of a royal palace?",
            "Trade probably slowed down right after this coin was minted during a drought."
          ],
          answer: 0,
          hint: "Eliminate guesses about motives or questions; pick what anyone looking at the photo can directly see.",
          explain: "The SEE step records concrete, observable physical clues before you jump to conclusions."
        },
        {
          type: "tap-the-error",
          ssDomain: "geography",
          criticalThinking: false,
          q: "Tap the note that sneaks an untested assumption into the 'SEE' column of a See–Think–Wonder chart.",
          segments: [
            "SEE: Rows of dark solar panels line a sloped pasture.",
            "SEE: Sheep graze between the metal support posts.",
            "SEE: The farmer obviously installed panels only because crops failed.",
            "WONDER: How do sheep help keep weeds trimmed around the wiring?"
          ],
          errorIndex: 2,
          hint: "You cannot physically see someone's private motive in a photograph.",
          explain: "Guessing why the farmer installed panels belongs in THINK or WONDER—not as a pure visual SEE observation."
        }
      ]
    },
    {
      id: "g6-t-costas",
      gradeGroup: "6",
      domain: "thinking",
      ssDomain: "civics",
      constellationId: "c6-curious-inquirer",
      tag: "Discussion Questions",
      title: "Costa's 3 Levels of Discussion Questions",
      summary: "Upgrade factual recall questions into open questions that spark lively class discussions.",
      steps: [
        "Level 1 (On the Page): Facts stated right in the text (Who, What, When). Useful for warm-ups, short answers.",
        "Level 2 (Between the Lines): Compare, analyze cause/effect, or infer motives (Why did..., How does X compare to Y?).",
        "Level 3 (Beyond the Page): Evaluate fairness, imagine 'What if...', or connect to today (Should..., To what extent...?).",
        "Bring at least ONE Level 2 and ONE Level 3 question to every class seminar."
      ],
      template: "L1: What happened...? → L2: Why/How does [X] affect...? → L3: Should / When is it fair to...?",
      example: "L1: What rule did the town pass? → L2: How did different groups react? → L3: When should a town limit individual choices to protect shared lakes?",
      tip: "If your question produces a 2-word answer and instant silence, level it up to Level 2 or 3!",
      reaction: "{pet} loved that Level 3 question—the whole circle would lean in to debate it!",
      quizzes: [
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Sort each question about a town bike-helmet ordinance into Costa's Level 1, Level 2, or Level 3.",
          categories: ["Level 1 (Recall)", "Level 2 (Analyze)", "Level 3 (Evaluate/Apply)"],
          items: [
            { text: "What year did the town selectboard approve the youth helmet rule?", category: "Level 1 (Recall)" },
            { text: "How did parents' safety concerns compare with local bike shop owners' views?", category: "Level 2 (Analyze)" },
            { text: "When should local laws require safety gear instead of leaving choices to families?", category: "Level 3 (Evaluate/Apply)" }
          ],
          hint: "L1 = right on the page; L2 = compare/analyze text evidence; L3 = judge values or apply beyond the text.",
          explain: "Level 2 and Level 3 questions invite evidence-backed reasoning instead of one-word recall."
        },
        {
          type: "spot-the-fix",
          ssDomain: "economics",
          criticalThinking: false,
          q: "Upgrade this Level 1 recall question into a strong Costa's Level 3 discussion question.",
          flawed: "How much does a reusable cafeteria tray cost the school district?",
          choices: [
            "How should schools balance higher upfront eco-friendly costs against long-term environmental benefits?",
            "What color are the reusable trays that the cafeteria staff washes every afternoon?",
            "Which Vermont company sold the school its first shipment of compostable paper trays?",
            "How many students buy hot lunch on Mondays compared to Fridays at our school?"
          ],
          answer: 0,
          hint: "Look for an open-ended values or policy trade-off question with no single lookup answer.",
          explain: "Level 3 questions invite classmates to weigh real economic and civic trade-offs using evidence."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: false,
          q: "Why do teachers ask you to bring Level 2 and Level 3 questions to a class discussion instead of only Level 1 questions?",
          choices: [
            "Open questions push classmates to compare evidence, infer causes, and debate big ideas.",
            "Level 1 questions are always factually incorrect and cannot be verified in the reading.",
            "Level 3 questions require zero preparation because you never need to cite the text.",
            "Asking Level 2 questions guarantees everyone in the circle will reach the exact same answer."
          ],
          answer: 0,
          hint: "Compare what happens in a seminar when someone asks 'What year?' versus 'Why did these groups clash?'",
          explain: "Level 2 and 3 questions sustain genuine inquiry by requiring comparison, reasoning, and text-backed debate."
        }
      ]
    },
    {
      id: "g6-t-oral-history",
      gradeGroup: "6",
      domain: "thinking",
      ssDomain: "history",
      constellationId: "c6-curious-inquirer",
      tag: "Vermont History Day",
      title: "Interviewing & Oral History Basics",
      summary: "Prepare respectful, open-ended questions to capture firsthand community memories accurately.",
      steps: [
        "Research background context first and get clear permission before recording or quoting your narrator.",
        "Ask open-ended story prompts ('What do you remember about...?', 'Can you walk me through...?') instead of yes/no or leading questions.",
        "Listen actively—leave 3 seconds of quiet after answers and ask gentle follow-ups ('How did neighbors react then?').",
        "Verify dates and spell names accurately afterward, remembering that memory captures personal perspective alongside facts."
      ],
      template: "Open prompt: 'Could you describe what a typical day felt like when [event]?' → Follow-up: 'What surprised you most about that?'",
      example: "Weak: 'Wasn't the 1998 Ice Storm terrifying?' → Strong: 'What do you remember most vividly about the week after the 1998 Ice Storm?'",
      tip: "Avoid leading questions that push a feeling ('Wasn't it awful?')—let the interviewee tell their authentic story!",
      reaction: "{pet} is ready with a notepad—your open-ended questions let real voices shine!",
      quizzes: [
        {
          type: "spot-the-fix",
          ssDomain: "history",
          criticalThinking: true,
          q: "A Vermont History Day student wrote a leading yes/no question for interviewing a retired dairy farmer. Pick the strongest oral-history revision.",
          flawed: "Wasn't it super sad when small Vermont dairy farms started closing in the 1980s?",
          choices: [
            "How did changes in milk prices during the 1980s affect your family's daily work and town?",
            "Did your farm own more than fifty Holstein cows during the winter of 1984?",
            "Don't you agree that big corporate supermarkets ruined traditional farming across New England?",
            "What exact year did the state government pass its first dairy price support program?"
          ],
          answer: 0,
          hint: "Pick the open-ended, neutral question that invites a detailed personal story rather than a yes/no or steered answer.",
          explain: "Neutral, open-ended questions invite authentic memories without steering the narrator toward a preset emotion."
        },
        {
          type: "scenario-choice",
          ssDomain: "history",
          criticalThinking: true,
          scenario: "During an oral history interview, your neighbor pauses after mentioning how townspeople shared generators during the 1998 Ice Storm. You have 8 more questions on your sheet.",
          q: "What is the strongest interviewing move in that moment?",
          choices: [
            "Wait a few seconds, then ask a follow-up about how neighbors organized sharing supplies.",
            "Jump immediately to question #4 so you finish every scripted prompt within five minutes.",
            "Tell the neighbor your textbook says something slightly different and correct their story.",
            "Stop taking notes because personal neighbor stories count less than official newspaper dates."
          ],
          answer: 0,
          hint: "Great oral historians listen closely and follow meaningful stories instead of rushing a checklist.",
          explain: "Active listening and thoughtful follow-ups uncover rich firsthand details that scripted checklists miss."
        },
        {
          type: "mcq",
          ssDomain: "history",
          criticalThinking: true,
          q: "How should a historian treat an oral history interview recorded 40 years after an event?",
          choices: [
            "Value its lived perspective and details while cross-checking exact dates with contemporary records.",
            "Treat every recalled date as 100% infallible because firsthand witnesses never misremember details.",
            "Discard the interview completely because memories shift over time and hold no historical value.",
            "Rewrite the narrator's quotes into formal textbook grammar so the story sounds more official."
          ],
          answer: 0,
          hint: "Think about both the unique strength of memory (lived experience) and the habit of corroboration.",
          explain: "Oral histories offer irreplaceable lived insight, and historians strengthen them by corroborating dates with contemporary sources."
        }
      ]
    },
    {
      id: "g6-t-stakeholders",
      gradeGroup: "6",
      domain: "thinking",
      ssDomain: "economics",
      constellationId: "c6-civic-organizer",
      tag: "Civic Inquiry",
      title: "Stakeholder Perspective-Taking in Local Decisions",
      summary: "Map who benefits, who pays, and what trade-offs exist before recommending a community solution.",
      steps: [
        "List 4+ affected stakeholders—including groups whose voices are easy to overlook (youth, renters, workers, wildlife/future residents).",
        "For each stakeholder, map their Needs, Concerns, and Potential Trade-Offs using specific evidence.",
        "Look for creative compromises or safeguards that address key concerns instead of treating the issue as 'good vs. bad.'"
      ],
      template: "From [Stakeholder]'s perspective, [proposal] offers [benefit] yet risks [cost/concern], so a fair plan should [safeguard].",
      example: "Converting a gravel lot into a downtown park helps families and walkers, worries shopkeepers about parking, and prompts a compromise with nearby shuttle/bike racks.",
      tip: "Never caricature a stakeholder you disagree with—describe their real economic or daily concern fairly.",
      reaction: "{pet} loved how fairly you mapped every stakeholder's real trade-offs!",
      quizzes: [
        {
          type: "scenario-choice",
          ssDomain: "economics",
          criticalThinking: true,
          scenario: "A Vermont town proposes turning a riverside parking lot into a flood-absorbing green park. Local parents love the safe playground, while two bakery owners worry winter customers will lose parking.",
          q: "Which response demonstrates strong Stakeholder Perspective-Taking?",
          choices: [
            "Weigh flood protection and recreation alongside business access, then explore nearby shared parking solutions.",
            "Dismiss the bakery owners' concerns completely because flood safety matters more than small shops.",
            "Cancel the park immediately so nobody in town ever has to experience any inconvenience.",
            "Survey only sixth-grade students because they will use the playground more than adult drivers."
          ],
          answer: 0,
          hint: "Fair civic analysis recognizes genuine competing needs and looks for evidence-based trade-offs or compromises.",
          explain: "Mapping both environmental benefits and small-business stakes leads to fairer, more durable civic solutions."
        },
        {
          type: "quick-sort",
          ssDomain: "civics",
          criticalThinking: false,
          q: "Match each concern about adding evening floodlights to a town soccer field to the stakeholder most likely raising it.",
          categories: ["Working Parents", "Adjacent Neighbors", "Town Budget Committee"],
          items: [
            { text: "Later practice hours let kids play after parents finish 5:00 p.m. shifts.", category: "Working Parents" },
            { text: "Bright glare and late traffic could disturb bedrooms and backyard wildlife.", category: "Adjacent Neighbors" },
            { text: "Wiring and electric bills must fit inside this year's tax cap.", category: "Town Budget Committee" }
          ],
          hint: "Connect each practical daily need or cost to the group experiencing it directly.",
          explain: "Identifying each stakeholder's specific stakes reveals practical fixes like shielded LED lights and 8:30 p.m. shutoffs."
        },
        {
          type: "mcq",
          ssDomain: "economics",
          criticalThinking: true,
          q: "Why should a civic stakeholder map deliberately include 'quiet' or less-visible groups (like renters, elders, or future residents)?",
          choices: [
            "Groups who cannot attend evening meetings still face real costs and benefits from local rules.",
            "Adding extra stakeholder names makes a graphic organizer look fuller during class presentations.",
            "Loud public commenters rarely care about practical costs like taxes, transit, or safety.",
            "Local town charters forbid selectboards from hearing testimony from business owners or homeowners."
          ],
          answer: 0,
          hint: "Think about whose daily life is affected even if they aren't in the room for a Tuesday night hearing.",
          explain: "Checking for overlooked stakeholders prevents blind spots and helps civic plans serve the whole community fairly."
        }
      ]
    }
  ]
};
