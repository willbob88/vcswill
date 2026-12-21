/* ==========================================================================
   VCS SOCIAL STUDIES STUDY DECKS (QUIZLET-STYLE FLASHCARD, MATCH & QUIZ BANK)
   8 grade-aligned, high-yield decks (13-14 cards each, 109 total study cards).
   ========================================================================== */
window.VCS_SS_DECKS = (function () {
  "use strict";

  function c(term, def) {
    return { term: term, def: def };
  }

  var DECKS = [
    {
      id: "deck-g6-civics",
      title: "Foundations & Civics",
      grade: "6",
      gradeLabel: "Grade 6",
      domain: "Civics & Geography",
      desc: "Primary sources, branches of government, rule of law, map projections, and corroboration.",
      cards: [
        c("Primary Source", "Firsthand evidence created during the time period being studied, such as a diary, treaty, letter, photograph, or artifact."),
        c("Secondary Source", "An account created after an event by someone who did not experience it firsthand, such as a textbook or historian's article."),
        c("Legislative Branch", "The lawmaking branch of government (Congress: House and Senate) that writes bills, sets budgets, and votes on taxes."),
        c("Executive Branch", "The branch led by the President or Governor that enforces laws, manages agencies, and leads foreign diplomacy."),
        c("Judicial Branch", "The court system that interprets laws, settles legal disputes, and decides whether laws follow the Constitution."),
        c("Checks and Balances", "The constitutional design allowing each branch of government to limit the power of the other two branches."),
        c("Rule of Law", "The principle that every person—including leaders and lawmakers—must follow the same publicly written laws."),
        c("Civic Action", "Informed steps residents take to improve their community, such as voting, attending Town Meeting, or petitioning leaders."),
        c("Map Projection", "A mathematical way of flattening Earth's curved globe onto a flat map—always distorting area, shape, or distance."),
        c("Mercator vs. Equal-Area Map", "Mercator preserves compass angles for sailing but inflates polar regions; equal-area maps preserve true landmass size."),
        c("Map Scale & Legend", "Scale converts map inches into real-world miles/km; the legend (key) decodes colors, borders, and symbols."),
        c("Sourcing", "Checking who created a document, when and where it was made, and why—before accepting its claims."),
        c("Corroboration", "Comparing two or more independent sources to verify where evidence agrees, conflicts, or leaves gaps."),
        c("Federalism", "A system dividing governing power between a national government and state/local governments.")
      ]
    },
    {
      id: "deck-g6-media",
      title: "Research & Media Literacy",
      grade: "6",
      gradeLabel: "Grade 6",
      domain: "Research & Writing",
      desc: "Lateral reading, bias vs. perspective, fact vs. opinion, Chicago footnotes, and paraphrasing.",
      cards: [
        c("Lateral Reading", "Opening new browser tabs to check who runs a website and what outside trusted sources say about it."),
        c("Bias", "A systematic slant or one-sided framing that favors one viewpoint while downplaying or omitting competing facts."),
        c("Perspective", "The point of view shaped by a person's experiences, role, time period, and values—every author has one."),
        c("Fact vs. Opinion", "A fact can be verified or disproved with objective evidence; an opinion expresses a personal taste or value judgment."),
        c("Chicago Footnote Basics", "A superscript number placed AFTER punctuation linking to a bottom-of-page citation with Author, Title, and Page."),
        c("Plagiarism", "Presenting someone else's exact words, phrasing, or unique ideas as your own without quotation marks or citation."),
        c("Paraphrasing", "Restating a source's idea completely in your own sentence structure and vocabulary—still cited with a footnote!"),
        c("Read–Cover–Write–Check", "A safe paraphrasing routine: read the passage, hide it, write the meaning in your own words, then check against the original."),
        c("Source Credibility Check", "Evaluating an author's expertise, transparent evidence, publisher reputation, and publication date."),
        c("Signal Phrase", "Words that smoothly introduce a quote by naming the speaker and context (e.g., 'According to historian Eric Foner,...')."),
        c("Quote Bomb", "A writing error where a standalone quote is dropped into a paragraph without a signal phrase or explanation."),
        c("Clickbait Framing", "Exaggerated, emotionally charged headlines designed to provoke clicks rather than inform readers accurately."),
        c("Bibliography", "An alphabetical list at the end of a paper showing all sources consulted, formatted in Chicago style.")
      ]
    },
    {
      id: "deck-g8-world",
      title: "World History (Prehistory to 1500s)",
      grade: "8",
      gradeLabel: "Grade 8",
      domain: "History & Economics",
      desc: "Neolithic Revolution, river valleys, Silk Road, Trans-Saharan trade, feudalism, and syncretism.",
      cards: [
        c("Paleolithic Era", "The Old Stone Age when human bands lived as mobile hunter-gatherers using chipped stone tools and fire."),
        c("Neolithic Revolution", "The gradual shift (~10,000 BCE) from foraging to settled farming and animal domestication."),
        c("Agricultural Surplus", "Growing more food than farmers immediately eat, enabling population growth, trade, specialized crafts, and cities."),
        c("River Valley Civilizations", "Early states along the Tigris-Euphrates, Nile, Indus, and Huang He rivers built on fertile silt and irrigation."),
        c("Silk Road", "Overland relay trade networks linking East Asia, Central Asia, Persia, and the Mediterranean in silk, ideas, and disease."),
        c("Trans-Saharan Trade", "Camel caravan routes connecting West African gold kingdoms (Ghana, Mali, Songhai) with North African salt and Islam."),
        c("Cultural Diffusion", "The spread of technologies, languages, crops, arts, and religions from one society to another through contact."),
        c("Mandate of Heaven", "Chinese political concept that rulers kept divine right to govern only while ruling justly and maintaining stability."),
        c("Feudalism", "Decentralized political and economic system exchanging land grants (fiefs) for military service, loyalty, and peasant labor."),
        c("Syncretism", "The blending of two or more distinct religious beliefs or cultural traditions into a new combined practice."),
        c("Indian Ocean Monsoon Trade", "Maritime trade network propelled by predictable seasonal winds connecting East Africa, Arabia, India, and Southeast Asia."),
        c("EMPIRES Lens", "Analytical framework examining Economy, Military, Politics, Innovations, Religion, Expansion, and Social hierarchy."),
        c("Codified Law", "Publicly written legal rules (such as Hammurabi's Code or Twelve Tables) applied across a state to standardize justice."),
        c("Pastoral Nomadism", "Mobile herding societies of the Eurasian steppe who traded livestock with settled empires and mastered horsemanship.")
      ]
    },
    {
      id: "deck-g8-logic",
      title: "Historical Thinking & Logical Fallacies",
      grade: "8",
      gradeLabel: "Grade 8",
      domain: "Critical Thinking",
      desc: "Causation vs. correlation, CCOT, contextualization, and major logical fallacies.",
      cards: [
        c("Causation", "Demonstrating with evidence how one event or condition directly produced or triggered another outcome."),
        c("Correlation vs. Causation", "Two trends occurring together (correlation) does NOT prove one caused the other without a clear mechanism."),
        c("Continuity & Change Over Time (CCOT)", "Tracking what stayed stable across eras alongside what transformed—and explaining why."),
        c("Contextualization", "Situating a source or event inside the broader historical conditions, beliefs, and events of its exact era."),
        c("Turning Point", "A decisive historical shift that permanently alters the trajectory of politics, economy, or daily life."),
        c("Straw Man Fallacy", "Distorting or oversimplifying an opponent's real argument into a weak caricature so it is easier to attack."),
        c("Ad Hominem", "Attacking a speaker's personal character, appearance, or identity instead of addressing their actual evidence."),
        c("False Dilemma", "Presenting a complex issue as having only two extreme choices when realistic middle or alternative options exist."),
        c("Slippery Slope", "Claiming without proof that one small step will inevitably trigger a chain reaction ending in disaster."),
        c("Hasty Generalization", "Drawing a sweeping conclusion about an entire group or era from just one or two unrepresentative examples."),
        c("Post Hoc Fallacy", "Assuming that simply because Event B happened after Event A, Event A must have caused Event B."),
        c("Cherry-Picking", "Selecting only the quotes or statistics that support your claim while hiding contradicting evidence."),
        c("Confirmation Bias", "The human tendency to trust evidence confirming what we already believe while ignoring contrary proof."),
        c("Hidden Premise", "An unstated assumption a writer takes for granted that must be true for their conclusion to hold.")
      ]
    },
    {
      id: "deck-g9-global",
      title: "Global Studies I (1450s–1800s / EMPIRES)",
      grade: "9",
      gradeLabel: "Grade 9",
      domain: "Global History & Econ",
      desc: "Columbian Exchange, mercantilism, maritime & gunpowder empires, Enlightenment, and revolutions.",
      cards: [
        c("Columbian Exchange", "The post-1492 global transfer of crops, livestock, silver, peoples, and Old World diseases between the Americas and Afro-Eurasia."),
        c("Mercantilism", "Economic policy aiming to build national gold/silver bullion by exporting more than importing and controlling colonial trade."),
        c("Maritime Empires", "Sea-based empires (Portugal, Spain, Netherlands, Britain, France) using armed caravels and trading posts to link oceans."),
        c("Gunpowder Empires", "Large land-based Islamic empires (Ottoman, Safavid, Mughal) uniting artillery power, bureaucracy, and monumental architecture."),
        c("Absolutism", "Political system where a monarch claims centralized authority over laws, taxes, and armies with minimal institutional checks."),
        c("Enlightenment", "17th–18th-century intellectual movement applying reason, empiricism, and natural-rights philosophy to government and society."),
        c("Social Contract", "Enlightenment theory (Hobbes, Locke, Rousseau) that legitimate government rests on the consent of the governed."),
        c("Indigenous Cartography", "Mapping traditions rooted in Indigenous spatial knowledge, relational landmarks, and territorial sovereignty."),
        c("Atlantic Revolutions", "Interconnected upheavals (American, French, Haitian, Latin American) challenging imperial monarchy and colonial hierarchy."),
        c("Potosí–Ming Silver Trade", "Global monetary flow where Andean silver mined by coerced labor financed Spanish trade and Ming Chinese tax payments."),
        c("Joint-Stock Company", "State-chartered trading corporation (e.g., Dutch VOC, British EIC) pooling private investors' capital to share maritime risk."),
        c("Coerced Labor Systems", "Forced work regimes including chattel slavery, Spanish encomienda/mita, and indentured servitude powering colonial profits."),
        c("Scientific Revolution", "Shift toward systematic experimentation, mathematical modeling, and peer observation challenging inherited dogma."),
        c("Haitian Revolution (1791–1804)", "The only fully successful revolt by enslaved people in history, founding the independent republic of Haiti.")
      ]
    },
    {
      id: "deck-g9-rhetoric",
      title: "Debate, Rhetoric & Critical Lenses",
      grade: "9",
      gradeLabel: "Grade 9",
      domain: "Rhetoric & Critical Theory",
      desc: "Ethos/Pathos/Logos, counterclaims, structural power, historiography, Eurocentrism, and SIFT.",
      cards: [
        c("Ethos", "Rhetorical appeal establishing the speaker's credibility, expertise, fairness, and trustworthiness."),
        c("Pathos", "Rhetorical appeal targeting the audience's emotions, empathy, urgency, or shared moral values."),
        c("Logos", "Rhetorical appeal grounded in structured logic, verified statistics, primary evidence, and clear causation."),
        c("Counterclaim", "A fair, steel-manned statement of the strongest opposing argument or alternative interpretation."),
        c("Rebuttal", "Evidence-backed reasoning that directly answers a counterclaim and explains why your thesis still holds stronger weight."),
        c("Structural Power", "How laws, institutions, economic rules, and social norms systematically distribute advantages and barriers across groups."),
        c("Historiography", "The study of how historians' interpretations of an event have changed over time—and why scholars disagree."),
        c("Eurocentrism", "Framing world history as if Europe were the sole engine of progress while minimizing Asian, African, and Indigenous agency."),
        c("Hegemony", "Dominance maintained not just by force, but by shaping cultural norms and 'common sense' so people accept the hierarchy."),
        c("Primary Source Provenance", "The documented origin, custody, authorship, and archival history proving a source's authenticity and context."),
        c("Archival Silence", "Gaps in the historical record where marginalized voices were never recorded, preserved, or prioritized by archives."),
        c("SIFT Method", "Digital verification routine: Stop, Investigate the source, Find better coverage, and Trace claims back to the original."),
        c("Bridge & Synthesis Paragraph", "Analytical transition connecting two sources or themes to reveal a larger overarching historical pattern.")
      ]
    },
    {
      id: "deck-g12-theory",
      title: "Synthesis, Historiography & Political Theory",
      grade: "11-12",
      gradeLabel: "Grades 11/12",
      domain: "Policy & Historiography",
      desc: "Dialectics, realpolitik, nationalism, decolonization, moral injury, structural violence, and Chicago III.",
      cards: [
        c("Dialectics", "Analytical method examining how tension between opposing ideas or forces (thesis vs. antithesis) drives historical synthesis."),
        c("Realpolitik", "Pragmatic foreign policy driven by strategic national interest and power calculations rather than moral ideals."),
        c("Nationalism", "Political ideology asserting that a shared cultural, linguistic, or civic 'nation' should govern its own sovereign state."),
        c("Imperialism", "Extending a state's political, economic, or military control over other territories and peoples for resources or power."),
        c("Decolonization", "The 20th-century political and cultural dismantling of European colonial empires across Asia, Africa, and the Caribbean."),
        c("Moral Injury", "Deep psychological and ethical distress suffered when individuals witness or participate in acts violating their moral code in war."),
        c("Structural Violence", "Harm built into social, legal, or economic institutions that prevents groups from meeting basic needs or rights."),
        c("Comparative Synthesis", "Weaving evidence across multiple regions, eras, or historians to construct an original, nuanced historical argument."),
        c("Chicago Format III (Shortened Footnotes)", "After a full first footnote, repeat citations use a crisp shortened form: Author Last Name, Short Title, Page."),
        c("Annotated Bibliography", "A formal bibliography where each citation includes a concise paragraph evaluating the source's thesis, reliability, and usefulness."),
        c("Media Framing", "How headlines, visuals, and word choices spotlight certain causes or morals while pushing others out of public view."),
        c("Feedback Loop", "A systems dynamic where an output circles back to amplify (reinforcing) or dampen (balancing) the original trend."),
        c("Unintended Consequences", "Unforeseen secondary outcomes caused by complex incentives when a law or policy intervenes in a system."),
        c("Sovereignty", "Supreme, independent legal authority of a state or Indigenous nation to govern its territory and people.")
      ]
    },
    {
      id: "deck-all-c3",
      title: "C3 Inquiry & Questioning",
      grade: "all",
      gradeLabel: "All Grades",
      domain: "Inquiry & Civics",
      desc: "Compelling vs. supporting questions, Costa's Levels 1–3, claims, counter-evidence, and deliberation.",
      cards: [
        c("Compelling Question", "An open-ended, enduring, debatable big question (e.g., 'Was the Industrial Revolution worth its human cost?') driving a unit."),
        c("Supporting Question", "A focused, smaller question that builds the specific facts and concepts needed to answer a compelling question."),
        c("Costa's Level 1 (Gathering)", "Foundational recall questions asking who, what, when, or where—answered directly on the page."),
        c("Costa's Level 2 (Processing)", "Analytical questions asking students to compare, classify, infer, or explain causes using textual clues."),
        c("Costa's Level 3 (Applying)", "Evaluative and imaginative questions asking students to judge, predict, hypothesize, or transfer concepts to new dilemmas."),
        c("Evidence-Based Claim", "A clear, debatable answer to an inquiry question anchored in verified primary or secondary evidence."),
        c("Reasoning (Warrant)", "Your own explanation proving HOW and WHY the cited evidence actually supports your claim."),
        c("Counter-Evidence", "Facts, quotes, or data that complicate or challenge your initial claim—addressing it makes arguments far stronger."),
        c("Civic Deliberation", "Structured, respectful public dialogue weighing competing values and evidence before reaching a community decision."),
        c("Stakeholder Analysis", "Mapping every group affected by a policy or event along with their interests, power, and potential impacts."),
        c("Source Corroboration", "Cross-checking multiple independent accounts to separate consensus facts from individual bias or error."),
        c("Informed Civic Action", "Taking purposeful, evidence-backed steps—like testifying, publishing research, or organizing—to address a public issue."),
        c("C3 Inquiry Arc", "The 4-step Social Studies cycle: Developing Questions → Applying Disciplinary Tools → Evaluating Sources → Taking Informed Action.")
      ]
    }
  ];

  var byId = {};
  DECKS.forEach(function (d) { byId[d.id] = d; });

  return {
    DECKS: DECKS,
    byId: byId
  };
})();
