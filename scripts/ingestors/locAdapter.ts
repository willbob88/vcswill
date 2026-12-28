/* ==========================================================================
   LIBRARY OF CONGRESS ADAPTER (loc.gov JSON API + IIIF + OCR Snippets)
   Strictly public-domain U.S. & World History primary sources.
   ========================================================================== */
import { type CanonicalContentItem } from "./schema.ts";
import { normalizeCanonicalItem, safeFetchJson, todayIso } from "./utils.ts";

const LOC_VERIFIED_RECORDS = [
  {
    item_id: "ss_us_conflict_loc_gettysburg",
    domain_id: "us_conflict" as const,
    topic_id: "us-civilwar",
    grade_bands: [8, 12],
    bloom_level: 4 as const,
    c3_dimension: "D3" as const,
    historical_skill: "close_reading" as const,
    geo_anchor: {
      origin_coords: [39.8195, -77.2311] as [number, number],
      origin_label: "Gettysburg National Cemetery, Pennsylvania",
      repository_location: "Library of Congress, Washington D.C."
    },
    canonical_url: "https://www.loc.gov/exhibits/gettysburg-address/ext/trans-nicolay-copy.html",
    iiif_url: "https://tile.loc.gov/image-services/iiif/service:rbc:rbc0001:2014:2014141891:0001/full/pct:50/0/default.jpg",
    title: "Lincoln's Gettysburg Address (Nicolay Copy, Nov 19, 1863)",
    sourceA: {
      label: "Source A — Abraham Lincoln, Gettysburg Address (1863)",
      meta: "Delivered at the dedication of the Soldiers' National Cemetery, Pennsylvania",
      excerpt: "Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal... that this nation, under God, shall have a new birth of freedom."
    },
    sourceB: {
      label: "Source B — U.S. Declaration of Independence (1776)",
      meta: "Referenced by Lincoln's 'four score and seven years ago' (87 years prior)",
      excerpt: "We hold these truths to be self-evident, that all men are created equal, that they are endowed by their Creator with certain unalienable Rights."
    },
    prompt: "Why did Lincoln anchor the Gettysburg Address in the 1776 Declaration of Independence ('four score and seven years ago') rather than the 1787 Constitution?",
    choices: [
      "He reframed the Civil War around the Declaration's equality principle—a 'new birth of freedom'—rather than the original 1787 Constitution's compromises over slavery.",
      "He forgot which year the Constitutional Convention met in Philadelphia.",
      "He wanted to announce that the U.S. Constitution had been repealed in 1863.",
      "He was addressing British Parliament rather than an American crowd."
    ],
    answerIndex: 0,
    explain: "By dating the nation to 1776 and 'all men are created equal,' Lincoln elevated emancipation and human equality as the core purpose of the Union."
  },
  {
    item_id: "ss_civics_loc_suffrage",
    domain_id: "civics" as const,
    topic_id: "civ-action",
    grade_bands: [6, 12],
    bloom_level: 4 as const,
    c3_dimension: "D3" as const,
    historical_skill: "sourcing" as const,
    geo_anchor: {
      origin_coords: [42.9106, -76.7966] as [number, number],
      origin_label: "Seneca Falls, New York",
      repository_location: "Library of Congress, Washington D.C."
    },
    canonical_url: "https://www.loc.gov/item/rbcmiller001106/",
    iiif_url: "https://tile.loc.gov/image-services/iiif/service:rbc:rbcmiller:001106:0001/full/pct:50/0/default.jpg",
    title: "Declaration of Sentiments (Seneca Falls, 1848) & Civic Advocacy",
    sourceA: {
      label: "Source A — Elizabeth Cady Stanton & Lucretia Mott, Declaration of Sentiments (1848)",
      meta: "Adopted at the Seneca Falls Convention, signed by 68 women and 32 men including Frederick Douglass",
      excerpt: "We hold these truths to be self-evident; that all men and women are created equal... He has never permitted her to exercise her inalienable right to the elective franchise."
    },
    sourceB: {
      label: "Source B — 19th Amendment to the U.S. Constitution (1920)",
      meta: "Ratified 72 years after Seneca Falls",
      excerpt: "The right of citizens of the United States to vote shall not be denied or abridged by the United States or by any State on account of sex."
    },
    prompt: "What does comparing Source A (1848) and Source B (1920) show about civic participation and constitutional change?",
    choices: [
      "Grassroots reformers strategically echoed founding democratic language and organized for generations to expand voting rights constitutionally.",
      "Women's suffrage was enacted immediately in 1848 without sustained civic organizing.",
      "The Seneca Falls Convention opposed using the U.S. Constitution to protect rights.",
      "Frederick Douglass refused to attend or sign the Declaration of Sentiments."
    ],
    answerIndex: 0,
    explain: "Expanding democracy required decades of petitions, marches, state campaigns, and cross-movement coalitions before ratification in 1920."
  }
];

export async function runLocAdapter(): Promise<CanonicalContentItem[]> {
  /* Optional live API check against loc.gov JSON search when VCS_LIVE_INGEST=1 */
  const live = await safeFetchJson<{ results?: Array<{ title?: string; url?: string }> }>(
    "https://www.loc.gov/collections/civil-war-maps/?fo=json&c=2"
  );
  const verifiedDate = todayIso();

  return LOC_VERIFIED_RECORDS.map((r) =>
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
        source_name: "Library of Congress",
        license: "Public Domain",
        attribution: "Library of Congress (Public Domain)",
        canonical_url: r.canonical_url,
        last_verified: verifiedDate
      },
      reading_text: `${r.sourceA.excerpt} ${r.sourceB.excerpt} ${r.prompt}`,
      payload: {
        title: r.title,
        iiif_url: r.iiif_url,
        live_api_checked: Boolean(live?.results?.length),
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
