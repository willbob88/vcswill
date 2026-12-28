/* ==========================================================================
   VCSWILL.COM — CONTENT ENGINE NORMALIZATION, HASHING & READABILITY UTILS
   ========================================================================== */
import crypto from "node:crypto";
import {
  ALLOWED_LICENSES,
  VALID_DOMAINS,
  VALID_MODES,
  type CanonicalContentItem,
  type DomainId,
  type ActivityMode
} from "./schema.ts";

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function sha256(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex");
}

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

/**
 * Computes Flesch-Kincaid Grade Level for reading-level tagging & scaffolding.
 */
export function computeFleschKincaid(text: string): number {
  const clean = String(text || "").trim();
  if (!clean) return 7.0;
  const sentences = Math.max(1, (clean.match(/[.!?]+/g) || []).length);
  const words = clean.split(/\s+/).filter((w) => /[a-zA-Z0-9]/.test(w));
  const wordCount = Math.max(1, words.length);
  const syllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
  const fk = 0.39 * (wordCount / sentences) + 11.8 * (syllables / wordCount) - 15.59;
  return Number(Math.max(4.0, Math.min(14.0, fk)).toFixed(1));
}

export function buildScaffoldedSummary(text: string): string {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= 140) return clean;
  const cut = clean.slice(0, 137);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 80 ? cut.slice(0, lastSpace) : cut) + "...";
}

export interface RawAdapterInput {
  item_id?: string;
  domain_id: DomainId;
  topic_id: string;
  mode: ActivityMode;
  grade_bands: number[];
  bloom_level: 1 | 2 | 3 | 4 | 5 | 6;
  c3_dimension: "D1" | "D2" | "D3" | "D4";
  historical_skill: CanonicalContentItem["historical_skill"];
  geo_anchor: CanonicalContentItem["geo_anchor"];
  provenance: CanonicalContentItem["provenance"];
  reading_text: string;
  scaffolded_summary?: string;
  payload: Record<string, unknown>;
}

/**
 * Normalizes any adapter's output into a strict, license-verified CanonicalContentItem.
 */
export function normalizeCanonicalItem(raw: RawAdapterInput): CanonicalContentItem {
  const payloadCanonical = JSON.stringify({
    domain_id: raw.domain_id,
    topic_id: raw.topic_id,
    mode: raw.mode,
    payload: raw.payload
  });
  const hashHex = sha256(payloadCanonical);
  const shortId = hashHex.slice(0, 8);
  const item_id = raw.item_id || `ss_${raw.domain_id}_${shortId}`;
  const licenseOk = ALLOWED_LICENSES.has(raw.provenance.license);
  const domainOk = VALID_DOMAINS.includes(raw.domain_id);
  const modeOk = VALID_MODES.includes(raw.mode);

  return {
    item_id,
    content_hash: `sha256_${hashHex}`,
    status: licenseOk && domainOk && modeOk ? "published" : "needs_review",
    domain_id: raw.domain_id,
    topic_id: raw.topic_id,
    mode: raw.mode,
    grade_bands: Array.from(new Set(raw.grade_bands)).sort((a, b) => a - b),
    reading_level: {
      flesch_kincaid_grade: computeFleschKincaid(raw.reading_text),
      scaffolded_summary: raw.scaffolded_summary || buildScaffoldedSummary(raw.reading_text)
    },
    bloom_level: raw.bloom_level,
    c3_dimension: raw.c3_dimension,
    historical_skill: raw.historical_skill,
    geo_anchor: raw.geo_anchor,
    provenance: {
      ...raw.provenance,
      last_verified: raw.provenance.last_verified || todayIso()
    },
    freshness: {
      ingested_at: todayIso(),
      times_served_bucket: 0,
      freshness_score: 100
    },
    payload: raw.payload
  };
}

/**
 * Optional live fetch with graceful timeout so CI/offline runs never crash.
 */
export async function safeFetchJson<T>(url: string, timeoutMs = 4500): Promise<T | null> {
  if (process.env.VCS_LIVE_INGEST !== "1") return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "VermontCreatureSchool-OER-Ingestor/1.0 (https://vcswill.com)" }
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
