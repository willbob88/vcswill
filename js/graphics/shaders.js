/* ==========================================================================
   VERMONT CREATURE SCHOOL — DUAL-TARGET CUSTOM SHADERS (WGSL + GLSL 300 es)
   Every custom shader supplies BOTH:
     - wgsl: WebGPU Shader Language (Safari 26, Chrome/Edge, Firefox 141+)
     - glsl: WebGL2 GLSL ES 3.00 fallback with identical shared uniforms
   Safe format: rgba8unorm default output, zero undefined precision qualifiers.
   ========================================================================== */

export const SHARED_VERT_GLSL = `#version 300 es
precision highp float;
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
void main() {
  vUV = aUV;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

export const SHARED_VERT_WGSL = `
struct VertexOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};
@vertex
fn vs_main(@location(0) pos: vec2<f32>, @location(1) uv: vec2<f32>) -> VertexOutput {
  var out: VertexOutput;
  out.position = vec4<f32>(pos, 0.0, 1.0);
  out.uv = uv;
  return out;
}`;

export const SHADER_REGISTRY = {
  auroraRibbonShader: {
    id: "auroraRibbonShader",
    uniforms: ["uTime", "uIntensity", "uColorA", "uColorB", "uResolution"],
    wgsl: `
struct AuroraUniforms {
  uTime: f32,
  uIntensity: f32,
  uResolution: vec2<f32>,
  uColorA: vec4<f32>,
  uColorB: vec4<f32>,
};
@group(0) @binding(0) var<uniform> u: AuroraUniforms;
@fragment
fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let wave1 = sin(uv.x * 5.2 + u.uTime * 0.55) * 0.14 + cos(uv.x * 2.4 - u.uTime * 0.35) * 0.08;
  let band1 = exp(-abs(uv.y - (0.28 + wave1)) * 9.5);
  let wave2 = cos(uv.x * 4.1 - u.uTime * 0.42) * 0.12 + sin(uv.x * 6.5 + u.uTime * 0.6) * 0.05;
  let band2 = exp(-abs(uv.y - (0.42 + wave2)) * 11.0);
  let col = mix(u.uColorA.rgb, u.uColorB.rgb, clamp(uv.x + sin(u.uTime * 0.25) * 0.2, 0.0, 1.0));
  let alpha = clamp((band1 * 0.65 + band2 * 0.45) * u.uIntensity, 0.0, 0.65);
  return vec4<f32>(col * alpha, alpha);
}`,
    glsl: `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 fragColor;
uniform float uTime;
uniform float uIntensity;
uniform vec2 uResolution;
uniform vec4 uColorA;
uniform vec4 uColorB;
void main() {
  float wave1 = sin(vUV.x * 5.2 + uTime * 0.55) * 0.14 + cos(vUV.x * 2.4 - uTime * 0.35) * 0.08;
  float band1 = exp(-abs(vUV.y - (0.28 + wave1)) * 9.5);
  float wave2 = cos(vUV.x * 4.1 - uTime * 0.42) * 0.12 + sin(vUV.x * 6.5 + uTime * 0.6) * 0.05;
  float band2 = exp(-abs(vUV.y - (0.42 + wave2)) * 11.0);
  vec3 col = mix(uColorA.rgb, uColorB.rgb, clamp(vUV.x + sin(uTime * 0.25) * 0.2, 0.0, 1.0));
  float alpha = clamp((band1 * 0.65 + band2 * 0.45) * uIntensity, 0.0, 0.65);
  fragColor = vec4(col * alpha, alpha);
}`
  },

  chromaticShockwaveShader: {
    id: "chromaticShockwaveShader",
    uniforms: ["uCenter", "uProgress", "uRadius", "uChromaticSplit", "uColor"],
    wgsl: `
