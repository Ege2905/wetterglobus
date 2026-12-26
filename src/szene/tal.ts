import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { himmel } from "./glsl.ts";
import { beleuchtung, faerbe, zufallsfolge, type Gemeinsam } from "./material.ts";
import { SEE, seeabstand, talhoehe, wegmitte } from "./talform.ts";

export type Boden = Record<"uBerge" | "uNass" | "uPfuetzen" | "uEis" | "uWind" | "uRegen" | "uFallzeit" | "uSand", THREE.IUniform<number>>;

export const neuerBoden = (): Boden => ({
  uBerge: { value: 0 }, // Hügelland oder Hochgebirge
  uNass: { value: 0 },
  uPfuetzen: { value: 0 },
  uEis: { value: 0 },
  uWind: { value: 4 },
  uRegen: { value: 0 },
  uFallzeit: { value: 0 }, // Echte Sekunden, für Ringe im Wasser
  uSand: { value: 0 }, // 1 macht aus der Wiese Wüste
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
    spiegel = mix(spiegel, min(bild.rgb, vec3(4.0)), bild.a);
    fresnel = max(fresnel, 0.22);
  #endif
  float zurSonne = max(dot(r, uSonne), 0.0);
  spiegel += sonnenlicht() * (pow(zurSonne, 900.0) * 8.0 + pow(zurSonne, 60.0) * 0.08) * (1.0 - uDecke * 0.7);
  vec3 grund = licht * 0.35;
  vec3 wasser = mix(grund, spiegel, fresnel);
  // Eis: milchige Stellen, helle Risse, eingeschlossene Luft und ein weißer Rand.
  vec3 hell = beleuchte(vec3(0.46, 0.58, 0.68), vec3(0, 1, 0), blick, 0.0);
  #ifdef SPIEGEL
    hell += vec3(0.20, 0.17, 0.24) * uNacht;
  #endif
  float milch = smoothstep(0.38, 0.80, rauschen(p * 1.5 + 8.0) * 0.6 + rauschen(p * 5.0) * 0.4);
  float luft = smoothstep(0.16, 0.10, length(fract(p * 13.0) - vec2(zufall(floor(p * 13.0)), zufall(floor(p * 13.0) + 3.0)) * 0.6 - 0.2)) * step(0.62, zufall(floor(p * 13.0) + 7.0));
  float rand = smoothstep(grenze + 0.10, grenze + 0.01, mulde);
  float weiss = clamp(milch * 0.55 + risse(p) * 0.85 + luft * 0.35 + rand * 0.75, 0.0, 1.0);
  vec3 eis = mix(mix(grund * vec3(0.7, 0.95, 1.15), spiegel, fresnel * 0.8 + 0.10), hell, weiss);
  return mix(licht, mix(wasser, eis, uEis), pfuetze);
}
`;

function baueBoden(gemeinsam: Gemeinsam, boden: Boden): THREE.Mesh {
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
      uniforms: { ...gemeinsam, ...boden },
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec3 aSteil, aSteilnormale;
        uniform float uBerge;
        varying vec3 vOrt, vNormale;
        void main() {
          vOrt = mix(position, aSteil, uBerge);
          vNormale = mix(normal, aSteilnormale, uBerge);
          gl_Position = projectionMatrix * viewMatrix * vec4(vOrt, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt, vNormale;
        uniform float uSchnee, uBerge, uNass, uSand;
        ${himmel}
        ${beleuchtung}
        ${wasserwerte}
        ${pfuetzen}
        void main() {
          vec2 p = vOrt.xz;
          vec3 blick = vOrt - cameraPosition;
          float weite = length(blick);
          blick /= weite;
          vec3 n = normalize(vNormale);
          float nah = exp(-weite * 0.05);
          float steil = 1.0 - n.y;

          float grob = gestein(p * 0.9), fein = gestein(p * 9.0);
          vec3 wiese = mix(vec3(0.026, 0.050, 0.014), vec3(0.070, 0.086, 0.026), rauschen(p * 0.05) * 0.6 + rauschen(p * 0.4) * 0.4);
          wiese = mix(wiese, mix(vec3(0.30, 0.215, 0.125), vec3(0.40, 0.30, 0.185), rauschen(p * 0.3) * 0.5 + fein * 0.5), uSand);
          vec3 fels = mix(vec3(0.055, 0.053, 0.052), vec3(0.13, 0.12, 0.115), gestein(p * 0.012 + vOrt.y * 0.02));
          vec3 erde = mix(vec3(0.040, 0.030, 0.021), vec3(0.105, 0.085, 0.064), fein * 0.7 + grob * 0.3) * (1.0 + 2.0 * uSand);
          float weg = smoothstep(1.9, 0.8, abs(p.x - sin(p.y * 0.11) * 1.1) + (grob - 0.5) * 1.3) * smoothstep(90.0, 30.0, weite);
          float ufer = smoothstep(1.3, 0.25, vOrt.y + (grob - 0.5) * 0.5) * smoothstep(900.0, 300.0, weite);
          float kahl = max(weg, ufer);
          vec3 farbe = mix(wiese, erde, kahl);
          farbe = mix(farbe, fels, smoothstep(0.16, 0.36, steil + (rauschen(p * 0.02) - 0.5) * 0.1) * smoothstep(300.0, 700.0, weite));
          // Kleine Unebenheiten aus dem Rauschen, sonst wirkt der Boden wie Plastik.
          float e = 0.02;
          vec2 huckel = vec2(gestein((p + vec2(e, 0.0)) * 9.0) - fein, gestein((p + vec2(0.0, e)) * 9.0) - fein) / e;
          n = normalize(n - vec3(huckel.x, 0.0, huckel.y) * 0.10 * nah * (0.35 + kahl));
          vec2 gross = vec2(rauschen((p + vec2(12.0, 0.0)) * 0.018) - rauschen(p * 0.018), rauschen((p + vec2(0.0, 12.0)) * 0.018) - rauschen(p * 0.018));
          n = normalize(n - vec3(gross.x, 0.0, gross.y) * 0.9 * smoothstep(200.0, 900.0, weite));
          vec2 rippen = vec2(gestein((p + vec2(5.0, 0.0)) * 0.03) - gestein(p * 0.03), gestein((p + vec2(0.0, 5.0)) * 0.03) - gestein(p * 0.03));
          n = normalize(n - vec3(rippen.x, 0.0, rippen.y) * 1.0 * uBerge * smoothstep(700.0, 1300.0, weite));

          farbe *= 1.0 - 0.55 * uNass * (0.5 + 0.5 * kahl);
          // Raureif auf allem, was in die Luft ragt.
          farbe = mix(farbe, vec3(0.42, 0.46, 0.52), uEis * smoothstep(0.42, 0.75, fein * 0.6 + rauschen(p * 3.0) * 0.4) * 0.75);
          float gipfel = uBerge * smoothstep(260.0, 520.0, vOrt.y + rauschen(p * 0.01) * 160.0);
          float liegt = max(gipfel, smoothstep(1.0 - uSchnee, 1.18 - uSchnee, grob * 0.35 + rauschen(p * 0.07) * 0.35 + 0.22));
          liegt *= smoothstep(0.50, 0.30, steil + (gestein(vec2(p.x + p.y * 0.6, vOrt.y * 1.3) * 0.03) - 0.5) * 0.34);
          vec3 schneenormale = normalize(mix(vNormale, n, smoothstep(300.0, 900.0, weite)) + vec3(rauschen(p * 0.8) - 0.5, 0.0, rauschen(p.yx * 0.8 + 4.0) - 0.5) * 0.22 * nah);
          n = normalize(mix(n, schneenormale, liegt));
          farbe = mix(farbe, vec3(0.70, 0.74, 0.80), liegt);
          vec3 licht = beleuchte(farbe, n, blick, uNass * 0.25 * kahl);
          // Einzelne Schneekristalle funkeln.
          float kristall = step(0.996, zufall(floor(p * 90.0) + floor(cameraPosition.xz * 3.0)));
          licht += liegt * kristall * nah * sonnenlicht() * 0.5;

          float mulde = rauschen(p * 0.62 + 3.0) * 0.68 + rauschen(p * 1.9) * 0.24 + fein * 0.08 + weg * 0.34;
          licht = mitPfuetzen(licht, p, vOrt, blick, mulde, smoothstep(17.0, 9.0, length(p)) * (1.0 - liegt));
          gl_FragColor = vec4(licht, 1.0);
        }`,
    }),
  );
  netz.frustumCulled = false;
  return netz;
}

