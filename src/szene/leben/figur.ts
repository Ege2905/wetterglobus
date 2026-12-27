import * as THREE from "three";
import { himmel } from "../glsl.ts";
import { beleuchtung, type Gemeinsam } from "../material.ts";
import { Form, type Ring } from "./form.ts";
import { laternen, type Lebenslicht } from "./licht.ts";

/** Kleidungsstücke. Die Zahl ist ein Schalter: Jede Person trägt eine Auswahl davon. */
export const stuecke = {
  kurz: 1, kurzarm: 2, rock: 3, gewand: 4, mantel: 5, haarKurz: 6, haarLang: 7, dutt: 8, tuch: 9, turban: 10, kegelhut: 11, hut: 12,
  muetze: 13, kappe: 14, rucksack: 15, tasche: 16, tuete: 17, handy: 18, korb: 19, poncho: 20, bart: 21, schal: 22, muster: 23,
} as const;
export type Stueck = keyof typeof stuecke;
export const kleidung = (...namen: Stueck[]) => namen.reduce((s, n) => s | (1 << stuecke[n]), 0);

/** Woher ein Körperteil seine Farbe nimmt. */
const stoffe = { oben: 0, unten: 1, haut: 2, haar: 3, zier: 4, schuh: 5, dunkel: 6, unterarm: 7, wade: 8, schirm: 9, hell: 10 } as const;
/** Gelenke: 1/2 Oberschenkel, 3/4 Unterschenkel, 5/6 Oberarm, 7/8 Unterarm (links, rechts), 9 Kopf, 10 Rock, 11 Schirm. */
const SCHIRM = 24;

