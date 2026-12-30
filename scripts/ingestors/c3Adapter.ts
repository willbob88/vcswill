/* ==========================================================================
   C3 TEACHERS INQUIRY DESIGN MODEL (IDM) ADAPTER
   Compelling/supporting question blueprints & formative task templates.
   ========================================================================== */
import { type CanonicalContentItem, type DomainId } from "./schema.ts";
import { normalizeCanonicalItem, todayIso } from "./utils.ts";

interface C3IdmSeed {
  item_id: string;
  domain_id: DomainId;
  topic_id: string;
  grade_bands: number[];
  closedQuestion: string;
  contextHint: string;
  exampleCompelling: string;
  supportingQuestions: string[];
  rubric: string[];
  origin_coords: [number, number];
  origin_label: string;
}

const C3_IDM_SEEDS: C3IdmSeed[] = [
  {
    item_id: "ss_civics_c3_idm_townmeeting",
    domain_id: "civics",
    topic_id: "civ-action",
    grade_bands: [6, 8],
    closedQuestion: "What month is Vermont Town Meeting Day held?",
    contextHint: "Explore whether direct local democracy is more responsive or less equitable than ballot-only elections.",
    exampleCompelling: "Does traditional Town Meeting Day strengthen community democracy, or does it unintentionally exclude working families?",
    supportingQuestions: [
      "How do residents propose and debate articles at Town Meeting?",
      "Who faces barriers to attending an in-person weekday town meeting?",
      "How have some Vermont towns adapted with Australian ballots or evening sessions?"
    ],
    rubric: [
      "Open-ended (cannot be answered with a single date or fact)",
      "Weighs competing democratic values (participation vs. accessibility)",
      "Can be investigated with local civic data and resident testimony",
      "Invites an informed civic recommendation (C3 D4)"
    ],
    origin_coords: [44.2601, -72.5754],
    origin_label: "Montpelier & Vermont Town Halls"
  },
  {
    item_id: "ss_us_conflict_c3_idm_justwar",
    domain_id: "us_conflict",
    topic_id: "us-justwar",
    grade_bands: [12],
    closedQuestion: "What are the Latin names of Just War Theory?",
    contextHint: "Test whether historical or modern conflicts truly satisfy last resort, proportionality, and civilian protection.",
    exampleCompelling: "Can modern industrial or drone warfare ever satisfy the ethical limits of Just War Theory?",
    supportingQuestions: [
      "What criteria define jus ad bellum and jus in bello?",
      "How do civilian casualties challenge proportionality?",
      "What diplomatic alternatives existed before past conflicts escalated?"
    ],
    rubric: [
      "Moves beyond vocabulary recall to ethical evaluation",
      "Applies Just War principles to real historical or modern evidence",
      "Allows multiple evidence-backed moral arguments",
      "Connects directly to C3 Historical & Constitutional Inquiry"
    ],
    origin_coords: [38.8977, -77.0365],
    origin_label: "U.S. Constitutional War Powers Forum"
  }
];

export async function runC3Adapter(): Promise<CanonicalContentItem[]> {
  const verifiedDate = todayIso();
  return C3_IDM_SEEDS.map((s) =>
    normalizeCanonicalItem({
      item_id: s.item_id,
      domain_id: s.domain_id,
      topic_id: s.topic_id,
      mode: "question_forge",
      grade_bands: s.grade_bands,
      bloom_level: 6,
      c3_dimension: "D1",
      historical_skill: "civic_reasoning",
      geo_anchor: {
        origin_coords: s.origin_coords,
        origin_label: s.origin_label,
        repository_location: "C3 Teachers / NCSS Inquiry Design Model"
      },
      provenance: {
        source_name: "C3 Teachers (IDM)",
        license: "CC BY 4.0",
        attribution: "C3 Teachers Inquiry Design Model (CC BY-SA / Open Educational Resource)",
        canonical_url: "https://c3teachers.org/inquiries/",
        last_verified: verifiedDate
      },
      reading_text: `${s.closedQuestion} ${s.contextHint} ${s.exampleCompelling}`,
      payload: {
        closedQuestion: s.closedQuestion,
        contextHint: s.contextHint,
        exampleCompelling: s.exampleCompelling,
        supportingQuestions: s.supportingQuestions,
        rubric: s.rubric
      }
    })
  );
}