struct ShockUniforms {
  uCenter: vec2<f32>,
  uProgress: f32,
  uRadius: f32,
  uChromaticSplit: f32,
  _pad: f32,
  uColor: vec4<f32>,
};
@group(0) @binding(0) var<uniform> u: ShockUniforms;
@fragment
fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let d = distance(uv, u.uCenter);
  let r = u.uProgress * u.uRadius;
  let width = 0.032 * (1.0 - u.uProgress * 0.4);
  let ringR = exp(-pow((d - (r + u.uChromaticSplit)) / width, 2.0));
  let ringG = exp(-pow((d - r) / width, 2.0));
  let ringB = exp(-pow((d - (r - u.uChromaticSplit)) / width, 2.0));
  let fade = (1.0 - u.uProgress) * 0.85;
  let col = vec3<f32>(ringR * u.uColor.r, ringG * u.uColor.g, ringB * u.uColor.b) * fade;
  let alpha = clamp(max(ringR, max(ringG, ringB)) * fade, 0.0, 0.85);
  return vec4<f32>(col, alpha);
}`,
    glsl: `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 fragColor;
uniform vec2 uCenter;
uniform float uProgress;
uniform float uRadius;
uniform float uChromaticSplit;
uniform vec4 uColor;
void main() {
  float d = distance(vUV, uCenter);
  float r = uProgress * uRadius;
  float width = 0.032 * (1.0 - uProgress * 0.4);
  float ringR = exp(-pow((d - (r + uChromaticSplit)) / width, 2.0));
  float ringG = exp(-pow((d - r) / width, 2.0));
  float ringB = exp(-pow((d - (r - uChromaticSplit)) / width, 2.0));
  float fade = (1.0 - uProgress) * 0.85;
  vec3 col = vec3(ringR * uColor.r, ringG * uColor.g, ringB * uColor.b) * fade;
  float alpha = clamp(max(ringR, max(ringG, ringB)) * fade, 0.0, 0.85);
  fragColor = vec4(col, alpha);
}`
  },

  holographicFoilShader: {
    id: "holographicFoilShader",
    uniforms: ["uTime", "uTilt", "uIntensity"],
    wgsl: `
struct FoilUniforms {
  uTime: f32,
  uIntensity: f32,
  uTilt: vec2<f32>,
};
@group(0) @binding(0) var<uniform> u: FoilUniforms;
@fragment
fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let angle = dot(uv - vec2<f32>(0.5, 0.5), vec2<f32>(0.7 + u.uTilt.x, 0.7 + u.uTilt.y));
  let phase = angle * 6.2831 + u.uTime * 1.1;
  let rainbow = 0.5 + 0.5 * cos(phase + vec3<f32>(0.0, 2.094, 4.188));
  let sheen = pow(clamp(1.0 - abs(fract(angle * 1.6 + u.uTime * 0.25) - 0.5) * 2.0, 0.0, 1.0), 3.0);
  let alpha = clamp(sheen * u.uIntensity * 0.55, 0.0, 0.55);
  return vec4<f32>(rainbow * alpha, alpha);
}`,
    glsl: `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 fragColor;
uniform float uTime;
uniform vec2 uTilt;
uniform float uIntensity;
void main() {
  float angle = dot(vUV - vec2(0.5), vec2(0.7 + uTilt.x, 0.7 + uTilt.y));
  float phase = angle * 6.2831 + uTime * 1.1;
  vec3 rainbow = 0.5 + 0.5 * cos(phase + vec3(0.0, 2.094, 4.188));
  float sheen = pow(clamp(1.0 - abs(fract(angle * 1.6 + uTime * 0.25) - 0.5) * 2.0, 0.0, 1.0), 3.0);
  float alpha = clamp(sheen * uIntensity * 0.55, 0.0, 0.55);
  fragColor = vec4(rainbow * alpha, alpha);
}`
  },

  energyBeamShader: {
    id: "energyBeamShader",
    uniforms: ["uTime", "uProgress", "uCoreColor", "uEdgeColor"],
    wgsl: `
