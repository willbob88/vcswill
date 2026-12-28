/* ==========================================================================
   DISCIPLINARY FRAMEWORKS & PROJECT ZERO SEED ADAPTER
   Structured seed for C3 Framework (D1-D4), Bloom's Revised Taxonomy (1-6),
   Historical Thinking Skills (DIG/SHEG), Civic Online Reasoning, and
   Harvard Project Zero Thinking Routines.
   ========================================================================== */
import { type CanonicalContentItem } from "./schema.ts";
import { normalizeCanonicalItem, todayIso } from "./utils.ts";

export const DISCIPLINARY_FRAMEWORKS_META = {
  c3_dimensions: [
    { id: "D1", label: "Developing Questions & Planning Inquiries" },
    { id: "D2", label: "Applying Disciplinary Concepts & Tools" },
    { id: "D3", label: "Evaluating Sources & Using Evidence" },
    { id: "D4", label: "Communicating Conclusions & Taking Informed Action" }
  ],
  bloom_levels: [
    { level: 1, name: "Remember", multiplier: 1.0 },
    { level: 2, name: "Understand", multiplier: 1.0 },
    { level: 3, name: "Apply", multiplier: 1.25 },
    { level: 4, name: "Analyze", multiplier: 1.5 },
    { level: 5, name: "Evaluate", multiplier: 2.0 },
    { level: 6, name: "Create", multiplier: 2.5 }
  ],
  historical_thinking: ["sourcing", "contextualization", "corroboration", "close_reading"],
  civic_online_reasoning: ["who_is_behind_it", "what_is_the_evidence", "what_do_other_sources_say"],
  project_zero_routines: [
    "See-Think-Wonder",
    "Claim-Support-Question",
    "Circle of Viewpoints",
    "Step Inside",
    "Connect-Extend-Challenge"
  ]
};

export async function runFrameworksSeed(): Promise<CanonicalContentItem[]> {
  const verifiedDate = todayIso();
  return [
    normalizeCanonicalItem({
      item_id: "ss_world_early_pz_stw_silkroad_map",
      domain_id: "world_early",
      topic_id: "we-silkroad",
      grade_bands: [8],
      mode: "thinking_routine",
      bloom_level: 4,
      c3_dimension: "D1",
      historical_skill: "contextualization",
      geo_anchor: {
        origin_coords: [40.1421, 94.6619],
        origin_label: "Dunhuang Mogao Caves, Silk Road",
        repository_location: "Harvard Project Zero Open Framework"
      },
      provenance: {
        source_name: "Harvard Project Zero",
        license: "Open Educational Framework",
        attribution: "Harvard Project Zero Visible Thinking Routines",
        canonical_url: "https://pz.harvard.edu/thinking-routines",
        last_verified: verifiedDate
      },
      reading_text: "Examine a Dunhuang oasis cave mural combining Indian Buddhist iconography, Persian textile motifs, and Chinese calligraphy along the Silk Road.",
      payload: {
        routineName: "See–Think–Wonder",
        artifactTitle: "Dunhuang Oasis Cave Mural: Crossroads of Faith & Trade",
        artifactPrompt: "Examine a Dunhuang oasis cave mural combining Indian Buddhist iconography, Persian textile patterns, and Chinese calligraphy along the Silk Road.",
        steps: [
          { key: "see", label: "SEE — Which cultural details stand out in this Silk Road artifact?", placeholder: "Notice symbols, writing scripts, garments, or artistic styles..." },
          { key: "think", label: "THINK — What does this blend suggest about life in Silk Road oasis towns?", placeholder: "Explain how trade fostered syncretism and coexistence..." },
          { key: "wonder", label: "WONDER — What question would you ask the artists or merchants who funded it?", placeholder: "I wonder why patrons spent wealth commissioning..." }
        ]
      }
    })
  ];
}
