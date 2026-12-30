/* ==========================================================================
   VCSWILL.COM — 42-FORM ANATOMICAL ANCHOR SOCKET REGISTRY (0-400 ViewBox)
   Unified coordinate space: viewBox="0 0 400 400", centered at (200, 220).
   Exports exact per-form sockets for ALL 6 Lineages x 7 Forms = 42 Forms:
     - ground_shadow, aura_ring, back_mount, neck_collar,
       head_crown_back, head_crown_front, eye_L, eye_R, relic_orbit
   ========================================================================== */

export interface CreatureSocket {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface FormSocketMap {
  ground_shadow: { cx: number; cy: number; rx: number; ry: number };
  aura_ring: CreatureSocket;
  back_mount: CreatureSocket;
  neck_collar: CreatureSocket;
  head_crown_back: CreatureSocket;
  head_crown_front: CreatureSocket;
  eye_L: CreatureSocket;
  eye_R: CreatureSocket;
  relic_orbit: { cx: number; cy: number; radiusX: number; radiusY: number };
}

export type FormId =
  | "geo_s1" | "geo_s2" | "geo_s3" | "geo_s4a" | "geo_s5a" | "geo_s4b" | "geo_s5b"
  | "civ_s1" | "civ_s2" | "civ_s3" | "civ_s4a" | "civ_s5a" | "civ_s4b" | "civ_s5b"
  | "we_s1"  | "we_s2"  | "we_s3"  | "we_s4a"  | "we_s5a"  | "we_s4b"  | "we_s5b"
  | "wm_s1"  | "wm_s2"  | "wm_s3"  | "wm_s4a"  | "wm_s5a"  | "wm_s4b"  | "wm_s5b"
  | "us_s1"  | "us_s2"  | "us_s3"  | "us_s4a"  | "us_s5a"  | "us_s4b"  | "us_s5b"
  | "eq_s1"  | "eq_s2"  | "eq_s3"  | "eq_s4a"  | "eq_s5a"  | "eq_s4b"  | "eq_s5b";

/**
 * Generates exact stage-calibrated 3/4-perspective socket coordinates in 0-400 space.
 * Enforces the Section 2 Evolution Proportion Law:
 *   S1 (1:1.0 chibi), S2 (1:1.45 agile), S3 (1:2.1 heroic),
 *   S4A/B (1:2.7 divergent), S5A/B (1:3.4 mythic levitating sovereign)
 */
function buildStageSockets(
  stage: 1 | 2 | 3 | 4 | 5,
  headDx: number,
  headDy: number,
  branchOffset = 0
): FormSocketMap {
  if (stage === 1) {
    const hx = 212 + headDx;
    const hy = 196 + headDy;
    return {
      ground_shadow: { cx: 200, cy: 332, rx: 72, ry: 18 },
      aura_ring: { x: 200, y: 222, scale: 0.78, rotation: 0 },
      back_mount: { x: 172, y: 230, scale: 0.72, rotation: -8 },
      neck_collar: { x: 204, y: 244, scale: 0.82, rotation: 4 },
      head_crown_back: { x: hx - 6, y: hy - 54, scale: 0.92, rotation: -6 },
      head_crown_front: { x: hx + 4, y: hy - 48, scale: 0.9, rotation: 5 },
      eye_L: { x: hx - 14, y: hy + 4, scale: 1.0, rotation: 0 },
      eye_R: { x: hx + 26, y: hy + 2, scale: 0.88, rotation: -2 },
      relic_orbit: { cx: 200, cy: 208, radiusX: 118, radiusY: 54 }
    };
  }
  if (stage === 2) {
    const hx = 224 + headDx;
    const hy = 166 + headDy;
    return {
      ground_shadow: { cx: 200, cy: 338, rx: 84, ry: 20 },
      aura_ring: { x: 200, y: 218, scale: 0.9, rotation: 0 },
      back_mount: { x: 174, y: 214, scale: 0.88, rotation: -10 },
      neck_collar: { x: 210, y: 212, scale: 0.88, rotation: 6 },
      head_crown_back: { x: hx - 6, y: hy - 44, scale: 0.88, rotation: -6 },
      head_crown_front: { x: hx + 4, y: hy - 39, scale: 0.86, rotation: 5 },
      eye_L: { x: hx - 12, y: hy + 2, scale: 0.86, rotation: 0 },
      eye_R: { x: hx + 21, y: hy + 0, scale: 0.76, rotation: -2 },
      relic_orbit: { cx: 200, cy: 202, radiusX: 132, radiusY: 60 }
    };
  }
  if (stage === 3) {
    const hx = 236 + headDx;
    const hy = 140 + headDy;
    return {
      ground_shadow: { cx: 200, cy: 344, rx: 98, ry: 22 },
      aura_ring: { x: 200, y: 214, scale: 1.02, rotation: 0 },
      back_mount: { x: 176, y: 196, scale: 1.0, rotation: -10 },
      neck_collar: { x: 216, y: 184, scale: 0.94, rotation: 8 },
      head_crown_back: { x: hx - 5, y: hy - 36, scale: 0.82, rotation: -6 },
      head_crown_front: { x: hx + 4, y: hy - 32, scale: 0.8, rotation: 6 },
      eye_L: { x: hx - 10, y: hy + 1, scale: 0.74, rotation: 0 },
      eye_R: { x: hx + 18, y: hy - 1, scale: 0.65, rotation: -3 },
      relic_orbit: { cx: 200, cy: 196, radiusX: 146, radiusY: 66 }
    };
  }
  if (stage === 4) {
    const hx = 244 + headDx + branchOffset;
    const hy = 122 + headDy;
    return {
      ground_shadow: { cx: 200, cy: 348, rx: 110, ry: 24 },
      aura_ring: { x: 200, y: 208, scale: 1.12, rotation: 0 },
      back_mount: { x: 174, y: 184, scale: 1.12, rotation: -12 },
      neck_collar: { x: 222, y: 168, scale: 1.0, rotation: 8 },
      head_crown_back: { x: hx - 5, y: hy - 32, scale: 0.78, rotation: -6 },
      head_crown_front: { x: hx + 4, y: hy - 28, scale: 0.76, rotation: 6 },
      eye_L: { x: hx - 9, y: hy + 0, scale: 0.66, rotation: 0 },
      eye_R: { x: hx + 16, y: hy - 2, scale: 0.58, rotation: -3 },
      relic_orbit: { cx: 200, cy: 190, radiusX: 158, radiusY: 72 }
    };
  }
  /* Stage 5: Mythic Sovereign (levitating colossal form) */
  const hx = 248 + headDx + branchOffset;
  const hy = 104 + headDy;
  return {
    ground_shadow: { cx: 200, cy: 356, rx: 118, ry: 22 },
    aura_ring: { x: 200, y: 202, scale: 1.24, rotation: 0 },
    back_mount: { x: 172, y: 172, scale: 1.24, rotation: -12 },
    neck_collar: { x: 224, y: 152, scale: 1.06, rotation: 8 },
    head_crown_back: { x: hx - 5, y: hy - 28, scale: 0.74, rotation: -6 },
    head_crown_front: { x: hx + 4, y: hy - 24, scale: 0.72, rotation: 6 },
    eye_L: { x: hx - 8, y: hy + 0, scale: 0.58, rotation: 0 },
    eye_R: { x: hx + 15, y: hy - 2, scale: 0.52, rotation: -3 },
    relic_orbit: { cx: 200, cy: 184, radiusX: 168, radiusY: 76 }
  };
}

export const CREATURE_SOCKETS: Record<FormId, FormSocketMap> = {
  /* 1. GEOGRAPHY (geo) */
  geo_s1:  buildStageSockets(1,  6,  4,  0),
  geo_s2:  buildStageSockets(2,  6,  2,  0),
  geo_s3:  buildStageSockets(3,  6,  0,  0),
  geo_s4a: buildStageSockets(4,  4,  2, -4),
  geo_s5a: buildStageSockets(5,  4,  0, -4),
  geo_s4b: buildStageSockets(4,  8, -4,  4),
  geo_s5b: buildStageSockets(5,  8, -4,  4),

  /* 2. CIVICS (civics) */
  civ_s1:  buildStageSockets(1, -2,  2,  0),
  civ_s2:  buildStageSockets(2,  0,  0,  0),
  civ_s3:  buildStageSockets(3,  2, -2,  0),
  civ_s4a: buildStageSockets(4,  2, -4, -3),
  civ_s5a: buildStageSockets(5,  2, -6, -3),
  civ_s4b: buildStageSockets(4,  4,  0,  3),
  civ_s5b: buildStageSockets(5,  4, -2,  3),

  /* 3. WORLD EARLY (world_early) */
  we_s1:   buildStageSockets(1,  2,  4,  0),
  we_s2:   buildStageSockets(2,  4,  2,  0),
  we_s3:   buildStageSockets(3,  4,  0,  0),
  we_s4a:  buildStageSockets(4,  2, -2, -2),
  we_s5a:  buildStageSockets(5,  2, -4, -2),
  we_s4b:  buildStageSockets(4,  6,  0,  4),
  we_s5b:  buildStageSockets(5,  6, -2,  4),

  /* 4. WORLD MODERN (world_modern) */
  wm_s1:   buildStageSockets(1,  4,  2,  0),
  wm_s2:   buildStageSockets(2,  6,  0,  0),
  wm_s3:   buildStageSockets(3,  6, -2,  0),
  wm_s4a:  buildStageSockets(4,  4, -4, -3),
  wm_s5a:  buildStageSockets(5,  4, -6, -3),
  wm_s4b:  buildStageSockets(4,  8,  0,  4),
  wm_s5b:  buildStageSockets(5,  8, -2,  4),

  /* 5. U.S. HISTORY & CONSTITUTIONAL INQUIRY (us_conflict) */
  us_s1:   buildStageSockets(1,  0,  4,  0),
  us_s2:   buildStageSockets(2,  2,  0,  0),
  us_s3:   buildStageSockets(3,  2, -4,  0),
  us_s4a:  buildStageSockets(4,  0, -4, -2),
  us_s5a:  buildStageSockets(5,  0, -6, -2),
  us_s4b:  buildStageSockets(4,  4, -2,  3),
  us_s5b:  buildStageSockets(5,  4, -4,  3),

  /* 6. ECONOMICS & INQUIRY (econ_inquiry) */
  eq_s1:   buildStageSockets(1,  2,  4,  0),
  eq_s2:   buildStageSockets(2,  4,  2,  0),
  eq_s3:   buildStageSockets(3,  4,  0,  0),
  eq_s4a:  buildStageSockets(4,  6,  0, -3),
  eq_s5a:  buildStageSockets(5,  6, -2, -3),
  eq_s4b:  buildStageSockets(4,  2, -4,  3),
  eq_s5b:  buildStageSockets(5,  2, -6,  3)
};

export function resolveFormId(lineageId: string, stage: number, branch?: string | null): FormId {
  const prefixMap: Record<string, string> = {
    geo: "geo",
    civics: "civ",
    world_early: "we",
    world_modern: "wm",
    us_conflict: "us",
    econ_inquiry: "eq"
  };
  const p = prefixMap[lineageId] || "geo";
  const s = Math.max(1, Math.min(5, Math.round(Number(stage) || 1)));
  if (s <= 3) return `${p}_s${s}` as FormId;
  const b = String(branch || "A").toUpperCase() === "B" ? "b" : "a";
  return `${p}_s${s}${b}` as FormId;
}

export function getFormSockets(formId: FormId): FormSocketMap {
  return CREATURE_SOCKETS[formId] || CREATURE_SOCKETS.geo_s1;
}
