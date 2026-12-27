import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { himmel } from "./glsl.ts";
import { beleuchtung, faerbe, zufallsfolge, type Gemeinsam } from "./material.ts";
import { baumformen, type Baumart } from "./baeume.ts";
import { bodenschatten, laternen, type Lebenslicht } from "./leben/licht.ts";
import { LANDHOEHE, SEE, seeabstand, strandform, talhoehe, wegmitte } from "./talform.ts";

export type Boden = Record<"uBerge" | "uNass" | "uPfuetzen" | "uEis" | "uWind" | "uRegen" | "uFallzeit" | "uSand" | "uStrand" | "uLand" | "uMeer" | "uPflaster" | "uFlachstrand" | "uKai" | "uWeg", THREE.IUniform<number>> &
  Record<"uSandton" | "uWiese" | "uPflasterton" | "uTief", THREE.IUniform<THREE.Color>>;

export const neuerBoden = (): Boden => ({
  uBerge: { value: 0 }, // Hügelland oder Hochgebirge
  uNass: { value: 0 },
  uPfuetzen: { value: 0 },
  uEis: { value: 0 },
  uWind: { value: 4 },
  uRegen: { value: 0 },
  uFallzeit: { value: 0 }, // Echte Sekunden, für Ringe im Wasser
  uSand: { value: 0 }, // 1 macht aus der Wiese Wüste
  uStrand: { value: 0 }, // Sand nur am Ufer
  uLand: { value: 0 }, // 1 füllt den See mit Land auf
  uMeer: { value: 0 }, // 1 nimmt das andere Ufer weg
  uPflaster: { value: 0 },
  uFlachstrand: { value: 0 }, // 1 schüttet vor der Kamera einen breiten Strand auf
  uKai: { value: 0 }, // Bis zu diesem z reicht die Uferstraße, darunter wird der Boden abgesenkt. 0 heißt: keine.
  uWeg: { value: 1 }, // Trampelpfad zum Wasser
  uSandton: { value: new THREE.Color(0.4, 0.3, 0.185) },
  uWiese: { value: new THREE.Color(1, 1, 1) }, // Färbt Wiese und Gras
  uPflasterton: { value: new THREE.Color(0.2, 0.19, 0.18) },
  uTief: { value: new THREE.Color(0.01, 0.026, 0.03) }, // Farbe des Wassers von oben
});

/** Ringe, die Regentropfen im Wasser machen. Ergibt die Neigung der Oberfläche. */
const ringe = /* glsl */ `
vec2 ringe(vec2 p, float zeit) {
  vec2 summe = vec2(0.0);
  for (int k = 0; k < 2; k++) {
    vec2 q = p * (1.0 + float(k) * 0.7) + float(k) * 17.3;
    vec2 i = floor(q);
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
      vec2 z = i + vec2(x, y);
      float los = zufall(z + 0.5);
      float t = zeit * 1.3 + los * 9.0;
      float runde = floor(t);
      t = fract(t);
      vec2 mitte = z + vec2(zufall(z + runde * 0.37), zufall(z.yx + runde * 0.61));
      vec2 d = q - mitte;
      float r = length(d);
      float welle = sin((r - t * 0.9) * 34.0) * smoothstep(0.12, 0.0, abs(r - t * 0.9)) * (1.0 - t) * (1.0 - t);
      summe += d / max(r, 0.01) * welle;
    }
  }
  return summe;
}
`;

/** Wolken, die sich im Wasser spiegeln: dieselbe Dichte wie am Himmel, aber nur eine Schicht. */
const wolkenspiegel = /* glsl */ `
uniform sampler3D uRauschen;
uniform float uWolkenhoehe;
vec4 wolkenspiegel(vec3 ort, vec3 r) {
  vec2 oben = ort.xz + r.xz / max(r.y, 0.05) * uWolkenhoehe;
  float n = texture(uRauschen, vec3(oben * 0.00125 + vec2(uZeit * 0.0035, uZeit * 0.0012), 0.4)).r;
  float dicht = smoothstep(1.02 - uDecke, 1.32 - uDecke, n * 1.12) * smoothstep(0.02, 0.12, r.y);
  return vec4(sonnenlicht() * 0.13 + himmelsfarbe(vec3(0, 1, 0)) * 0.95 + vec3(0.65, 0.75, 1.0) * uBlitz * 0.8, dicht * 0.85);
}
`;

export const wasserwerte = `uniform float uPfuetzen, uEis, uRegen, uFallzeit;`;

