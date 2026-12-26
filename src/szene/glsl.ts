/** Gemeinsame Shaderteile. Himmel, Wolken und Panele benutzen dieselbe Funktion für die Himmelsfarbe. */
export const himmel = /* glsl */ `
uniform vec3 uSonne;      // Richtung zur Sonne
uniform float uZeit;
uniform float uDecke;     // Dichte der Wolken
uniform float uGrau;      // Trübes Licht bei geschlossener Wolkendecke
uniform vec3 uMond;
uniform float uBlitz;     // Helligkeit eines Blitzes, meistens 0

vec3 sonnenlicht() {
  float y = uSonne.y;
  vec3 farbe = mix(vec3(1.0, 0.34, 0.10), vec3(1.0, 0.80, 0.56), smoothstep(0.0, 0.32, y));
  return farbe * 5.0 * smoothstep(-0.05, 0.12, y) * (1.0 - 0.93 * uGrau);
}

vec3 himmelsfarbe(vec3 r) {
  float y = uSonne.y;
  float tag = smoothstep(-0.10, 0.42, y);
  float glut = exp(-pow((y - 0.04) / (y < 0.04 ? 0.085 : 0.19), 2.0));
  float hoch = max(r.y, 0.0);
  vec3 zenit = mix(vec3(0.0035, 0.0055, 0.016), vec3(0.055, 0.16, 0.42), tag);
  vec3 rand = mix(vec3(0.020, 0.042, 0.105), vec3(0.24, 0.38, 0.58), tag);
  vec3 farbe = mix(rand, zenit, 1.0 - exp(-hoch * 4.2));
  float nah = max(dot(normalize(vec3(r.x, r.y * 0.6, r.z)), normalize(vec3(uSonne.x, 0.02, uSonne.z))), 0.0);
  float band = exp(-hoch * 5.5);
  farbe += glut * band * (vec3(1.0, 0.36, 0.12) * pow(nah, 6.0) * 0.85 + vec3(0.30, 0.12, 0.20) * pow(nah, 1.5) * 0.14);
  float hof = max(dot(r, uSonne), 0.0);
  farbe += sonnenlicht() * (pow(hof, 120.0) * 0.06 + pow(hof, 1200.0) * 0.30);
  float zumMond = max(dot(r, uMond), 0.0);
  farbe += vec3(0.30, 0.36, 0.50) * (pow(zumMond, 40.0) * 0.05 + pow(zumMond, 900.0) * 0.25) * (1.0 - 0.8 * uGrau);
  float hell = dot(farbe, vec3(0.30, 0.50, 0.20));
  farbe = mix(farbe, vec3(0.86, 0.95, 1.08) * (hell * 0.55 + 0.10 * tag), uGrau * 0.92);
  return farbe;
}

vec3 sonnenscheibe(vec3 r) {
  vec3 mond = vec3(0.95, 0.97, 1.0) * 1.6 * smoothstep(0.99955, 0.99965, dot(r, uMond)) * (1.0 - uGrau);
  return mond + sonnenlicht() * 14.0 * smoothstep(0.99972, 0.99990, dot(r, uSonne));
}

float zufall(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float rauschen(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(zufall(i), zufall(i + vec2(1, 0)), f.x), mix(zufall(i + vec2(0, 1)), zufall(i + 1.0), f.x), f.y);
}
`;

export const wolkendichte = /* glsl */ `
uniform sampler3D uRauschen;
uniform float uWolkenhoehe;
#define WOLKE_UNTEN uWolkenhoehe
#define WOLKE_OBEN (uWolkenhoehe + 200.0)

float dichte(vec3 p, bool fein) {
  float h = (p.y - WOLKE_UNTEN) / (WOLKE_OBEN - WOLKE_UNTEN);
  if (h <= 0.0 || h >= 1.0) return 0.0;
  vec3 q = p * 0.00125 + vec3(uZeit * 0.0035, 0.0, uZeit * 0.0012);
  float gross = texture(uRauschen, q * 0.31 + 0.37).r;
  float n = texture(uRauschen, q).r * 0.72 + gross * 0.40;
  h /= mix(0.42, 1.0, smoothstep(0.34, 0.66, gross)); // Manche Wolken türmen sich auf, andere bleiben flach.
  if (h >= 1.0) return 0.0;
  float profil = smoothstep(0.0, 0.18, h) * smoothstep(1.0, 0.40, h);
  float d = n * mix(0.62, 1.0, profil) * step(0.001, profil) * smoothstep(0.0, 0.25, profil) - (1.0 - uDecke);
  if (fein && d > -0.05) {
    vec3 klein = p * 0.0072 + vec3(uZeit * 0.010, -uZeit * 0.004, 0.0);
    d -= (1.0 - texture(uRauschen, klein).g) * 0.24 - 0.05;
  }
  return clamp(d * 3.2, 0.0, 1.0);
}
`;
