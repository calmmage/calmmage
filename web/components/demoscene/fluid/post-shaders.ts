// Bloom chain (bright-pass, box downsample, tent upsample) and the final tonemap to the canvas.

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 o;
`

export const BRIGHT = HEAD + `
uniform sampler2D uSrc;
uniform vec2 uTexel;
uniform float uTh;
void main() {
  vec3 c = vec3(0.0);
  c += texture(uSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
  c += texture(uSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  c += texture(uSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
  c += texture(uSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  c *= 0.25;
  float br = max(c.r, max(c.g, c.b));
  float soft = clamp(br - uTh * 0.5, 0.0, uTh);
  soft = soft * soft / (4.0 * uTh + 1e-4);
  o = vec4(c * max(soft, br - uTh) / max(br, 1e-4), 1.0);
}`

export const DOWN = HEAD + `
uniform sampler2D uSrc;
uniform vec2 uTexel;
void main() {
  vec3 c = texture(uSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture(uSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
         + texture(uSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture(uSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  o = vec4(c * 0.25, 1.0);
}`

export const UP = HEAD + `
uniform sampler2D uSrc;
uniform vec2 uTexel;
uniform float uK;
void main() {
  vec3 c = texture(uSrc, vUv).rgb * 4.0;
  c += (texture(uSrc, vUv + vec2(uTexel.x, 0.0)).rgb + texture(uSrc, vUv - vec2(uTexel.x, 0.0)).rgb
      + texture(uSrc, vUv + vec2(0.0, uTexel.y)).rgb + texture(uSrc, vUv - vec2(0.0, uTexel.y)).rgb) * 2.0;
  c += texture(uSrc, vUv + uTexel).rgb + texture(uSrc, vUv - uTexel).rgb
     + texture(uSrc, vUv + vec2(uTexel.x, -uTexel.y)).rgb + texture(uSrc, vUv - vec2(uTexel.x, -uTexel.y)).rgb;
  o = vec4(c / 16.0 * uK, 1.0);
}`

// ACES (Narkowicz fit), exposure fixed once, a soft vignette and blue-noise-ish dither against banding.
export const FINAL = HEAD + `
uniform sampler2D uScene, uBloom;
uniform float uExposure, uBloomK, uFrame;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec3 c = texture(uScene, vUv).rgb + texture(uBloom, vUv).rgb * uBloomK;
  vec2 v = vUv - 0.5;
  c *= 1.0 - 0.35 * dot(v, v);
  c = aces(c * uExposure);
  c = pow(c, vec3(1.0 / 2.2));
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFrame * 5.588, vec2(0.06711056, 0.00583715))));
  o = vec4(c + (n - 0.5) / 255.0, 1.0);
}`