/** Pfützen für Wiese und Straße. Mit `SPIEGEL` zeigen sie das gespiegelte Bild, sonst nur den Himmel. */
export const pfuetzen = /* glsl */ `
${wolkenspiegel}
${ringe}
#ifdef SPIEGEL
uniform sampler2D uSpiegel;
uniform mat4 uSpiegelung;
uniform float uSpiegelda; // 0, wenn das Spiegelbild zu einer anderen Höhe gehört
#endif
float gestein(vec2 p) { return rauschen(p) * 0.5 + rauschen(p * 2.7 + 5.0) * 0.3 + rauschen(p * 7.1) * 0.2; }
// Dünne, geschwungene Linien wie Risse im Eis.
float risse(vec2 p) {
  float a = 1.0 - abs(rauschen(p * 1.7 + rauschen(p * 4.0) * 0.6) - 0.5) * 2.0;
  float b = 1.0 - abs(rauschen(p * 4.3 + 9.0) - 0.5) * 2.0;
  return pow(a, 46.0) + pow(b, 60.0) * 0.45;
}
vec3 mitPfuetzen(vec3 licht, vec2 p, vec3 ort, vec3 blick, float mulde, float platz) {
  float grenze = 1.02 - uPfuetzen * 0.40;
  float pfuetze = smoothstep(grenze, grenze + 0.018, mulde) * platz * step(0.02, uPfuetzen);
  if (pfuetze <= 0.0) return licht;
  vec2 wellen = (vec2(rauschen(p * 7.0 + uFallzeit * 0.9), rauschen(p * 7.0 - uFallzeit * 0.8 + 20.0)) - 0.5) * 0.020;
  wellen += ringe(p * 4.5, uFallzeit) * 0.10 * smoothstep(0.0, 0.3, uRegen);
  vec2 eiswellen = vec2(rauschen(p * 3.0), rauschen(p * 3.0 + 31.0)) - 0.5;
  vec3 w = normalize(vec3(mix(wellen, eiswellen * 0.07, uEis), 1.0).xzy);
  vec3 r = reflect(blick, w);
  r.y = abs(r.y);
  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(-blick, w), 0.0), 5.0);
  vec3 spiegel = himmelsfarbe(r);
  vec4 wolke = wolkenspiegel(ort, r);
  spiegel = mix(spiegel, wolke.rgb, wolke.a);
  #ifdef SPIEGEL
    vec4 ziel = uSpiegelung * vec4(ort, 1.0);
    vec4 bild = texture2D(uSpiegel, clamp(ziel.xy / ziel.w + w.xz * 0.6, 0.002, 0.998));
    spiegel = mix(spiegel, min(bild.rgb, vec3(4.0)), bild.a * uSpiegelda);
    fresnel = max(fresnel, 0.22 * uSpiegelda);
  #endif
  float zurSonne = max(dot(r, uSonne), 0.0);
  spiegel += sonnenlicht() * (pow(zurSonne, 900.0) * 8.0 + pow(zurSonne, 60.0) * 0.08) * (1.0 - uDecke * 0.7);
  vec3 grund = licht * 0.35;
  vec3 wasser = mix(grund, spiegel, fresnel);
  // Eis: milchige Stellen, helle Risse, eingeschlossene Luft und ein weißer Rand.
  vec3 hell = beleuchte(vec3(0.46, 0.58, 0.68), vec3(0, 1, 0), blick, 0.0);
  #ifdef SPIEGEL
    hell += vec3(0.20, 0.17, 0.24) * uNacht * uSpiegelda;
  #endif
  float milch = smoothstep(0.38, 0.80, rauschen(p * 1.5 + 8.0) * 0.6 + rauschen(p * 5.0) * 0.4);
  float luft = smoothstep(0.16, 0.10, length(fract(p * 13.0) - vec2(zufall(floor(p * 13.0)), zufall(floor(p * 13.0) + 3.0)) * 0.6 - 0.2)) * step(0.62, zufall(floor(p * 13.0) + 7.0));
  float rand = smoothstep(grenze + 0.10, grenze + 0.01, mulde);
  float weiss = clamp(milch * 0.55 + risse(p) * 0.85 + luft * 0.35 + rand * 0.75, 0.0, 1.0);
  vec3 eis = mix(mix(grund * vec3(0.7, 0.95, 1.15), spiegel, fresnel * 0.8 + 0.10), hell, weiss);
  return mix(licht, mix(wasser, eis, uEis), pfuetze);
}
`;

/** Das Spiegelbild und wo es auf dem Schirm liegt. `uSpiegelda` ist 1, wenn es zur Höhe des Platzes gehört. */
export type Spiegelung = { uSpiegel: THREE.IUniform<THREE.Texture | null>; uSpiegelung: THREE.IUniform<THREE.Matrix4>; uSpiegelda: THREE.IUniform<number> };