/** Eine Person, 1,75 Meter groß, mit Blick nach +z. `ecken` macht sie feiner oder gröber. */
export function baueFigur(ecken: number): THREE.BufferGeometry {
  const f = new Form();
  const { oben, unten, haut, haar, zier, schuh, dunkel, unterarm, wade, schirm } = stoffe;
  const fein = ecken > 8;
  const grob = ecken < 5;
  const n = (weniger: number) => Math.max(3, ecken - weniger);
  const ringe = (liste: number[][]): Ring[] => liste.map(([y, a, b, z = 0, x = 0]) => ({ m: [x, y, z], a, b }));
  f.mit({ stoff: oben }).schlauch(ringe([[0.9, 0.155, 0.112], [0.98, 0.16, 0.118], [1.08, 0.146, 0.105], [1.2, 0.158, 0.112, 0.008], [1.32, 0.182, 0.118, 0.006], [1.41, 0.186, 0.1], [1.465, 0.13, 0.08], [1.5, 0.066, 0.06]]), ecken);
  f.mit({ stoff: haut, gelenk: 9 }).schlauch(ringe([[1.46, 0.056, 0.054], [1.57, 0.05, 0.052, 0.008]]), n(2), true, false);
  f.kugel([0.076, 0.112, 0.092], 0, 1.655, 0.012, ecken);
  if (fein) {
    f.kugel([0.014, 0.022, 0.02], 0, 1.65, 0.105, 5);
    for (const s of [-1, 1]) f.kugel([0.012, 0.026, 0.018], s * 0.077, 1.655, 0.005, 5);
    f.mit({ stoff: dunkel });
    for (const s of [-1, 1]) f.kugel([0.012, 0.007, 0.006], s * 0.03, 1.672, 0.094, 5);
  }
  for (const [i, s] of [[0, 1], [1, -1]]) {
    // Von oben gesehen läuft die Figur nach +z, links ist dann +x.
    f.mit({ stoff: unten, gelenk: 1 + i }).schlauch(ringe([[0.96, 0.088, 0.1, 0, s * 0.082], [0.8, 0.084, 0.092, 0, s * 0.086], [0.49, 0.058, 0.062, 0, s * 0.088]]), n(3));
    f.mit({ stoff: wade, gelenk: 3 + i }).schlauch(ringe([[0.52, 0.057, 0.06, 0, s * 0.088], [0.36, 0.055, 0.062, -0.012, s * 0.09], [0.09, 0.04, 0.045, -0.006, s * 0.09]]), n(3));
    f.mit({ stoff: schuh }).schlauch([{ m: [s * 0.092, 0.05, -0.065], a: 0.036, b: 0.045, eckig: 0.4 }, { m: [s * 0.093, 0.052, 0.03], a: 0.046, b: 0.05, eckig: 0.5 }, { m: [s * 0.096, 0.036, 0.14], a: 0.044, b: 0.034, eckig: 0.5 }, { m: [s * 0.096, 0.026, 0.185], a: 0.028, b: 0.022, eckig: 0.4 }], grob ? 4 : 7, false);
    f.mit({ stoff: oben, gelenk: 5 + i }).schlauch(ringe([[1.44, 0.05, 0.055, 0, s * 0.182], [1.38, 0.056, 0.058, 0, s * 0.2], [1.12, 0.043, 0.046, 0, s * 0.226]]), n(4));
    f.mit({ stoff: unterarm, gelenk: 7 + i }).schlauch(ringe([[1.14, 0.043, 0.045, 0, s * 0.226], [0.89, 0.031, 0.033, 0, s * 0.236]]), n(4));
    f.mit({ stoff: haut }).kugel([0.026, 0.062, 0.042], s * 0.238, 0.835, 0.008, grob ? 3 : 6);
  }
  // ---- Kleidung, die nicht jeder trägt ----
  const teil = (stueck: Stueck | number, stoff: number, gelenk = 0) => f.mit({ stueck: typeof stueck === "number" ? stueck : stuecke[stueck], stoff, gelenk });
  teil("rock", unten, 10).schlauch(ringe([[1.0, 0.158, 0.118], [0.9, 0.182, 0.142], [0.7, 0.205, 0.17], [0.5, 0.235, 0.2]]), ecken, true, false);
  teil("gewand", unten, 10).schlauch(ringe([[1.1, 0.158, 0.118], [0.92, 0.18, 0.142], [0.6, 0.2, 0.17], [0.3, 0.225, 0.195], [0.06, 0.245, 0.215]]), ecken, true, false);
  teil("mantel", oben, 10).schlauch(ringe([[1.1, 0.168, 0.128], [0.92, 0.188, 0.15], [0.74, 0.2, 0.166], [0.56, 0.215, 0.18]]), ecken, true, false);
  teil("poncho", zier).schlauch(ringe([[1.51, 0.075, 0.07], [1.43, 0.21, 0.13], [1.2, 0.3, 0.2], [0.93, 0.34, 0.25]]), ecken, true, false);
  teil("schal", zier).schlauch(ringe([[1.45, 0.095, 0.085], [1.5, 0.088, 0.084], [1.55, 0.074, 0.074]]), ecken, true, false);
  teil("haarKurz", haar, 9).nimm(new THREE.SphereGeometry(1, n(0), fein ? 7 : grob ? 3 : 5, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.084, 0.112, 0.1).rotateX(-0.68).translate(0, 1.672, 0.002));
  teil("haarLang", haar, 9).nimm(new THREE.SphereGeometry(1, n(0), fein ? 7 : grob ? 3 : 5, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(0.09, 0.118, 0.104).rotateX(-0.7).translate(0, 1.674, 0));
  f.schlauch(ringe([[1.7, 0.086, 0.06, -0.045], [1.55, 0.094, 0.052, -0.062], [1.42, 0.088, 0.036, -0.092], [1.33, 0.06, 0.02, -0.108]]), n(2));
  teil("dutt", haar, 9).nimm(new THREE.SphereGeometry(1, n(0), fein ? 7 : grob ? 3 : 5, 0, Math.PI * 2, 0, Math.PI * 0.57).scale(0.083, 0.112, 0.098).rotateX(-0.68).translate(0, 1.672, 0.002)).kugel(0.045, 0, 1.74, -0.085, 7);
  teil("bart", haar, 9).nimm(new THREE.SphereGeometry(1, grob ? 4 : 8, grob ? 3 : 5, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48).scale(0.074, 0.1, 0.084).translate(0, 1.632, 0.026));
  teil("tuch", zier, 9).nimm(new THREE.SphereGeometry(1, n(0), fein ? 8 : grob ? 3 : 5, 0, Math.PI * 2, 0, Math.PI * 0.6).scale(0.096, 0.124, 0.112).rotateX(-0.78).translate(0, 1.668, -0.004));
  f.schlauch(ringe([[1.68, 0.094, 0.07, -0.036], [1.57, 0.096, 0.088, -0.014], [1.48, 0.14, 0.11, -0.012], [1.36, 0.196, 0.13, -0.014]]), ecken, true, false);
  teil("turban", zier, 9).profil([[0.085, 0], [0.118, 0.03], [0.124, 0.075], [0.09, 0.118], [0, 0.13]], 0, 1.69, -0.004, ecken, 1.08);
  teil("kegelhut", stoffe.hell, 9).profil([[0.25, 0], [0.245, 0.008], [0, 0.17]], 0, 1.7, 0, ecken + 2);
  teil("hut", zier, 9).profil([[0.2, 0.012], [0.205, 0], [0.09, 0.006], [0.09, 0.075], [0.07, 0.1], [0, 0.102]], 0, 1.71, 0, ecken + 2, 1.06);
  teil("muetze", zier, 9).profil([[0.091, 0], [0.095, 0.03], [0.086, 0.085], [0.045, 0.125], [0, 0.132]], 0, 1.69, -0.006, ecken, 1.1).kugel(0.024, 0, 1.83, -0.006, 5);
  teil("kappe", zier, 9).profil([[0.09, 0], [0.088, 0.045], [0.055, 0.083], [0, 0.092]], 0, 1.7, -0.004, ecken, 1.1).quader(0.13, 0.01, 0.1, 0, 1.705, 0.125, [0.16, 0, 0]);
  teil("rucksack", zier).schlauch(ringe([[1.0, 0.115, 0.06, -0.175], [1.06, 0.14, 0.085, -0.185], [1.3, 0.138, 0.085, -0.185], [1.42, 0.1, 0.055, -0.165]]), n(3));
  teil("tasche", zier).quader(0.07, 0.19, 0.27, 0.235, 0.92, -0.01).quader(0.012, 0.62, 0.02, 0.09, 1.2, 0.112, [0, 0, -0.52]);
  teil("tuete", zier, 8).quader(0.11, 0.3, 0.27, -0.24, 0.58, 0.01);
  teil("handy", dunkel, 8).quader(0.07, 0.014, 0.14, -0.238, 0.79, 0.03);
  teil("korb", zier, 9).profil([[0.12, 0], [0.235, 0.04], [0.25, 0.15], [0.21, 0.15]], 0, 1.77, 0, ecken + 2);
  f.mit({ stoff: unten });
  for (let i = 0; i < 6; i++) f.kugel(0.075, Math.cos(i * 1.05) * 0.12, 1.92, Math.sin(i * 1.05) * 0.12, grob ? 3 : 6);
  teil(SCHIRM, schirm, 11).profil([[0.55, 0], [0.46, 0.11], [0.28, 0.2], [0, 0.245]], 0.02, 1.88, 0.1, 8);
  f.mit({ stoff: dunkel }).stab([0.02, 1.1, 0.1], [0.02, 2.18, 0.1], 0.008, 0.008, 5);
  return f.fertig();
}

/** Bewegt eine Person. `ort` (x, y, z, Drehung) und `gang` (Schritt, Ausschlag, Hüfte frei, Regenschirm erlaubt) kommen jedes Bild neu. */
export const bewegung = /* glsl */ `
attribute vec3 aFarbe, aTeil;
attribute vec4 aOrt, aGang, aArme, aBeine, aWesen;
attribute vec2 aKleid;
uniform float uFallzeit, uSchirme, uKaelte;
// Dreht um die Querachse. Mehr als 0 hebt nach vorne.
void kippe(inout vec3 p, inout vec3 n, float y, float z, float w) {
  float c = cos(w), s = sin(w);
  p.y -= y; p.z -= z;
  p.yz = vec2(p.y * c + p.z * s, p.z * c - p.y * s);
  p.y += y; p.z += z;
  n.yz = vec2(n.y * c + n.z * s, n.z * c - n.y * s);
}
bool traegt(int stueck, float maske) { return ((int(maske + 0.5) >> stueck) & 1) == 1; }
/** Liefert false für Teile, die diese Person nicht hat. */
bool stelle(inout vec3 p, inout vec3 n, out float maske) {
  int gelenk = int(aTeil.y + 0.5), stueck = int(aTeil.z + 0.5);
  float los = aWesen.y;
  maske = los < uKaelte ? aKleid.y : aKleid.x;
  bool schirmZu = aGang.w > 0.5 && fract(los * 7.7) < uSchirme;
  if (stueck == ${SCHIRM}) { if (!schirmZu) return false; }
  else if (stueck > 0 && !traegt(stueck, maske)) return false;
  bool langesKleid = traegt(${stuecke.gewand}, maske);
  if (langesKleid && gelenk <= 2 && gelenk >= 1) return false;
  float A = aGang.y, ph = aGang.x;
  float ruhe = 1.0 - min(A, 1.0);
  float t = uFallzeit + los * 80.0;
  vec2 schenkel = vec2(aBeine.x) + A * 0.44 * vec2(sin(ph), -sin(ph)) + 0.02 * A;
  vec2 knie = vec2(aBeine.y) + A * (0.10 + 0.95 * pow(max(vec2(cos(ph - 0.35), -cos(ph - 0.35)), 0.0), vec2(1.4)));
  if (langesKleid) { schenkel *= 1.0 - 0.35 * step(0.01, A); }
  vec2 lang = cos(schenkel) * 0.43 + cos(schenkel - knie) * 0.49;
  // Der Körper sinkt so weit, dass immer ein Fuß den Boden berührt.
  float sinkt = (0.92 - max(lang.x, lang.y)) * (1.0 - aGang.z);
  if (gelenk >= 1 && gelenk <= 4) {
    int seite = (gelenk - 1) % 2;
    if (gelenk > 2) kippe(p, n, 0.49, 0.0, -knie[seite]);
    kippe(p, n, 0.92, 0.0, schenkel[seite]);
  }
  if (gelenk == 10) {
    // Stoff fällt über beide Beine, links mehr nach dem linken, rechts mehr nach dem rechten.
    float anteil = clamp(p.x * 3.4 + 0.5, 0.0, 1.0);
    float sitzt = smoothstep(0.7, 1.2, aBeine.x);
    float s = mix(schenkel.y, schenkel.x, anteil), k = mix(knie.y, knie.x, anteil);
    s = mix(s * (langesKleid ? 0.62 : 0.8), s, sitzt);
    kippe(p, n, 0.49, 0.0, -k * smoothstep(0.62, 0.42, p.y) * mix(0.35, 1.0, sitzt));
    kippe(p, n, 0.92, 0.0, s * smoothstep(1.05, 0.88, p.y));
  }
  if (gelenk >= 5 && gelenk <= 8) {
    int seite = (gelenk - 5) % 2;
    float schwung = A * 0.38 * (seite == 0 ? -sin(ph) : sin(ph));
    float geste = ruhe * aWesen.z;
    float ober = (seite == 0 ? aArme.x : aArme.y) + schwung + geste * 0.22 * sin(t * (1.7 + float(seite) * 0.6) + float(seite) * 2.0);
    float beuge = (seite == 0 ? aArme.z : aArme.w) + 0.12 + A * 0.22 + geste * 0.45 * (0.5 + 0.5 * sin(t * 2.3 + float(seite) * 1.7));
    if (schirmZu && seite == 1) { ober = 0.35; beuge = 1.75; }
    if (gelenk > 6) kippe(p, n, 1.13, 0.0, beuge);
    kippe(p, n, 1.41, 0.0, ober);
  }
  if (gelenk == 9) {
    float gross = 1.0 + max(0.0, 0.92 - aWesen.x) * 0.55;
    p = (p - vec3(0.0, 1.5, 0.0)) * gross + vec3(0.0, 1.5, 0.0);
    float c = cos(0.45 * ruhe * sin(t * 0.45)), s = sin(0.45 * ruhe * sin(t * 0.45));
    p.xz = vec2(p.x * c + p.z * s, p.z * c - p.x * s);
    kippe(p, n, 1.52, 0.0, -aBeine.w);
  }
  // Atmen, Gewicht verlagern, beim Gehen leicht nach vorn.
  float neigung = -aBeine.z - 0.05 * A * A;
  if (abs(neigung) > 0.001 && !(gelenk >= 1 && gelenk <= 4 && abs(aBeine.z) < 1.2)) kippe(p, n, abs(aBeine.z) > 1.2 ? 0.0 : 0.92, 0.0, neigung);
  if (gelenk != 0 || p.y > 1.0) p.x += ruhe * 0.012 * sin(t * 0.8) * step(0.9, p.y);
  p.y -= sinkt;
  if (abs(aBeine.z) > 1.2) p.y += 0.14;
  p *= aWesen.x;
  float c = cos(aOrt.w), s = sin(aOrt.w);
  p.xz = vec2(p.x * c + p.z * s, p.z * c - p.x * s);
  n.xz = vec2(n.x * c + n.z * s, n.z * c - n.x * s);
  p += aOrt.xyz;
  return true;
}
`;

export function menschenstoff(gemeinsam: Gemeinsam, licht: Lebenslicht): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...gemeinsam, ...licht },
    vertexShader: /* glsl */ `
      ${bewegung}
      attribute vec3 aOben, aUnten, aZier, aHaut, aHaar;
      varying vec3 vOrt, vNormale, vFarbe, vZweit;
      varying vec4 vStelle;
      void main() {
        vec3 p = position, n = normal;
        float maske;
        if (!stelle(p, n, maske)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        int stoff = int(aTeil.x + 0.5);
        bool kalt = aWesen.y < uKaelte;
        vec3 oben = kalt ? mix(aOben, aZier * 0.4, 0.35) * 0.72 : aOben;
        vFarbe = oben;
        bool gemustert = traegt(${stuecke.muster}, maske);
        if (stoff == 1) vFarbe = aUnten;
        if (stoff == 2) vFarbe = aHaut;
        if (stoff == 3) vFarbe = aHaar;
        if (stoff == 4) vFarbe = aZier;
        if (stoff == 5) vFarbe = fract(aWesen.y * 5.3) > 0.6 ? vec3(0.42) : vec3(0.022);
        if (stoff == 6) vFarbe = vec3(0.012);
        if (stoff == 7) vFarbe = traegt(${stuecke.kurzarm}, maske) ? aHaut : oben;
        if (stoff == 8) vFarbe = traegt(${stuecke.kurz}, maske) || traegt(${stuecke.rock}, maske) ? aHaut : aUnten;
        if (stoff == 9) { float l = fract(aWesen.y * 13.1); vFarbe = l < 0.45 ? vec3(0.015, 0.016, 0.02) : l < 0.6 ? vec3(0.42, 0.45, 0.48) : aZier * 0.9 + 0.02; }
        if (stoff == 10) vFarbe = vec3(0.46, 0.36, 0.2);
        vZweit = stoff == 1 ? mix(oben, aZier, 0.5) : aZier;
        vStelle = vec4(position, gemustert && (stoff <= 1 || stoff == 7) && distance(vFarbe, aHaut) > 0.001 ? 1.0 + fract(aWesen.y * 3.7) : 0.0);
        vOrt = p;
        vNormale = n;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vOrt, vNormale, vFarbe, vZweit;
      varying vec4 vStelle;
      uniform float uSchnee, uNacht, uSchein;
      ${himmel}
      ${beleuchtung}
      ${laternen}
      void main() {
        vec3 blick = normalize(vOrt - cameraPosition);
        vec3 n = normalize(vNormale) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 farbe = vFarbe;
        if (vStelle.w > 0.5) {
          // Muster auf dem Stoff: Streifen, Karos oder Blüten.
          float art = vStelle.w - 1.0;
          vec2 q = vec2(atan(vStelle.x, vStelle.z) * 0.2, vStelle.y);
          float m = art < 0.3 ? step(0.5, fract(q.y * 11.0)) : art < 0.6 ? step(0.5, fract(q.x * 14.0)) * 0.5 + step(0.5, fract(q.y * 14.0)) * 0.5
            : smoothstep(0.32, 0.26, length(fract(q * 9.0 + vec2(0.5 * step(0.5, fract(q.y * 4.5)), 0.0)) - 0.5));
          farbe = mix(farbe, vZweit, m * exp(-distance(vOrt, cameraPosition) * 0.012));
        }
        farbe = mix(farbe, vec3(0.6, 0.64, 0.7), uSchnee * smoothstep(0.55, 0.9, n.y) * 0.7);
        // Unten am Körper kommt weniger Licht an.
        vec3 licht = beleuchte(farbe, n, blick, 0.0) * mix(0.72, 1.0, smoothstep(0.0, 1.2, vStelle.y));
        licht += farbe * laternenlicht(vOrt) * uNacht * (0.55 + 0.45 * n.y);
        vec3 bunt = mix(vec3(1.0, 0.5, 0.75), vec3(0.5, 0.7, 1.0), n.x * 0.5 + 0.5) * (0.3 + 0.7 * max(max(abs(n.x), n.y), -n.z * 0.8));
        licht += (farbe + 0.012) * bunt * uSchein * mix(0.25, 0.75, uNacht);
        gl_FragColor = vec4(licht, 1.0);
      }`,
  });
}
