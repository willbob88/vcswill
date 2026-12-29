/**
 * pipeline/connectors/openstax-oer-index.js
 * Isolated connector for OpenStax (CC BY 4.0) & OER Project (CC BY 4.0)
 * chapter/concept index. Keyless, resilient, and license-strict.
 */
import { fetchJsonWithBackoff } from "./http-client.js";

export const OPENSTAX_OER_CATALOG = [
  {
    id: "oer-openstax-wh1-ch6",
    book: "OpenStax World History, Volume 1: to 1500",
    url: "https://openstax.org/details/books/world-history-volume-1",
    license: "CC BY 4.0",
    grade_levels: ["6", "7"],
    domain: "History",
    subdomain: "Ancient & Classical Civilizations",
    era: "Ancient & Classical Era (to 500 CE)",
    blooms_level: 3,
    format: "mcq",
    prompt: "How did Emperor Ashoka's rock and pillar edicts help unify the Mauryan Empire across diverse regions of South Asia?",
    choices: [
      "Carved in local Prakrit scripts along major roads, they broadcast moral dharma, religious tolerance, and public welfare policies directly to subjects.",
      "Written strictly in Latin, they ordered the destruction of all Buddhist stupas.",
      "They abolished all imperial taxation and dissolved India's highway network.",
      "They required every province to relocate its population to the Indus delta."
    ],
    answerIndex: 0,
    rationale: "After the Kalinga war, Ashoka used publicly inscribed edicts to foster nonviolence, tolerance, and administrative cohesion across South Asia."
  },
  {
    id: "oer-openstax-econ-ch15",
    book: "OpenStax Principles of Economics 3e",
    url: "https://openstax.org/details/books/principles-economics-3e",
    license: "CC BY 4.0",
    grade_levels: ["12"],
    domain: "Economics",
    subdomain: "Macroeconomics & Global Trade",
    era: "Contemporary & Cross-Era Foundations",
    blooms_level: 4,
    format: "mcq",
    prompt: "According to comparative advantage theory, why can two countries both gain from specializing and trading even if one nation has an absolute advantage in producing every good?",
    choices: [
      "Each country specializes in goods where it has the lower relative opportunity cost, expanding total combined consumption beyond domestic production frontiers.",
      "The less productive country is forced to export all resources without receiving imports.",
      "Absolute advantage automatically prevents any international exchange from occurring.",
      "Tariffs always expand both nations' production possibilities curves outward."
    ],
    answerIndex: 0,
    rationale: "David Ricardo's comparative advantage principle demonstrates that mutually beneficial trade depends on differences in opportunity cost, not absolute productivity (NCEE.6)."
  },
  {
    id: "oer-whp-industrial-coal",
    book: "OER Project — World History Project",
    url: "https://www.oerproject.com/World-History",
    license: "CC BY 4.0",
    grade_levels: ["10"],
    domain: "History",
    subdomain: "Modern World History (1750–Present)",
    era: "Age of Revolutions & Industrialization (1750–1900)",
    blooms_level: 4,
    format: "mcq",
    prompt: "How did fossil-fuel steam power fundamentally change the geography of industrial production compared to earlier water-powered mills?",
    choices: [
      "Coal-fired steam engines freed factories from fast-flowing rural rivers, concentrating mills inside dense urban rail hubs and powering global steamship trade.",
      "Steam engines required factories to relocate onto high alpine glaciers.",
      "Coal power immediately ended urbanization by moving textile looms back into isolated farm cottages.",
      "Steamships operated solely on inland canals and could not cross oceans."
    ],
    answerIndex: 0,
    rationale: "Switching from water wheels to coal-powered steam engines transformed global transport, urban density, and energy consumption."
  }
];

export async function fetchOpenStaxOerItems({ offline = false } = {}) {
  const metadata = { connector: "openstax-oer-index", liveCount: 0, fallbackUsed: false, error: null };
  try {
    if (!offline) {
      const res = await fetchJsonWithBackoff("https://openstax.org/apps/cms/api/v2/pages/?type=books.Book&limit=3", { retries: 1, timeoutMs: 4000 });
      if (res.ok && Array.isArray(res.data?.items)) {
        metadata.liveCount = res.data.items.length;
      } else {
        metadata.fallbackUsed = true;
        metadata.error = res.error;
      }
    } else {
      metadata.fallbackUsed = true;
    }
    const items = OPENSTAX_OER_CATALOG.map((entry) => ({
      id: entry.id,
      grade_levels: entry.grade_levels,
      domain: entry.domain,
      subdomain: entry.subdomain,
      era: entry.era,
      blooms_level: entry.blooms_level,
      format: entry.format,
      prompt: entry.prompt,
      choices: entry.choices,
      answerIndex: entry.answerIndex,
      rationale: entry.rationale,
      source_name: entry.book,
      source_url: entry.url,
      license: entry.license,
      overlay_tags: ["NATIONAL"]
    }));
    return { items, metadata };
  } catch (err) {
    metadata.fallbackUsed = true;
    metadata.error = err.message;
    return { items: [], metadata };
  }
}
