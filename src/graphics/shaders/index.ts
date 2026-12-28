/* ==========================================================================
   VERMONT CREATURE SCHOOL — CANONICAL DUAL-TARGET SHADER TYPES (TS)
   Re-exports the 6 validated WGSL + GLSL ES 3.00 shader pairs.
   ========================================================================== */
export interface DualTargetShader {
  id: string;
  uniforms: readonly string[];
  wgsl: string;
  glsl: string;
}

export {
  SHARED_VERT_GLSL,
  SHARED_VERT_WGSL,
  SHADER_REGISTRY,
  SHADER_LIST
} from "../../../js/graphics/shaders.js";
