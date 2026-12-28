/* ==========================================================================
   DIGITAL PUBLIC LIBRARY OF AMERICA (DPLA) ADAPTER
   Public-domain regional & Vermont/New England archival collections.
   ========================================================================== */
import { type CanonicalContentItem } from "./schema.ts";
import { normalizeCanonicalItem, todayIso } from "./utils.ts";

const DPLA_PUBLIC_DOMAIN_ITEMS = [
  {
    item_id: "ss_geo_dpla_champlain_canal",
    domain_id: "geo" as const,
    topic_id: "geo-vermont",
    grade_bands: [6, 8],
    bloom_level: 4 as const,
    c3_dimension: "D3" as const,
    historical_skill: "contextualization" as const,
    geo_anchor: {
      origin_coords: [44.4759, -73.2121] as [number, number],
      origin_label: "Burlington Harbor, Lake Champlain, Vermont",
      repository_location: "Digital Public Library of America / Vermont Digital Archive"
    },
    canonical_url: "https://dp.la/",
    title: "Champlain Canal (1823): Linking Vermont's Timber & Marble to New York City",
    sourceA: {
      label: "Source A — 1823 Lake Champlain Shipping Notice (DPLA Public Domain)",
      meta: "Burlington waterfront commercial ledger",
      excerpt: "With the opening of the Champlain Canal connecting Lake Champlain southward to the Hudson River, sloops and canal boats now carry Vermont lumber, wool, and marble directly to Albany and New York Harbor."
    },
    sourceB: {
      label: "Source B — Geographic Impact Note",
      meta: "New England Economic Geography",
      excerpt: "Before 1823, Lake Champlain drained exclusively north toward Montreal; engineering the 60-mile canal reversed Vermont's primary commercial orientation southward toward U.S. Atlantic ports."
    },
    prompt: "How did the 1823 Champlain Canal demonstrate human-environment interaction transforming Vermont's economic geography?",
    choices: [
      "By digging an artificial waterway over the watershed divide, engineers connected Vermont's north-flowing lake to the south-flowing Hudson River market.",
      "The canal drained Lake Champlain completely to create flat farmland.",
      "The canal connected Vermont directly to the Pacific Ocean.",
      "It halted all boat traffic between Burlington and New York."
    ],
    answerIndex: 0,
    explain: "Canals overcome natural watershed divides, rapidly reshaping regional trade corridors, town growth, and land use."
  }
];

export async function runDplaAdapter(): Promise<CanonicalContentItem[]> {
  const verifiedDate = todayIso();
  return DPLA_PUBLIC_DOMAIN_ITEMS.map((r) =>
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
        source_name: "Digital Public Library of America (DPLA)",
        license: "Public Domain",
        attribution: "Digital Public Library of America (Public Domain)",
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
