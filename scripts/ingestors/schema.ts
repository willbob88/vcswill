/* ==========================================================================
   VCSWILL.COM — CANONICAL SOCIAL STUDIES CONTENT SCHEMA (TypeScript)
   Strict normalization contract for all OER / Public-Domain ingestion adapters.
   ========================================================================== */

export type ContentStatus = "staging" | "published" | "needs_review" | "archived";

export type DomainId =
  | "geo"
  | "civics"
  | "world_early"
  | "world_modern"
  | "us_conflict"
  | "econ_inquiry";

export type ActivityMode =
  | "quick_check"
  | "study_deck"
  | "primary_source"
  | "question_forge"
  | "thinking_routine"
  | "geo_challenge";

export type C3Dimension = "D1" | "D2" | "D3" | "D4";

export type HistoricalSkill =
  | "sourcing"
  | "contextualization"
  | "corroboration"
  | "close_reading"
  | "lateral_reading"
  | "spatial_analysis"
  | "civic_reasoning";

export interface ReadingLevel {
  flesch_kincaid_grade: number;
  scaffolded_summary: string;
}

export interface GeoAnchor {
  origin_coords: [number, number];
  origin_label: string;
  repository_location: string;
}

export interface Provenance {
  source_name: string;
  license: string;
  attribution: string;
  canonical_url: string;
  last_verified: string;
}

export interface FreshnessMeta {
  ingested_at: string;
  times_served_bucket: number;
  freshness_score: number;
}

export interface CanonicalContentItem {
  item_id: string;
  content_hash: string;
  status: ContentStatus;
  domain_id: DomainId;
  topic_id: string;
  mode: ActivityMode;
  grade_bands: number[];
  reading_level: ReadingLevel;
  bloom_level: 1 | 2 | 3 | 4 | 5 | 6;
  c3_dimension: C3Dimension;
  historical_skill: HistoricalSkill;
  geo_anchor: GeoAnchor;
  provenance: Provenance;
  freshness: FreshnessMeta;
  payload: Record<string, unknown>;
}

export interface ShardManifestEntry {
  domain_id: DomainId;
  mode: ActivityMode;
  path: string;
  published_count: number;
  archived_count: number;
  gzip_bytes: number;
  sha256: string;
}

export interface ContentManifest {
  schema_version: string;
  generated_at: string;
  total_published: number;
  total_archived: number;
  domains: DomainId[];
  modes: ActivityMode[];
  shards: ShardManifestEntry[];
}

export const ALLOWED_LICENSES = new Set([
  "Public Domain",
  "Public Domain Translation",
  "USGov-Public-Domain",
  "CC0",
  "CC BY 4.0",
  "CC BY-SA 4.0",
  "Open Educational Resource",
  "Open Educational Framework"
]);

export const VALID_DOMAINS: DomainId[] = [
  "geo",
  "civics",
  "world_early",
  "world_modern",
  "us_conflict",
  "econ_inquiry"
];

export const VALID_MODES: ActivityMode[] = [
  "quick_check",
  "study_deck",
  "primary_source",
  "question_forge",
  "thinking_routine",
  "geo_challenge"
];
