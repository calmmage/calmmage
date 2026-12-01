// Night sky behind the mantle, and the lens: bloom, tone mapping, vignette, grain, a calm zone for text.

export const quadVert = `
precision highp float;
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`

export const skyFrag = `
precision highp float;
varying vec2 vUv;
uniform vec3 uFwd, uRight, uUp, uKey, uBack;
uniform float uTanY, uAspect, uTime;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float stars(vec2 sp, float scale, float density) {
  vec2 g = sp * scale;
  vec2 id = floor(g);
  float h = hash(id);
  if (h > density) return 0.0;
  vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) * 0.7 + 0.15;
  float d = length(fract(g) - o) * 60.0 / scale;
  float tw = 0.7 + 0.3 * sin(uTime * (0.5 + h * 9.0) + h * 80.0);
  float m = hash(id + 1.9);
  return exp(-d * d * 260.0) * tw * (0.12 + 1.4 * m * m * m * m);
}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  vec3 d = normalize(uFwd + uRight * p.x * uTanY * uAspect + uUp * p.y * uTanY);
  vec3 col = mix(vec3(0.0016, 0.0035, 0.008), vec3(0.0045, 0.009, 0.02), smoothstep(-0.4, 0.6, d.y));
  // Moonlit air toward the key light, a low warm glow behind the mantle where its rim light comes from.
  col += vec3(0.25, 0.4, 0.7) * pow(max(dot(d, uKey), 0.0), 6.0) * 0.03;
  col += vec3(1.0, 0.5, 0.22) * pow(max(dot(d, uBack), 0.0), 8.0) * 0.012;
  vec2 sp = vec2(atan(d.x, -d.z), asin(clamp(d.y, -1.0, 1.0)));
  float s = stars(sp, 70.0, 0.05) * 0.45 + stars(sp + 3.7, 150.0, 0.06) * 0.2;
  col += vec3(0.7, 0.82, 1.0) * s;
  gl_FragColor = vec4(col, 1.0);
}`

/** Bright pass and 4-tap box downsample. */
export const downFrag = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uTexel;
uniform float uThreshold;
void main() {
  vec3 c = texture2D(uSrc, vUv + uTexel * vec2(-0.5, -0.5)).rgb + texture2D(uSrc, vUv + uTexel * vec2(0.5, -0.5)).rgb
    + texture2D(uSrc, vUv + uTexel * vec2(-0.5, 0.5)).rgb + texture2D(uSrc, vUv + uTexel * vec2(0.5, 0.5)).rgb;
  c *= 0.25;
  float l = max(c.r, max(c.g, c.b));
  float k = clamp((l - uThreshold) / max(l, 1e-4), 0.0, 1.0);
  gl_FragColor = vec4(c * k, 1.0);
}`

/** 9-tap Gaussian in 5 linear samples. */
export const blurFrag = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uDir;
void main() {
  vec3 c = texture2D(uSrc, vUv).rgb * 0.2270270270;
  c += texture2D(uSrc, vUv + uDir * 1.3846153846).rgb * 0.3162162162;
  c += texture2D(uSrc, vUv - uDir * 1.3846153846).rgb * 0.3162162162;
  c += texture2D(uSrc, vUv + uDir * 3.2307692308).rgb * 0.0702702703;
  c += texture2D(uSrc, vUv - uDir * 3.2307692308).rgb * 0.0702702703;
  gl_FragColor = vec4(c, 1.0);
}`

export const compositeFrag = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uScene, uBloomA, uBloomB;
uniform vec2 uRes;
uniform float uTime, uExposure, uCalmLeft, uCalmBottom;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 col = texture2D(uScene, vUv).rgb + texture2D(uBloomA, vUv).rgb * 0.55 + texture2D(uBloomB, vUv).rgb * 0.7;
  // Calm zone where the hero text sits: left on a laptop, bottom on a phone.
  float calm = mix(1.0, 0.5, uCalmLeft * (1.0 - smoothstep(0.05, 0.6, vUv.x)));
  calm *= mix(1.0, 0.45, uCalmBottom * (1.0 - smoothstep(0.1, 0.72, vUv.y)));
  vec2 q = vUv - 0.5;
  float vig = 1.0 - dot(q, q) * 0.9;
  col = aces(col * uExposure * calm * vig);
  col = pow(col, vec3(1.0 / 2.2));
  col += (hash(vUv * uRes + fract(uTime) * 91.0) - 0.5) * (2.0 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}`