/** Der See. Er bekommt ein zweites, gespiegeltes Bild der Landschaft und verzerrt es mit seinen Wellen. */
function baueSee(gemeinsam: Gemeinsam, boden: Boden, spiegel: THREE.Texture, spiegelmatrix: THREE.Matrix4): THREE.Mesh {
  const netz = new THREE.Mesh(
    new THREE.PlaneGeometry(SEE.radius * 3.4, SEE.radius * 2.6).rotateX(-Math.PI / 2).translate(0, 0, SEE.z),
    new THREE.ShaderMaterial({
      uniforms: { ...gemeinsam, ...boden, uSpiegel: { value: spiegel }, uSpiegelung: { value: spiegelmatrix } },
      vertexShader: /* glsl */ `
        varying vec3 vOrt;
        void main() { vOrt = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt;
        uniform sampler2D uSpiegel;
        uniform mat4 uSpiegelung;
        uniform float uWind, uRegen, uEis, uSchnee, uFallzeit, uNebel;
        ${himmel}
        ${beleuchtung}
        ${wolkenspiegel}
        ${ringe}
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
          vec3 tief = beleuchte(vec3(0.010, 0.026, 0.030), vec3(0, 1, 0), blick, 0.0);
          vec3 farbe = mix(tief, spiegel, clamp(fresnel * 1.15, 0.0, 1.0));
          float zurSonne = max(dot(r, uSonne), 0.0);
          farbe += sonnenlicht() * (pow(zurSonne, 700.0) * 3.0 + pow(zurSonne, 80.0) * 0.10) * (1.0 - uDecke * 0.8);
          // Bei Frost friert der See vom Rand her zu.
          float e = length(vec2(p.x / ${SEE.streckung.toFixed(2)}, p.y - ${SEE.z.toFixed(1)})) / ${SEE.radius.toFixed(1)};
          float frost = max(uEis * 0.6, uSchnee * 0.42);
          float eis = smoothstep(1.02 - frost * 0.24, 1.05 - frost * 0.24, e + (rauschen(p * 0.05) - 0.5) * 0.22 + (rauschen(p * 0.4) - 0.5) * 0.05) * step(0.05, frost);
          vec3 platte = beleuchte(mix(vec3(0.30, 0.38, 0.45), vec3(0.66, 0.70, 0.76), max(uSchnee * 0.75, rauschen(p * 0.3) * 0.4)), vec3(0, 1, 0), blick, 0.0);
          farbe = mix(farbe, mix(platte, spiegel, fresnel * 0.25), eis);
          gl_FragColor = vec4(farbe, 1.0);
        }`,
    }),
  );
  netz.frustumCulled = false;
  return netz;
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
        ${himmel}
        ${beleuchtung}
        void main() {
          vec3 farbe = mix(vec3(0.020, 0.042, 0.010), mix(vec3(0.085, 0.130, 0.030), vec3(0.150, 0.130, 0.052), vLos * vLos), vHoehe);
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

/** Eine Palme: schlanker Stamm und ein Schopf aus gebogenen Wedeln. Höhe 1 wie bei der Fichte. */
function palme(): THREE.BufferGeometry {
  const orte: number[] = [];
  const farben: number[] = [];
  const eck = (p: number[], f: number[]) => {
    orte.push(...p);
    farben.push(...f);
  };
  const viereck = (a: number[], b: number[], c: number[], d: number[], f: number[]) => [a, b, c, a, c, d].forEach((p) => eck(p, f));
  const stamm = (t: number, w: number) => {
    const r = 0.017 * (1.25 - 0.5 * t);
    return [Math.cos(w) * r + 0.05 * t * t, t * 0.86, Math.sin(w) * r];
  };
  for (let i = 0; i < 8; i++)
    for (let k = 0; k < 7; k++) {
      const [w0, w1] = [k, k + 1].map((n) => (n / 7) * Math.PI * 2);
      viereck(stamm(i / 8, w0), stamm(i / 8, w1), stamm((i + 1) / 8, w1), stamm((i + 1) / 8, w0), i % 2 ? [0.12, 0.09, 0.06] : [0.09, 0.07, 0.045]);
    }
  for (let i = 0; i < 17; i++) {
    const w = i * 2.4;
    const steil = 0.16 - (i % 4) * 0.075;
    const [c, s] = [Math.cos(w), Math.sin(w)];
    const mitte = (t: number) => [0.05 + c * 0.33 * t, 0.86 + steil * Math.sin(t * 2.4) - 0.2 * t * t, s * 0.33 * t];
    for (let k = 0; k < 6; k++) {
      const [t0, t1] = [k / 6, (k + 1) / 6];
      const seite = (t: number, z: number) => {
        const [x, y, zz] = mitte(t);
        const b = 0.05 * Math.sin(Math.min(1, t * 1.15 + 0.06) * Math.PI) ** 0.6;
        return [x - s * b * z, y - b * 0.55 * Math.abs(z), zz + c * b * z];
      };
      for (const z of [-1, 1]) viereck(seite(t0, 0), seite(t1, 0), seite(t1, z), seite(t0, z), [0.045, 0.085, 0.022]);
    }
  }
  const form = new THREE.BufferGeometry();
  form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
  form.setAttribute("color", new THREE.BufferAttribute(new Float32Array(farben), 3));
  form.computeVertexNormals();
  return form;
}

/** Eine Fichte aus gezackten Kegeln. Die Oberseiten bekommen im Winter Schnee. */
function fichte(ecken: number, etagen: number): THREE.BufferGeometry {
  const zufall = zufallsfolge(3);
  const orte: number[] = [];
  const farben: number[] = [];
  const punkt = (r: number, y: number, w: number, hell: number) => {
    orte.push(Math.cos(w) * r, y, Math.sin(w) * r);
    farben.push(0.022 * hell, 0.040 * hell, 0.020 * hell);
  };
  for (let e = 0; e < etagen; e++) {
    const unten = 0.10 + (e / etagen) * 0.82;
    const oben = Math.min(1, unten + 0.12 + 1.05 / etagen);
    const radius = 0.21 * (1 - e / etagen) ** 0.85 + 0.018;
    const dreh = zufall() * 6;
    for (let i = 0; i < ecken; i++) {
      const [w0, w1] = [i, i + 1].map((k) => dreh + (k / ecken) * Math.PI * 2);
      const mitte = (w0 + w1) / 2;
      const r = radius * (0.82 + zufall() * 0.36);
      punkt(0, oben, 0, 1.1);
      punkt(r, unten - 0.02, mitte, 1.5);
      punkt(radius * 0.52, unten + 0.03, w0, 0.6);
      punkt(0, oben, 0, 1.1);
      punkt(radius * 0.52, unten + 0.03, w1, 0.6);
      punkt(r, unten - 0.02, mitte, 1.5);
    }
  }
  const form = new THREE.BufferGeometry();
  form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
  form.setAttribute("color", new THREE.BufferAttribute(new Float32Array(farben), 3));
  form.computeVertexNormals();
  // Nach oben gedrehte Normalen: So fängt der Schnee an den Ästen das Licht.
  const n = form.getAttribute("normal");
  for (let i = 0; i < n.count; i++) {
    const v = new THREE.Vector3(orte[i * 3], 0.09, orte[i * 3 + 2]).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return form;
}

function baueWald(material: THREE.Material): { wald: THREE.Object3D; setzeBaum: (art: "nadel" | "palme") => void } {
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
  const wald = new THREE.Group();
  const [nah, fern] = [fichte(26, 19), fichte(9, 7)];
  const wedel = palme();
  const gruppen = [pflanze(stellen.slice(0, 4), nah, material, zufall), pflanze(stellen.slice(4), fern, material, zufall)];
  wald.add(...gruppen);
  const setzeBaum = (art: "nadel" | "palme") => gruppen.forEach((g, i) => (g.geometry = art === "palme" ? wedel : [nah, fern][i]));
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
export function baueTal(gemeinsam: Gemeinsam, boden: Boden, spiegel: THREE.Texture, spiegelmatrix: THREE.Matrix4, baummaterial: THREE.Material, handy: boolean) {
  const nurDirekt = new THREE.Group();
  const gras = baueGras(gemeinsam, boden, handy ? 14000 : 34000);
  nurDirekt.add(baueSee(gemeinsam, boden, spiegel, spiegelmatrix), gras);
  const steine = baueSteine(baummaterial);
  const objekt = new THREE.Group();
  const { wald, setzeBaum } = baueWald(baummaterial);
  objekt.add(baueBoden(gemeinsam, boden), wald, steine);
  return { objekt, nurDirekt, gras, setzeBaum };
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