function baueBoden(gemeinsam: Gemeinsam, boden: Boden, licht: Lebenslicht, spiegelung: Spiegelung): THREE.Mesh {
  // Ringe um die Kamera: vorne dicht, hinten weit. So reichen die Punkte für Kies und für Berge.
  const [strahlen, kreise] = [440, 230];
  const anzahl = strahlen * kreise;
  const [flach, steil] = [new Float32Array(anzahl * 3), new Float32Array(anzahl * 3)];
  for (let k = 0; k < kreise; k++) {
    const r = k === 0 ? 0 : 0.35 * (9500 / 0.35) ** (k / (kreise - 1));
    for (let s = 0; s < strahlen; s++) {
      const w = (s / strahlen) * Math.PI * 2;
      const [x, z] = [Math.sin(w) * r, -Math.cos(w) * r];
      const i = (k * strahlen + s) * 3;
      flach.set([x, talhoehe(x, z, 0), z], i);
      steil.set([x, talhoehe(x, z, 1), z], i);
    }
  }
  const index: number[] = [];
  for (let k = 0; k < kreise - 1; k++)
    for (let s = 0; s < strahlen; s++) {
      const [a, b] = [k * strahlen + s, k * strahlen + ((s + 1) % strahlen)];
      index.push(a, b, a + strahlen, b, b + strahlen, a + strahlen);
    }
  const normalen = (orte: Float32Array) => {
    const form = new THREE.BufferGeometry();
    form.setAttribute("position", new THREE.BufferAttribute(orte, 3));
    form.setIndex(index);
    form.computeVertexNormals();
    const n = form.getAttribute("normal");
    if (n.getY(strahlen * 3) < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1;
    return form;
  };
  const form = normalen(flach);
  const hoch = normalen(steil);
  form.setAttribute("aSteil", hoch.getAttribute("position"));
  form.setAttribute("aSteilnormale", hoch.getAttribute("normal"));

  const netz = new THREE.Mesh(
    form,
    new THREE.ShaderMaterial({
      defines: { SPIEGEL: "" },
      uniforms: { ...gemeinsam, ...boden, ...licht, ...spiegelung },
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec3 aSteil, aSteilnormale;
        uniform float uBerge, uLand, uMeer, uFlachstrand, uKai;
        ${strandform}
        varying vec3 vOrt, vNormale;
        void main() {
          vOrt = mix(position, aSteil, uBerge);
          vNormale = mix(normal, aSteilnormale, uBerge);
          // Land statt See: Die Mulde und alles um die Kamera ist eben, erst weiter weg beginnen Hügel.
          float huegel = smoothstep(1.3, 1.5, length(vec2(vOrt.x / ${SEE.streckung.toFixed(2)}, vOrt.z + ${(-SEE.z).toFixed(1)})) / ${SEE.radius.toFixed(1)});
          vNormale = mix(vNormale, vec3(0.0, 1.0, 0.0), uLand * max(1.0 - huegel, smoothstep(${LANDHOEHE + 0.5}, ${LANDHOEHE}, vOrt.y)));
          vOrt.y = mix(vOrt.y, mix(${LANDHOEHE}, max(vOrt.y, ${LANDHOEHE}), huegel), uLand);
          vOrt.y = mix(vOrt.y, min(vOrt.y, -5.0), uMeer * smoothstep(-24.0, -44.0, vOrt.z + sin(vOrt.x * 0.045) * 4.0));
          if (uFlachstrand > 0.5 && vOrt.z > -120.0 && vOrt.z < 30.0) {
            float s = strandhoehe(vOrt.xz);
            float da = smoothstep(420.0, 260.0, abs(vOrt.x)) * smoothstep(30.0, 14.0, vOrt.z);
            vOrt.y = mix(vOrt.y, max(s, min(vOrt.y, s)), da);
            vNormale = mix(vNormale, normalize(vec3(strandhoehe(vOrt.xz - vec2(0.5, 0.0)) - strandhoehe(vOrt.xz + vec2(0.5, 0.0)), 1.0, strandhoehe(vOrt.xz - vec2(0.0, 0.5)) - strandhoehe(vOrt.xz + vec2(0.0, 0.5)))), da);
          }
          if (uKai < 0.0) vOrt.y = min(vOrt.y, mix(${LANDHOEHE - 0.4}, 60.0, smoothstep(uKai - 0.5, uKai - 9.0, vOrt.z)));
          gl_Position = projectionMatrix * viewMatrix * vec4(vOrt, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt, vNormale;
        uniform float uSchnee, uBerge, uNass, uSand, uStrand, uPflaster, uFlachstrand, uLand, uNacht, uFallzeit, uWeg;
        uniform vec3 uSandton, uWiese, uPflasterton;
        ${himmel}
        ${beleuchtung}
        uniform float uPfuetzen, uEis, uRegen;
        ${pfuetzen}
        ${laternen}
        ${bodenschatten}
        void main() {
          vec2 p = vOrt.xz;
          vec3 blick = vOrt - cameraPosition;
          float weite = length(blick);
          blick /= weite;
          vec3 n = normalize(vNormale);
          float nah = exp(-weite * 0.05);
          float flach = uFlachstrand * step(vOrt.z, 30.0) * step(-120.0, vOrt.z);
          if (weite < 170.0) setzeSchatten(vOrt);
          float steil = 1.0 - n.y;

          float grob = gestein(p * 0.9), fein = gestein(p * 9.0);
          vec3 wiese = mix(vec3(0.026, 0.050, 0.014), vec3(0.070, 0.086, 0.026), rauschen(p * 0.05) * 0.6 + rauschen(p * 0.4) * 0.4);
          float sandig = max(uSand, max(uStrand * smoothstep(5.2, 4.0, vOrt.y) * smoothstep(75.0, 55.0, weite), uStrand * flach));
          wiese = mix(wiese * uWiese, uSandton * (0.72 + 0.28 * (rauschen(p * 0.3) * 0.5 + fein * 0.5)), sandig);
          vec3 fels = mix(vec3(0.055, 0.053, 0.052), vec3(0.13, 0.12, 0.115), gestein(p * 0.012 + vOrt.y * 0.02));
          vec3 erde = mix(vec3(0.040, 0.030, 0.021), vec3(0.105, 0.085, 0.064), fein * 0.7 + grob * 0.3);
          erde = mix(erde, uSandton * (0.55 + 0.35 * fein), sandig);
          float weg = smoothstep(1.9, 0.8, abs(p.x - sin(p.y * 0.11) * 1.1) + (grob - 0.5) * 1.3) * smoothstep(90.0, 30.0, weite) * (1.0 - 0.85 * uStrand) * uWeg;
          float ufer = smoothstep(1.3, 0.25, vOrt.y + (grob - 0.5) * 0.5) * smoothstep(900.0, 300.0, weite) * (1.0 - flach);
          float kahl = max(weg, ufer);
          vec3 farbe = mix(wiese, erde, kahl);
          farbe = mix(farbe, fels, smoothstep(0.16, 0.36, steil + (rauschen(p * 0.02) - 0.5) * 0.1) * smoothstep(300.0, 700.0, weite));
          // Steinplatten, jede zweite Reihe versetzt. In der Ferne verschwinden die Fugen.
          float platz = uPflaster * max(smoothstep(1.16, 1.12, length(vec2(p.x / 1.35, p.y + 235.0)) / 205.0), smoothstep(75.0, 66.0, length(p)));
          if (platz > 0.0) {
            vec2 q = p / vec2(1.5, 0.95);
            q.x += 0.5 * mod(floor(q.y), 2.0);
            vec2 rand = min(fract(q), 1.0 - fract(q)) * vec2(1.5, 0.95);
            float fuge = smoothstep(0.012, 0.03, min(rand.x, rand.y));
            vec3 platte = uPflasterton * (0.80 + 0.3 * zufall(floor(q)) * exp(-weite * 0.02) + 0.22 * fein * nah + 0.12 * rauschen(p * 0.06));
            farbe = mix(farbe, platte * mix(1.0, fuge * 0.65 + 0.35, exp(-weite * 0.04)), platz);
            kahl = max(kahl * (1.0 - platz), platz * 0.3);
          }
          // Kleine Unebenheiten aus dem Rauschen, sonst wirkt der Boden wie Plastik.
          float e = 0.02;
          vec2 huckel = vec2(gestein((p + vec2(e, 0.0)) * 9.0) - fein, gestein((p + vec2(0.0, e)) * 9.0) - fein) / e;
          n = normalize(n - vec3(huckel.x, 0.0, huckel.y) * 0.10 * nah * (0.35 + kahl));
          vec2 gross = vec2(rauschen((p + vec2(12.0, 0.0)) * 0.018) - rauschen(p * 0.018), rauschen((p + vec2(0.0, 12.0)) * 0.018) - rauschen(p * 0.018));
          n = normalize(n - vec3(gross.x, 0.0, gross.y) * 0.9 * smoothstep(200.0, 900.0, weite));
          vec2 rippen = vec2(gestein((p + vec2(5.0, 0.0)) * 0.03) - gestein(p * 0.03), gestein((p + vec2(0.0, 5.0)) * 0.03) - gestein(p * 0.03));
          n = normalize(n - vec3(rippen.x, 0.0, rippen.y) * 1.0 * uBerge * smoothstep(700.0, 1300.0, weite));

          farbe *= 1.0 - 0.55 * uNass * (0.5 + 0.5 * kahl);
          // Feuchter Sand, über den eben noch eine Welle lief. Weiter oben Fußspuren.
          float feucht = flach * smoothstep(0.75, 0.15, vOrt.y + (grob - 0.5) * 0.25);
          farbe *= 1.0 - 0.5 * feucht;
          farbe *= 1.0 - 0.22 * flach * uStrand * (1.0 - feucht) * smoothstep(0.55, 0.72, gestein(p * vec2(1.5, 2.1))) * exp(-weite * 0.015);
          // Raureif auf allem, was in die Luft ragt.
          farbe = mix(farbe, vec3(0.42, 0.46, 0.52), uEis * smoothstep(0.42, 0.75, fein * 0.6 + rauschen(p * 3.0) * 0.4) * 0.75);
          float gipfel = uBerge * smoothstep(260.0, 520.0, vOrt.y + rauschen(p * 0.01) * 160.0);
          float liegt = max(gipfel, smoothstep(1.0 - uSchnee, 1.18 - uSchnee, grob * 0.35 + rauschen(p * 0.07) * 0.35 + 0.22));
          liegt *= smoothstep(0.50, 0.30, steil + (gestein(vec2(p.x + p.y * 0.6, vOrt.y * 1.3) * 0.03) - 0.5) * 0.34);
          vec3 schneenormale = normalize(mix(vNormale, n, smoothstep(300.0, 900.0, weite)) + vec3(rauschen(p * 0.8) - 0.5, 0.0, rauschen(p.yx * 0.8 + 4.0) - 0.5) * 0.22 * nah);
          n = normalize(mix(n, schneenormale, liegt));
          farbe = mix(farbe, vec3(0.70, 0.74, 0.80), liegt);
          vec3 licht = beleuchte(farbe, n, blick, uNass * 0.25 * kahl);
          licht += farbe * laternenlicht(vOrt) * uNacht * gKontakt * smoothstep(320.0, 200.0, weite);
          if (feucht > 0.01) licht += himmelsfarbe(reflect(blick, vec3(0.0, 1.0, 0.0)) * vec3(1.0, 1.0, 1.0)) * feucht * (0.04 + 0.7 * pow(1.0 + blick.y, 5.0));
          if (platz > 0.0 && uNass > 0.02) {
            // Nasser Platz: Gebäude und Lichter spiegeln sich verwischt in den Platten.
            vec4 ziel = uSpiegelung * vec4(vOrt, 1.0);
            vec3 schein = vec3(0.0);
            for (int i = 0; i < 4; i++) schein += min(texture2D(uSpiegel, clamp(ziel.xy / ziel.w + vec2(0.0, (float(i) - 1.5 + zufall(p * 40.0) - 0.5) * 0.026) + huckel * 0.0002, 0.002, 0.998)).rgb, vec3(3.0));
            licht += schein * 0.25 * uSpiegelda * uNass * platz * (1.0 - liegt) * (0.05 + 0.8 * pow(1.0 - max(-blick.y, 0.0), 5.0));
          }
          // Einzelne Schneekristalle funkeln.
          float kristall = step(0.996, zufall(floor(p * 90.0) + floor(cameraPosition.xz * 3.0)));
          licht += liegt * kristall * nah * sonnenlicht() * 0.5;

          float mulde = rauschen(p * 0.62 + 3.0) * 0.68 + rauschen(p * 1.9) * 0.24 + fein * 0.08 + weg * 0.34;
          licht = mitPfuetzen(licht, p, vOrt, blick, mulde, mix(smoothstep(17.0, 9.0, length(p)), smoothstep(70.0, 40.0, weite), uLand) * (1.0 - liegt) * (1.0 - flach));
          gl_FragColor = vec4(licht, 1.0);
        }`,
    }),
  );
  netz.frustumCulled = false;
  return netz;
}

/** Der See. Er bekommt ein zweites, gespiegeltes Bild der Landschaft und verzerrt es mit seinen Wellen. */
/** Für das offene Meer gibt es dieselbe Fläche noch einmal bis zum Horizont. */
function baueWasser(gemeinsam: Gemeinsam, boden: Boden, spiegel: THREE.Texture, spiegelmatrix: THREE.Matrix4) {
  const material = new THREE.ShaderMaterial({
      uniforms: { ...gemeinsam, ...boden, uSpiegel: { value: spiegel }, uSpiegelung: { value: spiegelmatrix } },
      vertexShader: /* glsl */ `
        varying vec3 vOrt;
        void main() { vOrt = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt;
        uniform sampler2D uSpiegel;
        uniform mat4 uSpiegelung;
        uniform float uWind, uRegen, uEis, uSchnee, uFallzeit, uNebel, uMeer;
        uniform vec3 uTief;
        uniform float uFlachstrand;
        ${strandform}
        ${himmel}
        ${beleuchtung}
        ${wolkenspiegel}
        ${ringe}
        float gestein(vec2 p) { return rauschen(p) * 0.5 + rauschen(p * 2.7 + 5.0) * 0.3 + rauschen(p * 7.1) * 0.2; }
        void main() {
          vec2 p = vOrt.xz;
          vec3 blick = vOrt - cameraPosition;
          float weite = length(blick);
          blick /= weite;
          float ruhe = 1.0 - max(uEis, uSchnee * 0.7);
          float staerke = (0.006 + 0.0045 * min(uWind, 16.0)) * ruhe;
          vec2 zug = vec2(0.8, 0.35) * uFallzeit;
          vec2 w = vec2(rauschen(p * 0.55 + zug) - 0.5, rauschen(p * 0.55 + 40.0 + zug * 0.9) - 0.5);
          w += 0.6 * (vec2(rauschen(p * 1.7 - zug * 1.3), rauschen(p * 1.7 + 11.0 - zug)) - 0.5);
          w += 0.8 * (vec2(rauschen(p * 0.11 + zug * 0.2), rauschen(p * 0.11 + 23.0 + zug * 0.2)) - 0.5);
          // In der Ferne verschmelzen die Wellen, sonst flimmert das Wasser.
          w *= staerke * 1.6 / (1.0 + weite * 0.035);
          w += ringe(p * 1.4, uFallzeit) * 0.09 * smoothstep(0.0, 0.3, uRegen) * smoothstep(70.0, 20.0, weite);
          vec3 n = normalize(vec3(w.x, 1.0, w.y));
          vec3 r = reflect(blick, n);
          r.y = abs(r.y);
          vec4 ziel = uSpiegelung * vec4(vOrt, 1.0);
          vec2 stelle = ziel.xy / ziel.w + vec2(w.x * 1.5, w.y * 2.6);
          vec4 bild = texture2D(uSpiegel, clamp(stelle, 0.002, 0.998));
          // Was im Nebel verschwindet, darf sich auch nicht klar spiegeln. Das andere Ufer ist rund 500 Meter weg.
          bild.rgb = mix(bild.rgb, himmelsfarbe(vec3(r.x, 0.03, r.z)), 1.0 - exp(-uNebel * uNebel * 3.0));
          vec4 wolke = wolkenspiegel(vOrt, r);
          vec3 spiegel = mix(bild.rgb, wolke.rgb, wolke.a * (1.0 - bild.a));
          float fresnel = 0.04 + 0.96 * pow(1.0 - max(dot(-blick, n), 0.0), 4.0);
          vec3 tief = beleuchte(uTief, vec3(0, 1, 0), blick, 0.0);
          float helles = clamp(dot(uTief, vec3(1.0)) - 0.07, 0.0, 0.4); // Helles Wasser zeigt mehr von seiner eigenen Farbe.
          vec3 farbe = mix(tief, spiegel, clamp(fresnel * 1.15, 0.0, 1.0) * (1.0 - helles * 1.4));
          float zurSonne = max(dot(r, uSonne), 0.0);
          farbe += sonnenlicht() * (pow(zurSonne, 700.0) * 3.0 + pow(zurSonne, 80.0) * 0.10) * (1.0 - uDecke * 0.8);
          if (uFlachstrand > 0.5 && p.y > -110.0 && abs(p.x) < 300.0) {
            // Wellen laufen auf den Strand und lassen Schaum zurück.
            float grundhoehe = strandhoehe(p);
            farbe = mix(farbe, mix(uTief * 2.2 + 0.05, vec3(0.42, 0.40, 0.32), 0.45) * (sonnenlicht() * 0.28 + himmelsfarbe(vec3(0, 1, 0)) * 0.8), smoothstep(-0.9, 0.0, grundhoehe) * 0.5);
            float zack = rauschen(p * vec2(0.09, 0.05)) * 5.0 + rauschen(p * 0.6) * 0.8;
            float lauf = -grundhoehe / 0.07 + zack; // Meter bis zum Ufer
            float welle = fract((lauf + uFallzeit * 1.5) / 15.0);
            float kamm = smoothstep(0.86, 0.96, welle) * smoothstep(1.0, 0.985, welle) + 0.55 * smoothstep(0.35, 0.0, welle) * smoothstep(20.0, 0.0, lauf);
            float schaum = smoothstep(0.42, 0.62, gestein(p * 2.6 + vec2(0.0, uFallzeit * 0.25)) + kamm * 0.55 - 0.22) * kamm * smoothstep(46.0, 6.0, lauf);
            schaum = max(schaum, smoothstep(1.6, 0.2, lauf - 1.2 - 1.2 * sin(uFallzeit * 0.42 + p.x * 0.04)) * smoothstep(0.35, 0.6, gestein(p * 3.1)));
            farbe = mix(farbe, beleuchte(vec3(0.66, 0.69, 0.70), vec3(0, 1, 0), blick, 0.0), clamp(schaum, 0.0, 1.0) * ruhe);
          }
          // Bei Frost friert der See vom Rand her zu.
          float e = length(vec2(p.x / ${SEE.streckung.toFixed(2)}, p.y - ${SEE.z.toFixed(1)})) / ${SEE.radius.toFixed(1)};
          float frost = max(uEis * 0.6, uSchnee * 0.42);
          float eis = smoothstep(1.02 - frost * 0.24, 1.05 - frost * 0.24, e + (rauschen(p * 0.05) - 0.5) * 0.22 + (rauschen(p * 0.4) - 0.5) * 0.05) * step(0.05, frost);
          eis *= 1.0 - uMeer * smoothstep(-38.0, -60.0, p.y + (rauschen(p * 0.05) - 0.5) * 24.0); // Das Meer friert nur am Strand.
          vec3 platte = beleuchte(mix(vec3(0.30, 0.38, 0.45), vec3(0.66, 0.70, 0.76), max(uSchnee * 0.75, rauschen(p * 0.3) * 0.4)), vec3(0, 1, 0), blick, 0.0);
          farbe = mix(farbe, mix(platte, spiegel, fresnel * 0.25), eis);
          gl_FragColor = vec4(farbe, 1.0);
        }`,
    });
  const flaeche = (b: number, t: number, z: number) => {
    const netz = new THREE.Mesh(new THREE.PlaneGeometry(b, t).rotateX(-Math.PI / 2).translate(0, 0, z), material);
    netz.frustumCulled = false;
    return netz;
  };
  return { see: flaeche(SEE.radius * 3.4, SEE.radius * 2.6, SEE.z), meer: flaeche(26000, 13000, -6480) };
}

/** Gras rund um die Kamera. Jeder Halm ist ein schmales, gebogenes Band. */
function baueGras(gemeinsam: Gemeinsam, boden: Boden, menge: number): THREE.Mesh {
  const zufall = zufallsfolge(11);
  const orte: number[] = [];
  const saat: number[] = [];
  while (saat.length / 4 < menge) {
    const w = (zufall() - 0.5) * Math.PI * 1.7;
    const r = 1.1 + zufall() ** 1.35 * 42;
    const [x, z] = [Math.sin(w) * r, -Math.cos(w) * r];
    const amWeg = Math.abs(x - wegmitte(z));
    if (amWeg < 1.15 + zufall() * 0.9 || seeabstand(x, z) < 1.025) continue;
    orte.push(x, talhoehe(x, z, 0) - 0.02, z);
    saat.push(zufall() * Math.PI * 2, 0.14 + zufall() ** 2 * 0.34, zufall(), zufall());
  }
  const form = new THREE.InstancedBufferGeometry();
  const band: number[] = [];
  const stufen = [[1, 0], [0.8, 0.4], [0.5, 0.75], [0, 1]];
  for (let i = 0; i < 3; i++) {
    const [[b0, h0], [b1, h1]] = [stufen[i], stufen[i + 1]];
    band.push(-b0, h0, 0, b0, h0, 0, b1, h1, 0, -b0, h0, 0, b1, h1, 0, -b1, h1, 0);
  }
  form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(band), 3));
  form.setAttribute("aOrt", new THREE.InstancedBufferAttribute(new Float32Array(orte), 3));
  form.setAttribute("aSaat", new THREE.InstancedBufferAttribute(new Float32Array(saat), 4));
  form.instanceCount = menge;
  const netz = new THREE.Mesh(
    form,
    new THREE.ShaderMaterial({
      uniforms: { ...gemeinsam, ...boden },
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec3 aOrt;
        attribute vec4 aSaat;
        uniform float uWind, uFallzeit, uSchnee;
        varying vec3 vOrt, vNormale;
        varying float vHoehe, vLos;
        void main() {
          float h = position.y;
          float lang = aSaat.y * (1.0 - 0.80 * uSchnee);
          float c = cos(aSaat.x), s = sin(aSaat.x);
          float weite = length(aOrt.xz);
          float boe = sin(uFallzeit * (1.2 + uWind * 0.16) + aOrt.x * 0.5 + aOrt.z * 0.3 + aSaat.z * 2.0) * 0.5 + 0.5;
          float biegung = 0.25 + aSaat.w * 0.45;
          vec2 wind = vec2(0.93, 0.36) * (0.02 + uWind * 0.030) * (0.45 + boe);
          vec3 p = vec3(position.x * (0.0035 + weite * 0.00035), h * lang, h * h * lang * biegung);
          p.xz = mat2(c, s, -s, c) * p.xz + wind * h * h * lang * 2.0;
          p.y -= dot(wind, wind) * h * lang * 0.6;
          vOrt = aOrt + p;
          vNormale = normalize(vec3(-s * 0.5, 0.75, c * 0.5));
          vHoehe = h;
          vLos = aSaat.z;
          gl_Position = projectionMatrix * viewMatrix * vec4(vOrt, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt, vNormale;
        varying float vHoehe, vLos;
        uniform float uSchnee, uEis, uNass;
        uniform vec3 uWiese;
        ${himmel}
        ${beleuchtung}
        void main() {
          vec3 farbe = mix(vec3(0.020, 0.042, 0.010), mix(vec3(0.085, 0.130, 0.030), vec3(0.150, 0.130, 0.052), vLos * vLos), vHoehe) * uWiese;
          farbe *= 1.0 - 0.30 * uNass;
          farbe = mix(farbe, vec3(0.50, 0.54, 0.60), clamp(uEis * (0.25 + 0.75 * vHoehe) + uSchnee * 0.55, 0.0, 1.0));
          vec3 blick = normalize(vOrt - cameraPosition);
          vec3 licht = beleuchte(farbe, normalize(vNormale), blick, 0.0);
          // Gegen die Sonne leuchten Halme durch.
          licht += farbe * sonnenlicht() * pow(max(dot(blick, uSonne), 0.0), 6.0) * vHoehe * 0.9 * (1.0 - uDecke * 0.6);
          gl_FragColor = vec4(licht, 1.0);
        }`,
    }),
  );
  netz.frustumCulled = false;
  return netz;
}

function baueWald(material: THREE.Material): { wald: THREE.Object3D; setzeBaum: (art: Baumart | null, meer: boolean, natur: boolean) => void } {
  const zufall = zufallsfolge(21);
  // Vier Bäume von Hand gesetzt, sie rahmen den Blick auf den See.
  const stellen: [number, number, number][] = [[16.5, -21, 13], [21, -23, 17], [24, -19, 11], [-22, -22, 15]];
  for (let versuch = 0; versuch < 26000 && stellen.length < 2600; versuch++) {
    const w = zufall() * Math.PI * 2;
    const r = 26 + zufall() ** 1.3 * 900;
    const [x, z] = [Math.sin(w) * r, -Math.cos(w) * r];
    const e = seeabstand(x, z);
    // Der Blick auf den See bleibt frei, links und rechts rahmen Bäume das Bild.
    const freieSicht = z < 0 && Math.abs(x) < 13 + -z * 0.42 && e < 1.2 && z > -90;
    const dichte = Math.sin(x * 0.021 + 1) + Math.sin(z * 0.027) + Math.sin((x + z) * 0.011);
    if (e < 1.05 || freieSicht || (dichte < 0.35 && zufall() > 0.1)) continue;
    // Am anderen Ufer steht die Stadt, dort gibt es nur wenige, kleine Bäume.
    const drueben = z < -300;
    if (drueben && zufall() > 0.12) continue;
    stellen.push([x, z, drueben ? 6 + zufall() * 5 : 9 + zufall() ** 1.5 * 15]);
  }
  // Die nahen Bäume haben mehr Äste, bei den fernen sieht man den Unterschied nicht.
  const nadel = baumformen("nadel");
  const vorne = (z: number) => z > -24;
  // Was dort steht, wo eine Straße oder ein Strand hinkommen kann, lässt sich einzeln ausblenden.
  const imWeg = ([, z]: [number, number, number]) => z > -70 && z < 40;
  const [nah, neben, diesseits, drueben] = [
    pflanze(stellen.slice(0, 4), nadel.nah, material, zufall),
    pflanze(stellen.slice(4).filter((s) => vorne(s[1]) && imWeg(s)), nadel.fern, material, zufall),
    pflanze(stellen.slice(4).filter((s) => vorne(s[1]) && !imWeg(s)), nadel.fern, material, zufall),
    pflanze(stellen.slice(4).filter(([, z]) => !vorne(z)), nadel.fern, material, zufall),
  ];
  const wald = new THREE.Group();
  wald.add(nah, neben, diesseits, drueben);
  /** `null` heißt: keine Bäume. Im offenen Meer stehen nur die am Strand. */
  const setzeBaum = (art: Baumart | null, meer: boolean, natur: boolean) => {
    nah.visible = neben.visible = natur;
    wald.visible = art !== null;
    drueben.visible = !meer;
    if (!art) return;
    const formen = baumformen(art);
    nah.geometry = formen.nah;
    neben.geometry = diesseits.geometry = drueben.geometry = formen.fern;
  };
  return { wald, setzeBaum };
}

function pflanze(stellen: [number, number, number][], form: THREE.BufferGeometry, material: THREE.Material, zufall: () => number) {
  const baeume = new THREE.InstancedMesh(form, material, stellen.length);
  const hilfe = new THREE.Object3D();
  stellen.forEach(([x, z, hoehe], i) => {
    hilfe.position.set(x, talhoehe(x, z, 0) - 0.4, z);
    hilfe.scale.set(hoehe * (0.85 + zufall() * 0.4), hoehe, hoehe * (0.85 + zufall() * 0.4));
    hilfe.rotation.y = zufall() * 6;
    hilfe.updateMatrix();
    baeume.setMatrixAt(i, hilfe.matrix);
  });
  baeume.frustumCulled = false;
  return baeume;
}

/** Zusammengesetzte Landschaft. `nurDirekt` ist das, was sich nicht im See spiegeln soll. */
export function baueTal(gemeinsam: Gemeinsam, boden: Boden, spiegel: THREE.Texture, spiegelmatrix: THREE.Matrix4, baummaterial: THREE.Material, handy: boolean, licht: Lebenslicht) {
  const nurDirekt = new THREE.Group();
  const gras = baueGras(gemeinsam, boden, handy ? 14000 : 34000);
  const { see, meer } = baueWasser(gemeinsam, boden, spiegel, spiegelmatrix);
  nurDirekt.add(see, meer, gras);
  const steine = baueSteine(baummaterial);
  const objekt = new THREE.Group();
  const { wald, setzeBaum } = baueWald(baummaterial);
  const spiegelung: Spiegelung = { uSpiegel: { value: spiegel }, uSpiegelung: { value: spiegelmatrix }, uSpiegelda: { value: 0 } };
  const land = baueBoden(gemeinsam, boden, licht, spiegelung);
  objekt.add(land, wald, steine);
  return { objekt, nurDirekt, gras, see, meer, steine, land, spiegelung, setzeBaum };
}

/** Ein paar Findlinge am Ufer. */
function baueSteine(material: THREE.Material): THREE.Object3D {
  const zufall = zufallsfolge(8);
  const rund = new THREE.IcosahedronGeometry(1, 4);
  rund.deleteAttribute("normal");
  rund.deleteAttribute("uv");
  const form = faerbe(mergeVertices(rund), (x, y, z) => {
    const h = 0.75 + 0.5 * Math.sin(x * 9 + y * 7) * Math.sin(z * 8);
    return [0.085 * h, 0.082 * h, 0.078 * h];
  });
  const ort = form.getAttribute("position");
  for (let i = 0; i < ort.count; i++) {
    const [x, y, z] = [ort.getX(i), ort.getY(i), ort.getZ(i)];
    const beule = 1 + 0.22 * Math.sin(x * 3.1 + 1) * Math.sin(y * 2.7 + 2) + 0.12 * Math.sin(z * 6 + x * 4);
    ort.setXYZ(i, x * beule, y * beule * 0.6, z * beule);
  }
  form.computeVertexNormals();
  const steine = new THREE.InstancedMesh(form, material, 70);
  const hilfe = new THREE.Object3D();
  for (let i = 0; i < 70; ) {
    const [x, z] = [(zufall() - 0.5) * 90, -8 - zufall() * 42];
    const e = seeabstand(x, z);
    if (Math.abs(x - wegmitte(z)) < 2.6 || e < 0.985 || (e > 1.05 && zufall() > 0.15)) continue;
    const g = 0.15 + zufall() ** 3 * 1.1;
    hilfe.position.set(x, talhoehe(x, z, 0) + g * 0.15, z);
    hilfe.scale.set(g, g, g * 0.8);
    hilfe.rotation.set(0, zufall() * 6, zufall() * 0.4);
    hilfe.updateMatrix();
    steine.setMatrixAt(i++, hilfe.matrix);
  }
  steine.frustumCulled = false;
  return steine;
}
