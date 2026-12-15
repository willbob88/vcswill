/* ==========================================================================
   VCS SOCIAL STUDIES & ELA SKILLS DIRECTORY — GRADES 6, 8, 9 & 11/12 ELECTIVE
   48 core skills (12 per grade area: 4 Reading, 4 Writing, 4 Thinking).
   Every skill includes a reading-verified Quick Check mini-quiz that must be
   answered correctly to earn Explorer XP and Pet Arena Star Coins.
   ========================================================================== */
window.VCS_SKILLS_DATA = (function () {
  "use strict";

  var GRADE_AREAS = [
    {
      id: "6",
      label: "Grade 6",
      shortLabel: "Grade 6",
      focus: "Core foundations: Main Idea, RACE & CER paragraphs, Chicago footnote basics, organization, and See–Think–Wonder."
    },
    {
      id: "8",
      label: "Grade 8",
      shortLabel: "Grade 8",
      focus: "Middle school inquiry: Author's Thesis, Historical Lens, 5-paragraph essays, comparative C-E-A-B-E-A-S, Chicago notes, Socratic seminars & core fallacies."
    },
    {
      id: "9",
      label: "Grade 9",
      shortLabel: "Grade 9",
      focus: "High school analysis: Critical Lenses (Economic, Gender, Race), deep commentary, comparative & argumentative essays, debate cross-examination & backward planning."
    },
    {
      id: "11-12",
      label: "Grades 11/12 (Combined Elective)",
      shortLabel: "Grades 11/12",
      focus: "Upper seminar mastery: Psychological & Postcolonial lenses, multi-source synthesis, Chicago research polish, advanced fallacies, Devil's Advocate & the 4 C's."
    }
  ];

  var SKILLS = [
    /* ====================================================================
       GRADE 6 (4 Reading · 4 Writing · 4 Thinking)
       ==================================================================== */
    {
      id: "g6-r-main-idea",
      gradeGroup: "6",
      domain: "reading",
      tag: "Main Idea",
      title: "Finding the Main Idea (Topic + Point Test)",
      summary: "Turn a broad topic into the exact point the author wants you to learn.",
      steps: [
        "Ask: 'Who or what is this section mostly about?' That 1–3 word answer is the Topic.",
        "Ask: 'What is the #1 point the author proves about that topic?' Write it as one full sentence—that is the Main Idea.",
        "Double-check the title, headings, first/last sentences, and make sure 2–3 details directly prove your sentence."
      ],
      template: "Topic: [who/what] → Main Idea: The author shows that [topic] [specific point/effect].",
      example: "Topic: Nile flooding. Main Idea: Predictable Nile flooding let ancient Egyptian farmers grow surpluses that supported stable cities.",
      tip: "If it's only 2–3 words ('The Nile River'), it's still a topic—add what the author SAYS about it!",
      quiz: {
        q: "Which of the following is a true Main Idea rather than just a broad Topic?",
        choices: [
          "Ancient Egyptian rivers",
          "Predictable Nile flooding helped Egyptian farmers grow surpluses that supported stable cities.",
          "The Nile River"
        ],
        answer: 1,
        explain: "A Main Idea combines the topic with the specific point the author proves in one complete sentence."
      }
    },
    {
      id: "g6-r-theme-details",
      gradeGroup: "6",
      domain: "reading",
      tag: "Main Idea & Theme",
      title: "Main Idea vs. Supporting Details vs. Theme",
      summary: "Keep central claims, text facts, and universal life lessons clearly separated.",
      steps: [
        "Main Idea (Nonfiction): One text-specific sentence summarizing the passage's big point.",
        "Supporting Details: Concrete facts, dates, examples, or quotes that prove the main idea.",
        "Theme (Literature): A universal insight about life or people—always a complete sentence, never just one word."
      ],
      template: "Main Idea = text-specific point · Detail = concrete proof · Theme = universal statement about people/life.",
      example: "Topic: Courage. Detail: The narrator speaks up at the town meeting despite threats. Theme: Standing up to unfairness often means risking comfort to protect others.",
      tip: "Theme check: Could this exact sentence also apply to a completely different story or real life?",
      quiz: {
        q: "How can you tell whether a statement is a literary THEME instead of a topic or detail?",
        choices: [
          "It is a single word like 'Friendship' or 'Courage'",
          "It names a specific date and page number",
          "It is a complete, universal statement about life that could also apply to other stories"
        ],
        answer: 2,
        explain: "Themes are full, universal insights about human nature—not one-word topics or character-specific details."
      }
    },
    {
      id: "g6-r-annotation",
      gradeGroup: "6",
      domain: "reading",
      tag: "Close Reading",
      title: "Active Annotation & Margin Marks",
      summary: "Read with a pen so key claims, proof, and questions jump right off the page.",
      steps: [
        "Read for the gist first—avoid highlighting more than 20% of any page.",
        "Use 4 simple margin marks: [★] Main Idea/Claim · [E] Strong Evidence · [?] Question or Confusing Part · [!] Big Surprise or Shift.",
        "Write a 5-word margin summary every 2–3 paragraphs in your own words."
      ],
      template: "Margin Code: ★ = Claim | E = Evidence | ? = Question | ! = Shift + 5-word gist.",
      example: "Beside a paragraph on the Printing Press: 'E: book prices drop 80%' + margin gist: 'Cheaper books spread ideas fast.'",
      tip: "A highlight without a quick margin note is easy to forget—always jot 2–3 words explaining WHY you marked it.",
      quiz: {
        q: "According to the Active Annotation steps, what should you ALWAYS pair with a highlight?",
        choices: [
          "Highlight 90% of the page in bright neon",
          "A short margin symbol or 2–5 word note explaining why you marked it",
          "Copy the entire paragraph word-for-word at the bottom"
        ],
        answer: 1,
        explain: "Keep highlights under 20% and add a brief margin mark/gist so you remember why it mattered."
      }
    },
    {
      id: "g6-r-optic",
      gradeGroup: "6",
      domain: "reading",
      tag: "Visual Reading",
      title: "Reading Maps, Cartoons & Visuals (OPTIC)",
      summary: "Decode visual primary sources, charts, and political cartoons step-by-step.",
      steps: [
        "O — Overview: Describe the whole image in one quick sentence.",
        "P — Parts: List specific symbols, labels, sizes, colors, and expressions.",
        "T — Title: Check the title, date, legend, or caption for context.",
        "I — Interrelationships: Notice how the parts interact (who looks huge, small, trapped, or powerful?).",
        "C — Conclusion: State the creator's main message in one clear sentence."
      ],
      template: "By showing [symbol A] as [visual detail] next to [symbol B], the creator suggests that [message].",
      example: "In an industrial cartoon showing giant factories towering over tiny homes, scale argues that factory power overshadowed everyday families.",
      tip: "In political cartoons, check small labels on hats, bags, doors, and signs—nothing is accidental!",
      quiz: {
        q: "In the OPTIC method, what does 'I' (Interrelationships) ask you to examine?",
        choices: [
          "How the visual parts interact—such as scale, power, or contrast between symbols",
          "Only the illustrator's middle name",
          "How many colors are in the rainbow"
        ],
        answer: 0,
        explain: "Interrelationships connect how parts work together (like giant vs. tiny scale) to reveal the creator's message."
      }
    },
    {
      id: "g6-w-race",
      gradeGroup: "6",
      domain: "writing",
      tag: "RACE Formula",
      title: "RACE Short-Response Formula",
      summary: "Build complete, evidence-backed reading and social studies responses every time.",
      steps: [
        "R — Restate: Turn the prompt question into the start of your first sentence.",
        "A — Answer: Directly answer EVERY part of the prompt clearly.",
        "C — Cite: Include a specific quote or fact from the text ('According to...').",
        "E — Explain: Write 2+ sentences explaining HOW your evidence proves your answer."
      ],
      template: "[R+A] [Restated prompt + direct answer]. [C] According to [Source], \"[short quote/fact].\" [E] This shows that [explanation].",
      example: "Early cities formed near rivers because waterways gave fertile soil and easy travel. According to the Mesopotamia reading, river silt 'doubled grain harvests.' This surplus freed residents to specialize as builders, scribes, and leaders.",
      tip: "Make your 'E' (Explain) LONGER than your 'C' (Cite)!",
      quiz: {
        q: "In a strong RACE response, which part should be LONGER than your citation?",
        choices: [
          "Only the Restate phrase",
          "The 'E' (Explain) — showing in your own words how the proof supports your answer",
          "The title at the top of the page"
        ],
        answer: 1,
        explain: "Quotes never speak for themselves—your Explanation should always be longer than the Citation."
      }
    },
    {
      id: "g6-w-cer",
      gradeGroup: "6",
      domain: "writing",
      tag: "CER Writing",
      title: "CER Paragraphs (Claim–Evidence–Reasoning)",
      summary: "Write clear, persuasive proof paragraphs across Social Studies, ELA, and Science.",
      steps: [
        "C — Claim: Make one clear, specific point that answers the question (skip 'I think').",
        "E — Evidence: Give concrete proof—a quote, historical fact, or statistic.",
        "R — Reasoning: Explain the logical bridge—HOW and WHY that proof supports your claim."
      ],
      template: "Claim: [Assertion]. Evidence: For example, [specific proof]. Reasoning: This proves [claim] because [how/why link].",
      example: "Claim: Salt-gold trade made Mali a hub of scholarship. Evidence: Trade taxes funded Timbuktu's Sankore University and hundreds of thousands of manuscripts. Reasoning: Commercial wealth directly paid for libraries and scholars.",
      tip: "Never stop at 'This proves my claim'—explain the exact WHY!",
      quiz: {
        q: "What is the exact job of the 'R' (Reasoning) step in CER?",
        choices: [
          "Write 'I think this is cool'",
          "Explain the logical bridge—HOW and WHY your concrete evidence proves your claim",
          "Paste a second unrelated quote"
        ],
        answer: 1,
        explain: "Reasoning connects the dots between your Evidence and your Claim by explaining the cause or logic."
      }
    },
    {
      id: "g6-w-summary",
      gradeGroup: "6",
      domain: "writing",
      tag: "Summarizing",
      title: "How to Summarize Text Accurately & Concisely",
      summary: "Shrink an article or chapter into its core ideas in your own words without opinions.",
      steps: [
        "Start with the title, author, and central main idea in sentence one.",
        "Use SWBST (Somebody · Wanted · But · So · Then) for stories/events, or 1 key point per heading for articles.",
        "Leave out tiny examples, long quotes, and personal opinions ('I liked this').",
        "Keep it short—about 15–25% of the original length in your own phrasing."
      ],
      template: "In [Title], [Author] explains that [central idea]. First, [key point 1]. Next, [key point 2]. Finally, [outcome].",
      example: "In 'Silent Spring', Rachel Carson documents how unregulated chemical pesticides harmed birds, water, and people, urging stronger environmental safeguards.",
      tip: "Summary answers 'What did the text say?'—save your own opinions for analysis.",
      quiz: {
        q: "Which item does NOT belong in an objective summary?",
        choices: [
          "The title, author, and central main idea",
          "Personal opinions like 'I thought this chapter was boring'",
          "Key points written concisely in your own words"
        ],
        answer: 1,
        explain: "Objective summaries stick strictly to what the text says—leave out personal opinions and minor fluff."
      }
    },
    {
      id: "g6-w-chicago-basics",
      gradeGroup: "6",
      domain: "writing",
      tag: "Chicago Format",
      title: "VCS Chicago Format I: Google Docs Footnotes",
      summary: "Use Vermont Commons School's official footnote system cleanly in every assignment.",
      steps: [
        "Cite every quote, specific fact/stat, image, or borrowed idea that isn't common knowledge.",
        "Put your cursor right AFTER the period at the end of the sentence, then click Insert → Footnote (Ctrl+Alt+F / Cmd+Option+F). Never hand-number!",
        "Tie each footnote to the exact line where you used that source.",
        "VCS Rule: On shorter assignments, if every source you used is in a footnote, you do NOT need a Bibliography unless your teacher asks for one."
      ],
      template: "Borrowed fact or quote ends with a period.¹  ← Footnote number sits AFTER the period or closing quote.",
      example: "Correct: The ancient city reached 100,000 residents by 1200 CE.¹  |  Incorrect: ...by 1200 CE¹.",
      tip: "Always check citation generators—'EasyBib did it wrong' isn't an excuse, and Google's built-in tool isn't Chicago Style!",
      quiz: {
        q: "Where should you place your cursor before clicking Insert → Footnote in Google Docs?",
        choices: [
          "Right AFTER the period (or closing quotation mark) at the end of the sentence",
          "Before the very first word of the sentence",
          "Type a tiny number in parentheses by hand instead"
        ],
        answer: 0,
        explain: "In Chicago Style, Google Docs auto-numbers your footnote right after the ending punctuation!"
      }
    },
    {
      id: "g6-t-chunking",
      gradeGroup: "6",
      domain: "thinking",
      tag: "Exec Functioning",
      title: "Task Chunking & The 5-Minute Launch",
      summary: "Beat overwhelm by shrinking big projects into tiny, easy-to-start micro-steps.",
      steps: [
        "Replace scary tasks ('Write Essay') with 10-minute physical actions: (1) Open doc & title it → (2) Pick 3 facts → (3) Draft 1 topic sentence.",
        "Use the 5-Minute Launch: commit to just 5 focused minutes. Starting breaks friction; momentum usually takes over.",
        "Check off each micro-step so you can literally see your progress!"
      ],
      template: "Big Project → Step 1 (5 min) → Step 2 (10 min) → Step 3 (10 min) → Quick break!",
      example: "Instead of 'Study for Civics Quiz': '1. Quiz 6 vocab terms aloud (5 min). 2. Draw the 3 branches from memory (5 min).'",
      tip: "Write an 'ugly first draft'—you can always polish a messy draft, you can't polish a blank screen!",
      quiz: {
        q: "Why does the '5-Minute Launch' paired with Task Chunking help beat procrastination?",
        choices: [
          "You only ever work 5 minutes total on an essay",
          "Shrinking a big task into a tiny 5-minute first action lowers mental friction so momentum kicks in",
          "It lets you skip reading the directions"
        ],
        answer: 1,
        explain: "Starting is the hardest step—small concrete micro-steps get your brain moving immediately."
      }
    },
    {
      id: "g6-t-drive-org",
      gradeGroup: "6",
      domain: "thinking",
      tag: "Exec Functioning",
      title: "Google Drive, Binder & File-Naming Organization",
      summary: "Never lose a draft, rubric, or handout right before class again.",
      steps: [
        "Make one main school-year folder in Google Drive → one folder inside it for each class.",
        "Name every doc immediately: `Class_Topic_YourName` (e.g., `6SS_CivicsProfile_Sam`). Zero 'Untitled documents'!",
        "Do a 3-minute 'Friday Reset': file loose papers, clear backpack clutter, and star next week's active docs."
      ],
      template: "Folder: 2026-27 → [Class] → [Unit]  |  Doc Name: 6SS_[Topic]_[YourName]",
      example: "`6SS_TypesOfGov_Jordan` pops up in 2 seconds; `Untitled document (12)` wastes 10 minutes of class.",
      tip: "A 3-minute Friday Reset saves tons of stress before due dates.",
      quiz: {
        q: "Which Google Doc filename follows the recommended VCS organization habit?",
        choices: [
          "Untitled document (14)",
          "6SS_TypesOfGov_Jordan",
          "my homework stuff"
        ],
        answer: 1,
        explain: "Naming docs with Class_Topic_YourName lets you search and find them in 2 seconds."
      }
    },
    {
      id: "g6-t-stw",
      gradeGroup: "6",
      domain: "thinking",
      tag: "Thinking Routine",
      title: "See – Think – Wonder (Observation to Inquiry)",
      summary: "Slow down on primary sources, photos, and artifacts so you spot clues others miss.",
      steps: [
        "SEE: List 5+ purely observable details (objects, colors, words, faces) WITHOUT guessing yet.",
        "THINK: Form 2–3 tentative ideas grounded in what you saw ('Because I see X, I think...').",
        "WONDER: Write 2–3 open curiosity questions you'd need to investigate further."
      ],
      template: "I SEE [concrete detail]... That makes me THINK [inference]... Now I WONDER [question]...",
      example: "Dust Bowl photo: SEE = cracked soil, cloth masks. THINK = dust storms made breathing outdoors dangerous. WONDER = How did families protect crops and water?",
      tip: "Spend extra time in 'SEE'—sharp observations unlock much smarter 'THINK' and 'WONDER' ideas.",
      quiz: {
        q: "In See – Think – Wonder, what is the key rule during the 'SEE' step?",
        choices: [
          "Guess the hidden message immediately",
          "Record only concrete, observable details before making interpretations",
          "Skip looking at the image and read only the caption"
        ],
        answer: 1,
        explain: "Careful observation in 'SEE' prevents snap judgments and uncovers evidence others miss."
      }
    },
    {
      id: "g6-t-costas",
      gradeGroup: "6",
      domain: "thinking",
      tag: "Discussion Questions",
      title: "Costa's 3 Levels of Discussion Questions",
      summary: "Upgrade basic recall questions into open questions that spark great class discussions.",
      steps: [
        "Level 1 (On the Page): Facts stated right in the text (Who, What, When). Quick warm-up, short answer.",
        "Level 2 (Between the Lines): Compare, infer motives, or trace cause/effect (Why did..., How does X compare to Y?).",
        "Level 3 (Beyond the Page): Judge fairness, predict 'What if...', or connect to today (Should..., To what extent...?).",
        "Bring at least ONE Level 2 and ONE Level 3 question to every class discussion!"
      ],
      template: "L1: What happened...? → L2: Why/How does [X] show...? → L3: Should / What if [big idea] today?",
      example: "L1: What rule did the town pass? → L2: How did different groups react to the rule? → L3: When is it fair for a community to limit individual choices?",
      tip: "If your question gets a 2-word answer and instant silence, level it up to Level 2 or 3!",
      quiz: {
        q: "Which question is a Costa's Level 3 question that will spark a deep class discussion?",
        choices: [
          "What year did the town pass the law?",
          "When, if ever, is it fair for a community to limit individual choices for safety?",
          "How many pages is chapter 2?"
        ],
        answer: 1,
        explain: "Level 3 questions ask students to evaluate ethics, apply ideas beyond the page, and debate with evidence."
      }
    },

    /* ====================================================================
       GRADE 8 (4 Reading · 4 Writing · 4 Thinking)
       ==================================================================== */
    {
      id: "g8-r-thesis",
      gradeGroup: "8",
      domain: "reading",
      tag: "Finding a Thesis",
      title: "Locating & Testing an Author's Thesis",
      summary: "Spot the central debatable argument in articles, speeches, and historical readings.",
      steps: [
        "Check the end of the introduction and the conclusion first—authors usually anchor their thesis there.",
        "Watch for claim signals: argues that, therefore, must, reveals that, although X, Y.",
        "Apply the Debatable Test: Could a reasonable person argue the opposite? If yes, it's a thesis—not just background fact.",
        "Underline the 'because / how' reasons to preview the author's roadmap."
      ],
      template: "Author's Thesis: [Author] argues that [debatable claim] because [key reasons].",
      example: "Fact: 'Rome built 50,000 miles of roads.' Thesis: 'Roman roads held the empire together more effectively than legions because they sped up trade, taxes, and law.'",
      tip: "If an author implies their thesis instead of stating it in one line, combine the main points of each body section.",
      quiz: {
        q: "Which test proves you found an author's THESIS rather than a background fact?",
        choices: [
          "It includes at least one historical date",
          "It makes a debatable claim (with reasoning) that a reasonable person could argue against",
          "It is always the very first sentence of the article"
        ],
        answer: 1,
        explain: "A thesis stakes out an arguable position backed by a line of reasoning—not an undisputed fact."
      }
    },
    {
      id: "g8-r-soapstone",
      gradeGroup: "8",
      domain: "reading",
      tag: "Primary Sources",
      title: "Sourcing Primary Documents (SOAPSTone)",
      summary: "Investigate who created a document, for whom, and why before trusting its claims.",
      steps: [
        "S — Speaker: Who wrote/created this, and what is their role or stake?",
        "O — Occasion: When and where was it made, and what event triggered it?",
        "A — Audience: Who was meant to read or hear it (private diary vs. public rally)?",
        "P — Purpose & S — Subject: What belief or action is the creator trying to spark?",
        "Tone: What attitude (urgent, proud, angry, cautious) comes through word choice?"
      ],
      template: "Because [Speaker] addressed [Audience] during [Occasion] to [Purpose], the source highlights [X] and omits [Y].",
      example: "Thomas Paine's 1776 'Common Sense' spoke directly to everyday colonists (Audience) to spark independence (Purpose), explaining its urgent, plainspoken tone.",
      tip: "Read the source attribution line BEFORE reading paragraph one!",
      quiz: {
        q: "When sourcing with SOAPSTone, what should you read BEFORE paragraph one?",
        choices: [
          "The source attribution line (author, date, audience, and context)",
          "Only the final word of the passage",
          "Nothing—ignore who wrote it"
        ],
        answer: 0,
        explain: "Knowing Speaker, Occasion, and Audience first helps you spot motive, tone, and blind spots as you read."
      }
    },
    {
      id: "g8-r-historical-lens",
      gradeGroup: "8",
      domain: "reading",
      tag: "Critical Lens",
      title: "Critical Lens: Historical & Contextual Lens",
      summary: "See how an era's real events, laws, and fears shape what a text says and assumes.",
      steps: [
        "Pin down TWO dates: when the story/event is SET vs. when the author WROTE it.",
        "Ask: What debates, technologies, crises, or norms dominated society at that exact time?",
        "Explain how original audiences would have read it before judging it with modern hindsight."
      ],
      template: "Through a historical lens, [text/detail] reflects [era's conflict/norm] by showing how people navigated [issue].",
      example: "Reading 'The Crucible' through a 1953 historical lens reveals its 1692 Salem trials directly critique 1950s Red Scare loyalty hearings.",
      tip: "Context turns puzzling details in older texts into crystal-clear clues!",
      quiz: {
        q: "Which TWO dates should you check when reading through a Historical & Contextual Lens?",
        choices: [
          "The bookstore release date and the library due date",
          "When the story/event is SET and when the author actually WROTE it",
          "Only the current year today"
        ],
        answer: 1,
        explain: "Comparing the setting against the author's own era (like 1692 Salem vs. 1953 McCarthyism) reveals deeper meaning."
      }
    },
    {
      id: "g8-r-corroborate",
      gradeGroup: "8",
      domain: "reading",
      tag: "Source Verification",
      title: "Corroboration & Lateral Reading",
      summary: "Check credibility by comparing multiple accounts and verifying unfamiliar sites.",
      steps: [
        "Corroborate (History): Place 2–3 accounts side-by-side—where do they agree, where do they clash, and who had less reason to distort?",
        "Lateral Reading (Online): Don't just trust a website's 'About' page—open a new tab to check who funds it and what trusted sources say about it.",
        "Weigh reliability using expertise, transparent evidence, and independent confirmation."
      ],
      template: "Source A's claim is stronger/weaker because independent Source B [confirms/contradicts] [specific detail].",
      example: "A viral climate graph loses credibility when lateral reading traces it to a lobbyist blog and NOAA records show a truncated y-axis.",
      tip: "Fact-checkers spend LESS time staring at one sketchy page and MORE time checking outside sources in a new tab.",
      quiz: {
        q: "When you land on an unfamiliar website making a bold claim, what does 'Lateral Reading' tell you to do?",
        choices: [
          "Trust it if the graphics look sleek and professional",
          "Open a new browser tab to check who funds the site and what independent experts say",
          "Read the site's own 'About Us' page five times"
        ],
        answer: 1,
        explain: "Lateral reading verifies an unfamiliar source by checking independent outside reporting right away."
      }
    },
    {
      id: "g8-w-evidence",
      gradeGroup: "8",
      domain: "writing",
      tag: "Evidence Craft",
      title: "Weaving Strong Evidence (No Quote Bombs)",
      summary: "Pick crisp micro-quotes and blend them smoothly into your own sentences.",
      steps: [
        "Select 'gold nugget' phrases (3–12 words) packed with vivid language or proof instead of copying 4-line blocks.",
        "Never drop a 'quote bomb' (a quote standing alone as its own sentence). Always give brief speaker/context lead-in.",
        "Immediately unpack 1–2 exact words or numbers from your quote in the next sentence."
      ],
      template: "Lead-in + [Author] notes that \"[short micro-quote],\"¹ emphasizing [specific detail].",
      example: "Weak: 'Winter was harsh. \"We boiled shoe leather.\"' → Strong: Describing the winter siege, Private Martin recalled troops 'boiled shoe leather for broth,'¹ showing supply collapse pushed soldiers to desperation.",
      tip: "Read your sentence out loud—it should flow like one smooth, grammatical sentence!",
      quiz: {
        q: "How do you fix a 'quote bomb' (a quote dropped alone as its own sentence)?",
        choices: [
          "Make the quote even longer (5+ lines)",
          "Introduce the speaker/context and weave a crisp 3–12 word phrase into your own sentence",
          "Remove quotation marks so it looks like your own words"
        ],
        answer: 1,
        explain: "Weaving short micro-quotes into your own grammar keeps your voice in charge and eliminates quote bombs."
      }
    },
    {
      id: "g8-w-5para-inf-pers",
      gradeGroup: "8",
      domain: "writing",
      tag: "5-Paragraph Essays",
      title: "5-Paragraph Informative & Persuasive Essays",
      summary: "Organize rock-solid 5-paragraph essays that clearly inform or convincingly persuade.",
      steps: [
        "Intro (Para 1): Engaging Hook → 2–3 sentences of background/stakes → Clear 3-part Thesis (Informative = 3 key factors; Persuasive = clear stance + why it matters).",
        "Body Paragraphs (Paras 2–4): One focused point per paragraph using Topic Sentence → 2 pieces of Evidence → Reasoning/Analysis → Transition. (In Persuasive, address a skeptic's concern in Para 4!)",
        "Conclusion (Para 5): Revisit thesis in fresh words → Synthesize all 3 points → Bigger takeaway or persuasive Call to Action (no brand-new evidence!)."
      ],
      template: "Intro (Hook + Context + Thesis) → Body 1 → Body 2 → Body 3 (or Skeptic Response) → Synthesis Conclusion.",
      example: "Informative Thesis: The Silk Road reshaped Afro-Eurasia by expanding trade, spreading religions, and sharing new technologies. | Persuasive Thesis: Later school start times improve teen sleep, focus, and morning safety.",
      tip: "Informative essays explain objectively; Persuasive essays win readers with clear stakes, fairness, and a call to action.",
      quiz: {
        q: "What should you AVOID putting in Paragraph 5 (the Conclusion) of a 5-paragraph essay?",
        choices: [
          "Restating your thesis in fresh words",
          "Dropping brand-new, unintroduced evidence at the last second",
          "Synthesizing your 3 body points into a bigger takeaway"
        ],
        answer: 1,
        explain: "Conclusions synthesize and zoom out—all new evidence belongs in your body paragraphs."
      }
    },
    {
      id: "g8-w-ceabeas",
      gradeGroup: "8",
      domain: "writing",
      tag: "Comparative Writing",
      title: "Comparative Writing: VCS C-E-A-B-E-A-S Formula",
      summary: "Use Vermont Commons School's signature comparative paragraph formula.",
      steps: [
        "C — Comparative Claim: Name BOTH subjects AND the shared lens you're comparing.",
        "E + A (Subject A): Give 1 concrete fact/quote for Subject A + explain HOW it proves the lens.",
        "B — Bridge (The Pivot): Link A directly to B (Similarly, Conversely, While X relied on..., Y adapted...).",
        "E + A (Subject B): Give concrete proof + analysis for Subject B.",
        "S — Synthesis ('So What?'): Zoom out—what bigger insight does comparing A and B reveal?"
      ],
      template: "[C] Both A & B [lens]. [E-A]+[A-A]. [B] While A..., B... [E-B]+[A-B]. [S] Ultimately, comparing A & B shows...",
      example: "Comparing Younger Dryas climate impact vs. social choices—or Stalin's print censorship bridged to modern digital censorship—ends with Synthesis on the lasting human pattern.",
      tip: "The Bridge (B) and Synthesis (S) turn two separate mini-summaries into true comparative analysis!",
      quiz: {
        q: "In VCS's C-E-A-B-E-A-S comparative formula, what do 'B' and the final 'S' stand for?",
        choices: [
          "Background and Summary",
          "Bridge (comparative pivot linking A to B) and Synthesis ('So What?' zoom-out)",
          "Bibliography and Spellcheck"
        ],
        answer: 1,
        explain: "The Bridge connects Subject A directly to Subject B, and Synthesis zooms out to the larger takeaway."
      }
    },
    {
      id: "g8-w-chicago-cite",
      gradeGroup: "8",
      domain: "writing",
      tag: "Chicago Format",
      title: "VCS Chicago Format II: Books & Online Articles",
      summary: "Format exact Chicago Style footnotes for books, articles, and websites.",
      steps: [
        "Book Footnote: Author First Last, *Title of Book* (City: Publisher, Year), page.",
        "Online Article / Website: Author First Last, \"Article Title,\" *Website or Publication Name*, Publication Date, URL.",
        "Key Rules: Use First Name LAST Name (not reversed), separate parts with COMMAS, and end with one period.",
        "Italics vs. Quotes: Book titles and website/newspaper names are *italicized*; article titles go in \"quotes.\""
      ],
      template: "Book: First Last, *Book Title* (City: Publisher, Year), 42.  |  Web: First Last, \"Article,\" *Site*, Date, URL.",
      example: "Eric Foner, *Give Me Liberty!* (New York: Norton, 2020), 118.  |  Jill Lepore, \"The Meaning of the Constitution,\" *The New Yorker*, October 12, 2022, https://...",
      tip: "No author listed on a trustworthy site? Start the footnote directly with the \"Article Title\" or organization name.",
      quiz: {
        q: "Which footnote correctly follows VCS Chicago Style for an online article?",
        choices: [
          "Lepore, Jill. (2022). The Meaning of the Constitution.",
          "Jill Lepore, \"The Meaning of the Constitution,\" *The New Yorker*, October 12, 2022, https://...",
          "(Lepore, p. 4)"
        ],
        answer: 1,
        explain: "Chicago footnotes use First Last (not reversed), commas between parts, quotes for article titles, and italics for publications."
      }
    },
    {
      id: "g8-t-fallacies-1",
      gradeGroup: "8",
      domain: "thinking",
      tag: "Logical Fallacies",
      title: "Logical Fallacies I: Ad Hominem, Bandwagon, Emotion & Straw Man",
      summary: "Spot the 4 most common logical fallacy traps in debates, ads, and social media.",
      steps: [
        "Ad Hominem: Attacking the speaker's character or age instead of refuting their evidence.",
        "Bandwagon: Claiming something is right/true just because 'everyone' likes or does it.",
        "Appeal to Emotion: Pushing fear or guilt to force agreement without real proof.",
        "Straw Man: Twisting someone's reasonable view into an extreme cartoon version to knock it down easily."
      ],
      template: "Counter politely: 'My actual argument is [nuanced view], not [extreme Straw Man]—let's check the evidence.'",
      example: "'You can't trust Maya's climate chart—she's in 8th grade!' (Ad Hominem — age doesn't change whether NASA data is accurate.)",
      tip: "Catching a Straw Man calmly in debate earns instant credibility with listeners!",
      quiz: {
        q: "Someone twists your proposal for 'more bike lanes' into 'you want to ban all cars forever!' Which fallacy is that?",
        choices: [
          "Bandwagon",
          "Straw Man (distorting a reasonable view into an extreme caricature)",
          "Ad Hominem"
        ],
        answer: 1,
        explain: "A Straw Man exaggerates an opponent's real position to make it easier to attack."
      }
    },
    {
      id: "g8-t-socratic",
      gradeGroup: "8",
      domain: "thinking",
      tag: "Discussion Questions",
      title: "Socratic Seminar & Harkness Question Stems",
      summary: "Keep student-led discussions text-anchored, respectful, and inclusive.",
      steps: [
        "Launch: 'Which exact line or claim in the reading challenged you most, and why?'",
        "Anchor to Text: 'Where in the text do you see evidence supporting that point?'",
        "Bridge Peers: 'How does [Name]'s point connect to—or complicate—what [Name 2] noticed?'",
        "Invite Voices: 'We haven't heard from this side yet—what stood out to you in paragraph 3?'"
      ],
      template: "Build: 'Building on [Name], look at line [X]...'  |  Push back kindly: 'I see [X], yet how do we explain [Y]?'",
      example: "Instead of 'I disagree with Sam,' try: 'Sam makes a strong case about economic motives, yet page 4 stresses fear—could both be working together?'",
      tip: "Seminars are about deeper shared understanding, NOT 'winning' over classmates.",
      quiz: {
        q: "What is the best way to disagree with a classmate during a Socratic or Harkness seminar?",
        choices: [
          "Say 'You're totally wrong' and change the subject",
          "Acknowledge their point, point to a specific line in the text, and ask how both ideas fit together",
          "Stay silent until the teacher interrupts"
        ],
        answer: 1,
        explain: "Text-anchored, respectful bridging deepens shared understanding rather than turning seminar into a shouting match."
      }
    },
    {
      id: "g8-t-cornell",
      gradeGroup: "8",
      domain: "thinking",
      tag: "Exec Functioning",
      title: "Cornell Notes & Active Recall Study System",
      summary: "Turn daily class notes into a fast self-quizzing machine before tests and debates.",
      steps: [
        "Split your page into 3 zones: Wide Right (class notes), Left Margin (quiz questions added after class), Bottom (2-sentence summary).",
        "Write 3–5 test questions in the left margin matching your right-side notes.",
        "Study by Active Recall: Cover the right column, answer left questions OUT LOUD from memory, then uncover to check!"
      ],
      template: "Left (Quiz Questions) | Right (Class Notes) | Bottom (2-Sentence Big Picture Summary).",
      example: "Left question: 'What does B stand for in C-E-A-B-E-A-S?' → Cover right side, answer aloud, verify!",
      tip: "Rereading highlighted notes feels easy but fades fast—quizzing yourself aloud locks ideas into memory.",
      quiz: {
        q: "How do you use Cornell Notes for true 'Active Recall' before a test?",
        choices: [
          "Cover the right notes column, answer your left-margin questions aloud from memory, then uncover to check",
          "Simply reread the right column quietly once",
          "Leave the left margin completely blank"
        ],
        answer: 0,
        explain: "Testing yourself from memory with the answers covered builds far stronger retention than passive rereading."
      }
    },
    {
      id: "g8-t-csq-cov",
      gradeGroup: "8",
      domain: "thinking",
      tag: "Thinking Routines",
      title: "Claim–Support–Question & Circle of Viewpoints",
      summary: "Test historical claims carefully and step inside multiple perspectives before judging.",
      steps: [
        "Claim–Support–Question: State a Claim → list concrete Support → ask a genuine Question about what's missing or uncertain.",
        "Circle of Viewpoints: List 4+ stakeholders → step into one ('From the viewpoint of [Role], I notice/fear/want...') → ask one question from their shoes."
      ],
      template: "CSQ: Claim + Support + Question  |  CoV: 'From the viewpoint of [Role], [event] looks like [X] because [stakes].'",
      example: "Examining the Transcontinental Railroad through the viewpoints of Chinese workers, Plains Indigenous nations, and railroad owners reveals totally different stakes.",
      tip: "Historical empathy helps you analyze perspectives accurately—it does NOT mean agreeing with harm.",
      quiz: {
        q: "In the Circle of Viewpoints routine, what does stepping into a historical role accomplish?",
        choices: [
          "It means you must agree with every action that group took",
          "It surfaces what different stakeholders noticed, valued, feared, and questioned",
          "It replaces needing any primary source evidence"
        ],
        answer: 1,
        explain: "Historical empathy clarifies stakeholders' perspectives and stakes without excusing harm."
      }
    },

    /* ====================================================================
       GRADE 9 (4 Reading · 4 Writing · 4 Thinking)
       ==================================================================== */
    {
      id: "g9-r-economic-lens",
      gradeGroup: "9",
      domain: "reading",
      tag: "Critical Lens",
      title: "Critical Lens: Economic & Class (Marxist) Lens",
      summary: "Analyze who owns wealth and resources, who does the labor, and how class shapes power.",
      steps: [
        "Map the classes in the text: Who controls land, money, or institutions? Who relies on wages or labor?",
        "Ask: How does economic status expand freedom for some while trapping others?",
        "Notice whether the text challenges inequality or presents class hierarchy as 'natural.'"
      ],
      template: "Through an economic/class lens, [conflict] stems from unequal control of [resource], showing how [system] protects [group A] over [group B].",
      example: "In 'The Great Gatsby', old money insulates Tom and Daisy from fallout while working-class George and Myrtle Wilson pay the ultimate price.",
      tip: "Follow the money, property, and labor—even in texts that never mention the word 'economics'!",
      quiz: {
        q: "Which question best applies the Economic & Class (Marxist) Critical Lens?",
        choices: [
          "What rhyme scheme does chapter 3 use?",
          "Who controls wealth, property, and labor—and how does class power shape characters' freedom?",
          "What color shirt is the protagonist wearing?"
        ],
        answer: 1,
        explain: "An economic/class lens investigates resource ownership, labor, and how socioeconomic hierarchies shape choices."
      }
    },
    {
      id: "g9-r-gender-lens",
      gradeGroup: "9",
      domain: "reading",
      tag: "Critical Lens",
      title: "Critical Lens: Gender & Feminist Lens",
      summary: "Examine gender expectations, voice, property, and agency in literature and history.",
      steps: [
        "Track who speaks, leads, owns property, or drives decisions—and who is silenced or judged by appearance/domestic roles.",
        "Ask: What unwritten rules define 'proper' masculinity or femininity here, and what happens when someone breaks them?",
        "Decide whether the text reinforces stereotypes, critiques them, or shows resistance."
      ],
      template: "Through a gender lens, [text] reveals how expectations of [norm] restrict [group/character] while granting authority to [other group].",
      example: "Abigail Adams's 1776 'Remember the Ladies' letter highlights how revolutionary liberty rhetoric coexisted with legal coverture excluding women.",
      tip: "A gender lens examines pressures placed on ALL genders—including expectations on men and boys.",
      quiz: {
        q: "True or False: The Gender & Feminist Critical Lens examines societal pressures placed on ALL genders, including men and boys.",
        choices: [
          "True — it analyzes unwritten gender norms, voice, and power affecting every gender",
          "False — it only counts how many female characters appear",
          "False — it can only be used on modern novels"
        ],
        answer: 0,
        explain: "Gender lenses examine how expectations of masculinity and femininity shape voice, agency, and power for everyone."
      }
    },
    {
      id: "g9-r-race-lens",
      gradeGroup: "9",
      domain: "reading",
      tag: "Critical Lens",
      title: "Critical Lens: Race, Identity & Power Lens",
      summary: "Analyze how racial categories, laws, representation, and grassroots resistance operate.",
      steps: [
        "Ask: Whose experience is treated as 'default' or universal, and whose is framed as 'other'?",
        "Connect individual attitudes to structural forces (laws, citizenship, housing, media framing).",
        "Highlight moments of agency, dignity, solidarity, and counter-narratives."
      ],
      template: "Applying a race and power lens shows that [policy/narrative] relies on [structure/assumption], while [voice] asserts agency by [action].",
      example: "Comparing mainstream 1950s press vs. Black newspapers covering the Montgomery Bus Boycott reveals radically different framing of grassroots organizing.",
      tip: "Look at institutions and laws alongside individual beliefs.",
      quiz: {
        q: "What should a Race, Identity & Power analysis connect individual attitudes to?",
        choices: [
          "Only personal feelings in isolation",
          "Larger structural forces (laws, housing, citizenship, media framing) AND community agency",
          "Only the length of the bibliography"
        ],
        answer: 1,
        explain: "Connecting institutions/laws with grassroots agency reveals how racial power operates and is resisted."
      }
    },
    {
      id: "g9-r-rhetoric",
      gradeGroup: "9",
      domain: "reading",
      tag: "Rhetorical Analysis",
      title: "Rhetorical Analysis (Exigence, Ethos, Pathos, Logos)",
      summary: "Analyze HOW a speaker's craft choices move a specific audience to think or act.",
      steps: [
        "Find the Exigence: What urgent crisis or moment prompted the speech/essay right then?",
        "Map Ethos (credibility/shared values), Pathos (specific emotion/imagery), and Logos (evidence/reasoning).",
        "Tie exact craft moves (repetition, contrast, concession, loaded diction) directly to their effect on the audience."
      ],
      template: "Using [rhetorical move], [Speaker] appeals to the audience's [value/emotion/logic] in order to [purpose].",
      example: "In 'Letter from Birmingham Jail', MLK Jr. builds ethos with moderate clergy by citing Augustine and Aquinas before challenging inaction.",
      tip: "Never just write 'uses pathos'—name the exact emotion (urgency, pride, empathy) and WHY it works!",
      quiz: {
        q: "What does 'Exigence' mean in rhetorical analysis?",
        choices: [
          "The number of metaphors in a speech",
          "The urgent problem or moment that pushed the speaker to speak/write right then",
          "The concluding sentence of an essay"
        ],
        answer: 1,
        explain: "Exigence is the spark or urgent situation demanding a rhetorical response."
      }
    },
    {
      id: "g9-w-summary-vs-analysis",
      gradeGroup: "9",
      domain: "writing",
      tag: "Analysis Craft",
      title: "Summary vs. Analysis: Breaking Out of Plot Retelling",
      summary: "Shift body paragraphs from 'what happened next' to 'HOW and WHY it proves your thesis.'",
      steps: [
        "Keep plot/historical context to ONE quick clause ('When the treaty collapses...'), then pivot to analytical verbs: reveals, exposes, underscores, challenges, intensifies.",
        "Ask the '3 Whys' about any quote or event: Why this exact wording/choice? Why at this moment? What bigger consequence does it prove?",
        "Highlight summary in yellow and analysis in green—aim for at least 70% green!"
      ],
      template: "Instead of 'Then X happened...' → Write: 'By [brief context], [Author/Figure] exposes [deeper meaning], proving [thesis point].'",
      example: "Summary: 'Douglass traded bread for reading lessons.' → Analysis: 'Trading scarce bread for reading lessons proves Douglass prized literacy as the foundation of mental freedom over physical comfort.'",
      tip: "Watch for 'Then...', 'Next...', and 'After that...'—they usually warn you slipped back into summary.",
      quiz: {
        q: "If you color-code your body paragraph (yellow = summary, green = analysis), what target ratio should you aim for?",
        choices: [
          "90% yellow summary, 10% green analysis",
          "At least 70% green analysis, keeping context/summary to brief clauses",
          "100% direct quotes with no commentary"
        ],
        answer: 1,
        explain: "Strong analytical paragraphs spend most of their space unpacking meaning and proving your thesis."
      }
    },
    {
      id: "g9-w-commentary",
      gradeGroup: "9",
      domain: "writing",
      tag: "Evidence & Analysis",
      title: "Writing Strong Analysis (3-Step Commentary Ladder)",
      summary: "Turn one sharp piece of evidence into high-school-ready analytical commentary.",
      steps: [
        "Rung 1 — Decode: Explain what the specific quote, number, or fact reveals beneath the surface.",
        "Rung 2 — Mechanism (How/Why): Explain the cause-and-effect or logic connecting it to your paragraph claim.",
        "Rung 3 — Significance (So What?): Connect upward to your overarching thesis or larger pattern."
      ],
      template: "1) This wording/data reveals... → 2) Because [mechanism], it caused... → 3) Ultimately, this confirms [thesis].",
      example: "Evidence: 132B gold marks in 1919 reparations. Rung 1: Crushed Weimar recovery. Rung 2: Printing currency sparked hyperinflation wiping out savings. Rung 3: Economic panic eroded trust in democracy.",
      tip: "Never end a body paragraph on a quote—your own analytical voice always gets the last word!",
      quiz: {
        q: "What is the rule about how a strong body paragraph should END?",
        choices: [
          "End immediately on a dramatic quote",
          "End in your own analytical voice connecting the significance back to your thesis (Rung 3)",
          "End with a footnote and no explanation"
        ],
        answer: 1,
        explain: "Your own voice should always climb to Significance (Rung 3) and close the paragraph."
      }
    },
    {
      id: "g9-w-5para-comp-arg",
      gradeGroup: "9",
      domain: "writing",
      tag: "5-Paragraph Essays",
      title: "5-Paragraph Comparative & Argumentative Essays",
      summary: "Structure high-scoring comparative (point-by-point) and argumentative (with counterclaim) essays.",
      steps: [
        "Comparative 5-Para (Point-by-Point): Intro + Comparative Thesis → Body 1 (Lens 1: A vs. B via C-E-A-B-E-A-S) → Body 2 (Lens 2: A vs. B) → Body 3 (Key Contrast: A vs. B) → Synthesis Conclusion.",
        "Argumentative 5-Para: Intro + 'Although X, Y' Thesis → Body 1 (Proof Pillar 1) → Body 2 (Proof Pillar 2) → Body 3 (Strong Counterclaim + Concession + Rebuttal) → Implications Conclusion.",
        "Use VCS Chicago footnotes on every cited source across all body paragraphs."
      ],
      template: "Comparative: 3 Shared Lenses (A ↔ B each para)  |  Argumentative: 2 Proof Pillars + 1 Counterclaim/Rebuttal Para.",
      example: "Point-by-Point comparing Athens & Rome: Body 1 = Citizenship · Body 2 = Institutions · Body 3 = Crisis Response (never two disconnected mini-essays!).",
      tip: "Point-by-Point structure forces real comparison in every single paragraph!",
      quiz: {
        q: "Why is Point-by-Point structure recommended for a 5-paragraph Comparative Essay?",
        choices: [
          "It lets you write about only Subject A",
          "It compares Subject A and Subject B directly inside every body paragraph instead of writing two disconnected mini-essays",
          "It skips needing a thesis statement"
        ],
        answer: 1,
        explain: "Point-by-Point organizes paragraphs by shared lenses so both subjects stay in direct conversation."
      }
    },
    {
      id: "g9-w-thesis-craft",
      gradeGroup: "9",
      domain: "writing",
      tag: "Thesis Workshop",
      title: "Crafting Nuanced Thesis Statements ('Although X, Y')",
      summary: "Upgrade basic 'list theses' into complex, arguable claims with built-in tension.",
      steps: [
        "Check 3 boxes: (1) Debatable & Specific? (2) Answers ALL parts of the prompt? (3) Gives a clear 'Because / How' line of reasoning?",
        "Use the 'Although X, Y because Z' pattern to show nuance and anticipate counter-evidence.",
        "Cut vague fillers: 'many ways', 'good and bad', 'throughout history', 'I believe'."
      ],
      template: "Although [counter-factor/qualification], [defensible main claim] because [reason 1] and [reason 2].",
      example: "Weak: 'Social media has good and bad effects.' → Strong: 'Although social media builds niche communities, engagement algorithms erode teen focus by rewarding constant social comparison and notification checking.'",
      tip: "Your thesis is a promise—make sure every body paragraph keeps one part of that promise.",
      quiz: {
        q: "What makes the 'Although X, Y because Z' thesis formula stronger than 'X has good and bad effects'?",
        choices: [
          "It avoids taking a clear side",
          "It acknowledges nuance/counter-evidence ('Although X') while taking a specific stance ('Y') backed by clear reasoning ('because Z')",
          "It uses 'I believe' and 'many ways'"
        ],
        answer: 1,
        explain: "Built-in tension ('Although X') + specific stance ('Y') + reasoning ('because Z') signals sophisticated analysis."
      }
    },
    {
      id: "g9-t-fallacies-2",
      gradeGroup: "9",
      domain: "thinking",
      tag: "Logical Fallacies",
      title: "Logical Fallacies II: False Dilemma, Slippery Slope, Hasty Gen., Red Herring & Post Hoc",
      summary: "Spot distorted choices, bad samples, distractions, and fake cause-and-effect.",
      steps: [
        "False Dilemma: Pretending only 2 extreme options exist when middle paths exist.",
        "Slippery Slope: Claiming Step A inevitably causes Disaster Z without proving the middle links.",
        "Hasty Generalization: Sweeping 'all/always' claim from a tiny or biased sample.",
        "Red Herring: Dropping a dramatic unrelated side-topic to distract from the real issue.",
        "Post Hoc: Assuming A caused B just because A happened before B (correlation ≠ causation)."
      ],
      template: "Challenge: 'Is there a 3rd option?' · 'How big is your sample?' · 'Did A cause B, or just happen first?'",
      example: "'Ice cream sales and shark attacks both spike in July, so ice cream causes shark attacks!' (Post Hoc — hot summer weather drives both.)",
      tip: "Whenever you hear 'always', 'never', or 'either/or', pause and test for a fallacy!",
      quiz: {
        q: "'Every time I wear my green socks our team wins—so my socks cause our victories!' Which fallacy is this?",
        choices: [
          "Post Hoc (confusing sequence/correlation with causation)",
          "Red Herring",
          "False Dilemma"
        ],
        answer: 0,
        explain: "Post Hoc assumes that because Event A happened before Event B, A must have caused B."
      }
    },
    {
      id: "g9-t-debate-crossex",
      gradeGroup: "9",
      domain: "thinking",
      tag: "Debate Questions",
      title: "Debate Cross-Examination & Probing Questions",
      summary: "Ask sharp 1-sentence debate questions that test definitions, assumptions, and trade-offs.",
      steps: [
        "Test Definitions: 'When you say \"successful,\" what exact evidence measures success?'",
        "Test Scope: 'Does your data hold in rural communities as well as major cities?'",
        "Force Trade-Off Weighing: 'If your plan helps Group A at a cost to Group B, why is that trade-off justified?'",
        "Keep every cross-ex question to ONE crisp sentence—never give a speech disguised as a question."
      ],
      template: "Assumption Check: 'Doesn't your claim assume [hidden premise]?'  |  Weighing: 'Why does [X] outweigh [Y]?'",
      example: "'Your team credited climate shift as the sole cause—how do you explain sites where farming began before the cooling started?'",
      tip: "Listen intently to their actual answer; your best follow-up comes straight from what they just admitted!",
      quiz: {
        q: "What makes a debate cross-examination question genuinely sharp and effective?",
        choices: [
          "Delivering a 2-minute speech with a question mark at the end",
          "Keeping it to ONE crisp sentence that probes a definition, hidden assumption, or trade-off",
          "Ignoring your opponent's answer completely"
        ],
        answer: 1,
        explain: "Crisp 1-sentence questions pin down assumptions and give you ammunition for your follow-up."
      }
    },
    {
      id: "g9-t-backward-pomodoro",
      gradeGroup: "9",
      domain: "thinking",
      tag: "Exec Functioning",
      title: "Backward Planning & Focus Blocks (Pomodoro)",
      summary: "Beat midnight essay crunches with calendar milestones and distraction-free 25-min sprints.",
      steps: [
        "Backward Plan: Put the Due Date on your calendar → add a 1-day Buffer Day before it → work backward for Revision (-2d), Full Draft (-4d), Outline/Thesis (-6d), Notes (-8d).",
        "Focus Block: Phone in another room/face-down, 1 tab open, 25-min timer on ONE micro-goal → real 5-min stretch/water break.",
        "Keep a 'Parking Lot' sticky note to jot random distracting thoughts in 3 seconds without breaking flow."
      ],
      template: "Due Date ← Buffer (-1d) ← Revise (-2d) ← Draft (-4d) ← Outline (-6d)  |  25 min sprint → 5 min break.",
      example: "Sprint 1: Draft comparative thesis + topic sentences. Break: walk & water. Sprint 2: Write Body 1 with Chicago footnotes.",
      tip: "Multiply your first time estimate by 1.5x—writing and citing always take a bit longer than we guess!",
      quiz: {
        q: "During a 25-minute Focus Block, what should you do when an unrelated reminder pops into your head?",
        choices: [
          "Open 4 tabs immediately to handle it",
          "Jot it on a 'Parking Lot' sticky note in 3 seconds and finish your sprint",
          "Stop working for the night"
        ],
        answer: 1,
        explain: "A Parking Lot note saves the thought safely so you never lose deep focus mid-sprint."
      }
    },
    {
      id: "g9-t-cec-tug",
      gradeGroup: "9",
      domain: "thinking",
      tag: "Thinking Routines",
      title: "Connect–Extend–Challenge & Tug-of-War",
      summary: "Link readings to prior units and visually rank competing forces in tough dilemmas.",
      steps: [
        "Connect–Extend–Challenge (Post-Reading): How does this CONNECT to past units? How did it EXTEND your thinking? What still CHALLENGES or puzzles you?",
        "Tug-of-War (Dilemmas): Draw a rope between Side A ↔ Side B → place strongest evidence 'tugs' at the ends, weaker ones near the middle → add 'What If?' nuance flags."
      ],
      template: "CEC: Connect · Extend · Challenge  |  Tug-of-War: Side A Tugs ◄══ ROPE ══► Side B Tugs + 'What If?'",
      example: "Mapping Reconstruction's Tug-of-War (rapid unity vs. full civil rights enforcement) shows why 1877 had century-long effects.",
      tip: "Strongest essays directly tackle the biggest 'tug' on the opposing side of the rope!",
      quiz: {
        q: "In the Tug-of-War thinking routine, where do you place the STRONGEST pieces of evidence on the rope?",
        choices: [
          "At the far ends of the rope (with weaker tugs near the middle)",
          "Only on the side you already agree with",
          "Off the page entirely"
        ],
        answer: 0,
        explain: "Ranking strongest tugs at the far ends visualizes which reasons carry the most analytical weight on BOTH sides."
      }
    },

    /* ====================================================================
       GRADES 11/12 COMBINED ELECTIVE (4 Reading · 4 Writing · 4 Thinking)
       ==================================================================== */
    {
      id: "g1112-r-psych-lens",
      gradeGroup: "11-12",
      domain: "reading",
      tag: "Critical Lens",
      title: "Critical Lens: Psychological Lens",
      summary: "Unpack unspoken fears, desires, trauma, and defense mechanisms shaping behavior.",
      steps: [
        "Look past surface excuses: What unspoken fear, guilt, insecurity, or desire drives this character or historical actor?",
        "Spot defense mechanisms: denial, projection (blaming others for your own flaw), rationalization, or repression.",
        "Anchor every psychological claim in observable text clues—recurring symbols, slips, or contradictions."
      ],
      template: "Through a psychological lens, [figure]'s insistence on [behavior] masks an underlying fear of [fear], exposed when [evidence].",
      example: "Lady Macbeth's obsessive sleepwalking hand-washing exposes repressed guilt contradicting her earlier rationalizations.",
      tip: "Always ground psychological interpretation in textual proof—never invent unsupported backstory.",
      quiz: {
        q: "Which rule keeps a Psychological Lens interpretation academically rigorous?",
        choices: [
          "Invent childhood backstory that never appears in the text",
          "Anchor every claim about fear, guilt, or defense mechanisms in observable text evidence",
          "Ignore contradictions between what a narrator says and does"
        ],
        answer: 1,
        explain: "Strong psychological analysis ties hidden motives directly to observable patterns, symbols, or contradictions in the text."
      }
    },
    {
      id: "g1112-r-postcolonial-lens",
      gradeGroup: "11-12",
      domain: "reading",
      tag: "Critical Lens",
      title: "Critical Lens: Postcolonial & Global Lens",
      summary: "Interrogate how empire, language, borders, and representation shape narratives and resistance.",
      steps: [
        "Ask: Who holds the power to map, name, and tell the story of a land and its people?",
        "Contrast imperial framing ('civilizing mission' myths) with indigenous and postcolonial voices writing back.",
        "Trace cultural hybridity, language preservation, and enduring political/economic legacies after independence."
      ],
      template: "Through a postcolonial lens, [text] critiques/reflects imperial power by showing how [language/law/framing] reshapes identity in [region].",
      example: "In Achebe's 'Things Fall Apart', shifting to the British District Commissioner's cold summary exposes the erasure inside colonial history-writing.",
      tip: "Ask: 'Whose map and whose vocabulary are we using to tell this history?'",
      quiz: {
        q: "What central question guides a Postcolonial & Global Lens analysis?",
        choices: [
          "Who holds the power to map, name, and narrate a people—and how do colonized voices write back?",
          "How many chapters are in the novel?",
          "Only what weather occurs in the opening scene"
        ],
        answer: 0,
        explain: "Postcolonial analysis interrogates imperial framing, erasure, cultural hybridity, and counter-narratives."
      }
    },
    {
      id: "g1112-r-silences",
      gradeGroup: "11-12",
      domain: "reading",
      tag: "Advanced Reading",
      title: "Reading Against the Grain: Subtext & Archival Silences",
      summary: "Detect who is missing from the record and what hidden assumptions sit beneath the text.",
      steps: [
        "List every group affected by the event—then circle who actually gets to speak in the document.",
        "Spot euphemisms or passive voice ('mistakes were made') that blur responsibility.",
        "Identify alternative sources (oral histories, letters, census data, artifacts) needed to recover missing voices."
      ],
      template: "While the document foregrounds [stated topic], its silence regarding [omitted group/fact] reveals [hidden bias or power dynamic].",
      example: "A 19th-century mill ledger celebrates record output per loom while omitting worker injury logs—a silence historians fill using hospital and union records.",
      tip: "What a source leaves OUT is often just as telling as what it prints.",
      quiz: {
        q: "How do historians recover 'archival silences' left out of an official factory ledger or government report?",
        choices: [
          "Assume the omitted group was unaffected",
          "Cross-examine alternative evidence like oral histories, letters, union records, or hospital logs",
          "Delete the primary source completely"
        ],
        answer: 1,
        explain: "Pairing official records with alternative archives exposes whose perspective was omitted and why."
      }
    },
    {
      id: "g1112-r-synthesis",
      gradeGroup: "11-12",
      domain: "reading",
      tag: "Synthesis Reading",
      title: "Synthesizing Competing Theses Across Texts",
      summary: "Put 3+ scholars or sources in direct conversation to carve out your own original claim.",
      steps: [
        "Build a 3-column Conversation Matrix: Author · Core Thesis · Key Evidence or Blind Spot.",
        "Group sources by perspective/lens rather than summarizing them one by one.",
        "Pinpoint the exact 'hinge point' where authors clash, then stake out your synthesized thesis."
      ],
      template: "While [Author A] attributes [event] to [X] and [Author B] emphasizes [Y], synthesizing their evidence shows [original claim].",
      example: "Combining economic historians and grassroots protest scholars shows economic crisis created the opening that civic courage turned into political transformation.",
      tip: "Synthesis is a roundtable debate among sources—never a grocery list of isolated summaries.",
      quiz: {
        q: "How does true multi-source synthesis organize sources?",
        choices: [
          "Summarize Source 1, then Source 2, then Source 3 in separate isolated paragraphs",
          "Group sources by perspective/hinge point so authors talk directly to one another in service of your thesis",
          "Use only one source and ignore the others"
        ],
        answer: 1,
        explain: "Synthesis puts competing arguments into direct conversation around shared themes or hinge points."
      }
    },
    {
      id: "g1112-w-chicago-mastery",
      gradeGroup: "11-12",
      domain: "writing",
      tag: "Chicago Format",
      title: "VCS Chicago Format III: Shortened Notes, Bibliography & Layout",
      summary: "Polish upper-school seminar and research papers to publication-grade Chicago Style.",
      steps: [
        "Shortened Repeat Notes: After citing a source in full once, use: Last Name, *Short Title*, page. (e.g., Foner, *Give Me Liberty!*, 124.)",
        "Footnotes vs. Bibliography: Footnotes = First Last + commas + specific page (exact evidence). Bibliography = alphabetized Last, First + periods + 0.5\" hanging indent (ALL sources that informed your thinking).",
        "Paper Setup: 12 pt serif font, double-spaced body, 1\" margins, single-spaced 10 pt footnotes, page numbers top right; block-quote 5+ lines single-spaced, indented 0.5\", NO quote marks."
      ],
      template: "Repeat Note: Last, *Short Title*, 124.  |  Bib: Last, First. *Book Title*. City: Publisher, Year.",
      example: "Note 1: Eric Foner, *Give Me Liberty!* (New York: Norton, 2020), 118.  |  Note 2: Foner, *Give Me Liberty!*, 124.",
      tip: "Footnotes point to exact lines of proof; your Bibliography credits the full intellectual trail behind your research.",
      quiz: {
        q: "How does a Chicago Bibliography entry differ from a Chicago Footnote?",
        choices: [
          "They are formatted identically with no changes",
          "Bibliography alphabetizes by 'Last, First' with periods and covers all consulted sources; Footnotes use 'First Last' with commas and a specific page",
          "Footnotes go alphabetically at the very end of the paper"
        ],
        answer: 1,
        explain: "Footnotes tie specific lines to pages (First Last + commas); Bibliographies credit all consulted sources (Last, First + periods)."
      }
    },
    {
      id: "g1112-w-counterclaim",
      gradeGroup: "11-12",
      domain: "writing",
      tag: "Advanced Argument",
      title: "Steel-Manning Counterclaims, Concessions & Rebuttals",
      summary: "Engage the strongest version of rival arguments so your own thesis becomes airtight.",
      steps: [
        "Steel-Man: Present the opposing side's BEST evidence accurately and fairly.",
        "Concede Narrowly: Grant any valid kernel ('Admittedly...' / 'While it is true that...').",
        "Refute & Outweigh: Pivot ('However, this overlooks...') using broader scope, stronger data, or deeper long-term impact."
      ],
      template: "Critics rightly observe that [strong counterclaim]. While [narrow concession], this view overlooks [decisive evidence], proving [rebuttal].",
      example: "While critics note protected bike lanes remove curb parking, longitudinal city retail data shows increased foot traffic and local sales outweigh parking loss.",
      tip: "A fair concession makes you sound like an authoritative scholar rather than a partisan debater.",
      quiz: {
        q: "What does it mean to 'Steel-Man' an opposing argument before refuting it?",
        choices: [
          "Make fun of the weakest version of your opponent's claim",
          "Present the opponent's STRONGEST evidence fairly, grant any valid grain of truth, then outweigh it with stronger proof",
          "Pretend no counterargument exists"
        ],
        answer: 1,
        explain: "Steel-manning proves you understand the full debate and makes your rebuttal dramatically more persuasive."
      }
    },
    {
      id: "g1112-w-transitions",
      gradeGroup: "11-12",
      domain: "writing",
      tag: "Essay Cohesion",
      title: "Idea-Based Transitions & Line of Reasoning",
      summary: "Replace mechanical 'First / Second / Third' signposts with logical bridges between ideas.",
      steps: [
        "Echo a core idea from the previous paragraph in the opening clause of your next topic sentence.",
        "Signal exact logic: Escalation ('Even more decisively...'), Cause ('Consequently...'), Tension ('Yet this reform stalled when...').",
        "Read ONLY your thesis + topic sentences back-to-back—they should tell a tight logical story."
      ],
      template: "Beyond [previous paragraph's concept], [new claim] further reveals that [link to thesis].",
      example: "Weak: 'Secondly, cinema also spread propaganda.' → Strong: 'Beyond censoring independent news, the regime actively engineered loyalty through state cinema and youth leagues.'",
      tip: "If shuffling your body paragraphs randomly doesn't break the essay, tighten your line of reasoning!",
      quiz: {
        q: "Which transition best builds an idea-based Line of Reasoning instead of a mechanical list?",
        choices: [
          "'Secondly, cinema also spread propaganda.'",
          "'Beyond censoring independent news, the regime engineered loyalty through state cinema.'",
          "'Another thing is movies.'"
        ],
        answer: 1,
        explain: "Echoing the prior paragraph's concept and signaling how the next idea escalates it creates seamless cohesion."
      }
    },
    {
      id: "g1112-w-reverse-outline",
      gradeGroup: "11-12",
      domain: "writing",
      tag: "Revision Lab",
      title: "Reverse Outlining & Precision Revision",
      summary: "Diagnose hidden structural drift, repetition, and weak spots in long drafts.",
      steps: [
        "Read your finished draft and jot a 1-sentence margin note of what each paragraph ACTUALLY proves.",
        "Audit every paragraph against your thesis: cut tangents, merge duplicates, and split overloaded paragraphs.",
        "Finish with a slow Read-Aloud Pass to catch clunky rhythm, weak verbs, and missing Chicago footnotes."
      ],
      template: "Check per Paragraph: (1) Real claim? (2) Serves thesis? (3) 70%+ analysis? (4) Smooth Chicago notes?",
      example: "A senior's reverse outline spots Paragraphs 2 and 4 repeating economic causes; merging them creates room for a sharp counterclaim.",
      tip: "Revision = re-seeing structure and argument; proofreading punctuation comes LAST.",
      quiz: {
        q: "How do you create a Reverse Outline of a finished essay draft?",
        choices: [
          "Read the paper backward word by word",
          "Write a 1-sentence margin summary of what each completed paragraph ACTUALLY proves to catch drift or repetition",
          "Delete your introduction and conclusion"
        ],
        answer: 1,
        explain: "Reverse outlining exposes structural gaps and proves whether every paragraph truly advances your thesis."
      }
    },
    {
      id: "g1112-t-fallacies-3",
      gradeGroup: "11-12",
      domain: "thinking",
      tag: "Logical Fallacies",
      title: "Logical Fallacies III: Circular Reasoning, False Analogy, Tu Quoque & False Authority",
      summary: "Dissect subtle reasoning errors in editorials, policy speeches, and seminar debates.",
      steps: [
        "Circular Reasoning: Using your conclusion as its own proof ('It's fair because it treats people fairly').",
        "False Analogy: Comparing two things that differ in the exact trait that matters most.",
        "Tu Quoque ('Whataboutism'): Dodging critique by accusing the critic of hypocrisy instead of answering the claim.",
        "False Authority: Citing an expert from an unrelated field (or a celebrity) as decisive proof."
      ],
      template: "Expose the gap: 'Comparing X to Y breaks down because [critical structural difference].'",
      example: "'A movie star says this trade tariff will end inflation, so it must work.' (False Authority — acting fame isn't economic expertise.)",
      tip: "Beware the 'Fallacy Fallacy': spotting a bad argument doesn't automatically prove the opposite—it just means the claim still needs real proof!",
      quiz: {
        q: "When accused of polluting a river, Company A replies 'Your factory polluted last year too!' without addressing their own spill. Which fallacy is this?",
        choices: [
          "Tu Quoque ('Whataboutism' / dodging critique by accusing the critic)",
          "Circular Reasoning",
          "False Authority"
        ],
        answer: 0,
        explain: "Tu Quoque ('you too') deflects responsibility instead of answering the actual claim with evidence."
      }
    },
    {
      id: "g1112-t-fishbowl-devil",
      gradeGroup: "11-12",
      domain: "thinking",
      tag: "Seminar Leadership",
      title: "Fishbowl, Devil's Advocate & Synthesis Prompts",
      summary: "Break groupthink and drive seminar conversations toward real intellectual depth.",
      steps: [
        "Devil's Advocate: 'Everyone agrees quickly—what would the strongest thoughtful critic argue using evidence from the text?'",
        "Perspective Shift: 'How does this policy look to someone holding zero institutional power?'",
        "Fishbowl Coaching (Outer Circle): Track who cited text, who bridged voices, and what tension remains unresolved.",
        "Closing Synthesis: 'It sounds like we agree on [A], while our core unresolved tension is [B].'"
      ],
      template: "Devil's Advocate: 'To pressure-test our view, how would [opposing perspective] respond?'",
      example: "When a class quickly labels a treaty a total failure, asking 'What constraints forced negotiators to sign it anyway?' unlocks nuanced seminar insight.",
      tip: "Naming the room's 'core unresolved tension' in the final 5 minutes elevates any seminar!",
      quiz: {
        q: "When a seminar reaches quick, surface agreement and goes quiet, what is the strongest leadership move?",
        choices: [
          "End discussion immediately",
          "Ask a text-anchored Devil's Advocate question testing what the strongest thoughtful critic would argue",
          "Repeat the exact same point louder"
        ],
        answer: 1,
        explain: "A thoughtful Devil's Advocate prompt breaks groupthink and uncovers deeper historical or textual complexity."
      }
    },
    {
      id: "g1112-t-metacognition",
      gradeGroup: "11-12",
      domain: "thinking",
      tag: "Exec Functioning",
      title: "Metacognitive Self-Monitoring & Rubric Auditing",
      summary: "Manage complex upper-school projects independently from rubric launch to error log.",
      steps: [
        "Before Starting: Read the top column of the grading rubric and convert it into a 4-item personal checklist.",
        "Halfway Audit: Pause mid-draft and verify: 'Am I directly answering the prompt, or drifting into background summary?'",
        "After Feedback (Error Log): Record 1 strength to keep and 1 concrete habit to target on your very next paper."
      ],
      template: "Plan (Rubric Checklist) → Monitor (Halfway Prompt Check) → Reflect (1 Keep + 1 Fix).",
      example: "After feedback notes 'dropped quotes' on Paper 1, placing 'Check quote weave on every paragraph' atop Paper 2's checklist eliminates the habit permanently.",
      tip: "Treating feedback as neutral data—not a label—is the fastest route to college-level independence.",
      quiz: {
        q: "What are the 3 phases of Metacognitive Self-Monitoring on a major essay?",
        choices: [
          "Guess, panic, submit",
          "Plan (Rubric Checklist) → Monitor (Halfway Prompt Audit) → Reflect (1 Keep + 1 Fix Error Log)",
          "Skip the rubric and never look at returned comments"
        ],
        answer: 1,
        explain: "Planning with the rubric, auditing halfway, and logging 1 concrete fix turns feedback into rapid growth."
      }
    },
    {
      id: "g1112-t-compass-4cs",
      gradeGroup: "11-12",
      domain: "thinking",
      tag: "Thinking Routines",
      title: "Compass Points (E–W–N–S) & The 4 C's Routine",
      summary: "Analyze complex readings, policies, and big seminar texts from balanced angles.",
      steps: [
        "Compass Points: E = Excited (promise) · W = Worrisome (risks) · N = Need to Know (missing data) · S = Stance / Next Step.",
        "The 4 C's: Connections (links to history/world) · Challenge (claims to push back on) · Concepts (big ideas worth keeping) · Changes (shifts in thinking or action)."
      ],
      template: "E–W–N–S (Proposals/Dilemmas)  |  4 C's: Connections · Challenges · Concepts · Changes (Seminar Texts).",
      example: "Running Compass Points on classroom AI or urban zoning stops knee-jerk reactions and surfaces sharp Need-to-Know research questions.",
      tip: "Assign each person at your table one 'C' to launch a lively, zero-awkward-silence discussion!",
      quiz: {
        q: "In the Compass Points (E–W–N–S) routine, what does 'N' push you to identify before taking a Stance?",
        choices: [
          "Nothing—jump straight to an opinion",
          "Need to Know — the missing facts, voices, or data you still need to research",
          "Names of your favorite books"
        ],
        answer: 1,
        explain: "Naming what you 'Need to Know' turns snap reactions into informed, evidence-based inquiry."
      }
    }
  ];

  return {
    gradeAreas: GRADE_AREAS,
    skills: SKILLS
  };
})();
