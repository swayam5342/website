/**
 * The home page picture: a photograph-like sheet of ink in water (public/media/ink.webp), made to drift and
 * printed again on every frame. Dark parts of the sheet become deep ink, and its white becomes the page.
 */
export const FIELD = /* glsl */ `
precision highp float;
uniform vec2 uSize;           // in dots
uniform vec2 uScale, uShift;  // which part of the sheet is showing
uniform float uTime, uDrift;   // uDrift is above 0 for a sheet that repeats sideways, like the clouds
uniform sampler2D uSheet;
uniform vec3 uInk1, uInk2, uInk3;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float bayer(vec2 p) {
  float v = 0.0, w = 0.25;
  for (int i = 0; i < 3; i++) { vec2 b = mod(p, 2.0); v += w * (b.x < 0.5 ? (b.y < 0.5 ? 0.0 : 3.0) : (b.y < 0.5 ? 2.0 : 1.0)); p = floor(p / 2.0); w *= 0.25; }
  return v + 0.0078;
}

/** Mirrored at the edges, so drifting never smears the last row of the sheet. */
float sheet(vec2 uv) {
  vec2 at = 1.0 - abs(1.0 - abs(uv));
  if (uDrift > 0.0) at.x = fract(uv.x);
  return texture2D(uSheet, at).r;
}

void main() {
  vec2 d = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 uv = d / uSize * uScale + uShift, p = uv * vec2(1.5, 1.0);
  float t = uTime * 0.2;

  // Slow swells, then a current. The current runs in two overlapping copies, each restarting while unseen.
  vec2 swell = vec2(noise(p * 3.0 + vec2(t, 4.0)), noise(p * 3.0 + vec2(9.0, -t))) - 0.5;
  vec2 current = vec2(-0.030, 0.016) + 0.07 * (vec2(noise(p * 5.0 + swell + 2.7), noise(p * 5.0 - swell + 31.4)) - 0.5);
  float a = fract(uTime / 9.0), b = fract(a + 0.5);
  vec2 at = uv + swell * 0.035 + vec2(uTime * uDrift, 0);
  float light = mix(sheet(at - current * (a - 0.5)), sheet(at - current * (b - 0.5)), abs(2.0 * a - 1.0));

  float tone = 3.1 * pow(clamp((0.88 - light) / 0.82, 0.0, 1.0), 0.9);
  tone = clamp(tone * (1.0 - smoothstep(0.80, 1.0, uv.y)), 0.0, 3.0);

  float whole = floor(tone), ink = whole + step(bayer(floor(d)), tone - whole);
  gl_FragColor = ink < 0.5 ? vec4(0) : vec4(ink < 1.5 ? uInk1 : ink < 2.5 ? uInk2 : uInk3, 1);
}`;