struct BeamUniforms {
  uTime: f32,
  uProgress: f32,
  _pad: vec2<f32>,
  uCoreColor: vec4<f32>,
  uEdgeColor: vec4<f32>,
};
@group(0) @binding(0) var<uniform> u: BeamUniforms;
@fragment
fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let jitter = sin(uv.x * 26.0 - u.uTime * 24.0) * 0.06;
  let distY = abs(uv.y - 0.5 + jitter);
  let core = exp(-distY * 26.0);
  let outer = exp(-distY * 8.5);
  let headMask = smoothstep(u.uProgress + 0.05, u.uProgress - 0.12, uv.x);
  let col = mix(u.uEdgeColor.rgb, u.uCoreColor.rgb, core) * outer * headMask;
  let alpha = clamp(outer * headMask, 0.0, 0.95);
  return vec4<f32>(col, alpha);
}`,
    glsl: `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 fragColor;
uniform float uTime;
uniform float uProgress;
uniform vec4 uCoreColor;
uniform vec4 uEdgeColor;
void main() {
  float jitter = sin(vUV.x * 26.0 - uTime * 24.0) * 0.06;
  float distY = abs(vUV.y - 0.5 + jitter);
  float core = exp(-distY * 26.0);
  float outer = exp(-distY * 8.5);
  float headMask = smoothstep(uProgress + 0.05, uProgress - 0.12, vUV.x);
  vec3 col = mix(uEdgeColor.rgb, uCoreColor.rgb, core) * outer * headMask;
  float alpha = clamp(outer * headMask, 0.0, 0.95);
  fragColor = vec4(col, alpha);
}`
  },

  flameEyeBloomShader: {
    id: "flameEyeBloomShader",
    uniforms: ["uTime", "uFlameColor", "uCoreColor", "uIntensity"],
    wgsl: `
struct FlameUniforms {
  uTime: f32,
  uIntensity: f32,
  _pad: vec2<f32>,
  uFlameColor: vec4<f32>,
  uCoreColor: vec4<f32>,
};
@group(0) @binding(0) var<uniform> u: FlameUniforms;
@fragment
fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let p = uv * 2.0 - vec2<f32>(1.0, 1.0);
  let sway = sin(p.y * 6.0 - u.uTime * 9.0) * 0.16 * (1.0 - p.y * 0.4);
  let d = length(vec2<f32>(p.x + sway, p.y * 0.72));
  let flame = smoothstep(0.95, 0.12, d);
  let core = smoothstep(0.45, 0.0, d);
  let col = mix(u.uFlameColor.rgb, u.uCoreColor.rgb, core) * flame * u.uIntensity;
  return vec4<f32>(col, clamp(flame * u.uIntensity, 0.0, 0.92));
}`,
    glsl: `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 fragColor;
uniform float uTime;
uniform float uIntensity;
uniform vec4 uFlameColor;
uniform vec4 uCoreColor;
void main() {
  vec2 p = vUV * 2.0 - vec2(1.0);
  float sway = sin(p.y * 6.0 - uTime * 9.0) * 0.16 * (1.0 - p.y * 0.4);
  float d = length(vec2(p.x + sway, p.y * 0.72));
  float flame = smoothstep(0.95, 0.12, d);
  float core = smoothstep(0.45, 0.0, d);
  vec3 col = mix(uFlameColor.rgb, uCoreColor.rgb, core) * flame * uIntensity;
  fragColor = vec4(col, clamp(flame * uIntensity, 0.0, 0.92));
}`
  },

  ambientAtmosphereShader: {
    id: "ambientAtmosphereShader",
    uniforms: ["uTime", "uWind", "uTint", "uDensity"],
    wgsl: `
