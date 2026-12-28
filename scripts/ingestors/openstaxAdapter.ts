/* ==========================================================================
   OPENSTAX ADAPTER (CC BY 4.0 — U.S. History, World History, American Gov,
   Principles of Economics)
   Normalizes review questions and key terms into canonical Quick Checks.
   ========================================================================== */
import { type CanonicalContentItem, type DomainId } from "./schema.ts";
import { normalizeCanonicalItem, todayIso } from "./utils.ts";

interface OpenStaxSeed {
  item_id: string;
  domain_id: DomainId;
  topic_id: string;
  grade_bands: number[];
  book: string;
  url: string;
  origin_coords: [number, number];
  origin_label: string;
  prompt: string;
  choices: string[];
  answerIndex: number;
  explain: string;
}

const OPENSTAX_ITEMS: OpenStaxSeed[] = [
  {
    item_id: "ss_civics_openstax_elastic",
    domain_id: "civics",
    topic_id: "civ-constitution",
    grade_bands: [8, 12],
    book: "OpenStax American Government 3e",
    url: "https://openstax.org/details/books/american-government-3e",
    origin_coords: [39.9489, -75.1500],
    origin_label: "Independence Hall, Philadelphia",
    prompt: "Why is Article I, Section 8's 'Necessary and Proper Clause' often called the 'Elastic Clause'?",
    choices: [
      "It allows Congress to pass implied laws needed to carry out its enumerated constitutional powers as the nation changes.",
      "It lets the Supreme Court stretch presidential terms to eight years.",
      "It permits state governors to cancel federal treaties at will.",
      "It forbids Congress from ever creating new federal agencies."
    ],
    answerIndex: 0,
    explain: "Affirmed in McCulloch v. Maryland (1819), implied powers allow the Constitution to adapt to technologies and challenges the framers could not foresee."
  },
  {
    item_id: "ss_world_early_openstax_ashoka",
    domain_id: "world_early",
    topic_id: "we-classical",
    grade_bands: [8],
    book: "OpenStax World History Vol. 1",
    url: "https://openstax.org/details/books/world-history-volume-1",
    origin_coords: [25.5941, 85.1376],
    origin_label: "Pataliputra, Mauryan Empire (India)",
    prompt: "How did Mauryan Emperor Ashoka govern his empire after witnessing the devastation of the Kalinga War (c. 261 BCE)?",
    choices: [
      "He embraced Buddhist principles of dharma, erected public stone edicts promoting religious tolerance and welfare, and sponsored Buddhist missions across Asia.",
      "He outlawed Buddhism and closed all imperial roads.",
      "He moved the Mauryan capital to Rome.",
      "He abandoned written inscriptions in favor of secret oral decrees."
    ],
    answerIndex: 0,
    explain: "Ashoka's Rock and Pillar Edicts represent an early classical model of ethical governance and state-sponsored cultural diffusion."
  },
  {
    item_id: "ss_world_modern_openstax_scirev",
    domain_id: "world_modern",
    topic_id: "wm-enlightenment",
    grade_bands: [9],
    book: "OpenStax World History Vol. 2",
    url: "https://openstax.org/details/books/world-history-volume-2",
    origin_coords: [43.7696, 11.2558],
    origin_label: "Florence & Padua, Italy",
    prompt: "How did the Scientific Revolution pave the way for the 18th-century Enlightenment?",
    choices: [
      "By showing that empirical observation and reason could uncover natural laws, thinkers began applying the same critical reasoning to government, law, and human rights.",
      "By proving that ancient royal decrees should never be tested by evidence.",
      "By ending the printing of books in European universities.",
      "By replacing representative assemblies with feudal manors."
    ],
    answerIndex: 0,
    explain: "Enlightenment philosophers extended Newton's and Galileo's empirical method from physics into politics, economics, and justice."
  },
  {
    item_id: "ss_econ_inquiry_openstax_gdp",
    domain_id: "econ_inquiry",
    topic_id: "ei-markets",
    grade_bands: [9, 12],
    book: "OpenStax Principles of Economics 3e",
    url: "https://openstax.org/details/books/principles-economics-3e",
    origin_coords: [38.9072, -77.0369],
    origin_label: "Macroeconomic Policy Benchmark",
    prompt: "Why do economists caution against using Gross Domestic Product (GDP) as the sole measure of a society's well-being?",
    choices: [
      "GDP measures total market production, but omits income inequality, unpaid caregiving, environmental damage, and civic health.",
      "GDP only counts agricultural crops and ignores technology or services.",
      "GDP cannot be calculated for countries with more than ten million residents.",
      "Higher GDP always means every household has identical income."
    ],
    answerIndex: 0,
    explain: "Economists pair GDP with metrics like the Human Development Index (HDI), Gini inequality coefficient, and environmental indicators."
  }
];

export async function runOpenStaxAdapter(): Promise<CanonicalContentItem[]> {
  const verifiedDate = todayIso();
  return OPENSTAX_ITEMS.map((item) =>
    normalizeCanonicalItem({
      item_id: item.item_id,
      domain_id: item.domain_id,
      topic_id: item.topic_id,
      mode: "quick_check",
      grade_bands: item.grade_bands,
      bloom_level: 2,
      c3_dimension: "D2",
      historical_skill: "contextualization",
      geo_anchor: {
        origin_coords: item.origin_coords,
        origin_label: item.origin_label,
        repository_location: "OpenStax / Rice University (CC BY 4.0)"
      },
      provenance: {
        source_name: item.book,
        license: "CC BY 4.0",
        attribution: `${item.book} — Rice University (CC BY 4.0)`,
        canonical_url: item.url,
        last_verified: verifiedDate
      },
      reading_text: `${item.prompt} ${item.explain}`,
      payload: {
        prompt: item.prompt,
        choices: item.choices,
        answerIndex: item.answerIndex,
        explain: item.explain
      }
    })
  );
}
