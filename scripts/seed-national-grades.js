#!/usr/bin/env node
/**
 * scripts/seed-national-grades.js
 * Seeds verified Public-Domain & Creative Commons starter items across EVERY Grade
 * pathway (Grades 6, 7, 8, 9, 10, 11, 12) and merges non-destructively with
 * migrated VCS items in /public/data/grades/grade-{6..12}.json.
 *
 * All sources are strictly Public Domain (Library of Congress, National Archives,
 * Avalon Project, USGS, FRED) or Creative Commons / Open Access (OpenStax CC BY 4.0,
 * OER Project CC BY 4.0, C3 Teachers, Smithsonian CC0, APA/ASA open frameworks).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyItem } from "../pipeline/classifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const GRADES_DIR = path.join(ROOT, "public/data/grades");

const OPENSTAX_WH1 = {
  source_name: "OpenStax World History, Volume 1: to 1500",
  source_url: "https://openstax.org/details/books/world-history-volume-1",
  license: "CC BY 4.0"
};
const OPENSTAX_WH2 = {
  source_name: "OpenStax World History, Volume 2: from 1400",
  source_url: "https://openstax.org/details/books/world-history-volume-2",
  license: "CC BY 4.0"
};
const OPENSTAX_US = {
  source_name: "OpenStax U.S. History",
  source_url: "https://openstax.org/details/books/us-history",
  license: "CC BY 4.0"
};
const OPENSTAX_GOV = {
  source_name: "OpenStax American Government 3e",
  source_url: "https://openstax.org/details/books/american-government-3e",
  license: "CC BY 4.0"
};
const OPENSTAX_ECON = {
  source_name: "OpenStax Principles of Economics 3e",
  source_url: "https://openstax.org/details/books/principles-economics-3e",
  license: "CC BY 4.0"
};
const OPENSTAX_PSYCH = {
  source_name: "OpenStax Psychology 2e",
  source_url: "https://openstax.org/details/books/psychology-2e",
  license: "CC BY 4.0"
};
const OPENSTAX_SOC = {
  source_name: "OpenStax Introduction to Sociology 3e",
  source_url: "https://openstax.org/details/books/introduction-sociology-3e",
  license: "CC BY 4.0"
};
const NARA_PD = {
  source_name: "National Archives and Records Administration (Founding Documents)",
  source_url: "https://www.archives.gov/founding-docs",
  license: "USGov-Public-Domain"
};
const LOC_PD = {
  source_name: "Library of Congress Digital Collections",
  source_url: "https://www.loc.gov/collections/",
  license: "USGov-Public-Domain"
};
const AVALON_PD = {
  source_name: "Yale Law School Avalon Project (Public Domain Primary Sources)",
  source_url: "https://avalon.law.yale.edu/",
  license: "Public Domain"
};
const OER_WHP = {
  source_name: "OER Project — World History Project",
  source_url: "https://www.oerproject.com/World-History",
  license: "CC BY 4.0"
};
const USGS_PD = {
  source_name: "U.S. Geological Survey (USGS) Educational Resources",
  source_url: "https://www.usgs.gov/educational-resources",
  license: "USGov-Public-Domain"
};
const FRED_PD = {
  source_name: "Federal Reserve Bank of St. Louis — Econ Lowdown / FRED",
  source_url: "https://www.stlouisfed.org/education",
  license: "Open Educational Resource"
};

const NATIONAL_ITEMS_BY_GRADE = {
  "6": [
    {
      id: "nat-g6-his-001",
      grade_levels: ["6"],
      domain: "History",
      subdomain: "Ancient Civilizations",
      era: "Ancient & Classical Era (to 500 CE)",
      blooms_level: 2,
      format: "mcq",
      prompt: "Why did the earliest large-scale cities in Mesopotamia, Egypt, the Indus Valley, and Shang China all develop near major river valleys?",
      choices: [
        "Seasonal flooding deposited nutrient-rich silt and provided irrigation water that supported agricultural surpluses.",
        "River valleys were isolated from all trade routes, preventing contact with neighboring peoples.",
        "Steep river canyons prevented farmers from domesticating grains or building permanent homes.",
        "River water naturally contained iron ore needed to smelt steel tools during the Paleolithic era."
      ],
      answerIndex: 0,
      rationale: "Fertile alluvial soils along the Tigris-Euphrates, Nile, Indus, and Huang He rivers produced reliable grain surpluses, enabling dense urban populations and specialized occupations.",
      plain_language_glossary: [
        { term: "Agricultural surplus", definition: "Growing more food than farmers need to eat right away, allowing cities and new jobs to grow." },
        { term: "Silt", definition: "Fine, fertile soil left behind on riverbanks after seasonal floods." }
      ],
      ...OPENSTAX_WH1
    },
    {
      id: "nat-g6-his-002",
      grade_levels: ["6"],
      domain: "History",
      subdomain: "Ancient Civilizations",
      era: "Ancient & Classical Era (to 500 CE)",
      blooms_level: 4,
      format: "stimulus_mcq",
      title: "Code of Hammurabi — Social Hierarchy in Ancient Babylon",
      stimulus: {
        title: "Code of Hammurabi (c. 1754 BCE), Laws 196–199",
        author: "King Hammurabi of Babylon (trans. L.W. King, 1915)",
        date: "c. 1754 BCE",
        excerpt: "Law 196: If a man put out the eye of another man, his eye shall be put out. Law 198: If he put out the eye of a freed man, or break the bone of a freed man, he shall pay one gold mina. Law 199: If he put out the eye of a man's slave, he shall pay one-half of its value."
      },
      prompt: "What does this excerpt from the Code of Hammurabi reveal about ancient Babylonian society?",
      choices: [
        "Babylonian law codified unequal punishments based on a person's legal and social class.",
        "Every resident of Babylon—whether noble, commoner, or enslaved—received identical legal penalties.",
        "Babylonian courts relied solely on unwritten oral customs rather than publicly posted laws.",
        "Babylonian monarchs abolished slavery and replaced all physical punishments with prison sentences."
      ],
      answerIndex: 0,
      rationale: "Comparing Laws 196, 198, and 199 shows that Babylon enforced strict legal distinctions among landowning elites, commoners, and enslaved people.",
      pz_routine_id: "pz-claim-support-question",
      plain_language_glossary: [
        { term: "Codified", definition: "Organized and written down as an official set of public laws." },
        { term: "Social hierarchy", definition: "A ranking of groups in society with different levels of power and legal rights." }
      ],
      ...AVALON_PD
    },
    {
      id: "nat-g6-geo-001",
      grade_levels: ["6"],
      domain: "Geography",
      subdomain: "World Geography & Regions",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: 2,
      format: "mcq",
      prompt: "How do latitude lines help geographers predict a region's general climate zone?",
      choices: [
        "Regions closer to 0° latitude (the Equator) receive more direct year-round sunlight than high-latitude polar zones.",
        "Latitude lines measure distance east or west of the Prime Meridian to determine local ocean tides.",
        "Higher latitude numbers always indicate warmer tropical rainforests and shorter winters.",
        "Latitude lines shift every season as Earth's tectonic plates move beneath the continents."
      ],
      answerIndex: 0,
      rationale: "Latitude measures distance north or south of the Equator, directly influencing solar angle and broad tropical, temperate, and polar climate bands.",
      ...USGS_PD
    },
    {
      id: "nat-g6-civ-001",
      grade_levels: ["6"],
      domain: "Civics & Government",
      subdomain: "Intro Civics & Culture",
      era: "Ancient & Classical Era (to 500 CE)",
      blooms_level: 3,
      format: "mcq",
      prompt: "How did Athenian direct democracy differ from the representative republic of ancient Rome?",
      choices: [
        "In Athens, eligible citizens voted directly on laws in the Assembly, whereas Roman citizens elected magistrates and tribunes to govern on their behalf.",
        "Athens gave full voting citizenship to enslaved workers and women, whereas Rome banned all voting assemblies.",
        "Rome had no written laws, while Athens was ruled exclusively by a hereditary emperor.",
        "Athenian citizens elected a national president every four years, while Roman voters decided every law by lottery."
      ],
      answerIndex: 0,
      rationale: "Classical Athens practiced direct democracy in its citizen Assembly (excluding women, metics, and enslaved people), whereas the Roman Republic used elected representatives and assemblies.",
      ...OPENSTAX_WH1
    },
    {
      id: "nat-g6-fc-001",
      grade_levels: ["6"],
      domain: "History",
      subdomain: "Ancient Civilizations",
      era: "Ancient & Classical Era (to 500 CE)",
      blooms_level: 1,
      format: "flashcard",
      title: "Grade 6 Core Ancient Civilizations & Geography Key Concepts",
      term: "Cuneiform",
      definition: "Wedge-shaped writing system invented in ancient Sumer (Mesopotamia) by pressing a reed stylus into wet clay tablets.",
      cards: [
        { id: "nat-g6-fc-1", term: "Cuneiform", def: "Wedge-shaped script developed in ancient Mesopotamia for trade ledgers, laws, and literature." },
        { id: "nat-g6-fc-2", term: "Hieroglyphics", def: "Ancient Egyptian picture-and-sound writing system used on temples, tombs, and papyrus scrolls." },
        { id: "nat-g6-fc-3", term: "Mandate of Heaven", def: "Ancient Chinese political belief that a dynasty ruled with heaven's approval only while governing justly." },
        { id: "nat-g6-fc-4", term: "Cultural Diffusion", def: "The spread of ideas, technologies, crops, religions, and customs from one society to another through trade or migration." },
        { id: "nat-g6-fc-5", term: "Polis", def: "An independent ancient Greek city-state such as Athens or Sparta with its own laws, citizens, and marketplace (agora)." }
      ],
      ...OPENSTAX_WH1
    }
  ],

  "7": [
    {
      id: "nat-g7-his-001",
      grade_levels: ["7"],
      domain: "History",
      subdomain: "Medieval & Early Modern World (500–1500)",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 2,
      format: "mcq",
      prompt: "What role did the House of Wisdom (Bayt al-Hikma) in Abbasid Baghdad play during the Islamic Golden Age?",
      choices: [
        "Scholars translated Greek, Persian, and Indian scientific texts into Arabic and advanced algebra, optics, astronomy, and medicine.",
        "It served as a walled fortress banning all foreign merchants and manuscripts from entering Baghdad.",
        "It functioned exclusively as a European monastery copying Latin charters during the Hundred Years' War.",
        "It closed down overland Silk Road caravans to protect local spice prices."
      ],
      answerIndex: 0,
      rationale: "Under the Abbasid Caliphate, Baghdad's House of Wisdom became a cosmopolitan research center that preserved classical learning and pioneered algebra (al-Khwarizmi) and optics (Ibn al-Haytham).",
      plain_language_glossary: [
        { term: "Caliphate", definition: "An Islamic state led by a political and religious successor (caliph)." },
        { term: "Cosmopolitan", definition: "Welcoming people, languages, and ideas from many different regions." }
      ],
      ...OPENSTAX_WH1
    },
    {
      id: "nat-g7-his-002",
      grade_levels: ["7"],
      domain: "History",
      subdomain: "Medieval & Early Modern World (500–1500)",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 3,
      format: "mcq",
      prompt: "Which technological innovations during China's Tang and Song dynasties most transformed global navigation and literacy?",
      choices: [
        "The magnetic compass, woodblock/movable-type printing, paper money, and gunpowder.",
        "Steam locomotives, electric telegraphs, and Bessemer steel furnaces.",
        "Ironclad warships, diesel engines, and transatlantic fiber cables.",
        "Bronze chariots, stone pyramids, and papyrus river barges."
      ],
      answerIndex: 0,
      rationale: "Tang and Song China led Afro-Eurasia in commercial and technological innovation—the magnetic compass revolutionized sea voyages, while printing lowered the cost of books.",
      ...OPENSTAX_WH1
    },
    {
      id: "nat-g7-his-003",
      grade_levels: ["7"],
      domain: "History",
      subdomain: "Medieval & Early Modern World (500–1500)",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 4,
      format: "stimulus_mcq",
      title: "Ibn Battuta in Mali (1352–1353)",
      stimulus: {
        title: "The Travels of Ibn Battuta (Rihla), Account of the Mali Empire",
        author: "Ibn Battuta (Moroccan jurist and traveler, c. 1355)",
        date: "1352–1353 CE",
        excerpt: "The inhabitants of Mali possess admirable qualities. They are seldom unjust, and have a greater abhorrence of injustice than any other people. There is complete security in their country. Neither traveler nor inhabitant in it has anything to fear from robbers or men of violence."
      },
      prompt: "How does Ibn Battuta's eyewitness observation help historians understand the Mali Empire's success in Trans-Saharan trade?",
      choices: [
        "Strong law enforcement and safe roads encouraged gold-and-salt merchants and Islamic scholars to travel across West Africa.",
        "Mali's rulers isolated Timbuktu from all North African visitors to hide their gold mines.",
        "Ibn Battuta concluded that Mali lacked courts, taxes, or organized governance.",
        "Trans-Saharan trade ended immediately after Mansa Musa's pilgrimage to Mecca."
      ],
      answerIndex: 0,
      rationale: "Political stability and reliable legal protection lowered risk for camel caravans, enabling Timbuktu, Gao, and Djenné to thrive as commercial and scholarly hubs.",
      pz_routine_id: "pz-see-think-wonder",
      ...OER_WHP
    },
    {
      id: "nat-g7-his-004",
      grade_levels: ["7"],
      domain: "History",
      subdomain: "Medieval & Early Modern World (500–1500)",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How were medieval European feudalism and Japanese shogunate feudalism similar?",
      choices: [
        "Both relied on hereditary warrior elites (knights and samurai) bound by codes of loyalty to lords in exchange for land or stipends during periods of weak central rule.",
        "Both were governed by elected parliamentary republics that outlawed aristocratic titles.",
        "Both required every peasant to migrate annually across oceanic spice routes.",
        "Both banned agricultural taxation and funded armies exclusively with paper stock markets."
      ],
      answerIndex: 0,
      rationale: "In both decentralized systems, military elites (knights under chivalry; samurai under bushido) pledged loyalty to regional lords (nobles / daimyo) in return for protection and economic support.",
      ...OPENSTAX_WH1
    },
    {
      id: "nat-g7-his-005",
      grade_levels: ["7"],
      domain: "History",
      subdomain: "Medieval & Early Modern World (500–1500)",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 3,
      format: "mcq",
      prompt: "How did the Inca Empire govern millions of people across the steep Andes Mountains without a phonetic alphabet or wheeled carts?",
      choices: [
        "By building an extensive stone road network (Qhapaq Ñan), relay runners (chasquis), terrace farms, and knotted-string quipu accounting records.",
        "By relying exclusively on oceangoing steamships patrolling the Amazon River.",
        "By replacing all mountain agriculture with nomadic reindeer herding.",
        "By decentralizing into hundreds of unrelated city-states with no labor tribute."
      ],
      answerIndex: 0,
      rationale: "Inca administrators integrated diverse highland and coastal ecosystems through engineered roads, mit'a labor service, state storehouses, and quipu data records.",
      ...OPENSTAX_WH1
    },
    {
      id: "nat-g7-geo-001",
      grade_levels: ["7"],
      domain: "Geography",
      subdomain: "Regional Geography & Trade",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 3,
      format: "mcq",
      prompt: "Why did predictable seasonal monsoon winds make the Indian Ocean basin the most vibrant maritime trade network before 1500?",
      choices: [
        "Sailors timed round-trip voyages between East Africa, Arabia, India, and Southeast Asia using winds that blew northeast in summer and southwest in winter.",
        "Monsoon winds permanently froze Indian Ocean ports, allowing merchants to drag sleds over ice.",
        "Monsoons pushed ships only in a single direction, making return trips impossible.",
        "Monsoon storms forced all trade off the ocean and onto the Arctic tundra."
      ],
      answerIndex: 0,
      rationale: "Mastery of seasonal monsoon wind reversals enabled dhows and junks to carry bulk goods—spices, cotton textiles, porcelain, and ivory—reliably across the Indian Ocean.",
      ...OER_WHP
    },
    {
      id: "nat-g7-eco-001",
      grade_levels: ["7"],
      domain: "Economics",
      subdomain: "Intro Economics",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: 2,
      format: "mcq",
      prompt: "A student has $20 and chooses to buy a soccer ball instead of a paperback novel. What is the student's opportunity cost?",
      choices: [
        "The value of the paperback novel—the next-best alternative given up by making that choice.",
        "The total manufacturing cost of every soccer ball sold at the store.",
        "The $20 cash plus the cost of the novel combined ($40).",
        "Zero, because the student still owns a useful item after the purchase."
      ],
      answerIndex: 0,
      rationale: "In economics, opportunity cost is always the highest-valued alternative forgone whenever scarce money or time is allocated.",
      ...OPENSTAX_ECON
    },
    {
      id: "nat-g7-eco-002",
      grade_levels: ["7"],
      domain: "Economics",
      subdomain: "Intro Economics",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 3,
      format: "mcq",
      prompt: "Why did medieval West African merchants trade gold for Saharan rock salt at nearly equal weight in some inland markets?",
      choices: [
        "Salt was scarce in tropical forest zones yet essential for human survival and food preservation, giving it high market value where gold was abundant.",
        "Gold had no decorative or monetary value anywhere in North Africa or Europe.",
        "Salt mines were owned exclusively by European monarchs who enforced fixed prices in Timbuktu.",
        "Medieval merchants were unable to tell the difference between gold ore and crystalline salt."
      ],
      answerIndex: 0,
      rationale: "Relative scarcity and regional specialization created mutual gains from voluntary trade across ecological zones—a foundational principle of NCEE Standards 1 and 5.",
      ...OPENSTAX_ECON
    },
    {
      id: "nat-g7-civ-001",
      grade_levels: ["7"],
      domain: "Civics & Government",
      subdomain: "Constitutional Roots",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 3,
      format: "mcq",
      prompt: "Which foundational civic principle introduced in England's Magna Carta (1215) still shapes constitutional governments today?",
      choices: [
        "Even the monarch is subject to the rule of law and cannot levy certain taxes or imprison free people without legal process.",
        "Every adult resident across Europe gained immediate equal suffrage in 1215.",
        "Kings held absolute divine-right authority to overturn any court ruling unilaterally.",
        "Parliaments abolished private property and transferred all manors to the church."
      ],
      answerIndex: 0,
      rationale: "Although initially protecting baronial privileges, Magna Carta established the enduring precedent that rulers must obey the law and respect due process.",
      ...AVALON_PD
    },
    {
      id: "nat-g7-inq-001",
      grade_levels: ["7"],
      domain: "Inquiry & Skills",
      subdomain: "Historical Sourcing & Corroboration",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 4,
      format: "mcq",
      prompt: "When comparing Ibn Battuta's 14th-century travelogue of Mali with archaeological ruins from Timbuktu and Gao, why do historians corroborate both types of evidence?",
      choices: [
        "Written accounts reveal perspectives and social customs, while physical artifacts independently test claims about trade, architecture, and daily life.",
        "Archaeological artifacts are always more accurate, so written chronicles should be discarded entirely.",
        "Travelogues never contain personal bias or exaggerations about unfamiliar societies.",
        "Corroboration guarantees that two sources from different centuries will always say identical things."
      ],
      answerIndex: 0,
      rationale: "Cross-checking written primary sources against material culture strengthens historical arguments and reveals author perspective (C3 D3.3.6-8).",
      pz_routine_id: "pz-claim-support-question",
      ...OER_WHP
    },
    {
      id: "nat-g7-fc-001",
      grade_levels: ["7"],
      domain: "History",
      subdomain: "Medieval & Early Modern World (500–1500)",
      era: "Post-Classical & Medieval Era (500–1500)",
      blooms_level: 1,
      format: "flashcard",
      title: "Grade 7 Medieval World, Regional Geography & Intro Economics Deck",
      term: "Pax Mongolica",
      definition: "The 13th–14th century 'Mongol Peace' that unified much of Eurasia, revitalizing Silk Road trade, postal relays (yam), and cultural exchange.",
      cards: [
        { id: "nat-g7-fc-1", term: "Pax Mongolica", def: "Period of stabilized Eurasian trade and communication under unified Mongol rule." },
        { id: "nat-g7-fc-2", term: "Dar al-Islam", def: "Literally 'House of Islam'—lands connected by shared Islamic law, scholarship, and trade from Spain to India." },
        { id: "nat-g7-fc-3", term: "Quipu", def: "Inca knotted-cord system used to record census numbers, tribute, and imperial inventories." },
        { id: "nat-g7-fc-4", term: "Scarcity", def: "Limited productive resources combined with unlimited human wants, requiring economic choices." },
        { id: "nat-g7-fc-5", term: "Opportunity Cost", def: "The value of the next-best alternative forgone when making a decision." },
        { id: "nat-g7-fc-6", term: "Magna Carta (1215)", def: "English charter limiting royal power and planting early seeds of rule of law and due process." }
      ],
      ...OPENSTAX_WH1
    }
  ],

  "8": [
    {
      id: "nat-g8-us-001",
      grade_levels: ["8"],
      domain: "History",
      subdomain: "U.S. History I (Colonization–Reconstruction)",
      era: "Early Modern Global Era (1450–1750)",
      blooms_level: 3,
      format: "mcq",
      prompt: "How did geography shape economic differences between the New England colonies and the Southern colonies in British North America?",
      choices: [
        "New England's rocky soil and deep harbors favored shipbuilding, fishing, and small farms, while the South's long growing season fostered cash-crop plantations built on enslaved labor.",
        "New England grew massive tobacco and rice plantations, while the Southern colonies banned farming.",
        "Both regions shared identical subarctic climates that prevented any agricultural exports.",
        "The Southern colonies relied solely on fur trapping with no ocean ports."
      ],
      answerIndex: 0,
      rationale: "Climate, soil, and waterways drove divergent colonial economies—maritime commerce in New England versus labor-intensive tobacco, rice, and indigo plantations in the South.",
      ...OPENSTAX_US
    },
    {
      id: "nat-g8-us-002",
      grade_levels: ["8"],
      domain: "Civics & Government",
      subdomain: "U.S. Civics Foundations",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 4,
      format: "stimulus_mcq",
      title: "The Declaration of Independence (1776) — Consent of the Governed",
      stimulus: {
        title: "Declaration of Independence (July 4, 1776)",
        author: "Second Continental Congress (drafted by Thomas Jefferson)",
        date: "1776",
        excerpt: "We hold these truths to be self-evident, that all men are created equal, that they are endowed by their Creator with certain unalienable Rights, that among these are Life, Liberty and the pursuit of Happiness.—That to secure these rights, Governments are instituted among Men, deriving their just powers from the consent of the governed."
      },
      prompt: "Which Enlightenment political philosophy is most directly expressed in this excerpt from the Declaration of Independence?",
      choices: [
        "John Locke's social contract theory: governments exist to protect natural rights and depend on citizens' consent.",
        "Thomas Hobbes's argument for absolute hereditary monarchy with zero right of resistance.",
        "Mercantilism: colonies exist purely to supply raw gold and timber to a royal treasury.",
        "Divine right of kings: monarchs answer solely to heaven rather than to human laws."
      ],
      answerIndex: 0,
      rationale: "Jefferson drew directly on John Locke's Two Treatises of Government, arguing that illegitimate governments violating natural rights may be altered or abolished.",
      pz_routine_id: "pz-claim-support-question",
      ...NARA_PD
    },
    {
      id: "nat-g8-us-003",
      grade_levels: ["8"],
      domain: "Civics & Government",
      subdomain: "U.S. Civics Foundations",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 3,
      format: "mcq",
      prompt: "Why did delegates at the 1787 Constitutional Convention adopt the Great Compromise (Connecticut Compromise)?",
      choices: [
        "To resolve the dispute between populous and small states by creating a bicameral Congress: population-based House and equal-representation Senate.",
        "To abolish state legislatures and merge all thirteen states into a single unitary province.",
        "To allow the Supreme Court to draft federal budgets without congressional approval.",
        "To eliminate the office of the presidency in favor of a rotating committee of governors."
      ],
      answerIndex: 0,
      rationale: "Blending the Virginia Plan and New Jersey Plan created a two-house Congress balancing population representation with equal state representation.",
      ...OPENSTAX_US
    },
    {
      id: "nat-g8-us-004",
      grade_levels: ["8"],
      domain: "History",
      subdomain: "U.S. History I (Colonization–Reconstruction)",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How did the 13th, 14th, and 15th Amendments transform the U.S. Constitution during Reconstruction (1865–1877)?",
      choices: [
        "They abolished slavery nationwide, established birthright citizenship and equal protection under law, and barred racial restrictions on voting rights.",
        "They restored the Articles of Confederation and returned voting qualifications solely to property owners.",
        "They created the Electoral College and banned federal courts from hearing state civil-rights cases.",
        "They limited citizenship exclusively to residents born in the original thirteen states."
      ],
      answerIndex: 0,
      rationale: "Known as the Reconstruction Amendments, these three constitutional changes remade American citizenship and laid the legal groundwork for future civil-rights struggles.",
      ...NARA_PD
    },
    {
      id: "nat-g8-fc-001",
      grade_levels: ["8"],
      domain: "History",
      subdomain: "U.S. History I (Colonization–Reconstruction)",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 1,
      format: "flashcard",
      title: "Grade 8 U.S. History I & Constitutional Foundations Deck",
      term: "Popular Sovereignty",
      definition: "The principle that political authority comes from the people rather than a monarch.",
      cards: [
        { id: "nat-g8-fc-1", term: "Articles of Confederation", def: "First U.S. constitution (1781–1789); lacked taxing power, an executive branch, and national courts." },
        { id: "nat-g8-fc-2", term: "Federalism", def: "Constitutional division of power between the national government and state governments." },
        { id: "nat-g8-fc-3", term: "Judicial Review", def: "Supreme Court power established in Marbury v. Madison (1803) to declare laws unconstitutional." },
        { id: "nat-g8-fc-4", term: "Emancipation Proclamation (1863)", def: "Lincoln's executive order freeing enslaved people in Confederate-held territories and authorizing Black Union regiments." },
        { id: "nat-g8-fc-5", term: "14th Amendment (1868)", def: "Guarantees birthright citizenship, due process, and equal protection of the laws across all states." }
      ],
      ...OPENSTAX_US
    }
  ],

  "9": [
    {
      id: "nat-g9-wh-001",
      grade_levels: ["9"],
      domain: "History",
      subdomain: "World History I (1200–1750)",
      era: "Early Modern Global Era (1450–1750)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How did the global flow of silver mined at Potosí (Bolivia) and Zacatecas (Mexico) reshape Afro-Eurasian economies between 1550 and 1750?",
      choices: [
        "Spanish galleons carried American silver across the Atlantic and Pacific (via Manila) to Ming China, fueling a truly global commercial economy while triggering inflation in Spain.",
        "Silver from the Americas remained strictly inside South America and never reached Asian ports.",
        "Ming China banned silver taxes and switched entirely to bartering wool textiles.",
        "American silver eliminated European interest in transoceanic maritime empires."
      ],
      answerIndex: 0,
      rationale: "Ming China's 'Single Whip' tax reform demanded silver payments, linking Potosí miners, Acapulco-Manila galleons, and Asian silk/porcelain workshops in one global trade circuit.",
      ...OPENSTAX_WH2
    },
    {
      id: "nat-g9-wh-002",
      grade_levels: ["9"],
      domain: "History",
      subdomain: "World History I (1200–1750)",
      era: "Early Modern Global Era (1450–1750)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How did the Ottoman devshirme system and the Mughal zamindar system differ as strategies for consolidating imperial power (1450–1750)?",
      choices: [
        "The Ottomans recruited and trained Christian youths into loyal imperial soldiers (Janissaries) and bureaucrats, while the Mughals relied on local landed aristocrats (zamindars) to collect rural taxes.",
        "Both empires abolished standing armies and relied solely on elected village councils.",
        "The Mughals forced all subjects to convert to Christianity, while the Ottomans banned taxation.",
        "Neither empire adopted gunpowder artillery or centralized administrative records."
      ],
      answerIndex: 0,
      rationale: "Both land-based 'Gunpowder Empires' developed distinct bureaucratic systems to tax diverse populations and maintain military supremacy.",
      ...OER_WHP
    },
    {
      id: "nat-g9-geo-001",
      grade_levels: ["9"],
      domain: "Geography",
      subdomain: "Human Geography",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: 3,
      format: "mcq",
      prompt: "In the Demographic Transition Model (DTM), why does a country experience rapid natural population growth during Stage 2?",
      choices: [
        "Improved sanitation, vaccines, and food supply cause death rates to plummet while birth rates initially remain high.",
        "Birth rates drop to zero while death rates spike sharply due to industrial factory work.",
        "Both birth rates and death rates are identically low, creating zero population growth.",
        "Mandatory emigration forces half the population to move abroad every decade."
      ],
      answerIndex: 0,
      rationale: "Stage 2's wide gap between falling mortality (medical/sanitation gains) and still-high fertility creates rapid demographic expansion.",
      ...USGS_PD
    },
    {
      id: "nat-g9-geo-002",
      grade_levels: ["9"],
      domain: "Geography",
      subdomain: "Human Geography",
      era: "Early Modern Global Era (1450–1750)",
      blooms_level: 4,
      format: "mcq",
      prompt: "The introduction of New World crops like potatoes, maize, and cassava to Europe, Asia, and Africa during the Columbian Exchange is an example of which spatial process?",
      choices: [
        "Relocation and contagious diffusion that increased caloric yields and accelerated Afro-Eurasian population growth.",
        "Environmental determinism preventing crops from growing outside their continent of origin.",
        "Centrifugal devolution fracturing maritime empires into isolated subsistence villages.",
        "Urban gentrification eliminating all rural agriculture in 16th-century Eurasia."
      ],
      answerIndex: 0,
      rationale: "Calorie-dense American crops thrived in marginal soils across Ireland, China, and West Africa, transforming diets and demographic patterns worldwide.",
      ...OER_WHP
    }
  ],

  "10": [
    {
      id: "nat-g10-wh-001",
      grade_levels: ["10"],
      domain: "History",
      subdomain: "Modern World History (1750–Present)",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 4,
      format: "stimulus_mcq",
      title: "Haitian Revolution & Universal Human Rights (1791–1804)",
      stimulus: {
        title: "Letter of Toussaint Louverture to the French Directory (1797)",
        author: "Toussaint Louverture",
        date: "November 1797",
        excerpt: "Could men who have once enjoyed the benefits of liberty look on calmly while it is taken from them? They bore their chains when they knew no condition of life better than that of slavery. But today when they have left it, if they had a thousand lives, they would sacrifice them all rather than be subjected again to slavery."
      },
      prompt: "How did the Haitian Revolution challenge the boundaries of the Enlightenment and the French Revolution?",
      choices: [
        "Enslaved and free Black revolutionaries insisted that universal natural rights applied without racial exception, establishing the world's first independent Black republic.",
        "Haitian leaders sought to preserve colonial plantation slavery under Spanish monarchs.",
        "The revolution rejected all written constitutions and ended Caribbean sugar trade permanently.",
        "French royalists led the uprising to restore feudal privileges in Paris."
      ],
      answerIndex: 0,
      rationale: "Haiti's 1804 independence forced Atlantic empires to confront the contradiction between Enlightenment declarations of liberty and racialized chattel slavery.",
      pz_routine_id: "pz-circle-of-viewpoints",
      ...OPENSTAX_WH2
    },
    {
      id: "nat-g10-wh-002",
      grade_levels: ["10"],
      domain: "History",
      subdomain: "Modern World History (1750–Present)",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 4,
      format: "mcq",
      prompt: "Why did Great Britain industrialize earlier than most other societies in the late 18th century?",
      choices: [
        "Accessible coal deposits, navigable rivers/canals, capital from global trade, legal protection of property, and agricultural productivity gains converged.",
        "Britain banned all overseas trade and relied solely on state-owned collective farms.",
        "Britain possessed larger oil reserves and nuclear power stations than continental Europe.",
        "Parliament outlawed steam engines until every guild artisan approved factory charters."
      ],
      answerIndex: 0,
      rationale: "Geographic advantages (coal near iron and waterways) combined with commercial capital, colonial raw materials, and institutional incentives to spark mechanized factory production.",
      ...OPENSTAX_WH2
    },
    {
      id: "nat-g10-wh-003",
      grade_levels: ["10"],
      domain: "History",
      subdomain: "Modern World History (1750–Present)",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How did Japan's Meiji Restoration (1868) differ from Qing China's response to 19th-century Western imperialism?",
      choices: [
        "Meiji reformers rapidly abolished feudal domains, built state-backed railroads and modern factories, and adopted Western legal/military institutions to preserve sovereignty.",
        "Japan partitioned itself into European spheres of influence while refusing to build a modern navy.",
        "Meiji leaders banned all foreign science and closed every Japanese port until 1950.",
        "Japan merged politically with the British Empire under the Treaty of Kanagawa."
      ],
      answerIndex: 0,
      rationale: "State-sponsored defensive modernization enabled Meiji Japan to industrialize rapidly, revise unequal treaties, and emerge as an independent industrial power.",
      ...OER_WHP
    },
    {
      id: "nat-g10-wh-004",
      grade_levels: ["10"],
      domain: "History",
      subdomain: "Modern World History (1750–Present)",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 4,
      format: "mcq",
      prompt: "Which combination of structural forces turned the 1914 assassination of Archduke Franz Ferdinand into a global total war (World War I)?",
      choices: [
        "Entangling alliance commitments, industrial militarism, imperial rivalries, and competing ethnic nationalisms (MAIN).",
        "A sudden collapse of the United Nations Security Council in Geneva.",
        "Nuclear deterrence treaties signed between the United States and the Soviet Union.",
        "The immediate independence of all African and Asian colonies in August 1914."
      ],
      answerIndex: 0,
      rationale: "Rigid mobilization schedules and rival alliances escalated a regional Balkan crisis into a multi-continent war mobilizing colonial troops worldwide.",
      ...OPENSTAX_WH2
    },
    {
      id: "nat-g10-wh-005",
      grade_levels: ["10"],
      domain: "History",
      subdomain: "Modern World History (1750–Present)",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 5,
      format: "mcq",
      prompt: "How did post-1945 decolonization movements in India (1947) and Ghana (1957) compare with Algeria (1962) and Vietnam (1954/1975)?",
      choices: [
        "India and Ghana achieved independence largely through mass nonviolent civil disobedience and negotiation, whereas Algeria and Vietnam endured protracted armed liberation wars.",
        "All four colonies peacefully federated into a single European parliamentary union.",
        "European empires voluntarily surrendered every colony in 1945 with zero nationalist organizing.",
        "None of the independence movements used newspapers, labor unions, or international diplomacy."
      ],
      answerIndex: 0,
      rationale: "Decolonization pathways varied depending on settler presence, Cold War geopolitical stakes, and imperial willingness to negotiate.",
      ...OER_WHP
    },
    {
      id: "nat-g10-geo-001",
      grade_levels: ["10"],
      domain: "Geography",
      subdomain: "Global Geopolitics",
      era: "Contemporary Era (1991–Present)",
      blooms_level: 4,
      format: "mcq",
      prompt: "Why do maritime chokepoints such as the Strait of Malacca, Suez Canal, and Strait of Hormuz carry outsized geopolitical importance today?",
      choices: [
        "Disruptions in narrow shipping lanes can sharply raise global energy, food, and container freight costs across interconnected supply chains.",
        "Chokepoints are the only places on Earth where freshwater rivers meet agricultural plains.",
        "International maritime law bans commercial cargo vessels from passing through straits.",
        "Modern air freight has replaced over 95% of intercontinental bulk shipping."
      ],
      answerIndex: 0,
      rationale: "Over 80% of global merchandise trade moves by sea, making narrow maritime corridors vital to global economic security and diplomacy.",
      ...USGS_PD
    },
    {
      id: "nat-g10-civ-001",
      grade_levels: ["10"],
      domain: "Civics & Government",
      subdomain: "Global Geopolitics & Human Rights",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 4,
      format: "mcq",
      prompt: "What core shift in international law did the 1948 Universal Declaration of Human Rights (UDHR) represent following World War II and the Holocaust?",
      choices: [
        "It articulated universal rights belonging to every human being regardless of nationality, establishing a global benchmark beyond pure state sovereignty.",
        "It abolished all national constitutions and replaced them with a single world police force.",
        "It restricted human-rights protections exclusively to citizens of permanent Security Council members.",
        "It restored the 1884 Berlin Conference colonial boundaries across Africa."
      ],
      answerIndex: 0,
      rationale: "Adopted by the UN General Assembly in 1948, the UDHR inspired dozens of national constitutions, human-rights treaties, and civil-society advocacy movements.",
      ...AVALON_PD
    },
    {
      id: "nat-g10-eco-001",
      grade_levels: ["10"],
      domain: "Economics",
      subdomain: "Global Trade & Industrialization",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How did 19th-century steamships, railways, and the Suez Canal transform global economic specialization?",
      choices: [
        "Sharp drops in transport costs integrated global commodity markets, shifting many colonial economies toward raw-material exports while industrial centers expanded manufacturing.",
        "Higher ocean shipping costs ended long-distance trade between Asia, Africa, and Europe.",
        "Steam transport eliminated tariffs and equalized wages across all industrial and colonized regions.",
        "Railroads carried only passengers and were prohibited from hauling agricultural or mineral freight."
      ],
      answerIndex: 0,
      rationale: "Industrial transport infrastructure compressed space and time, accelerating global interdependence alongside asymmetric trade terms between industrial powers and colonies (NCEE Standard 6).",
      ...OPENSTAX_WH2
    },
    {
      id: "nat-g10-inq-001",
      grade_levels: ["10"],
      domain: "Inquiry & Skills",
      subdomain: "Sourcing & Propaganda Analysis",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 5,
      format: "stimulus_mcq",
      title: "Evaluating Wartime Primary Sources & Point of View",
      stimulus: {
        title: "Woodrow Wilson's Fourteen Points Address (January 8, 1918)",
        author: "President Woodrow Wilson",
        date: "1918",
        excerpt: "Open covenants of peace, openly arrived at, after which there shall be no private international understandings of any kind... A free, open-minded, and absolutely impartial adjustment of all colonial claims, based upon a strict observance of the principle that in determining all such questions of sovereignty the interests of the populations concerned must have equal weight."
      },
      prompt: "When sourcing Wilson's Fourteen Points for an inquiry on post-World War I decolonization, what critical limitation must a historian corroborate with external evidence?",
      choices: [
        "While Wilson's rhetoric inspired anticolonial activists in Asia and Africa, the 1919 Paris Peace Conference applied self-determination chiefly in Europe while creating League of Nations mandates over former Ottoman and German territories.",
        "Wilson's speech immediately granted full sovereignty to every colony in Africa and South Asia in 1918.",
        "The Fourteen Points rejected the creation of any international organization such as the League of Nations.",
        "Primary speeches from heads of state require no contextualization because they always reflect final treaty outcomes."
      ],
      answerIndex: 0,
      rationale: "Comparing diplomatic rhetoric against treaty implementation (the Mandate System) illustrates why historians corroborate stated ideals with actual historical outcomes (C3 D3.3.9-12).",
      pz_routine_id: "pz-circle-of-viewpoints",
      ...AVALON_PD
    },
    {
      id: "nat-g10-fc-001",
      grade_levels: ["10"],
      domain: "History",
      subdomain: "Modern World History (1750–Present)",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 1,
      format: "flashcard",
      title: "Grade 10 Modern World History & Geopolitics Deck",
      term: "Berlin Conference (1884–1885)",
      definition: "Diplomatic summit where European powers set rules for partitioning Africa without African representation, drawing borders that cut across ethnic and linguistic communities.",
      cards: [
        { id: "nat-g10-fc-1", term: "Berlin Conference (1884–1885)", def: "European powers negotiated colonial spheres in Africa without African delegates, creating lasting border tensions." },
        { id: "nat-g10-fc-2", term: "Meiji Restoration (1868)", def: "State-led Japanese modernization that ended the Tokugawa Shogunate and built an industrial economy." },
        { id: "nat-g10-fc-3", term: "Non-Aligned Movement", def: "Coalition of newly independent Asian, African, and Latin American nations refusing formal Cold War alignment with the U.S. or USSR." },
        { id: "nat-g10-fc-4", term: "Maritime Chokepoint", def: "Strategic narrow waterway (e.g., Suez Canal, Strait of Malacca) vital to global shipping and energy security." },
        { id: "nat-g10-fc-5", term: "Universal Declaration of Human Rights (1948)", def: "Landmark UN document affirming fundamental civil, political, economic, and social rights for all people." }
      ],
      ...OPENSTAX_WH2
    }
  ],

  "11": [
    {
      id: "nat-g11-us-001",
      grade_levels: ["11"],
      domain: "History",
      subdomain: "U.S. History II (1877–Present)",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How did the Interstate Commerce Act (1887) and Sherman Antitrust Act (1890) mark a turning point in Gilded Age economic policy?",
      choices: [
        "They represented the federal government's first major statutory steps toward regulating railroad monopolies and anticompetitive corporate trusts.",
        "They abolished all federal income and corporate taxes across the United States.",
        "They nationalized all American farms and transferred steel mills to municipal governments.",
        "They outlawed labor unions while banning interstate railroad construction."
      ],
      answerIndex: 0,
      rationale: "Although initially weakly enforced, these landmark statutes established the legal precedent for federal regulation of interstate commerce and monopolistic trusts.",
      ...OPENSTAX_US
    },
    {
      id: "nat-g11-us-002",
      grade_levels: ["11"],
      domain: "History",
      subdomain: "U.S. History II (1877–Present)",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How did Progressive Era reforms such as the 17th Amendment, initiative, referendum, and recall aim to reshape American politics?",
      choices: [
        "By expanding direct voter power and curbing the influence of urban political machines and corporate lobbies.",
        "By restricting federal elections exclusively to property-owning state senators.",
        "By repealing the Bill of Rights during peacetime municipal elections.",
        "By eliminating secret ballots so employers could verify how workers voted."
      ],
      answerIndex: 0,
      rationale: "Progressives championed direct election of U.S. Senators (17th Amendment) and ballot measures alongside women's suffrage (19th Amendment) to make government more accountable.",
      ...OPENSTAX_US
    },
    {
      id: "nat-g11-us-003",
      grade_levels: ["11"],
      domain: "History",
      subdomain: "U.S. History II (1877–Present)",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 4,
      format: "stimulus_mcq",
      title: "Franklin D. Roosevelt — First Inaugural Address (1933) & The New Deal",
      stimulus: {
        title: "First Inaugural Address (March 4, 1933)",
        author: "President Franklin D. Roosevelt",
        date: "1933",
        excerpt: "Our greatest primary task is to put people to work. This is no unsolvable problem if we face it wisely and courageously. It can be accomplished in part by direct recruiting by the Government itself, treating the task as we would treat the emergency of a war."
      },
      prompt: "How did New Deal programs such as the CCC, WPA, FDIC, and Social Security permanently alter the role of the federal government?",
      choices: [
        "They established an enduring federal social safety net and active macroeconomic responsibility for banking stability and employment.",
        "They ended all federal regulatory agencies and returned the U.S. to strict laissez-faire policy.",
        "They abolished state governments and replaced Congress with emergency cabinet boards.",
        "They ended the Great Depression within thirty days by banning international exports."
      ],
      answerIndex: 0,
      rationale: "While full economic recovery arrived with WWII mobilization, the New Deal forged lasting institutions (FDIC, SEC, Social Security) that reshaped citizens' expectations of government.",
      pz_routine_id: "pz-connect-extend-challenge",
      ...NARA_PD
    },
    {
      id: "nat-g11-us-004",
      grade_levels: ["11"],
      domain: "History",
      subdomain: "U.S. History II (1877–Present)",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 5,
      format: "stimulus_mcq",
      title: "Dr. Martin Luther King Jr. — Letter from Birmingham Jail & Civil Rights Strategy",
      stimulus: {
        title: "Voting Rights Act of 1965 — Historical Context (National Archives)",
        author: "U.S. Congress / Civil Rights Movement",
        date: "August 6, 1965",
        excerpt: "Section 2: No voting qualification or prerequisite to voting, or standard, practice, or procedure shall be imposed or applied by any State or political subdivision to deny or abridge the right of any citizen of the United States to vote on account of race or color."
      },
      prompt: "Why was the Voting Rights Act of 1965 necessary nearly a century after ratification of the 15th Amendment (1870)?",
      choices: [
        "Southern states had used literacy tests, poll taxes, and intimidation to disenfranchise Black voters; the 1965 Act provided direct federal enforcement and outlawed discriminatory barriers.",
        "The 15th Amendment applied only to northern territories and excluded southern states.",
        "Women had lost voting rights in 1960 and needed a new federal statute.",
        "The Supreme Court had ruled in 1954 that states could not hold federal elections."
      ],
      answerIndex: 0,
      rationale: "Grassroots organizing from Selma to Montgomery and across the South secured federal oversight (including preclearance) that rapidly expanded Black voter registration.",
      pz_routine_id: "pz-tug-of-war",
      ...NARA_PD
    },
    {
      id: "nat-g11-civ-001",
      grade_levels: ["11"],
      domain: "Civics & Government",
      subdomain: "Constitutional Debates",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 5,
      format: "mcq",
      prompt: "In Tinker v. Des Moines Independent Community School District (1969), what constitutional standard did the U.S. Supreme Court set for student symbolic speech?",
      choices: [
        "Students do not shed First Amendment rights at the schoolhouse gate unless their expression materially and substantially disrupts school operations.",
        "Public school administrators may ban any political viewpoint solely to avoid controversial discussion.",
        "The First Amendment applies only to college campuses and never to K–12 students.",
        "Symbolic protest such as wearing armbands is never protected speech under the Constitution."
      ],
      answerIndex: 0,
      rationale: "Protecting Mary Beth and John Tinker's black anti-Vietnam War armbands, the Court balanced students' expressive liberty against schools' duty to prevent substantial disruption.",
      ...LOC_PD
    },
    {
      id: "nat-g11-us-005",
      grade_levels: ["11"],
      domain: "History",
      subdomain: "U.S. History II (1877–Present)",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How did the U.S. policy of Containment (articulated by George Kennan and the Truman Doctrine, 1947) guide Cold War foreign policy?",
      choices: [
        "It sought to prevent the geographic spread of Soviet communism through economic aid (Marshall Plan), alliances (NATO), and regional interventions rather than direct nuclear war.",
        "It committed the United States to strict isolationism and withdrawal from Europe after 1945.",
        "It merged the American and Soviet economies under a shared gold standard.",
        "It dissolved the U.S. Navy in favor of unilateral disarmament in 1947."
      ],
      answerIndex: 0,
      rationale: "Containment shaped U.S. diplomacy for four decades—from Berlin and Korea to Cuba and Vietnam—sparking ongoing debates over executive war powers and human costs.",
      ...OPENSTAX_US
    },
    {
      id: "nat-g11-geo-001",
      grade_levels: ["11"],
      domain: "Geography",
      subdomain: "Historical Population Geography",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 4,
      format: "mcq",
      prompt: "Which combination of push and pull factors drove the Great Migration (1916–1970) of roughly six million African Americans from the rural South to Northern, Midwestern, and Western cities?",
      choices: [
        "Escaping Jim Crow disenfranchisement, racial violence, and sharecropping poverty while pursuing industrial wartime jobs and greater civic freedoms in urban centers.",
        "Mandatory federal relocation orders requiring all Southern farmers to resettle in Alaska.",
        "Complete elimination of urban housing discrimination and factory competition in Northern cities after 1916.",
        "A sudden collapse of northern railroad networks that forced migrants to travel solely by ocean steamer."
      ],
      answerIndex: 0,
      rationale: "The Great Migration reshaped U.S. demographic geography, congressional representation, urban culture (including the Harlem Renaissance), and civil rights coalitions (NGS.9).",
      ...OPENSTAX_US
    },
    {
      id: "nat-g11-eco-001",
      grade_levels: ["11"],
      domain: "Economics",
      subdomain: "Macroeconomics & New Deal Institutions",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 4,
      format: "mcq",
      prompt: "How did the creation of the Federal Deposit Insurance Corporation (FDIC) in 1933 address a root mechanism of Great Depression banking panics?",
      choices: [
        "By insuring individual retail bank deposits up to a statutory limit, reducing depositors' incentive to trigger destructive bank runs during downturns.",
        "By forbidding Americans from opening checking or savings accounts at private commercial banks.",
        "By guaranteeing positive annual returns on all speculative stock-market margin purchases.",
        "By replacing the Federal Reserve with state-level barter exchanges."
      ],
      answerIndex: 0,
      rationale: "Deposit insurance stabilized public confidence in commercial banks, helping prevent cascading liquidations and sharp contractions in the money supply (NCEE Standard 20).",
      ...FRED_PD
    },
    {
      id: "nat-g11-fc-001",
      grade_levels: ["11"],
      domain: "History",
      subdomain: "U.S. History II (1877–Present)",
      era: "Modern Global Conflicts & Rights (1900–1991)",
      blooms_level: 1,
      format: "flashcard",
      title: "Grade 11 U.S. History II & Constitutional Debates Deck",
      term: "Selective Incorporation",
      definition: "Supreme Court doctrine applying key protections of the Bill of Rights to state and local governments through the 14th Amendment's Due Process Clause.",
      cards: [
        { id: "nat-g11-fc-1", term: "Gilded Age (1870s–1900)", def: "Era of rapid railroad/industrial growth, corporate trusts, massive immigration, and stark wealth inequality." },
        { id: "nat-g11-fc-2", term: "New Deal (1933–1939)", def: "FDR's Relief, Recovery, and Reform programs expanding federal banking regulation and social insurance." },
        { id: "nat-g11-fc-3", term: "Brown v. Board of Education (1954)", def: "Unanimous Supreme Court ruling overturning 'separate but equal' (Plessy) in public schools under the 14th Amendment." },
        { id: "nat-g11-fc-4", term: "War Powers Resolution (1973)", def: "Congressional statute enacted after Vietnam requiring presidential consultation and 60-day limits on unauthorized troop deployments." },
        { id: "nat-g11-fc-5", term: "Tinker v. Des Moines (1969)", def: "Landmark First Amendment ruling protecting non-disruptive student symbolic speech in public schools." }
      ],
      ...OPENSTAX_US
    }
  ],

  "12": [
    {
      id: "nat-g12-gov-001",
      grade_levels: ["12"],
      domain: "Civics & Government",
      subdomain: "U.S. Government & Constitutionalism",
      era: "Age of Revolutions & Industrialization (1750–1900)",
      blooms_level: 4,
      format: "stimulus_mcq",
      title: "Federalist No. 51 — Ambition Counteracting Ambition",
      stimulus: {
        title: "The Federalist No. 51 (February 6, 1788)",
        author: "James Madison ('Publius')",
        date: "1788",
        excerpt: "Ambition must be made to counteract ambition. The interest of the man must be connected with the constitutional rights of the place. If men were angels, no government would be necessary. In framing a government which is to be administered by men over men, the great difficulty lies in this: you must first enable the government to control the governed; and in the next place oblige it to control itself."
      },
      prompt: "Which constitutional architecture does James Madison justify in Federalist No. 51?",
      choices: [
        "Separation of powers with mutual checks and balances alongside a compound federal republic dividing national and state authority.",
        "Concentrating legislative, executive, and judicial power inside a single unicameral assembly.",
        "Eliminating regular elections so leaders remain insulated from public accountability.",
        "Allowing a simple national majority to suspend constitutional limits during policy disputes."
      ],
      answerIndex: 0,
      rationale: "Madison argues that institutional incentives—giving each branch constitutional means to defend its authority—provide the primary safeguard against tyranny.",
      pz_routine_id: "pz-claim-support-question",
      ...AVALON_PD
    },
    {
      id: "nat-g12-eco-001",
      grade_levels: ["12"],
      domain: "Economics",
      subdomain: "Macroeconomics & Monetary Policy",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: 4,
      format: "mcq",
      prompt: "When inflation rises sharply above the Federal Reserve's 2% target, which contractionary monetary policy action does the Federal Reserve typically take?",
      choices: [
        "Raise its target federal funds rate (via interest on reserve balances) to cool borrowing, investment, and aggregate demand.",
        "Cut interest rates to zero and instruct Congress to double deficit spending.",
        "Order commercial banks to print unlimited paper currency for every household.",
        "Abolish reserve accounts and fix retail grocery prices by federal decree."
      ],
      answerIndex: 0,
      rationale: "Higher policy interest rates increase borrowing costs across the economy, slowing aggregate demand growth to bring inflation back toward target (NCEE Standard 20).",
      ...FRED_PD
    },
    {
      id: "nat-g12-eco-002",
      grade_levels: ["12"],
      domain: "Economics",
      subdomain: "Personal Finance",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: 3,
      format: "mcq",
      prompt: "Why does starting to invest modest amounts for retirement at age 22 instead of age 37 produce dramatically greater wealth by age 65?",
      choices: [
        "Compound interest allows investment returns to generate their own exponential returns over additional decades.",
        "Tax laws prohibit anyone over age 35 from holding diversified index funds.",
        "Inflation affects only savings accounts opened after age 30.",
        "Short-term credit-card debt pays higher positive interest to borrowers than long-term equities."
      ],
      answerIndex: 0,
      rationale: "Time in the market multiplies compounding growth while diversification reduces single-company risk (NCEE Personal Financial Education Standards 3 & 4).",
      ...OPENSTAX_ECON
    },
    {
      id: "nat-g12-psy-001",
      grade_levels: ["12"],
      domain: "Inquiry & Skills",
      subdomain: "Psychology & Behavioral Inquiry",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: 4,
      format: "mcq",
      prompt: "In a psychology experiment testing whether spaced retrieval improves exam scores, why is random assignment of participants to experimental and control groups essential?",
      choices: [
        "Random assignment balances preexisting individual differences across groups so researchers can infer causation rather than mere correlation.",
        "Random assignment guarantees that 100% of participants earn identical scores on the final test.",
        "Random assignment eliminates the need for informed consent or institutional ethics review.",
        "Random assignment ensures the sample represents every country on Earth automatically."
      ],
      answerIndex: 0,
      rationale: "Unlike random sampling (which aids generalizability), random assignment neutralizes confounding variables between conditions, enabling valid causal claims (APA.SI.1).",
      standards_alignments: {
        c3: ["D3.2.9-12"],
        ccss_rh: ["RH.11-12.7"],
        apa_psych: ["APA.SI.1"]
      },
      ...OPENSTAX_PSYCH
    },
    {
      id: "nat-g12-soc-001",
      grade_levels: ["12"],
      domain: "Inquiry & Skills",
      subdomain: "Sociology & Social Systems",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: 4,
      format: "mcq",
      prompt: "What did sociologist C. Wright Mills mean by the 'sociological imagination'?",
      choices: [
        "The capacity to see how personal troubles (such as an individual's job loss) connect to larger structural public issues (such as industrial recessions).",
        "Inventing fictional societies with no empirical survey or ethnographic data.",
        "Explaining all social outcomes strictly through genetics without considering institutions or history.",
        "Ignoring cultural norms when interviewing community members."
      ],
      answerIndex: 0,
      rationale: "The sociological imagination links individual biography to broader historical forces and social institutions (ASA.1.1).",
      standards_alignments: {
        c3: ["D2.His.1.9-12"],
        ccss_rh: ["RH.11-12.2"],
        asa_soc: ["ASA.1.1"]
      },
      ...OPENSTAX_SOC
    },
    {
      id: "nat-g12-fc-001",
      grade_levels: ["12"],
      domain: "Economics",
      subdomain: "Macroeconomics & Personal Finance",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: 1,
      format: "flashcard",
      title: "Grade 12 Gov, Economics & Behavioral Sciences Core Deck",
      term: "Comparative Advantage",
      definition: "The ability of an individual or nation to produce a good at a lower opportunity cost than trading partners, creating mutual gains from trade.",
      cards: [
        { id: "nat-g12-fc-1", term: "Comparative Advantage", def: "Producing a good at lower opportunity cost than another producer, driving specialization and voluntary trade." },
        { id: "nat-g12-fc-2", term: "Fiscal vs. Monetary Policy", def: "Fiscal policy = Congress/President taxing & spending; Monetary policy = Federal Reserve managing interest rates & reserves." },
        { id: "nat-g12-fc-3", term: "Confirmation Bias", def: "Cognitive tendency to seek, interpret, and remember evidence that confirms preexisting beliefs (APA.COG.1)." },
        { id: "nat-g12-fc-4", term: "Sociological Imagination", def: "C. Wright Mills's framework connecting personal experiences to wider historical and institutional structures (ASA.1.1)." },
        { id: "nat-g12-fc-5", term: "Compound Interest", def: "Interest earned on both initial principal and previously accumulated interest, accelerating long-term savings growth." }
      ],
      ...OPENSTAX_ECON
    }
  ]
};

function seedGrades() {
  fs.mkdirSync(GRADES_DIR, { recursive: true });
  let totalAdded = 0;

  for (const [grade, rawItems] of Object.entries(NATIONAL_ITEMS_BY_GRADE)) {
    const filePath = path.join(GRADES_DIR, `grade-${grade}.json`);
    let doc = {
      schemaVersion: "2.0.0",
      grade,
      title: `Grade ${grade} Social Studies`,
      generatedAt: new Date().toISOString().slice(0, 10),
      count: 0,
      vcsCount: 0,
      items: []
    };
    if (fs.existsSync(filePath)) {
      doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
    }

    const existingIds = new Set((doc.items || []).map((it) => it.id));
    const classifiedNew = [];
    for (const raw of rawItems) {
      if (existingIds.has(raw.id)) continue;
      const item = classifyItem({
        ...raw,
        overlay_tags: Array.from(new Set([...(raw.overlay_tags || []), "NATIONAL"]))
      });
      classifiedNew.push(item);
      existingIds.add(item.id);
      totalAdded += 1;
    }

    doc.items = [...(doc.items || []), ...classifiedNew];
    doc.count = doc.items.length;
    doc.vcsCount = doc.items.filter((x) => (x.overlay_tags || []).includes("VCS")).length;
    doc.generatedAt = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(filePath, JSON.stringify(doc, null, 2) + "\n", "utf8");
    console.log(`  Grade ${grade}: ${doc.count} total items (${doc.vcsCount} VCS + ${doc.count - doc.vcsCount} National)`);
  }
  console.log(`National Grades 6–12 seed complete (+${totalAdded} new verified items).`);
}

seedGrades();