struct AtmoUniforms {
  uTime: f32,
  uDensity: f32,
  uWind: vec2<f32>,
  uTint: vec4<f32>,
};
@group(0) @binding(0) var<uniform> u: AtmoUniforms;
@fragment
fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let drift = uv + u.uWind * u.uTime * 0.05;
  let mist = 0.5 + 0.5 * sin(drift.x * 7.0 + sin(drift.y * 5.0 + u.uTime * 0.3));
  let vignette = smoothstep(1.2, 0.25, distance(uv, vec2<f32>(0.5, 0.5)));
  let alpha = clamp(mist * vignette * u.uDensity * 0.22, 0.0, 0.25);
  return vec4<f32>(u.uTint.rgb * alpha, alpha);
}`,
    glsl: `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 fragColor;
uniform float uTime;
uniform float uDensity;
uniform vec2 uWind;
uniform vec4 uTint;
void main() {
  vec2 drift = vUV + uWind * uTime * 0.05;
  float mist = 0.5 + 0.5 * sin(drift.x * 7.0 + sin(drift.y * 5.0 + uTime * 0.3));
  float vignette = smoothstep(1.2, 0.25, distance(vUV, vec2(0.5)));
  float alpha = clamp(mist * vignette * uDensity * 0.22, 0.0, 0.25);
  fragColor = vec4(uTint.rgb * alpha, alpha);
}`
  },

  prestigeEdgeBorderShader: {
    id: "prestigeEdgeBorderShader",
    uniforms: ["uTime", "uTier", "uIntensity", "uColorA", "uColorB"],
    wgsl: `
struct RimUniforms {
  uTime: f32,
  uTier: f32,
  uIntensity: f32,
  _pad: f32,
  uColorA: vec4<f32>,
  uColorB: vec4<f32>,
};
@group(0) @binding(0) var<uniform> u: RimUniforms;
@fragment
fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let centered = uv - vec2<f32>(0.5, 0.5);
  let r = length(centered);
  let angle = atan2(centered.y, centered.x);
  let rimBand = exp(-pow((r - 0.42) / 0.048, 2.0));
  let pulse = 0.78 + 0.22 * sin(u.uTime * 2.6 + angle * 3.0);
  let prism = 0.5 + 0.5 * cos(angle * 2.0 + u.uTime * 1.4 + vec3<f32>(0.0, 2.094, 4.188));
  let tierMix = clamp(u.uTier - 3.0, 0.0, 1.0);
  let baseCol = mix(u.uColorA.rgb, u.uColorB.rgb, 0.5 + 0.5 * sin(angle * 2.0 - u.uTime * 1.8));
  let col = mix(baseCol, prism, tierMix);
  let alpha = clamp(rimBand * pulse * u.uIntensity, 0.0, 0.92);
  return vec4<f32>(col * alpha, alpha);
}`,
    glsl: `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 fragColor;
uniform float uTime;
uniform float uTier;
uniform float uIntensity;
uniform vec4 uColorA;
uniform vec4 uColorB;
void main() {
  vec2 centered = vUV - vec2(0.5);
  float r = length(centered);
  float angle = atan(centered.y, centered.x);
  float rimBand = exp(-pow((r - 0.42) / 0.048, 2.0));
  float pulse = 0.78 + 0.22 * sin(uTime * 2.6 + angle * 3.0);
  vec3 prism = 0.5 + 0.5 * cos(angle * 2.0 + uTime * 1.4 + vec3(0.0, 2.094, 4.188));
  float tierMix = clamp(uTier - 3.0, 0.0, 1.0);
  vec3 baseCol = mix(uColorA.rgb, uColorB.rgb, 0.5 + 0.5 * sin(angle * 2.0 - uTime * 1.8));
  vec3 col = mix(baseCol, prism, tierMix);
  float alpha = clamp(rimBand * pulse * uIntensity, 0.0, 0.92);
  fragColor = vec4(col * alpha, alpha);
}`
  }
};

export const SHADER_LIST = Object.values(SHADER_REGISTRY);
