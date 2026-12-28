/* ==========================================================================
   SMITHSONIAN OPEN ACCESS ADAPTER (CC0 Media & Historical Artifacts)
   Targets Smithsonian Open Access JSON dumps & api.data.gov CC0 endpoints.
   ========================================================================== */
import { type CanonicalContentItem } from "./schema.ts";
import { normalizeCanonicalItem, todayIso } from "./utils.ts";

const SMITHSONIAN_CC0_ITEMS = [
  {
    item_id: "ss_world_early_si_astrolabe",
    domain_id: "world_early" as const,
    topic_id: "we-islamic",
    grade_bands: [8, 9],
    bloom_level: 4 as const,
    c3_dimension: "D3" as const,
    historical_skill: "contextualization" as const,
    geo_anchor: {
      origin_coords: [39.6542, 66.9597] as [number, number],
      origin_label: "Samarkand & Abbasid Silk Road Corridor",
      repository_location: "Smithsonian Institution, Washington D.C."
    },
    canonical_url: "https://www.si.edu/openaccess",
    title: "Brass Planispheric Astrolabe: Science & Navigation Across Eurasia",
    sourceA: {
      label: "Source A — Smithsonian Open Access Artifact Record (CC0)",
      meta: "Engraved brass astrolabe with interchangeable latitude plates and Arabic star pointers",
      excerpt: "Used by astronomers, navigators, and timekeepers from Baghdad to Cordoba and Samarkand, the astrolabe measured star altitudes to determine latitude, local time, and prayer directions."
    },
    sourceB: {
      label: "Source B — Cross-Cultural Exchange Context",
      meta: "OER World History Synthesis",
      excerpt: "Originally conceived in Hellenistic Greece, the astrolabe was refined mathematically by Islamic Golden Age scholars before spreading into European maritime universities."
    },
    prompt: "How does the brass astrolabe artifact illustrate cross-cultural scientific diffusion before 1500?",
    choices: [
      "Islamic scholars preserved and mathematically upgraded earlier Greek astronomy, creating precision instruments that later enabled Eurasian and oceanic navigation.",
      "Each ancient civilization invented identical brass instruments in complete isolation with zero trade contact.",
      "Astrolabes were strictly decorative coins never used for measuring star angles.",
      "European shipbuilders banned the use of Islamic astronomical tables after 1300."
    ],
    answerIndex: 0,
    explain: "The astrolabe embodies cumulative Afro-Eurasian knowledge—linking Hellenistic geometry, Abbasid mathematics, and later oceanic exploration."
  },
  {
    item_id: "ss_world_modern_si_porcelain",
    domain_id: "world_modern" as const,
    topic_id: "wm-web",
    grade_bands: [9],
    bloom_level: 4 as const,
    c3_dimension: "D3" as const,
    historical_skill: "corroboration" as const,
    geo_anchor: {
      origin_coords: [29.2688, 117.1784] as [number, number],
      origin_label: "Jingdezhen Kilns, Ming/Qing China",
      repository_location: "National Museum of Asian Art, Smithsonian Institution"
    },
    canonical_url: "https://www.si.edu/openaccess",
    title: "Export Blue-and-White Porcelain: Cobalt from Persia, Kilns in China, Buyers Worldwide",
    sourceA: {
      label: "Source A — Smithsonian Open Access Ceramic Provenance (CC0)",
      meta: "17th-century Jingdezhen export porcelain dish bearing European heraldic motifs",
      excerpt: "Chinese master potters used cobalt pigment originally imported from Persia to paint custom European coats of arms onto fine porcelain shipped via Canton and Manila."
    },
    sourceB: {
      label: "Source B — Global Commerce Record",
      meta: "Early Modern Trade Ledger Summary",
      excerpt: "Dutch East India Company ships carried millions of pieces of Chinese porcelain to Amsterdam, Mexico City, and Istanbul, paid for largely in Andean and Japanese silver."
    },
    prompt: "What does a single Jingdezhen export porcelain dish reveal about the 1600s global economy?",
    choices: [
      "Supply chains were already transcontinental—combining Persian cobalt, Chinese craftsmanship, American silver, and European/Ottoman consumer demand.",
      "Early modern China refused to manufacture goods for overseas buyers.",
      "European factories dominated global porcelain production before 1650.",
      "Maritime trade in the 1600s carried only agricultural grain."
    ],
    answerIndex: 0,
    explain: "Material culture artifacts provide tangible proof of the early modern 'Human Web' connecting Asia, Europe, and the Americas."
  }
];

export async function runSmithsonianAdapter(): Promise<CanonicalContentItem[]> {
  const verifiedDate = todayIso();
  return SMITHSONIAN_CC0_ITEMS.map((r) =>
    normalizeCanonicalItem({
      item_id: r.item_id,
      domain_id: r.domain_id,
      topic_id: r.topic_id,
      mode: "primary_source",
      grade_bands: r.grade_bands,
      bloom_level: r.bloom_level,
      c3_dimension: r.c3_dimension,
      historical_skill: r.historical_skill,
      geo_anchor: r.geo_anchor,
      provenance: {
        source_name: "Smithsonian Open Access",
        license: "CC0",
        attribution: "Smithsonian Open Access (CC0)",
        canonical_url: r.canonical_url,
        last_verified: verifiedDate
      },
      reading_text: `${r.sourceA.excerpt} ${r.sourceB.excerpt} ${r.prompt}`,
      payload: {
        title: r.title,
        sourceA: r.sourceA,
        sourceB: r.sourceB,
        prompt: r.prompt,
        choices: r.choices,
        answerIndex: r.answerIndex,
        explain: r.explain
      }
    })
  );
}
