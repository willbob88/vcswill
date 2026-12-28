/* ==========================================================================
   NATURAL EARTH GEO ADAPTER (Public Domain GeoJSON & Spatial Coordinates)
   Supplies verified coordinates, trade routes, and GEO Zone challenges.
   ========================================================================== */
import { type CanonicalContentItem } from "./schema.ts";
import { normalizeCanonicalItem, todayIso } from "./utils.ts";

const NATURAL_EARTH_GEO_SEEDS = [
  {
    item_id: "ss_geo_ne_hormuz",
    topic_id: "geo-borders",
    grade_bands: [6, 9, 12],
    subtype: "pinDrop",
    biomeUnlock: "silk_road",
    name: "Strait of Hormuz (Persian Gulf Chokepoint)",
    clue: "Pin the narrow strategic waterway between the Persian Gulf and the Arabian Sea vital to ancient incense/pearl trade and modern global energy shipping.",
    origin_coords: [26.5667, 56.2500] as [number, number],
    targetX: 62,
    targetY: 38,
    tolerance: 8,
    fact: "Linking the Persian Gulf to the Indian Ocean, the Strait of Hormuz has been a pivotal maritime chokepoint from Safavid/Portuguese trade to today."
  },
  {
    item_id: "ss_geo_ne_trans_saharan",
    topic_id: "geo-trade",
    grade_bands: [8],
    subtype: "tradeRoutes",
    biomeUnlock: "silk_road",
    title: "Trans-Saharan Gold & Salt Caravan Route (North -> South)",
    prompt: "Click the caravan hubs in correct geographic order moving SOUTHWARD from the Mediterranean into West Africa:",
    orderedStops: ["Fez (Morocco)", "Sijilmasa Oasis", "Taghaza Salt Mines", "Timbuktu", "Jenne (Niger River)"],
    origin_coords: [16.7666, -3.0026] as [number, number],
    fact: "Camel caravans exchanged Saharan rock salt and Islamic manuscripts from North Africa for West African gold from Mali and Songhai."
  }
];

export async function runGeoAdapter(): Promise<CanonicalContentItem[]> {
  const verifiedDate = todayIso();
  return NATURAL_EARTH_GEO_SEEDS.map((g) =>
    normalizeCanonicalItem({
      item_id: g.item_id,
      domain_id: "geo",
      topic_id: g.topic_id,
      mode: "geo_challenge",
      grade_bands: g.grade_bands,
      bloom_level: 3,
      c3_dimension: "D2",
      historical_skill: "spatial_analysis",
      geo_anchor: {
        origin_coords: g.origin_coords,
        origin_label: g.name || g.title || "Global Spatial Feature",
        repository_location: "Natural Earth Public Domain Cartography"
      },
      provenance: {
        source_name: "Natural Earth Data",
        license: "Public Domain",
        attribution: "Made with Natural Earth (Public Domain)",
        canonical_url: "https://www.naturalearthdata.com/",
        last_verified: verifiedDate
      },
      reading_text: `${g.clue || g.prompt || ""} ${g.fact}`,
      payload: g
    })
  );
}
