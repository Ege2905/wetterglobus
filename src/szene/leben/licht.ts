import * as THREE from "three";

/** Werte, die alles Lebendige und der Boden teilen: Schatten, Laternen, Kälte. */
export type Lebenslicht = Record<"uSchatten", THREE.IUniform<THREE.Texture | null>> &
  Record<"uSchattenfeld" | "uLampen" | "uLage", THREE.IUniform<THREE.Vector4>> &
  Record<"uSchein" | "uFallzeit" | "uKaelte" | "uSchirme" | "uNass", THREE.IUniform<number>>;

export const neuesLebenslicht = (fallzeit: THREE.IUniform<number>, nass: THREE.IUniform<number>): Lebenslicht => ({
  uSchatten: { value: null },
  uSchattenfeld: { value: new THREE.Vector4(-56, -104, 112, 0) }, // Ecke x und z, Größe, 1 = eingeschaltet
  uLampen: { value: new THREE.Vector4(18, 0, 0, 0) }, // Abstand, Reihe 1, Reihe 2, Stärke
  uLage: { value: new THREE.Vector4(0, 0, 1, 0) }, // Ursprung und Richtung der Straße
  uSchein: { value: 0 }, // Buntes Licht der Leuchtreklame
  uFallzeit: fallzeit,
  uNass: nass,
  uKaelte: { value: 0 },
  uSchirme: { value: 0 },
});

/** Licht der Straßenlaternen an einem Ort. */
export const laternen = /* glsl */ `
uniform vec4 uLampen, uLage;
vec3 laternenlicht(vec3 ort) {
  vec2 d = ort.xz - uLage.xy;
  float s = dot(d, uLage.zw), q = dot(d, vec2(-uLage.w, uLage.z));
  float a = mod(s + uLampen.x * 0.5, uLampen.x) - uLampen.x * 0.5;
  float b = min(abs(q - uLampen.y), abs(q - uLampen.z));
  return vec3(1.0, 0.62, 0.30) * uLampen.w * (0.10 + 1.0 * exp(-(a * a + b * b) / 34.0)) * exp(-max(b - 14.0, 0.0) * 0.03);
}
`;

/** Schatten am Boden. Rot ist der Schatten der Sonne, Grün die dunkle Stelle direkt unter einem Körper. */
export const bodenschatten = /* glsl */ `
uniform sampler2D uSchatten;
uniform vec4 uSchattenfeld;
void setzeSchatten(vec3 ort) {
  vec2 uv = (ort.xz - uSchattenfeld.xy) / uSchattenfeld.z;
  vec2 r = min(uv, 1.0 - uv);
  float drin = smoothstep(0.0, 0.03, min(r.x, r.y)) * uSchattenfeld.w;
  if (drin <= 0.0) return;
  vec2 weich = vec2(0.0);
  for (int i = 0; i < 4; i++) weich += texture2D(uSchatten, uv + vec2(i < 2 ? -0.5 : 0.5, i % 2 == 0 ? -0.5 : 0.5) / 1024.0, 0.4).rg * 0.25;
  float kontakt = textureLod(uSchatten, uv, 2.6).g;
  gSchatten = 1.0 - 0.94 * smoothstep(0.06, 0.58, weich.r) * drin; // Dünne Beine sollen nicht verschwimmen.
  gKontakt = 1.0 - 0.62 * smoothstep(0.0, 0.5, kontakt) * drin;
}
`;
