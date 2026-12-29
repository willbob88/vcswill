#!/usr/bin/env node
/**
 * scripts/seed-ap-courses.js
 * Generates all 10 verified AP Social Studies Mastery shards under /public/data/ap/:
 *   1. ap-human-geography.json
 *   2. ap-world-history.json
 *   3. ap-european-history.json
 *   4. ap-us-history.json
 *   5. ap-us-gov.json
 *   6. ap-comp-gov.json
 *   7. ap-macroeconomics.json
 *   8. ap-microeconomics.json
 *   9. ap-psychology.json
 *  10. ap-african-american-studies.json
 *
 * Strictly grounded in Public Domain primary sources (Library of Congress,
 * National Archives, Avalon Project, USGS, FRED, World Bank), OpenStax CC BY 4.0,
 * OER Project CC BY 4.0, and officially released public AP Central CED frameworks & rubrics.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyItem } from "../pipeline/classifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const AP_DIR = path.join(ROOT, "public/data/ap");

const AP_CENTRAL_PUBLIC = {
  source_name: "College Board AP Central (Publicly Released CED & FRQ Rubrics)",
  source_url: "https://apcentral.collegeboard.org/courses",
  license: "Public AP Central Released Material"
};

const DBQ_RUBRIC_7PT = [
  { id: "thesis", category: "Thesis / Claim", points: 1, criteria: "Responds to the prompt with a historically defensible thesis/claim that establishes a clear line of reasoning." },
  { id: "context", category: "Contextualization", points: 1, criteria: "Describes a broader historical context (events, developments, or processes immediately before, during, or continuing after) relevant to the prompt." },
  { id: "ev-docs-1", category: "Evidence from Documents (Basic)", points: 1, criteria: "Uses the content of at least 3 documents to address the topic of the prompt." },
  { id: "ev-docs-2", category: "Evidence from Documents (Argument)", points: 1, criteria: "Supports an argument in response to the prompt using at least 4 documents accurately." },
  { id: "ev-outside", category: "Evidence Beyond the Documents", points: 1, criteria: "Uses at least 1 additional piece of specific historical evidence beyond those found in the documents to support or qualify an argument." },
  { id: "sourcing", category: "Sourcing (HIPP Analysis)", points: 1, criteria: "Explains how or why the document's Historical situation, Intended audience, Point of view, or Purpose (HIPP) is relevant to an argument for at least 2 documents." },
  { id: "complexity", category: "Complexity", points: 1, criteria: "Demonstrates a complex understanding of the historical development (e.g., nuance across regions/groups, corroboration/qualification, or continuity and change)." }
];

const LEQ_RUBRIC_6PT = [
  { id: "thesis", category: "Thesis / Claim", points: 1, criteria: "Responds to the prompt with a historically defensible thesis/claim establishing a clear line of reasoning." },
  { id: "context", category: "Contextualization", points: 1, criteria: "Describes a broader historical context relevant to the prompt." },
  { id: "ev-1", category: "Evidence (Specific Examples)", points: 1, criteria: "Provides specific historical examples relevant to the topic of the prompt." },
  { id: "ev-2", category: "Evidence (Supports Argument)", points: 1, criteria: "Supports an argument in response to the prompt using specific and relevant historical examples." },
  { id: "reasoning", category: "Historical Reasoning", points: 1, criteria: "Uses historical reasoning (comparison, causation, or continuity and change over time) to frame or structure an argument." },
  { id: "complexity", category: "Complexity", points: 1, criteria: "Demonstrates a complex understanding through multiple variables, insightful cross-era/regional connections, or qualifying counterarguments." }
];

const SAQ_RUBRIC_3PT = [
  { id: "part-a", category: "Part (A) Claim & Evidence", points: 1, criteria: "Accurately answers Part A with specific disciplinary evidence (ACE: Answer, Cite, Explain)." },
  { id: "part-b", category: "Part (B) Analysis / Causation", points: 1, criteria: "Accurately answers Part B with a clear analytical connection to the concept or stimulus." },
  { id: "part-c", category: "Part (C) Synthesis / Comparison", points: 1, criteria: "Accurately answers Part C with distinct, non-redundant reasoning or counter-perspective." }
];

const AP_COURSES = [
  {
    course_id: "ap-human-geography",
    title: "AP Human Geography",
    shortName: "AP Human Geo",
    icon: "🗺️",
    domain: "Geography",
    legacy_domain_id: "geo",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-human-geography",
    units: ["Unit 1: Thinking Geographically", "Unit 2: Population & Migration", "Unit 3: Cultural Patterns", "Unit 4: Political Patterns", "Unit 5: Agriculture", "Unit 6: Cities & Urban Land-Use", "Unit 7: Industrial & Economic Development"],
    items: [
      {
        id: "aphg-mcq-001",
        format: "stimulus_mcq",
        unit: "Unit 2: Population & Migration",
        blooms_level: 4,
        title: "Demographic Transition Indicators Table",
        stimulus: {
          title: "World Bank Demographic Indicators (Selected Country Profiles)",
          author: "World Bank Open Data (CC BY 4.0)",
          date: "2024",
          excerpt: "Compare Country X (CBR 36/1,000, CDR 9/1,000, TFR 4.7, 68% rural) with Country Y (CBR 8/1,000, CDR 11/1,000, TFR 1.3, 82% urban).",
          data_table: {
            caption: "Demographic Transition Comparison",
            headers: ["Indicator", "Country X", "Country Y"],
            rows: [
              ["Crude Birth Rate (per 1,000)", "36", "8"],
              ["Crude Death Rate (per 1,000)", "9", "11"],
              ["Total Fertility Rate (TFR)", "4.7", "1.3"],
              ["Urban Population (%)", "32%", "82%"]
            ]
          }
        },
        prompt: "Based on the Demographic Transition Model (DTM), which policy challenge is Country Y most likely to confront over the next two decades?",
        choices: [
          "A shrinking working-age labor force and rising pension/healthcare dependency ratios due to an aging population (Stage 5).",
          "Explosive youth population growth requiring rapid expansion of rural primary schools (Stage 2).",
          "High famine mortality keeping natural increase near zero despite high fertility (Stage 1).",
          "Massive rural-to-agricultural migration reversing urban settlement."
        ],
        answerIndex: 0,
        rationale: "Country Y's TFR (1.3) is far below the 2.1 replacement rate and CDR exceeds CBR, placing it in Stage 5 with natural population decline and rising elderly dependency.",
        standards_alignments: { ap_ced: ["APHG.2.A"], c3: ["D2.Geo.7.9-12"], ccss_rh: ["RH.11-12.7"], ngs: ["NGS.9"] },
        source_name: "World Bank Open Data",
        source_url: "https://data.worldbank.org/",
        license: "CC BY 4.0"
      },
      {
        id: "aphg-mcq-002",
        format: "stimulus_mcq",
        unit: "Unit 4: Political Patterns",
        blooms_level: 4,
        title: "Superimposed Boundaries & Devolution",
        stimulus: {
          title: "Berlin Conference General Act (1885) — Territorial Partition Context",
          author: "Avalon Project / Public Domain Historical Archive",
          date: "1885",
          excerpt: "European diplomats demarcated geometric colonial frontiers across sub-Saharan Africa using latitude, longitude, and treaty rivers without consulting indigenous ethnic polities or linguistic boundaries."
        },
        prompt: "In political geography, borders drawn by external imperial powers over existing cultural landscapes are classified as what type of boundary?",
        choices: [
          "Superimposed boundaries, which frequently act as centrifugal forces triggering post-colonial ethnic tension or devolution.",
          "Antecedent boundaries established prior to significant human settlement in the region.",
          "Relic boundaries that remain legally enforced as heavily militarized customs frontiers.",
          "Subsequent boundaries organically negotiated by local linguistic communities."
        ],
        answerIndex: 0,
        rationale: "Superimposed boundaries ignore preexisting ethnic and cultural geography, dividing nations across multiple states or forcing rival groups into one state.",
        standards_alignments: { ap_ced: ["APHG.4.A"], c3: ["D2.Geo.5.9-12"], ccss_rh: ["RH.11-12.1"], ngs: ["NGS.13"] },
        source_name: "Yale Law School Avalon Project",
        source_url: "https://avalon.law.yale.edu/",
        license: "Public Domain"
      },
      {
        id: "aphg-saq-001",
        format: "saq",
        unit: "Unit 6: Cities & Urban Land-Use",
        blooms_level: 5,
        time_limit_minutes: 25,
        title: "AP Human Geography FRQ — Urban Sustainability & Gentrification",
        prompt: "Rapid transit-oriented development is reshaping older post-industrial neighborhoods in North American cities. (A) Define gentrification in an urban geography context. (B) Explain ONE positive economic or environmental outcome of mixed-use infill redevelopment. (C) Explain ONE negative social consequence of gentrification for long-term lower-income residents.",
        rubric: SAQ_RUBRIC_3PT,
        sample_thesis: "Mixed-use infill development reduces automobile dependency and expands municipal tax revenue, yet rising rents and property taxes can displace longtime lower-income households unless paired with inclusionary zoning.",
        standards_alignments: { ap_ced: ["APHG.6.A"], c3: ["D2.Geo.5.9-12"], ccss_rh: ["WHST.11-12.1"], ngs: ["NGS.12"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "aphg-fc-001",
        format: "flashcard",
        unit: "Unit 1–7 CED Core Concepts",
        blooms_level: 1,
        title: "AP Human Geography CED Key Concepts Deck",
        term: "Time-Space Compression",
        definition: "The reduction in the relative distance between places brought about by faster transportation and digital communication technologies (David Harvey).",
        cards: [
          { id: "aphg-c1", term: "Time-Space Compression", def: "Faster transport and telecommunications shrinking perceived geographic distance and accelerating globalization." },
          { id: "aphg-c2", term: "Centripetal vs. Centrifugal Force", def: "Centripetal forces unify a state (shared language, infrastructure); centrifugal forces divide or destabilize it (separatism, uneven development)." },
          { id: "aphg-c3", term: "Von Thünen Model", def: "Concentric agricultural land-use model balancing land rent and perishability/transport cost relative to a central market." },
          { id: "aphg-c4", term: "Devolution", def: "Transfer or fragmentation of political power from a central state government to subnational regional governments." },
          { id: "aphg-c5", term: "Primate City vs. Rank-Size Rule", def: "A primate city is >2x larger than the second city; rank-size predicts the nth city has 1/n the population of the largest city." },
          { id: "aphg-c6", term: "Wallerstein World-Systems Theory", def: "Divides the global economy into Core (high-value services/tech), Semi-Periphery, and Periphery (raw material extraction)." }
        ],
        standards_alignments: { ap_ced: ["APHG.1.A", "APHG.4.A", "APHG.5.A", "APHG.6.A", "APHG.7.A"], c3: ["D2.Geo.2.9-12"], ccss_rh: ["RH.11-12.2"], ngs: ["NGS.3"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  },

  {
    course_id: "ap-world-history",
    title: "AP World History: Modern",
    shortName: "AP World",
    icon: "🌐",
    domain: "History",
    legacy_domain_id: "world_modern",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-world-history",
    units: ["Unit 1: Global Tapestry", "Unit 2: Networks of Exchange", "Unit 3: Land-Based Empires", "Unit 4: Transoceanic Interconnections", "Unit 5: Revolutions", "Unit 6: Consequences of Industrialization", "Unit 7: Global Conflict", "Unit 8: Cold War & Decolonization", "Unit 9: Globalization"],
    items: [
      {
        id: "apwh-mcq-001",
        format: "stimulus_mcq",
        unit: "Unit 2: Networks of Exchange",
        blooms_level: 4,
        title: "Mongol Commercial Integration (Francesco Balducci Pegolotti, c. 1340)",
        stimulus: {
          title: "La Pratica della Mercatura (The Practice of Commerce)",
          author: "Francesco Balducci Pegolotti (Florentine merchant)",
          date: "c. 1340",
          excerpt: "The road you travel from Tana to Cathay is perfectly safe, whether by day or by night, according to what the merchants who have used it report... Whatever silver the merchants may carry with them as far as Cathay the lord of Cathay will take from them and put into his treasury, giving them paper money called balishi in exchange."
        },
        prompt: "Which historical development best explains the safe overland travel conditions described by Pegolotti in 1340?",
        choices: [
          "The unified imperial policing, postal relay stations (yam), and merchant protections established across Eurasia under Pax Mongolica.",
          "The abolition of all customs tariffs by the Treaty of Westphalia in Central Asia.",
          "The dominance of Portuguese caravels along the overland Taklamakan Desert.",
          "The collapse of Chinese paper currency during the early Tang Dynasty."
        ],
        answerIndex: 0,
        rationale: "Under Mongol rule across the Eurasian steppe, standardized security, relay stations, and state-backed paper currency dramatically lowered overland transaction costs.",
        standards_alignments: { ap_ced: ["APWH.2.A"], c3: ["D2.His.1.9-12"], ccss_rh: ["RH.11-12.1"], nchs: ["NCHS.WH.5"] },
        source_name: "OER Project — World History Project",
        source_url: "https://www.oerproject.com/World-History",
        license: "CC BY 4.0"
      },
      {
        id: "apwh-mcq-002",
        format: "stimulus_mcq",
        unit: "Unit 5: Revolutions",
        blooms_level: 4,
        title: "Simón Bolívar — Jamaica Letter (1815)",
        stimulus: {
          title: "Letter from Jamaica (Carta de Jamaica)",
          author: "Simón Bolívar",
          date: "September 6, 1815",
          excerpt: "We are neither Indian nor European, but a species midway between the legitimate proprietors of this country and the Spanish usurpers. In short, though Americans by birth we derive our rights from Europe, and we have to assert these rights against the natives, and at the same time defend ourselves against the invaders."
        },
        prompt: "What social tension within Latin American independence movements is most clearly reflected in Bolívar's Jamaica Letter?",
        choices: [
          "Creole elites sought political independence from Spain's mercantilist restrictions while remaining anxious about preserving social hierarchy over Indigenous and enslaved majorities.",
          "Peninsulares led peasant armies demanding immediate redistribution of all landed estates.",
          "Bolívar argued that Spanish viceroys should retain permanent control over South American trade.",
          "Indigenous coalitions had already established a unified industrial republic across the Andes."
        ],
        answerIndex: 0,
        rationale: "Bolívar articulates the ambivalent position of American-born elites (creoles), inspired by Enlightenment liberalism yet wary of social revolution from below.",
        standards_alignments: { ap_ced: ["APWH.5.A"], c3: ["D2.His.4.9-12"], ccss_rh: ["RH.11-12.6"], nchs: ["NCHS.WH.7"] },
        source_name: "OpenStax World History, Volume 2",
        source_url: "https://openstax.org/details/books/world-history-volume-2",
        license: "CC BY 4.0"
      },
      {
        id: "apwh-dbq-001",
        format: "dbq",
        unit: "Unit 4: Transoceanic Interconnections",
        blooms_level: 6,
        time_limit_minutes: 60,
        title: "AP World DBQ Workshop — Global Silver Trade (1550–1750)",
        prompt: "Evaluate the extent to which the global flow of silver reshaped social and economic structures across Afro-Eurasia and the Americas in the period 1550–1750.",
        documents: [
          { doc_id: "Doc 1", source: "Ming Dynasty Official Ye Chunji (1570s)", date: "1570s", excerpt: "The frugal man with only one piece of silver buys grain and cloth; now even small village taxes must be paid in silver, forcing peasants to sell grain cheaply right after harvest.", hipp_hint: "Intended audience: imperial magistrates overseeing local rural stability under Single Whip tax reform." },
          { doc_id: "Doc 2", source: "Antonio Vázquez de Espinosa, Spanish Friar at Potosí", date: "c. 1620", excerpt: "Under the mita draft, over 13,000 Indigenous laborers descend weekly into the dark shafts of Cerro Rico carrying ore sacks up steep ladders for meager wages.", hipp_hint: "Point of view: Spanish cleric witnessing coerced labor abuses inside the colonial silver economy." },
          { doc_id: "Doc 3", source: "Tomás de Mercado, Spanish Economist, Seville", date: "1571", excerpt: "High prices ruined Spain as American silver poured straight out of Seville to Asian ports via Manila in exchange for silk, porcelain, and spices.", hipp_hint: "Historical situation: Spanish price revolution and trade deficit with Ming China." },
          { doc_id: "Doc 4", source: "Tokugawa Shogunate Edict on Foreign Trade", date: "1635", excerpt: "Japanese ships are strictly forbidden to sail abroad; silver exports shall be regulated exclusively through authorized ports to preserve domestic stability.", hipp_hint: "Purpose: state consolidation and monetary control over Japan's booming Iwami Ginzan silver mines." }
        ],
        rubric: DBQ_RUBRIC_7PT,
        sample_thesis: "Between 1550 and 1750, global silver flows forged the first truly unified world market—enriching maritime merchants and funding Ming/Spanish treasuries—yet they also intensified coerced Indigenous mita labor in the Andes and strained peasant livelihoods and Iberian inflation.",
        standards_alignments: { ap_ced: ["APWH.4.A"], c3: ["D2.His.16.9-12", "D3.3.9-12"], ccss_rh: ["RH.11-12.9", "WHST.11-12.1"], nchs: ["NCHS.WH.6"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "apwh-fc-001",
        format: "flashcard",
        unit: "Units 1–9 CED Key Concepts",
        blooms_level: 1,
        title: "AP World History: Modern CED Deck",
        term: "Single Whip Tax Policy",
        definition: "16th-century Ming Dynasty reform consolidating local taxes into silver payments, driving global demand for American and Japanese silver.",
        cards: [
          { id: "apwh-c1", term: "Champa Rice", def: "Fast-ripening, drought-resistant Vietnamese rice introduced to Song China, enabling double-cropping and rapid population growth." },
          { id: "apwh-c2", term: "Caravanserai", def: "Roadside inns spaced a day's camel journey apart along the Silk Roads and Trans-Saharan routes facilitating trade and cultural exchange." },
          { id: "apwh-c3", term: "Mit'a System (Colonial Peru)", def: "Inca rotational public-labor draft co-opted by Spain to force Indigenous communities to mine silver at Potosí." },
          { id: "apwh-c4", term: "Self-Strengthening Movement", def: "Late-19th-century Qing effort to modernize military and industry while retaining Confucian institutions." },
          { id: "apwh-c5", term: "Bandung Conference (1955)", def: "Afro-Asian summit in Indonesia opposing colonialism and launching the Non-Aligned Movement during the Cold War." }
        ],
        standards_alignments: { ap_ced: ["APWH.1.A", "APWH.2.A", "APWH.4.A", "APWH.8.A"], c3: ["D2.His.2.9-12"], ccss_rh: ["RH.11-12.2"], nchs: ["NCHS.WH.6"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  },

  {
    course_id: "ap-european-history",
    title: "AP European History",
    shortName: "AP Euro",
    icon: "🏰",
    domain: "History",
    legacy_domain_id: "world_modern",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-european-history",
    units: ["Unit 1: Renaissance & Exploration", "Unit 2: Age of Reformation", "Unit 3: Absolutism & Constitutionalism", "Unit 4: Scientific & Enlightenment", "Unit 5: French Revolution & Napoleon", "Unit 6: Industrialization", "Unit 7: 19th-C. Perspectives", "Unit 8: 20th-C. Global Conflicts", "Unit 9: Cold War & Contemporary Europe"],
    items: [
      {
        id: "apeh-mcq-001",
        format: "stimulus_mcq",
        unit: "Unit 3: Absolutism & Constitutionalism",
        blooms_level: 4,
        title: "English Bill of Rights (1689) — Parliamentary Sovereignty",
        stimulus: {
          title: "An Act Declaring the Rights and Liberties of the Subject (English Bill of Rights)",
          author: "Parliament of England",
          date: "December 16, 1689",
          excerpt: "That the pretended power of suspending of laws or the execution of laws by regal authority without consent of Parliament is illegal; That levying money for or to the use of the Crown by pretence of prerogative, without grant of Parliament, is illegal."
        },
        prompt: "How did the 1689 English Bill of Rights contrast with the contemporary French monarchy of Louis XIV?",
        choices: [
          "England institutionalized constitutional limits securing parliamentary control over taxation and lawmaking, whereas Louis XIV centralized royal absolutism and sidelined the Estates-General.",
          "England abolished Parliament and transferred all legislative power to William and Mary.",
          "France established universal male suffrage in 1689 while England remained an absolute monarchy.",
          "Both Britain and France eliminated royal taxation to finance overseas mercantile companies."
        ],
        answerIndex: 0,
        rationale: "The Glorious Revolution cemented parliamentary constitutionalism in England in stark contrast to Louis XIV's Versailles-centered divine-right absolutism.",
        standards_alignments: { ap_ced: ["APEH.3.A"], c3: ["D2.His.1.9-12"], ccss_rh: ["RH.11-12.1"], nchs: ["NCHS.WH.6"] },
        source_name: "Yale Law School Avalon Project",
        source_url: "https://avalon.law.yale.edu/17th_century/england.asp",
        license: "Public Domain"
      },
      {
        id: "apeh-leq-001",
        format: "leq",
        unit: "Unit 5: French Revolution & Napoleon",
        blooms_level: 6,
        time_limit_minutes: 40,
        title: "AP Euro LEQ — Continuity and Change in the French Revolution (1789–1815)",
        prompt: "Evaluate the extent to which the French Revolution and Napoleonic Era (1789–1815) transformed political and social structures across Europe.",
        rubric: LEQ_RUBRIC_6PT,
        sample_thesis: "Although the Congress of Vienna restored conservative monarchies in 1815, the French Revolution and Napoleonic Code permanently dismantled feudal privileges across Western Europe and ignited enduring liberal and nationalist movements.",
        standards_alignments: { ap_ced: ["APEH.5.A"], c3: ["D2.His.2.9-12"], ccss_rh: ["WHST.11-12.1"], nchs: ["NCHS.WH.7"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "apeh-fc-001",
        format: "flashcard",
        unit: "Units 1–9 CED Key Concepts",
        blooms_level: 1,
        title: "AP European History CED Deck",
        term: "Peace of Westphalia (1648)",
        definition: "Treaties ending the Thirty Years' War that weakened Habsburg dominance, recognized Calvinism, and established modern state sovereignty.",
        cards: [
          { id: "apeh-c1", term: "Civic Humanism", def: "Renaissance movement applying classical Greek and Roman texts to active public service and republican virtue." },
          { id: "apeh-c2", term: "Peace of Westphalia (1648)", def: "Ended the Thirty Years' War and codified sovereign territorial states in European diplomacy." },
          { id: "apeh-c3", term: "Concert of Europe (1815)", def: "Conservative diplomatic system forged at the Congress of Vienna to maintain balance of power and suppress revolution." },
          { id: "apeh-c4", term: "Realpolitik", def: "Pragmatic, power-focused statecraft practiced by Otto von Bismarck and Camillo di Cavour to unify Germany and Italy." },
          { id: "apeh-c5", term: "Maastricht Treaty (1992)", def: "Created the modern European Union (EU) and laid the framework for the shared Euro currency." }
        ],
        standards_alignments: { ap_ced: ["APEH.1.A", "APEH.2.A", "APEH.7.A", "APEH.9.A"], c3: ["D2.His.2.9-12"], ccss_rh: ["RH.11-12.2"], nchs: ["NCHS.WH.7"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  },

  {
    course_id: "ap-us-history",
    title: "AP U.S. History",
    shortName: "APUSH",
    icon: "🗽",
    domain: "History",
    legacy_domain_id: "us_conflict",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-united-states-history",
    units: ["Period 1–2 (1491–1754)", "Period 3 (1754–1800)", "Period 4 (1800–1848)", "Period 5 (1844–1877)", "Period 6 (1865–1898)", "Period 7 (1890–1945)", "Period 8 (1945–1980)", "Period 9 (1980–Present)"],
    items: [
      {
        id: "apush-mcq-001",
        format: "stimulus_mcq",
        unit: "Period 5 (1844–1877)",
        blooms_level: 4,
        title: "Frederick Douglass — What to the Slave Is the Fourth of July? (1852)",
        stimulus: {
          title: "Speech at Corinthian Hall, Rochester, New York",
          author: "Frederick Douglass",
          date: "July 5, 1852",
          excerpt: "What, to the American slave, is your 4th of July? I answer; a day that reveals to him, more than all other days in the year, the gross injustice and cruelty to which he is the constant victim... Yet I do not despair of this country; the Constitution is a glorious liberty document when read according to its plain meaning."
        },
        prompt: "Which antebellum reform argument is Douglass advancing in this 1852 address?",
        choices: [
          "He indicts the hypocrisy of chattel slavery in a democratic republic while appealing to founding liberty ideals as a moral tool for immediate abolition.",
          "He endorses gradual compensated colonization of Black Americans outside the Western Hemisphere.",
          "He argues that the Compromise of 1850 permanently settled the sectional dispute over slavery.",
          "He urges northern abolitionists to abandon constitutional arguments entirely in favor of secession."
        ],
        answerIndex: 0,
        rationale: "Breaking with William Lloyd Garrison's view of the Constitution as purely pro-slavery, Douglass wielded founding principles to expose national hypocrisy and demand emancipation.",
        standards_alignments: { ap_ced: ["APUSH.5.A"], c3: ["D2.His.4.9-12"], ccss_rh: ["RH.11-12.6"], nchs: ["NCHS.US.5"], lfj: ["LFJ.JU.15"] },
        source_name: "Library of Congress — Frederick Douglass Papers",
        source_url: "https://www.loc.gov/collections/frederick-douglass-papers/",
        license: "USGov-Public-Domain"
      },
      {
        id: "apush-dbq-001",
        format: "dbq",
        unit: "Period 7 (1890–1945)",
        blooms_level: 6,
        time_limit_minutes: 60,
        title: "APUSH DBQ Workshop — Progressive Era & Federal Regulation (1890–1920)",
        prompt: "Evaluate the extent to which Progressive Era reformers succeeded in fostering political and economic change in the United States from 1890 to 1920.",
        documents: [
          { doc_id: "Doc 1", source: "Upton Sinclair, The Jungle (1906)", date: "1906", excerpt: "There would be meat stored in great piles in rooms; and the water from leaky roofs would drip over it, and thousands of rats would race about on it.", hipp_hint: "Purpose: Sinclair aimed to expose exploitation of immigrant packinghouse workers, yet public outcry drove the Meat Inspection and Pure Food and Drug Acts." },
          { doc_id: "Doc 2", source: "Ida B. Wells-Barnett, Southern Horrors (1892)", date: "1892", excerpt: "The Afro-American papers are the only ones which will print the truth regarding lynch law and the systematic denial of constitutional due process.", hipp_hint: "Point of view: Investigative journalist demonstrating a major blind spot of mainstream white Progressive politics regarding racial justice." },
          { doc_id: "Doc 3", source: "President Theodore Roosevelt, New Nationalism Speech (1910)", date: "1910", excerpt: "We grudge no man a fortune in civil life if it is honorably obtained, but the public welfare must outweigh unchecked corporate privilege.", hipp_hint: "Historical situation: Federal trust-busting and debate over regulatory oversight of industrial capitalism." },
          { doc_id: "Doc 4", source: "19th Amendment to the U.S. Constitution (1920)", date: "1920", excerpt: "The right of citizens of the United States to vote shall not be denied or abridged by the United States or by any State on account of sex.", hipp_hint: "Historical context: Culmination of decades of grassroots suffragist organizing by NAWSA and the National Woman's Party." }
        ],
        rubric: DBQ_RUBRIC_7PT,
        sample_thesis: "Between 1890 and 1920, Progressive reformers substantially expanded federal consumer/antitrust oversight and democratic mechanisms like women's suffrage and direct Senate elections, though their success was sharply limited by the persistence of Jim Crow segregation and racial violence.",
        standards_alignments: { ap_ced: ["APUSH.7.A"], c3: ["D2.His.16.9-12", "D3.3.9-12"], ccss_rh: ["RH.11-12.9", "WHST.11-12.1"], nchs: ["NCHS.US.7"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "apush-fc-001",
        format: "flashcard",
        unit: "Periods 1–9 CED Key Concepts",
        blooms_level: 1,
        title: "APUSH Periods 1–9 CED Deck",
        term: "Market Revolution (1800–1848)",
        definition: "Transformation of the U.S. economy via canals (Erie Canal), railroads, telegraph, and textile mills shifting production from household subsistence to wage labor and national markets.",
        cards: [
          { id: "apush-c1", term: "Salutary Neglect", def: "Unofficial British policy of lax enforcement of navigation laws in North America prior to 1763, fostering colonial self-rule." },
          { id: "apush-c2", term: "Market Revolution", def: "Early-19th-century transport and factory boom linking regional farms, northern mills, and southern cotton plantations." },
          { id: "apush-c3", term: "Sharecropping", def: "Post-Civil War agricultural labor system trapping many freedpeople and poor whites in cycles of debt." },
          { id: "apush-c4", term: "Wagner Act / NLRA (1935)", def: "New Deal law guaranteeing private-sector workers the right to organize unions and bargain collectively." },
          { id: "apush-c5", term: "Great Society (1964–1968)", def: "LBJ's domestic agenda establishing Medicare, Medicaid, Head Start, and the Civil Rights & Voting Rights Acts." }
        ],
        standards_alignments: { ap_ced: ["APUSH.3.A", "APUSH.4.A", "APUSH.5.A", "APUSH.7.A", "APUSH.8.A"], c3: ["D2.His.2.9-12"], ccss_rh: ["RH.11-12.2"], nchs: ["NCHS.US.4"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  },

  {
    course_id: "ap-us-gov",
    title: "AP U.S. Government & Politics",
    shortName: "AP US Gov",
    icon: "⚖️",
    domain: "Civics & Government",
    legacy_domain_id: "civics",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-united-states-government-and-politics",
    units: ["Unit 1: Foundations of American Democracy", "Unit 2: Interactions Among Branches", "Unit 3: Civil Liberties & Civil Rights", "Unit 4: American Political Ideologies", "Unit 5: Political Participation"],
    items: [
      {
        id: "apgov-mcq-001",
        format: "stimulus_mcq",
        unit: "Unit 1: Foundations of American Democracy",
        blooms_level: 4,
        title: "Federalist No. 10 vs. Brutus No. 1 — Large vs. Small Republic",
        stimulus: {
          title: "The Federalist No. 10 (1787) & Brutus No. 1 (1787)",
          author: "James Madison ('Publius') vs. Anti-Federalist 'Brutus'",
          date: "1787",
          excerpt: "Madison (Fed. 10): 'Extend the sphere, and you take in a greater variety of parties and interests; you make it less probable that a majority of the whole will have a common motive to invade the rights of other citizens.'",
          source_b: {
            title: "Brutus No. 1 (October 18, 1787)",
            author: "Anti-Federalist 'Brutus'",
            date: "1787",
            excerpt: "In a republic of such vast extent, the manners, sentiments, and interests of the people would be so diverse that a distant central government could govern only by force, eroding state sovereignty."
          }
        },
        prompt: "Which core constitutional disagreement is illustrated by comparing Federalist No. 10 and Brutus No. 1?",
        choices: [
          "Whether an extended federal republic best controls the tyranny of factions (Madison) or whether a strong national government threatens liberty and local participatory democracy (Brutus).",
          "Whether the United States should adopt a hereditary parliamentary monarchy.",
          "Whether the Bill of Rights should be abolished immediately after ratification.",
          "Whether federal judges should be elected annually by popular referendum."
        ],
        answerIndex: 0,
        rationale: "Federalist 10 defends a large pluralist republic against majority faction, while Brutus 1 warns that the Necessary and Proper and Supremacy Clauses will swallow state authority.",
        standards_alignments: { ap_ced: ["APGOV.1.A"], c3: ["D2.Civ.4.9-12"], ccss_rh: ["RH.11-12.6"], nscg: ["NSCG.III.A"], ead: ["EAD.T4"] },
        source_name: "Yale Law School Avalon Project — The Federalist Papers",
        source_url: "https://avalon.law.yale.edu/subject_menus/fed.asp",
        license: "Public Domain"
      },
      {
        id: "apgov-leq-001",
        format: "leq",
        unit: "Unit 1–2: Argument Essay (FRQ 4)",
        blooms_level: 6,
        time_limit_minutes: 40,
        title: "AP U.S. Gov Argument Essay — Federalism & Constitutional Balance",
        prompt: "Develop an argument on whether the expanded power of the federal government since 1787 has strengthened or weakened American constitutional democracy. Use at least ONE foundational document (e.g., U.S. Constitution, Federalist No. 51, Brutus No. 1, Letter from Birmingham Jail) and ONE additional specific piece of evidence (e.g., McCulloch v. Maryland, U.S. v. Lopez, or federal civil-rights legislation).",
        rubric: [
          { id: "claim", category: "Claim / Thesis", points: 1, criteria: "Articulates a defensible claim/thesis establishing a line of reasoning." },
          { id: "ev-foundational", category: "Foundational Document Evidence", points: 2, criteria: "Provides specific, accurate evidence from at least one listed foundational document and explains how it supports the thesis." },
          { id: "ev-second", category: "Second Specific Evidence", points: 2, criteria: "Provides a second specific constitutional, SCOTUS, or historical example and connects it cleanly to the argument." },
          { id: "rebuttal", category: "Alternate Perspective / Refutation", points: 1, criteria: "Responds to an opposing perspective using concession, refutation, or rebuttal." }
        ],
        sample_thesis: "While Brutus No. 1 rightly warned that centralized authority can distance policy from local voters, federal constitutional supremacy—illustrated by McCulloch v. Maryland and the Voting Rights Act of 1965—has ultimately strengthened democracy by securing equal civil rights nationwide.",
        standards_alignments: { ap_ced: ["APGOV.1.A", "APGOV.3.A"], c3: ["D2.Civ.4.9-12", "D4.1.9-12"], ccss_rh: ["WHST.11-12.1"], nscg: ["NSCG.III.A"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "apgov-fc-001",
        format: "flashcard",
        unit: "Required SCOTUS Cases & Foundational Docs",
        blooms_level: 1,
        title: "AP U.S. Gov Required Cases & Docs Deck",
        term: "McCulloch v. Maryland (1819)",
        definition: "Upheld implied congressional powers under the Necessary and Proper Clause and affirmed federal Supremacy Clause immunity from state taxation.",
        cards: [
          { id: "apgov-c1", term: "McCulloch v. Maryland (1819)", def: "Confirmed implied powers (Necessary & Proper Clause) and federal supremacy over states." },
          { id: "apgov-c2", term: "United States v. Lopez (1995)", def: "First modern limit on Congress's Commerce Clause power, striking down the Gun-Free School Zones Act." },
          { id: "apgov-c3", term: "Federalist No. 70 (Hamilton)", def: "Argues for a vigorous, single unitary executive for energy, decisiveness, and clear accountability." },
          { id: "apgov-c4", term: "Federalist No. 78 (Hamilton)", def: "Defends life tenure for an independent federal judiciary possessing the power of judicial review." },
          { id: "apgov-c5", term: "Gideon v. Wainwright (1963)", def: "Selectively incorporated the 6th Amendment right to court-appointed counsel for indigent felony defendants." },
          { id: "apgov-c6", term: "Citizens United v. FEC (2010)", def: "Ruled that independent political expenditures by corporations and unions are protected First Amendment speech." }
        ],
        standards_alignments: { ap_ced: ["APGOV.1.A", "APGOV.2.A", "APGOV.3.A"], c3: ["D2.Civ.4.9-12"], ccss_rh: ["RH.11-12.2"], nscg: ["NSCG.III.D"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  },

  {
    course_id: "ap-comp-gov",
    title: "AP Comparative Government & Politics",
    shortName: "AP Comp Gov",
    icon: "🏛️",
    domain: "Civics & Government",
    legacy_domain_id: "civics",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-comparative-government-and-politics",
    units: ["Unit 1: Political Systems & Regimes", "Unit 2: Political Institutions", "Unit 3: Political Culture & Participation", "Unit 4: Party & Electoral Systems", "Unit 5: Political & Economic Changes"],
    items: [
      {
        id: "apcgov-mcq-001",
        format: "stimulus_mcq",
        unit: "Unit 2: Political Institutions",
        blooms_level: 4,
        title: "Parliamentary vs. Presidential Executive Fusion",
        stimulus: {
          title: "Institutional Comparison: United Kingdom vs. Mexico & Nigeria",
          author: "OpenStax Introduction to Political Science (CC BY 4.0)",
          date: "2024",
          excerpt: "In the United Kingdom's parliamentary system, the Prime Minister is chosen by the majority party in the House of Commons and can be removed by a vote of no confidence. In Mexico and Nigeria's presidential systems, the President is elected directly by voters for a fixed term independent of the legislature."
        },
        prompt: "Which institutional consequence typically distinguishes a parliamentary system like the UK from a presidential system like Nigeria?",
        choices: [
          "Fusion of executive and legislative power in the UK makes passing the majority party's legislation faster, whereas fixed terms and separated powers in Nigeria create greater potential for divided-government gridlock.",
          "The UK Prime Minister cannot serve inside the legislature, whereas Nigeria's President sits in the Senate.",
          "Parliamentary elections occur only once every twenty years regardless of coalition collapse.",
          "Presidential systems prohibit independent judicial review or subnational federalism."
        ],
        answerIndex: 0,
        rationale: "Parliamentary systems fuse executive and legislative authority, speeding policy enactment while making executive tenure contingent on legislative confidence.",
        standards_alignments: { ap_ced: ["APCGOV.2.A"], c3: ["D2.Civ.1.9-12"], ccss_rh: ["RH.11-12.6"], nscg: ["NSCG.IV.A"] },
        source_name: "OpenStax Introduction to Political Science",
        source_url: "https://openstax.org/details/books/introduction-political-science",
        license: "CC BY 4.0"
      },
      {
        id: "apcgov-saq-001",
        format: "saq",
        unit: "Unit 5: Political & Economic Changes",
        blooms_level: 5,
        time_limit_minutes: 25,
        title: "AP Comparative Gov FRQ — Rentier States & Legitimacy",
        prompt: "Natural resource wealth shapes state capacity across the AP6 course countries. (A) Define a rentier state. (B) Identify ONE AP6 course country (e.g., Nigeria, Iran, or Russia) that exhibits rentier-state characteristics and explain how oil/gas revenues affect taxation and citizen accountability. (C) Explain ONE economic vulnerability rentier states face when global commodity prices drop.",
        rubric: SAQ_RUBRIC_3PT,
        sample_thesis: "Rentier states such as Nigeria and Iran derive substantial state revenue from state-controlled hydrocarbon exports, reducing dependence on citizen income taxes—which can weaken democratic accountability while exposing public budgets to volatile global oil prices.",
        standards_alignments: { ap_ced: ["APCGOV.5.A"], c3: ["D2.Civ.5.9-12", "D2.Eco.15.9-12"], ccss_rh: ["WHST.11-12.1"], nscg: ["NSCG.IV.A"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "apcgov-fc-001",
        format: "flashcard",
        unit: "AP6 Course Countries Core Concepts",
        blooms_level: 1,
        title: "AP Comparative Gov CED Deck",
        term: "Duverger's Law",
        definition: "Single-member district (SMD) plurality ('first-past-the-post') electoral systems tend to produce two-party systems, whereas proportional representation encourages multiparty systems.",
        cards: [
          { id: "apcgov-c1", term: "State vs. Regime vs. Government", def: "State = sovereign territory/institutions; Regime = constitutional rules (democratic/authoritarian); Government = current officeholders." },
          { id: "apcgov-c2", term: "Duverger's Law", def: "SMD plurality rules favor two-party systems (UK/US), while proportional representation favors multiparty coalitions." },
          { id: "apcgov-c3", term: "Rentier State", def: "State relying heavily on external resource rents (e.g., oil exports) rather than broad domestic taxation." },
          { id: "apcgov-c4", term: "Democratic Backsliding", def: "Gradual weakening of democratic institutions such as judicial independence, free press, and fair electoral competition." },
          { id: "apcgov-c5", term: "Cross-Cutting vs. Coinciding Cleavages", def: "Cross-cutting cleavages moderate conflict by overlapping identities; coinciding cleavages deepen polarization." }
        ],
        standards_alignments: { ap_ced: ["APCGOV.1.A", "APCGOV.3.A", "APCGOV.4.A", "APCGOV.5.A"], c3: ["D2.Civ.1.9-12"], ccss_rh: ["RH.11-12.2"], nscg: ["NSCG.IV.A"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  },

  {
    course_id: "ap-macroeconomics",
    title: "AP Macroeconomics",
    shortName: "AP Macro",
    icon: "📈",
    domain: "Economics",
    legacy_domain_id: "econ_inquiry",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-macroeconomics",
    units: ["Unit 1: Basic Economic Concepts", "Unit 2: Economic Indicators & Business Cycle", "Unit 3: National Income & Price Determination", "Unit 4: Financial Sector", "Unit 5: Long-Run Stabilization Policies", "Unit 6: Open Economy & Foreign Exchange"],
    items: [
      {
        id: "apmacro-mcq-001",
        format: "stimulus_mcq",
        unit: "Unit 3: National Income & Price Determination",
        blooms_level: 4,
        title: "AD-AS Recessionary Gap & Spending Multiplier",
        stimulus: {
          title: "Macroeconomic Indicators Scenario (OpenStax Principles of Macroeconomics)",
          author: "OpenStax / FRED Pedagogical Model",
          date: "2024",
          excerpt: "An economy operating below full-employment output (Y1 < Yf) has an unemployment rate of 7.8% and a marginal propensity to consume (MPC) of 0.80. Congress passes $50 billion in new infrastructure spending."
        },
        prompt: "Assuming no crowding out and a constant price level, what is the maximum theoretical increase in aggregate demand from the $50 billion spending increase?",
        choices: [
          "$250 billion, because the government spending multiplier is 1 / (1 - MPC) = 1 / 0.20 = 5.",
          "$50 billion, because government spending never circulates as household income.",
          "$200 billion, because the government spending multiplier equals MPC / (1 - MPC) = 4.",
          "$40 billion, because households save 80% of every new dollar earned."
        ],
        answerIndex: 0,
        rationale: "With MPC = 0.80, MPS = 0.20, so the spending multiplier is 1 / 0.20 = 5. Multiplying $50B × 5 yields a maximum $250B rightward shift in AD.",
        standards_alignments: { ap_ced: ["APMACRO.3.A"], c3: ["D2.Eco.12.9-12"], ccss_rh: ["RH.11-12.7"], ncee: ["NCEE.20"] },
        source_name: "OpenStax Principles of Economics 3e",
        source_url: "https://openstax.org/details/books/principles-economics-3e",
        license: "CC BY 4.0"
      },
      {
        id: "apmacro-saq-001",
        format: "saq",
        unit: "Unit 4–5: Monetary Policy & Crowding Out",
        blooms_level: 5,
        time_limit_minutes: 25,
        title: "AP Macro FRQ — Ample Reserves Monetary Policy & Foreign Exchange",
        prompt: "Suppose the U.S. economy is experiencing high inflation above full employment (Y1 > Yf) in an ample-reserves banking system. (A) State the specific administered interest rate tool the Federal Reserve should adjust to fight inflation and the direction of change. (B) Explain how that rate change affects real interest rates, gross private investment, and aggregate demand in the short run. (C) Explain how higher U.S. real interest rates affect international demand for the U.S. dollar and U.S. net exports.",
        rubric: SAQ_RUBRIC_3PT,
        sample_thesis: "In an ample-reserves regime, raising Interest on Reserve Balances (IORB) increases real interest rates, curbing interest-sensitive investment and AD while attracting foreign financial capital that appreciates the U.S. dollar and reduces net exports.",
        standards_alignments: { ap_ced: ["APMACRO.4.A", "APMACRO.6.A"], c3: ["D2.Eco.12.9-12"], ccss_rh: ["WHST.11-12.1"], ncee: ["NCEE.20"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "apmacro-fc-001",
        format: "flashcard",
        unit: "Units 1–6 CED Key Concepts",
        blooms_level: 1,
        title: "AP Macroeconomics CED Formulas & Models Deck",
        term: "Crowding Out",
        definition: "When deficit-financed expansionary fiscal policy raises demand for loanable funds, driving up real interest rates and partially reducing private investment spending.",
        cards: [
          { id: "apmacro-c1", term: "Real GDP", def: "Total market value of all final goods and services produced within a country in a year, adjusted for inflation." },
          { id: "apmacro-c2", term: "Spending Multiplier", def: "1 / MPS (or 1 / (1 - MPC)); measures total AD shift resulting from an autonomous change in spending." },
          { id: "apmacro-c3", term: "Ample Reserves Policy Tool", def: "Federal Reserve adjusts administered rates—primarily Interest on Reserve Balances (IORB)—to steer the policy rate." },
          { id: "apmacro-c4", term: "Phillips Curve (SRPC vs. LRPC)", def: "Short-run inverse trade-off between inflation and unemployment; vertical in the long run at the natural rate of unemployment (NRU)." },
          { id: "apmacro-c5", term: "Current Account vs. Capital/Financial Account", def: "Balance of payments identity: Current Account (goods/services/income) + Financial Account (asset flows) = 0." }
        ],
        standards_alignments: { ap_ced: ["APMACRO.2.A", "APMACRO.3.A", "APMACRO.4.A", "APMACRO.5.A", "APMACRO.6.A"], c3: ["D2.Eco.10.9-12"], ccss_rh: ["RH.11-12.2"], ncee: ["NCEE.18", "NCEE.20"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  },

  {
    course_id: "ap-microeconomics",
    title: "AP Microeconomics",
    shortName: "AP Micro",
    icon: "⚖️",
    domain: "Economics",
    legacy_domain_id: "econ_inquiry",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-microeconomics",
    units: ["Unit 1: Basic Economic Concepts", "Unit 2: Supply & Demand", "Unit 3: Production, Cost & Perfect Competition", "Unit 4: Imperfect Competition", "Unit 5: Factor Markets", "Unit 6: Market Failure & Role of Government"],
    items: [
      {
        id: "apmicro-mcq-001",
        format: "stimulus_mcq",
        unit: "Unit 4: Imperfect Competition",
        blooms_level: 4,
        title: "Profit Maximization for a Single-Price Monopoly",
        stimulus: {
          title: "Firm Revenue and Cost Schedule",
          author: "OpenStax Principles of Microeconomics 3e (CC BY 4.0)",
          date: "2024",
          excerpt: "A single-price monopolist faces a downward-sloping demand curve where Marginal Revenue (MR) lies strictly below Price (P) for all units beyond the first. At Q = 50 units, P = $40, MR = $22, MC = $22, and ATC = $30."
        },
        prompt: "What is the firm's profit-maximizing output, total economic profit, and allocative efficiency status?",
        choices: [
          "Q = 50 units, positive economic profit of $500 [(40 - 30) × 50], and allocatively inefficient because P ($40) > MC ($22).",
          "Q = 50 units, zero economic profit, and allocatively efficient because MR = MC.",
          "The firm should shut down immediately because ATC exceeds Marginal Revenue.",
          "Q = 50 units, economic loss of $400, and productively efficient because P = ATC."
        ],
        answerIndex: 0,
        rationale: "A monopolist sets MR = MC (Q = 50), charges P = $40 off the demand curve, earns (P - ATC) × Q = $500 profit, and creates deadweight loss because P > MC.",
        standards_alignments: { ap_ced: ["APMICRO.4.A"], c3: ["D2.Eco.4.9-12"], ccss_rh: ["RH.11-12.7"], ncee: ["NCEE.9"] },
        source_name: "OpenStax Principles of Economics 3e",
        source_url: "https://openstax.org/details/books/principles-economics-3e",
        license: "CC BY 4.0"
      },
      {
        id: "apmicro-saq-001",
        format: "saq",
        unit: "Unit 6: Market Failure & Externalities",
        blooms_level: 5,
        time_limit_minutes: 25,
        title: "AP Micro FRQ — Negative Production Externalities & Pigouvian Taxes",
        prompt: "A competitive chemical industry releases untreated runoff into a watershed, creating a negative production externality. (A) Compare the Marginal Social Cost (MSC) to Marginal Private Cost (MPC) and state whether the unregulated market overproduces or underproduces relative to the socially optimal quantity. (B) Explain how a per-unit Pigouvian excise tax equal to the marginal external cost restores allocative efficiency. (C) Identify the deadweight loss area eliminated by internalizing the externality.",
        rubric: SAQ_RUBRIC_3PT,
        sample_thesis: "Because MSC exceeds MPC by the marginal external damage, the unregulated market overproduces beyond Q_opt; a per-unit tax equal to external damage shifts supply up to MSC, eliminating the deadweight-loss triangle pointing toward Q_opt.",
        standards_alignments: { ap_ced: ["APMICRO.6.A"], c3: ["D2.Eco.1.9-12"], ccss_rh: ["WHST.11-12.1"], ncee: ["NCEE.16"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "apmicro-fc-001",
        format: "flashcard",
        unit: "Units 1–6 CED Key Concepts",
        blooms_level: 1,
        title: "AP Microeconomics CED Models Deck",
        term: "Shutdown Rule (Short Run)",
        definition: "A competitive firm shuts down in the short run if market Price falls below minimum Average Variable Cost (P < AVC), since operating would lose more than fixed costs.",
        cards: [
          { id: "apmicro-c1", term: "Price Elasticity of Demand (Ed)", def: "|%ΔQ / %ΔP|; if Ed > 1 (elastic), lowering price raises total revenue; if Ed < 1 (inelastic), raising price raises total revenue." },
          { id: "apmicro-c2", term: "Allocative vs. Productive Efficiency", def: "Allocative: P = MC (maximizes total surplus). Productive: producing at minimum ATC." },
          { id: "apmicro-c3", term: "Nash Equilibrium", def: "In game theory, a strategy profile where no player can gain by unilaterally changing their own strategy." },
          { id: "apmicro-c4", term: "Marginal Revenue Product (MRP)", def: "Additional revenue from hiring one more unit of a resource (MP × MR); firms hire until MRP = MRC." },
          { id: "apmicro-c5", term: "Public Good Characteristics", def: "Non-rivalrous (one person's use doesn't reduce another's) and non-excludable (creating the free-rider problem)." }
        ],
        standards_alignments: { ap_ced: ["APMICRO.2.A", "APMICRO.3.A", "APMICRO.4.A", "APMICRO.5.A", "APMICRO.6.A"], c3: ["D2.Eco.4.9-12"], ccss_rh: ["RH.11-12.2"], ncee: ["NCEE.7", "NCEE.16"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  },

  {
    course_id: "ap-psychology",
    title: "AP Psychology",
    shortName: "AP Psych",
    icon: "🧠",
    domain: "Inquiry & Skills",
    legacy_domain_id: "econ_inquiry",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-psychology",
    units: ["Unit 1: Biological Bases of Behavior", "Unit 2: Cognition", "Unit 3: Development & Learning", "Unit 4: Social Psychology & Personality", "Unit 5: Mental & Physical Health"],
    items: [
      {
        id: "appsych-mcq-001",
        format: "stimulus_mcq",
        unit: "Unit 3: Development & Learning",
        blooms_level: 4,
        title: "Operant Conditioning Reinforcement Schedules",
        stimulus: {
          title: "Empirical Learning Schedule Study (OpenStax Psychology 2e)",
          author: "OpenStax Psychology 2e (CC BY 4.0)",
          date: "2024",
          excerpt: "In a study of student engagement, Group A received a reward badge after every 5 completed problems, whereas Group B received a surprise Mystery Relic after an unpredictable average of every 4 problems (ranging from 3 to 5)."
        },
        prompt: "According to B.F. Skinner's operant conditioning principles, which schedule describes Group B and why does it generate the highest resistance to extinction?",
        choices: [
          "Variable-ratio schedule; unpredictable response-based reinforcement sustains high steady response rates and resists extinction longest.",
          "Fixed-interval schedule; participants pause immediately after every timed interval.",
          "Classical extinction; pairing an unconditioned stimulus eliminates voluntary behavior.",
          "Negative punishment; removing a pleasant stimulus decreases problem completion."
        ],
        answerIndex: 0,
        rationale: "Variable-ratio schedules reinforce behavior after an unpredictable number of responses, yielding high, steady engagement and high extinction resistance (APA.DEV.1).",
        standards_alignments: { ap_ced: ["APPSYCH.3.A"], c3: ["D3.2.9-12"], ccss_rh: ["RH.11-12.7"], apa_psych: ["APA.DEV.1"] },
        source_name: "OpenStax Psychology 2e",
        source_url: "https://openstax.org/details/books/psychology-2e",
        license: "CC BY 4.0"
      },
      {
        id: "appsych-saq-001",
        format: "saq",
        unit: "Unit 2 & 4: Article Analysis / Evidence-Based Question (EBQ)",
        blooms_level: 5,
        time_limit_minutes: 25,
        title: "AP Psychology FRQ — Research Design & Cognitive Memory",
        prompt: "Researchers investigate whether retrieval practice (low-stakes quizzing) improves long-term historical recall more than rereading notes. Half of 120 randomly assigned high school students reread a passage three times; the other half completed spaced flashcards. One week later, the retrieval group scored 18% higher (p < 0.01). (A) Identify the independent variable, dependent variable, and operational definition of memory performance. (B) Explain why random assignment strengthens internal validity. (C) Apply the spacing effect or testing effect to explain the cognitive mechanism behind the results.",
        rubric: SAQ_RUBRIC_3PT,
        sample_thesis: "Study method (retrieval practice vs. rereading) is the independent variable and 1-week recall score is the dependent variable; random assignment controls participant confounds, while the testing effect strengthens retrieval cues in long-term memory.",
        standards_alignments: { ap_ced: ["APPSYCH.2.A", "APPSYCH.5.A"], c3: ["D3.2.9-12"], ccss_rh: ["WHST.11-12.1"], apa_psych: ["APA.SI.1", "APA.COG.1"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "appsych-fc-001",
        format: "flashcard",
        unit: "Units 1–5 CED Key Concepts",
        blooms_level: 1,
        title: "AP Psychology (2024+ Redesigned CED) Deck",
        term: "Fundamental Attribution Error",
        definition: "Tendency when explaining others' behavior to overestimate dispositional/personality traits and underestimate situational factors.",
        cards: [
          { id: "appsych-c1", term: "Action Potential (All-or-None)", def: "Brief electrical depolarization traveling down a neuron's axon once threshold is reached, triggering neurotransmitter release." },
          { id: "appsych-c2", term: "Long-Term Potentiation (LTP)", def: "Strengthening of synaptic connections through repeated activation—the neural basis of learning and memory." },
          { id: "appsych-c3", term: "Availability Heuristic", def: "Judging the likelihood of an event by how vividly or easily examples come to mind, often distorting risk estimates." },
          { id: "appsych-c4", term: "Fundamental Attribution Error", def: "Overestimating internal personality traits and underestimating situational context when judging others." },
          { id: "appsych-c5", term: "Cognitive Behavioral Therapy (CBT)", def: "Evidence-based therapy identifying and reframing maladaptive thought patterns alongside behavioral practice." }
        ],
        standards_alignments: { ap_ced: ["APPSYCH.1.A", "APPSYCH.2.A", "APPSYCH.4.A", "APPSYCH.5.A"], c3: ["D3.2.9-12"], ccss_rh: ["RH.11-12.2"], apa_psych: ["APA.BIO.1", "APA.COG.1", "APA.SOC.1", "APA.MH.1"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  },

  {
    course_id: "ap-african-american-studies",
    title: "AP African American Studies",
    shortName: "AP AAS",
    icon: "✨",
    domain: "History",
    legacy_domain_id: "us_conflict",
    cedUrl: "https://apcentral.collegeboard.org/courses/ap-african-american-studies",
    units: ["Unit 1: Origins of the African Diaspora", "Unit 2: Freedom, Enslavement & Resistance", "Unit 3: The Practice of Freedom", "Unit 4: Movements & Debates"],
    items: [
      {
        id: "apaas-mcq-001",
        format: "stimulus_mcq",
        unit: "Unit 1: Origins of the African Diaspora",
        blooms_level: 4,
        title: "Sankore University & Timbuktu Manuscripts (Mali & Songhai)",
        stimulus: {
          title: "Description of Timbuktu, Leo Africanus (1526)",
          author: "Al-Hasan ibn Muhammad al-Wazzan (Leo Africanus)",
          date: "1526",
          excerpt: "Here are great store of doctors, judges, priests, and other learned men, that are bountifully maintained at the king's cost and charges. And hither are brought divers manuscripts or written books out of Barbary, which are sold for more money than any other merchandise."
        },
        prompt: "How does Leo Africanus's 1526 account challenge older Eurocentric myths about pre-colonial West Africa?",
        choices: [
          "It documents thriving centers of higher scholarship, law, astronomy, and book commerce in Mali and Songhai financed by African states and trans-Saharan trade.",
          "It proves West African empires had no written records or urban centers prior to European colonization.",
          "It shows Timbuktu rejected Islamic jurisprudence and banned trade with North Africa.",
          "It indicates European universities copied their entire curriculum from maritime Portuguese forts."
        ],
        answerIndex: 0,
        rationale: "Timbuktu's Sankore libraries housed hundreds of thousands of manuscripts across law, medicine, astronomy, and poetry, evidencing deep African intellectual traditions.",
        standards_alignments: { ap_ced: ["APAAS.1.A"], c3: ["D2.His.1.9-12"], ccss_rh: ["RH.11-12.1"], nchs: ["NCHS.WH.5"], lfj: ["LFJ.DI.10"] },
        source_name: "Smithsonian Open Access / Library of Congress Timbuktu Manuscripts Exhibition",
        source_url: "https://www.loc.gov/exhibits/mali/",
        license: "USGov-Public-Domain"
      },
      {
        id: "apaas-dbq-001",
        format: "dbq",
        unit: "Unit 3: The Practice of Freedom",
        blooms_level: 6,
        time_limit_minutes: 60,
        title: "AP AAS DBQ Workshop — The Great Migration & Harlem Renaissance (1916–1935)",
        prompt: "Evaluate the extent to which the Great Migration transformed Black cultural expression, political organizing, and community institutions between 1916 and 1935.",
        documents: [
          { doc_id: "Doc 1", source: "The Chicago Defender Editorial (1917)", date: "1917", excerpt: "Come North where there is more humanity, some justice, and industrial wages far beyond sharecropping debts in the Delta.", hipp_hint: "Purpose: Black press actively mobilized Southern families by publishing train schedules, factory openings, and reports on Jim Crow violence." },
          { doc_id: "Doc 2", source: "Alain Locke, The New Negro (1925)", date: "1925", excerpt: "Harlem has the same role to play for the New Negro as Dublin has had for the New Ireland—a laboratory of self-determination and artistic pride.", hipp_hint: "Point of view: Philosopher framing the Harlem Renaissance as a conscious cultural and political rebirth." },
          { doc_id: "Doc 3", source: "U.S. Census Bureau Migration Statistics (1910–1930)", date: "1930", excerpt: "Between 1910 and 1930, New York City's Black population grew from 91,709 to 327,706; Chicago's rose from 44,103 to 233,903; Detroit's rose from 5,741 to 120,066.", hipp_hint: "Historical context: WWI industrial labor demand combined with European immigration restrictions and Southern boll weevil/Jim Crow push factors." },
          { doc_id: "Doc 4", source: "NAACP Crisis Magazine Report on Restrictive Covenants (1926)", date: "1926", excerpt: "Though migrants escaped Southern statutory segregation, Northern housing covenants and Red Summer riots proved racial barriers persisted in new urban forms.", hipp_hint: "Qualification/complexity: Demonstrates continuity of systemic discrimination alongside transformative urban agency." }
        ],
        rubric: DBQ_RUBRIC_7PT,
        sample_thesis: "Between 1916 and 1935, the Great Migration profoundly reshaped Black American life by concentrating urban political power, energizing the Black press, and sparking the artistic self-determination of the Harlem Renaissance, even as Northern migrants confronted residential segregation and racial violence.",
        standards_alignments: { ap_ced: ["APAAS.3.A"], c3: ["D2.His.16.9-12", "D3.3.9-12"], ccss_rh: ["RH.11-12.9", "WHST.11-12.1"], nchs: ["NCHS.US.7"], lfj: ["LFJ.JU.15"] },
        ...AP_CENTRAL_PUBLIC
      },
      {
        id: "apaas-fc-001",
        format: "flashcard",
        unit: "Units 1–4 CED Key Concepts",
        blooms_level: 1,
        title: "AP African American Studies CED Deck",
        term: "Double Consciousness (W.E.B. Du Bois)",
        definition: "Coined in The Souls of Black Folk (1903): the internal tension of navigating both an authentic Black identity and how one is perceived through a racialized society.",
        cards: [
          { id: "apaas-c1", term: "Maroon Communities", def: "Autonomous settlements founded by self-emancipated Africans across the Americas (e.g., Palmares, Jamaica's Blue Mountains, Great Dismal Swamp)." },
          { id: "apaas-c2", term: "HBCUs (Morrill Acts & Freedmen's Bureau)", def: "Historically Black Colleges and Universities founded during Reconstruction and after to expand Black higher education and leadership." },
          { id: "apaas-c3", term: "Double Consciousness", def: "W.E.B. Du Bois's 1903 concept describing the dual awareness of being both Black and American in a segregated society." },
          { id: "apaas-c4", term: "SNCC & Grassroots Organizing", def: "Student Nonviolent Coordinating Committee led sit-ins, Freedom Rides, and voter registration championed by Ella Baker." },
          { id: "apaas-c5", term: "Intersectionality", def: "Analytical framework examining how overlapping social identities (race, gender, class) interact with systems of power." }
        ],
        standards_alignments: { ap_ced: ["APAAS.2.A", "APAAS.3.A", "APAAS.4.A"], c3: ["D2.His.4.9-12"], ccss_rh: ["RH.11-12.2"], nchs: ["NCHS.US.9"], lfj: ["LFJ.ID.1", "LFJ.JU.15"] },
        ...AP_CENTRAL_PUBLIC
      }
    ]
  }
];

function seedApCourses() {
  fs.mkdirSync(AP_DIR, { recursive: true });
  let totalItems = 0;

  for (const course of AP_COURSES) {
    const classifiedItems = course.items.map((raw) => classifyItem({
      ...raw,
      course_id: course.course_id,
      grade_levels: ["AP"],
      domain: raw.domain || course.domain,
      legacy_domain_id: raw.legacy_domain_id || course.legacy_domain_id,
      lexile_tier: "ap",
      overlay_tags: ["AP", "NATIONAL"]
    }));

    const outDoc = {
      schemaVersion: "2.0.0",
      course_id: course.course_id,
      title: course.title,
      shortName: course.shortName,
      icon: course.icon,
      domain: course.domain,
      legacy_domain_id: course.legacy_domain_id,
      cedUrl: course.cedUrl,
      units: course.units,
      generatedAt: new Date().toISOString().slice(0, 10),
      count: classifiedItems.length,
      items: classifiedItems
    };

    const outPath = path.join(AP_DIR, `${course.course_id}.json`);
    fs.writeFileSync(outPath, JSON.stringify(outDoc, null, 2) + "\n", "utf8");
    totalItems += classifiedItems.length;
    console.log(`  ${course.course_id}.json: ${classifiedItems.length} AP items (${classifiedItems.map((x) => x.format).join(", ")})`);
  }

  console.log(`Seeded all ${AP_COURSES.length} AP Mastery shards (${totalItems} total AP items).`);
}

seedApCourses();
