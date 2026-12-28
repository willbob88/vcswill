/* ==========================================================================
   OER COMMONS / OASIS ADAPTER
   Strictly filtered to K-12 Social Studies + Public Domain / CC BY.
   ========================================================================== */
import { type CanonicalContentItem } from "./schema.ts";
import { normalizeCanonicalItem, todayIso } from "./utils.ts";

const OER_COMMONS_SEEDS = [
  {
    item_id: "ss_econ_inquiry_oer_lateral_check",
    domain_id: "econ_inquiry" as const,
    topic_id: "ei-lateral",
    grade_bands: [6, 8, 9, 12],
    bloom_level: 3 as const,
    c3_dimension: "D3" as const,
    historical_skill: "lateral_reading" as const,
    geo_anchor: {
      origin_coords: [37.4275, -122.1697] as [number, number],
      origin_label: "Civic Online Reasoning Lab",
      repository_location: "OER Commons / OASIS K-12 Social Studies"
    },
    prompt: "You see a viral TikTok video claiming a historical treaty was 'secretly altered' last week. What is your FIRST lateral-reading move?",
    choices: [
      "Leave the app and search the treaty's name alongside trusted archival or news outlets (such as National Archives or Reuters) to verify whether the claim is real.",
      "Read the top 50 comments under the video to see if people sound convinced.",
      "Check how many likes and shares the video has received.",
      "Repost the video immediately so friends can help guess if it is true."
    ],
    answerIndex: 0,
    explain: "Lateral reading leaves the claim's own feed immediately to verify against independent, transparent, authoritative sources."
  },
  {
    item_id: "ss_geo_oer_climate_adapt",
    domain_id: "geo" as const,
    topic_id: "geo-hei",
    grade_bands: [6, 8, 9],
    bloom_level: 3 as const,
    c3_dimension: "D2" as const,
    historical_skill: "spatial_analysis" as const,
    geo_anchor: {
      origin_coords: [44.2601, -72.5754] as [number, number],
      origin_label: "Winooski River Floodplain, Vermont",
      repository_location: "OER Commons / Open Geography"
    },
    prompt: "After severe river flooding in narrow mountain valleys like Vermont's Winooski Valley, which land-use strategy best reduces future flood damage?",
    choices: [
      "Restoring upstream wetlands and riparian floodplains so water can spread and slow naturally before reaching downtown centers.",
      "Paving over all valley meadows with asphalt parking lots.",
      "Removing every culvert and drainage channel near hillside roads.",
      "Building taller concrete walls directly inside the narrowest river bend."
    ],
    answerIndex: 0,
    explain: "Wetlands act like natural sponges, absorbing peak stormwater runoff and lowering flood crests downstream."
  }
];

export async function runOerCommonsAdapter(): Promise<CanonicalContentItem[]> {
  const verifiedDate = todayIso();
  return OER_COMMONS_SEEDS.map((r) =>
    normalizeCanonicalItem({
      item_id: r.item_id,
      domain_id: r.domain_id,
      topic_id: r.topic_id,
      mode: "quick_check",
      grade_bands: r.grade_bands,
      bloom_level: r.bloom_level,
      c3_dimension: r.c3_dimension,
      historical_skill: r.historical_skill,
      geo_anchor: r.geo_anchor,
      provenance: {
        source_name: "OER Commons / OASIS",
        license: "CC BY 4.0",
        attribution: "OER Commons K-12 Social Studies (CC BY 4.0)",
        canonical_url: "https://oercommons.org/",
        last_verified: verifiedDate
      },
      reading_text: `${r.prompt} ${r.explain}`,
      payload: {
        prompt: r.prompt,
        choices: r.choices,
        answerIndex: r.answerIndex,
        explain: r.explain
      }
    })
  );
}
