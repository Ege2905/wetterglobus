/** Bauteile, aus denen die Städte der Welt zusammengesetzt sind. */
import {
  beton, glas, gold, kuppel, licht, marmor, matt, putz, saeulen, schiefer, stahl, strahler, ziegel, type Bau, type Farbe, type Stoff,
} from "./bau.ts";

export type Punkt = [number, number, number];
export const gruen: Farbe = [0.045, 0.085, 0.025];
export const huegel = (r: number) => (Math.cos(Math.min(1, r) * Math.PI) + 1) / 2;
export const rote = (): Stoff => strahler(0.5, 0.13, 0.05);

/** Zwiebelturm der Basilius-Kathedrale. */
export function zwiebel(b: Bau, x: number, z: number, schaft: number, r: number, farbe: Stoff) {
  b.zylinder(r * 0.95, r * 0.8, schaft, x, 0, z, ziegel, 8);
  b.zylinder(r * 1.05, r * 1.05, 1.4, x, schaft - 1, z, putz, 8);
  b.profil([[r * 0.7, 0], [r * 1.15, r * 0.5], [r * 1.25, r], [r * 1.05, r * 1.6], [r * 0.5, r * 2.3], [r * 0.12, r * 2.9], [0, r * 3.5]], x, schaft, z, farbe, 20);
  for (const s of [0, 1]) b.quader(s ? 0.25 : r * 0.5, s ? r * 0.9 : 0.25, 0.25, x, schaft + r * (s ? 3.4 : 3.9), z, gold);
}

/** Minarett mit Balkonen. */
export function minarett(b: Bau, x: number, z: number, h: number, s: Stoff) {
  b.zylinder(2.6, 1.9, h * 0.78, x, 0, z, s, 14);
  for (const y of [0.42, 0.6, 0.77]) b.zylinder(2.4, 3.3, 1.8, x, h * y, z, s, 14);
  b.zylinder(1.9, 0.1, h * 0.22, x, h * 0.78, z, schiefer, 14);
}

/** Asiatisches Dach mit hochgezogenen Ecken. */
export function pagodendach(b: Bau, breit: number, h: number, tief: number, y: number, s: Stoff) {
  for (const [dreh, w, t] of [[0, breit, tief], [Math.PI / 2, tief, breit], [Math.PI, breit, tief], [-Math.PI / 2, tief, breit]] as const)
    b.teil(0, y, 0, () => b.flaeche(14, 6, (u, v) => {
      const q = u * 2 - 1;
      const eng = 1 - v * 0.72;
      return [(q * w * eng) / 2, h * v ** 1.5 + (1 - v) ** 2 * Math.abs(q) ** 4 * h * 0.35, (t * (1 - v * 0.95)) / 2];
    }, s), dreh);
}

/** Gebogene Schale des Opernhauses. */
export function schale(b: Bau, l: number, h: number, breit: number, s: Stoff) {
  b.flaeche(20, 20, (u, v) => {
    const a = (v - 0.5) * Math.PI;
    const grat = [l * u, h * Math.sin((u * Math.PI) / 2)];
    return [grat[0] * (1 - 0.35 * Math.abs(Math.sin(a))), grat[1] * Math.cos(a) ** 0.85, breit * u ** 0.6 * Math.sin(a)];
  }, s);
}

export function eiffelturm(b: Bau, h: number, s: Stoff, unten: number) {
  const weite = (y: number) => unten * Math.exp((-y / h) * 3.6) + 1.2;
  const stufen = 26;
  for (let i = 0; i < stufen; i++) {
    const [y0, y1] = [i, i + 1].map((k) => h * 0.92 * (k / stufen) ** 1.25);
    const [w0, w1] = [weite(y0), weite(y1)];
    const dick = 1 + 1.5 * (1 - i / stufen) ** 2;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      b.balken([sx * w0, y0, sz * w0], [sx * w1, y1, sz * w1], dick, s, 4);
      // Unten hat jedes Bein vier Kanten, oben laufen sie zusammen.
      const innen = Math.max(0, 1 - y0 / (h * 0.36)) * 0.42;
      if (innen > 0) {
        const f = 1 - innen;
        const g = 1 - Math.max(0, 1 - y1 / (h * 0.36)) * 0.42;
        b.balken([sx * w0 * f, y0, sz * w0], [sx * w1 * g, y1, sz * w1], dick * 0.8, s, 4);
        b.balken([sx * w0, y0, sz * w0 * f], [sx * w1, y1, sz * w1 * g], dick * 0.8, s, 4);
        b.balken([sx * w0 * f, y0, sz * w0], [sx * w1, y1, sz * w1], dick * 0.4, s, 4);
        b.balken([sx * w0, y0, sz * w0 * f], [sx * w1, y1, sz * w1], dick * 0.4, s, 4);
      } else {
        b.balken([sx * w0, y0, sz * w0], [-sx * w1, y1, sz * w1], dick * 0.45, s, 4);
        b.balken([sx * w0, y0, sz * w0], [sx * w1, y1, -sz * w1], dick * 0.45, s, 4);
      }
    }
  }
  for (const [y, dick] of [[0.18, 6], [0.36, 5], [0.86, 5]]) { const w = weite(y * h) * 2 + 5; b.quader(w, dick, w, 0, y * h, 0, s); }
  b.zylinder(1.6, 0.2, h * 0.08, 0, h * 0.92, 0, s, 8);
  for (let seite = 0; seite < 4; seite++) b.teil(0, 0, 0, () => {
    for (let i = 0; i < 12; i++) {
      const p = (k: number): [number, number, number] => { const w = (k / 12) * Math.PI; return [Math.cos(w) * unten * 0.62, h * 0.03 + Math.sin(w) * h * 0.125, unten * 0.72]; };
      b.balken(p(i), p(i + 1), 1.5, s, 4);
    }
  }, (seite * Math.PI) / 2);
}

/** Runde Scheibe an der Vorderseite eines Turms. */
export function zifferblatt(b: Bau, r: number, tief: number, z: number) {
  const kreis = Array.from({ length: 32 }, (_, i): [number, number] => [Math.cos((i / 32) * Math.PI * 2) * r, Math.sin((i / 32) * Math.PI * 2) * r]);
  return b.scheibe(kreis, tief).translate(0, 0, z);
}


const holz = matt(0.16, 0.1, 0.055);
const stroh = matt(0.3, 0.22, 0.11);

/** Linie aus Stäben entlang einer Kurve. `fn` bekommt Zahlen von 0 bis 1. */
export function kurve(b: Bau, fn: (t: number) => Punkt, stuecke: number, dicke: number, s: Stoff, ecken = 5) {
  for (let i = 0; i < stuecke; i++) b.balken(fn(i / stuecke), fn((i + 1) / stuecke), dicke, s, ecken);
}

/** Flacher Umriss, der stehen bleibt: für Segel, Giebel und Zeichen. */
export function platte(b: Bau, umriss: [number, number][], tief: number, x: number, y: number, z: number, s: Stoff, dreh = 0) {
  b.fuege(b.scheibe(umriss, tief).rotateY(dreh).translate(x, y, z), s);
}

export const uhr = (b: Bau, r: number, x: number, y: number, z: number) =>
  b.teil(x, y, z, () => {
    b.fuege(zifferblatt(b, r, 0.3, 0), matt(0.05, 0.05, 0.05));
    b.fuege(zifferblatt(b, r * 0.88, 0.3, 0.1), licht(1.1, 1.05, 0.9));
    b.balken([0, 0, 0.4], [0, r * 0.7, 0.4], r * 0.05, matt(0.01, 0.01, 0.01), 4);
    b.balken([0, 0, 0.4], [r * 0.45, r * 0.2, 0.4], r * 0.06, matt(0.01, 0.01, 0.01), 4);
  });

/** Säulenfront mit Giebel, wie an griechischen Tempeln und Regierungsgebäuden. */
export function tempel(b: Bau, breit: number, h: number, tief: number, anzahl: number, s: Stoff, giebel = true) {
  for (let i = 0; i < 3; i++) b.quader(breit + 5 - i * 1.6, h * 0.05, tief + 5 - i * 1.6, 0, i * h * 0.05, 0, s);
  saeulen(b, anzahl, -breit / 2 + 1, breit / 2 - 1, h * 0.15, tief / 2 - 1, h * 0.68, (breit / anzahl) * 0.17, s);
  b.quader(breit * 0.94, h * 0.68, tief - breit * 0.12, 0, h * 0.15, -breit * 0.05, s);
  b.quader(breit + 1, h * 0.14, tief + 1, 0, h * 0.83, 0, s);
  if (giebel) b.dach(breit + 1.5, h * 0.3, tief + 1.5, 0, h * 0.97, 0, s);
}

/** Tor mit einem oder drei Bögen. */
export function triumphbogen(b: Bau, breit: number, h: number, tief: number, s: Stoff, boegen: 1 | 3 = 1) {
  if (boegen === 1) b.bogenwand(breit, h * 0.78, tief, 0, 0, 0, s, 1, breit * 0.36, h * 0.62);
  else {
    b.bogenwand(breit * 0.44, h * 0.78, tief, 0, 0, 0, s, 1, breit * 0.26, h * 0.62);
    for (const x of [-1, 1]) b.bogenwand(breit * 0.28, h * 0.78, tief, x * breit * 0.36, 0, 0, s, 1, breit * 0.14, h * 0.4);
  }
  b.quader(breit * 1.05, h * 0.05, tief * 1.15, 0, h * 0.78, 0, s);
  b.quader(breit * 0.97, h * 0.17, tief * 0.95, 0, h * 0.83, 0, s);
  for (const x of boegen === 1 ? [-0.4, 0.4] : [-0.47, -0.19, 0.19, 0.47]) b.zylinder(breit * 0.022, breit * 0.02, h * 0.76, x * breit, 0, tief / 2 + breit * 0.02, s, 10);
}

/** Moschee: Würfel mit Kuppel, Minarette als [x, z, Höhe]. */
export function moschee(b: Bau, breit: number, h: number, r: number, wand: Stoff, dach: Stoff, minarette: [number, number, number][], { spitz = 0.95, neben = 0, tor = true } = {}) {
  b.quader(breit, h, breit * 0.8, 0, 0, 0, wand);
  b.quader(breit * 1.02, h * 0.06, breit * 0.82, 0, h * 0.97, 0, wand);
  if (tor) {
    b.bogenwand(breit * 0.9, h * 0.7, 1, 0, 0, breit * 0.41, wand, 7, breit * 0.09, h * 0.55);
    b.quader(breit * 0.22, h * 1.2, 3, 0, 0, breit * 0.41, wand);
    b.quader(breit * 0.12, h * 0.8, 0.4, 0, 0, breit * 0.41 + 1.6, matt(0.05, 0.05, 0.05));
  }
  kuppel(b, r, 0, h, 0, r * 0.45, wand, dach, spitz);
  if (neben) for (const x of [-1, 1]) for (const z of [-1, 1]) kuppel(b, neben, x * breit * 0.36, h, z * breit * 0.28, neben * 0.4, wand, dach, spitz);
  for (const [x, z, hoch] of minarette) minarett(b, x, z, hoch, wand);
}

/** Pagode mit geschwungenen Dächern. */
export function pagode(b: Bau, etagen: number, breit: number, h: number, wand: Stoff, dach: Stoff, enger = 0.07) {
  let y = 0;
  for (let i = 0; i < etagen; i++) {
    const w = breit * (1 - i * enger);
    b.quader(w, h * 0.72, w, 0, y, 0, wand);
    b.teil(0, y + h * 0.62, 0, () => pagodendach(b, w * 1.55, h * (i === etagen - 1 ? 0.8 : 0.42), w * 1.55, 0, dach));
    y += h;
  }
  b.zylinder(breit * 0.04, 0.05, h * 1.2, 0, y + h * 0.1, 0, gold, 8);
}

/** Chinesische oder koreanische Halle: Sockel, rote Säulen, doppeltes Dach. */
export function halle(b: Bau, breit: number, h: number, tief: number, dach: Stoff, wand: Stoff = strahler(0.36, 0.06, 0.035), doppelt = true) {
  b.quader(breit * 1.2, h * 0.16, tief * 1.3, 0, 0, 0, marmor);
  saeulen(b, Math.max(4, Math.round(breit / 6)), -breit / 2, breit / 2, h * 0.16, tief / 2 + 1, h * 0.44, 0.7, wand);
  b.quader(breit * 0.96, h * 0.44, tief * 0.9, 0, h * 0.16, 0, wand);
  b.teil(0, h * 0.56, 0, () => pagodendach(b, breit * 1.25, h * (doppelt ? 0.22 : 0.42), tief * 1.5, 0, dach));
  if (!doppelt) return;
  b.quader(breit * 0.72, h * 0.2, tief * 0.6, 0, h * 0.64, 0, wand);
  b.teil(0, h * 0.8, 0, () => pagodendach(b, breit * 0.95, h * 0.32, tief * 1.05, 0, dach));
}

/** Rotes Tor eines Shinto-Schreins. */
export function torii(b: Bau, breit: number, h: number, s: Stoff) {
  for (const x of [-1, 1]) b.balken([x * breit * 0.4, 0, 0], [x * breit * 0.35, h * 0.88, 0], breit * 0.035, s, 14);
  b.quader(breit * 0.95, h * 0.05, breit * 0.05, 0, h * 0.68, 0, s);
  platte(b, [[-0.62, 0.05], [-0.6, 0], [0, -0.03], [0.6, 0], [0.62, 0.05], [0, 0.015]].map(([x, y]): [number, number] => [x * breit, y * breit]), breit * 0.09, 0, h * 0.9, 0, s);
  b.quader(breit * 0.07, h * 0.16, breit * 0.05, 0, h * 0.72, 0, s);
}

type Haltung = "steht" | "kreuz" | "arm" | "schwert" | "arme";
/** Figur auf einem Denkmal. Aus der Ferne reichen Mantel, Kopf und Arme. */
export function statue(b: Bau, h: number, s: Stoff, haltung: Haltung = "steht") {
  b.profil([[0.17, 0], [0.13, 0.25], [0.115, 0.5], [0.14, 0.7], [0.12, 0.8], [0.045, 0.85], [0, 0.86]].map(([r, y]): [number, number] => [r * h, y * h]), 0, 0, 0, s, 14);
  b.kugel(h * 0.065, 0, h * 0.92, 0, s, 1.2);
  const arm = (bis: Punkt) => b.balken([Math.sign(bis[0]) * h * 0.1, h * 0.78, 0], [bis[0] * h, bis[1] * h, bis[2] * h], h * 0.035, s, 8);
  if (haltung === "kreuz") { arm([0.46, 0.79, 0]); arm([-0.46, 0.79, 0]); }
  else if (haltung === "arme") { arm([0.3, 1.12, 0]); arm([-0.3, 1.12, 0]); }
  else if (haltung === "steht") { arm([0.18, 0.45, 0.06]); arm([-0.18, 0.45, 0.06]); }
  else {
    arm([-0.17, 0.5, 0.05]);
    arm([0.24, 1.08, 0.05]);
    if (haltung === "schwert") b.balken([0.24 * h, 1.05 * h, 0.05 * h], [0.34 * h, 1.6 * h, 0.05 * h], h * 0.018, stahl, 5);
  }
}

/** Reiterstandbild. */
export function reiter(b: Bau, h: number, s: Stoff) {
  const p = (x: number, y: number, z = 0): Punkt => [x * h, y * h, z * h];
  b.fuege(b.scheibe([[-0.36, 0.42], [-0.3, 0.6], [0.16, 0.6], [0.34, 0.86], [0.5, 0.8], [0.46, 0.72], [0.34, 0.68], [0.28, 0.42]].map(([x, y]): [number, number] => [x * h, y * h]), h * 0.17), s);
  for (const [x, u] of [[-0.3, -0.34], [-0.24, -0.2], [0.18, 0.2], [0.24, 0.4]]) b.balken(p(x, 0.45, x > 0 ? 0.05 : -0.05), p(u, u > 0.3 ? 0.22 : 0, x > 0 ? 0.05 : -0.05), h * 0.035, s);
  b.zylinder(h * 0.08, h * 0.07, h * 0.3, -0.04 * h, h * 0.58, 0, s, 10);
  b.kugel(h * 0.06, -0.04 * h, h * 0.95, 0, s, 1.15);
  b.balken(p(-0.02, 0.82), p(0.2, 0.96), h * 0.025, s);
}

/** Fernsehturm: Schaft, Korb und Antenne. */
export function funkturm(b: Bau, h: number, unten: number, korb: { y: number; r: number; form: "kugel" | "scheibe" | "kelch" | "keiner" }, s: Stoff = beton, korbstoff: Stoff = stahl) {
  const y = h * korb.y;
  b.zylinder(unten, unten * 0.55, y, 0, 0, 0, s, 20);
  const r = korb.r;
  if (korb.form === "kugel") b.kugel(r, 0, y, 0, korbstoff);
  else if (korb.form === "scheibe") b.profil([[unten * 0.5, -r * 0.35], [r, -r * 0.1], [r * 1.05, r * 0.15], [r * 0.8, r * 0.4], [0, r * 0.5]], 0, y, 0, korbstoff);
  else if (korb.form === "kelch") b.profil([[unten * 0.5, -r * 1.1], [r * 0.8, -r * 0.2], [r, r * 0.25], [r * 0.95, r * 0.5], [0, r * 0.6]], 0, y, 0, korbstoff);
  b.zylinder(unten * 0.35, unten * 0.05, h - y, 0, y, 0, putz, 10);
  b.kugel(unten * 0.14, 0, h, 0, licht(5, 0.4, 0.2));
}

/** Schrägseilbrücke entlang der x-Achse. `neigung` kippt die Pylone. */
export function schraegseil(b: Bau, spann: number, hoch: number, bahn: number, s: Stoff, { pylone = [-0.5, 0.5], form = "A" as "A" | "H" | "nadel", neigung = 0, seile = 14, weit = 0.48 } = {}) {
  b.quader(spann * 2.4, bahn * 0.08 + 1, 18, 0, bahn, 0, beton);
  for (let i = -6; i <= 6; i++) if (Math.abs(i) > 3) b.quader(4, bahn, 14, (i * spann * 2.4) / 13, 0, 0, beton);
  for (const p of pylone) {
    const x = p * spann;
    const kopf: Punkt = [x + neigung * hoch, hoch, 0];
    if (form === "nadel") b.balken([x, 0, 0], kopf, hoch * 0.022, s, 10);
    else for (const z of [-1, 1]) b.balken([x, 0, z * 12], form === "A" ? kopf : [x, hoch, z * 10], hoch * 0.018, s, 8);
    if (form === "H") for (const y of [0.45, 0.9]) b.quader(3, 3, 20, x, hoch * y, 0, s);
    for (let i = 1; i <= seile; i++) for (const seite of [-1, 1]) for (const z of form === "nadel" ? [0] : [-8, 8]) {
      const oben = 0.5 + (0.48 * i) / seile;
      b.balken([x + neigung * hoch * oben, hoch * oben, form === "H" ? z : z * (1 - oben)], [x + (seite * i * spann * weit) / seile, bahn + 1, z], 0.18, stahl, 3);
    }
  }
}

/** Brücke mit Fachwerkbogen über der Fahrbahn. */
export function bogenbruecke(b: Bau, spann: number, hoch: number, bahn: number, s: Stoff, unter = 0) {
  b.quader(spann * 1.9, 3, 18, 0, bahn, 0, s);
  const y = (t: number) => unter + (hoch - unter) * Math.sin(t * Math.PI) ** 0.9;
  for (const z of [-8, 8]) {
    const n = 24;
    for (let i = 0; i < n; i++) {
      const [a, c] = [i / n, (i + 1) / n];
      const x = (t: number) => (t - 0.5) * spann;
      const dick = hoch * 0.07 + 2;
      b.balken([x(a), y(a), z], [x(c), y(c), z], 1.1, s, 5);
      b.balken([x(a), y(a) + dick, z], [x(c), y(c) + dick, z], 1.1, s, 5);
      b.balken([x(a), y(a), z], [x(c), y(c) + dick, z], 0.5, s, 4);
      b.balken([x(c), y(c), z], [x(c), bahn, z], 0.35, s, 4);
    }
  }
  for (const x of [-0.72, -0.86]) for (const seite of [-1, 1]) b.quader(5, bahn, 16, x * spann * seite, 0, 0, beton);
}

/** Steinbrücke mit mehreren Bögen, in der Mitte bei 0. */
export function steinbruecke(b: Bau, boegen: number, weite: number, h: number, s: Stoff, tief = 11) {
  for (let i = 0; i < boegen; i++) b.bogenwand(weite, h, tief, (i - (boegen - 1) / 2) * weite, -3, 0, s, 1, weite * 0.8, h * 0.8);
  b.quader(boegen * weite, 1.2, tief + 1, 0, h - 3, 0, s);
}

/** Vulkan, oben mit Schnee oder dunkler Asche. */
export function vulkan(b: Bau, x: number, z: number, r: number, h: number, unten: Farbe, oben: Farbe = [0.75, 0.77, 0.8], grenze = 0.62) {
  b.berg(x, z, r, r, h, (t) => Math.max(0, 1 - t) ** 1.45 * (t < 0.045 ? 0.93 + t * 1.5 : 1), (y) => (y > h * grenze * (1 + 0.12 * Math.sin(y * 0.9)) ? oben : y > h * 0.3 ? unten : [unten[0] * 0.6, unten[1] * 0.85, unten[2] * 0.5]));
}

/** Steiler Kalkfelsen, wie in Guilin oder Phuket. */
export function karst(b: Bau, x: number, z: number, r: number, h: number, farbe: Farbe = [0.05, 0.09, 0.035], fels: Farbe = [0.2, 0.19, 0.16]) {
  const los = b.zufall();
  b.berg(x, z, r * (0.85 + los * 0.3), r, h, (t) => Math.max(0, 1 - t ** 3) ** 0.7, (y) => (Math.sin(y * 0.31 + los * 9) + Math.sin(y * 0.13 + x) > 0.75 ? fels : farbe));
}

/** Schroffe Bergkette aus mehreren Gipfeln: [x, z, Radius, Höhe]. */
export function gipfel(b: Bau, liste: [number, number, number, number][], fels: Farbe = [0.14, 0.13, 0.13], schneegrenze = Infinity) {
  for (const [x, z, r, h] of liste) b.berg(x, z, r, r * 0.8, h, (t) => Math.max(0, 1 - t) ** 1.15, (y) => (y > schneegrenze + 14 * Math.sin(y * 0.7) ? [0.74, 0.76, 0.8] : fels));
}

/** Flache Insel im Meer. */
export function insel(b: Bau, x: number, z: number, rx: number, rz: number, h: number, farbe: Farbe = gruen, strand: Farbe = [0.5, 0.42, 0.29]) {
  return b.berg(x, z, rx, rz, h + 2, (t) => (t < 0.72 ? 1 : Math.max(0, 1 - ((t - 0.72) / 0.28) ** 1.3)) - 0.4 / (h + 2), (y) => (y < 2.6 ? strand : farbe));
}

/** Boot auf dem Wasser. Der Bug zeigt nach rechts. */
export function boot(b: Bau, x: number, z: number, art: "segel" | "dau" | "gondel" | "faehre" | "dschunke" | "einbaum" | "dampfer" | "fischer", farbe: Farbe = [0.5, 0.48, 0.44], mass = 1, dreh = 0) {
  b.bei(x, z, () => {
    const rumpf = (lang: number, hoch: number, breit: number, s: Stoff, bug = 1.35) =>
      b.fuege(b.scheibe([[-0.5, hoch], [-0.42, -0.5], [0.36, -0.5], [0.52, hoch * bug], [0.4, hoch]].map(([px, py]): [number, number] => [px * lang, py]), breit), s);
    const eigen: Stoff = { farbe, art: "matt" };
    if (art === "segel") {
      rumpf(13, 1.3, 3, matt(0.6, 0.6, 0.58));
      b.balken([0, 1, 0], [0, 17, 0], 0.13, stahl);
      platte(b, [[-0.4, 2.5], [-5.5, 2.5], [-0.4, 16.5]], 0.1, 0, 0, 0, eigen);
      platte(b, [[0.4, 2], [6, 1.8], [0.3, 13.5]], 0.1, 0, 0, 0, eigen);
    } else if (art === "dau") {
      rumpf(17, 2, 4, holz, 1.9);
      b.balken([1, 1, 0], [2, 11, 0], 0.18, holz);
      b.balken([7, 4, 0], [-6, 19, 0], 0.14, holz);
      platte(b, [[7, 4], [-6, 19], [-6.5, 4]], 0.12, 0, 0, 0, eigen);
    } else if (art === "gondel") {
      kurve(b, (t) => [(t - 0.5) * 12, 0.35 + 2.4 * Math.abs(t * 2 - 1) ** 4, 0], 16, 0.45, matt(0.012, 0.012, 0.014));
      b.zylinder(0.28, 0.22, 1.5, -3.8, 0.6, 0, matt(0.6, 0.58, 0.55), 8);
      b.kugel(0.24, -3.8, 2.4, 0, matt(0.4, 0.24, 0.16));
      b.balken([-3.4, 2, 0], [-1.6, -0.6, 1.6], 0.05, holz);
    } else if (art === "dschunke") {
      rumpf(20, 2.4, 5.5, holz, 1.5);
      b.quader(5, 2.6, 4.5, -6.5, 2.2, 0, holz);
      for (const [mx, h] of [[-3.5, 15], [3.5, 18], [8, 11]]) {
        b.balken([mx, 1, 0], [mx, h + 1, 0], 0.18, holz);
        platte(b, [[-3, 0], [2.4, 0], [2.8, h * 0.6], [0.8, h * 0.85], [-3.6, h * 0.5]], 0.14, mx, 2.6, 0, eigen);
      }
    } else if (art === "einbaum") {
      kurve(b, (t) => [(t - 0.5) * 11, 0.25 + 1.3 * Math.abs(t * 2 - 1) ** 3, 0], 12, 0.5, eigen);
      b.zylinder(0.3, 0.24, 1.6, -2.6, 0.5, 0, matt(0.5, 0.2, 0.08), 8);
      b.kugel(0.25, -2.6, 2.4, 0, matt(0.05, 0.03, 0.025));
      b.balken([-2.2, 3.6, 0], [-3.4, -0.6, 1], 0.05, holz);
    } else if (art === "fischer") {
      rumpf(11, 1.6, 3.4, eigen, 1.7);
      b.quader(3, 2.6, 2.6, -2.4, 1.4, 0, matt(0.6, 0.6, 0.57));
      b.balken([1.5, 1, 0], [1.5, 7, 0], 0.1, holz);
      b.balken([1.5, 3, 0], [-3.5, 6.5, 0], 0.07, holz);
    } else if (art === "faehre") {
      rumpf(38, 3.4, 9, eigen, 1.1);
      b.quader(29, 3, 8, -1, 3.3, 0, strahler(0.6, 0.59, 0.55));
      b.quader(22, 2.6, 7, -2, 6.3, 0, strahler(0.6, 0.59, 0.55));
      b.quader(30, 1, 8.2, -1, 4.4, 0, licht(0.55, 0.45, 0.25));
      b.zylinder(1.2, 1, 4.6, -4, 8.9, 0, eigen, 12);
    } else {
      rumpf(46, 2, 10, putz, 1);
      for (const y of [2, 5.4, 8.8]) {
        b.quader(38 - y, 0.4, 10, -1, y + 2.9, 0, putz);
        for (let i = 0; i < 13; i++) for (const s of [-4.8, 4.8]) b.quader(0.2, 3, 0.2, -18 + y / 2 + i * (34 - y) / 12, y, s, putz);
        b.quader(31 - y, 2.8, 7, -1, y, 0, { farbe: [0.45, 0.38, 0.27], art: "fenster" });
      }
      for (const s of [-1, 1]) b.zylinder(0.8, 0.9, 12, 13, 8, s * 2.4, matt(0.03, 0.03, 0.03), 12);
      // Schaufelrad: zwei Reifen, dazwischen die Bretter
      const radrot = strahler(0.36, 0.06, 0.04);
      for (const z of [-3.6, 3.6]) kurve(b, (t) => [-23 + Math.cos(t * 6.283) * 4.4, 3.4 + Math.sin(t * 6.283) * 4.4, z], 20, 0.28, radrot, 5);
      for (let i = 0; i < 12; i++) {
        const w = i * 0.5236;
        b.teil(0, 0, 0, () => b.balken([-23 + Math.cos(w) * 4.2, 3.4 + Math.sin(w) * 4.2, -3.6], [-23 + Math.cos(w) * 4.2, 3.4 + Math.sin(w) * 4.2, 3.6], 0.5, radrot, 4));
        for (const z of [-3.6, 3.6]) b.balken([-23, 3.4, z], [-23 + Math.cos(w) * 4.4, 3.4 + Math.sin(w) * 4.4, z], 0.12, radrot, 4);
      }
    }
  }, { mass, dreh, ...(b.grund === "land" || b.grund === "platz" ? {} : { y: 0 }) });
}

/** Mauer mit Zinnen zwischen zwei Punkten. */
export function mauer(b: Bau, [x0, z0]: [number, number], [x1, z1]: [number, number], h: number, s: Stoff, { dick = 4, zinne = 2.2, y0 = 0, y1 = y0 }: { dick?: number; zinne?: number; y0?: number; y1?: number } = {}) {
  const lang = Math.hypot(x1 - x0, z1 - z0);
  const n = zinne > 0 ? Math.max(1, Math.round(lang / (zinne * 2))) : 0;
  b.teil((x0 + x1) / 2, 0, (z0 + z1) / 2, () => {
    b.fuege(b.scheibe([[-lang / 2, y0], [lang / 2, y1], [lang / 2, y1 + h], [-lang / 2, y0 + h]], dick), s);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      b.quader(zinne, zinne, dick * 0.35, (t - 0.5) * lang, y0 + (y1 - y0) * t + h - 0.3, dick * 0.33, s);
    }
  }, -Math.atan2(z1 - z0, x1 - x0));
}

/** Runder oder eckiger Wehrturm mit Zinnen. */
export function wehrturm(b: Bau, x: number, z: number, r: number, h: number, s: Stoff, { rund = true, dach, dachhoehe = r * 2.2 }: { rund?: boolean; dach?: Stoff; dachhoehe?: number } = {}) {
  if (rund) b.zylinder(r * 1.06, r, h, x, 0, z, s, 24);
  else b.quader(r * 2, h, r * 2, x, 0, z, s);
  if (rund) b.zylinder(r * 1.15, r * 1.15, h * 0.07, x, h * 0.93, z, s, 24);
  else b.quader(r * 2.25, h * 0.07, r * 2.25, x, h * 0.93, z, s);
  if (dach) return rund ? b.zylinder(r * 1.25, 0.1, dachhoehe, x, h, z, dach, 20) : b.pyramide(r * 2.5, dachhoehe, r * 2.5, x, h, z, dach);
  for (let i = 0; i < 12; i++) {
    const w = (i / 12) * Math.PI * 2;
    const q = rund ? 1 : 1 / Math.max(Math.abs(Math.cos(w)), Math.abs(Math.sin(w)));
    b.quader(r * 0.3, r * 0.32, r * 0.3, x + Math.cos(w) * r * q * 1.05, h, z + Math.sin(w) * r * q * 1.05, s);
  }
}

/** Runde Hütte mit Strohdach. */
export function huette(b: Bau, x: number, z: number, r: number, wand: Stoff = matt(0.32, 0.19, 0.11), spitz = 1.1) {
  b.bei(x, z, () => {
    b.zylinder(r, r, r * 0.9, 0, 0, 0, wand, 18);
    b.profil([[r * 1.35, r * 0.72], [r * 0.8, r * (0.9 + spitz * 0.45)], [r * 0.15, r * (0.9 + spitz)], [0, r * (0.95 + spitz)]], 0, 0, 0, stroh, 18);
    b.quader(r * 0.45, r * 0.75, 0.2, 0, 0, r, matt(0.03, 0.02, 0.015));
  });
}

/** Jurte aus Filz. */
export function jurte(b: Bau, x: number, z: number, r: number) {
  b.bei(x, z, () => {
    b.profil([[r, 0], [r, r * 0.55], [r * 0.24, r * 1.02], [0, r * 1.05]], 0, 0, 0, strahler(0.62, 0.6, 0.54), 24);
    for (const y of [0.12, 0.45]) b.zylinder(r * 1.012, r * 1.012, r * 0.05, 0, r * y, 0, matt(0.35, 0.09, 0.05), 24);
    b.quader(r * 0.42, r * 0.55, 0.3, 0, 0, r, strahler(0.5, 0.17, 0.04));
    b.zylinder(r * 0.06, r * 0.06, r * 0.5, r * 0.15, r, 0, matt(0.05, 0.05, 0.05), 8);
  });
}

/** Leuchtturm mit farbigen Ringen. */
export function leuchtturm(b: Bau, h: number, r: number, farben: Stoff[]) {
  farben.forEach((s, i) => {
    const [u, o] = [i, i + 1].map((k) => r * (1 - 0.38 * (k / farben.length)));
    b.zylinder(u, o, (h * 0.8) / farben.length, 0, (i * h * 0.8) / farben.length, 0, s, 24);
  });
  b.zylinder(r * 0.85, r * 0.85, h * 0.025, 0, h * 0.8, 0, matt(0.05, 0.05, 0.05), 24);
  b.zylinder(r * 0.42, r * 0.42, h * 0.1, 0, h * 0.82, 0, licht(2.4, 2, 1.2), 14);
  b.profil([[r * 0.55, 0], [r * 0.4, h * 0.05], [0, h * 0.09]], 0, h * 0.92, 0, matt(0.25, 0.05, 0.03), 20);
}

/** Obelisk oder Nadel. */
export function obelisk(b: Bau, h: number, w: number, s: Stoff) {
  b.quader(w * 1.7, w * 0.8, w * 1.7, 0, 0, 0, s);
  b.pyramide(w, h * 0.9, w, 0, w * 0.8, 0, s, 0.62);
  b.pyramide(w * 0.62, h * 0.1, w * 0.62, 0, w * 0.8 + h * 0.9, 0, s);
}

/** Stufenpyramide mit Treppe an der Vorderseite. */
export function stufenpyramide(b: Bau, breit: number, h: number, stufen: number, s: Stoff, oben = 0.28, treppe = true) {
  for (let i = 0; i < stufen; i++) {
    const w = breit * (1 - (1 - oben) * (i / stufen));
    b.pyramide(w, h / stufen, w, 0, (i * h) / stufen, 0, s, 0.965);
  }
  if (treppe) b.fuege(b.scheibe([[0, 0], [breit * 0.56, 0], [breit * oben * 0.5, h + 0.5], [0, h + 0.5]], breit * 0.17).rotateY(-Math.PI / 2), s);
}

/** Langer Palast mit Mittelbau, Fensterreihen und Gesimsen. */
export function palast(b: Bau, breit: number, h: number, tief: number, wand: Farbe, dach: Stoff | null, { mitte = 0.22, hoeher = 1.25, saeulenzahl = 6, ecken = true } = {}) {
  const s: Stoff = { farbe: wand, art: "fenster" };
  const zier: Stoff = { farbe: wand.map((f) => Math.min(0.75, f * 1.3)) as Farbe, art: "strahler" };
  b.quader(breit, h, tief, 0, 0, 0, s);
  for (const y of [0.32, 0.97]) b.quader(breit + 1.2, h * 0.035, tief + 1.2, 0, h * y, 0, zier);
  if (dach) b.pyramide(breit, h * 0.3, tief, 0, h, 0, dach, 0.88);
  const m = breit * mitte;
  b.quader(m, h * hoeher, tief + 5, 0, 0, 0, s);
  if (saeulenzahl) {
    saeulen(b, saeulenzahl, -m * 0.46, m * 0.46, h * 0.33, tief / 2 + 5, h * 0.62, m * 0.028, zier);
    b.quader(m * 1.04, h * 0.33, 5, 0, 0, tief / 2 + 4, zier);
    b.quader(m * 1.04, h * 0.08, 5, 0, h * 0.95, tief / 2 + 4, zier);
    platte(b, [[-m * 0.52, 0], [m * 0.52, 0], [0, h * 0.24]], 5, 0, h * 1.03, tief / 2 + 4, zier);
  }
  if (ecken) for (const x of [-1, 1]) {
    b.quader(breit * 0.1, h * 1.08, tief + 4, (x * breit) / 2, 0, 0, s);
    if (dach) b.pyramide(breit * 0.105, h * 0.36, tief + 4, (x * breit) / 2, h * 1.08, 0, dach, 0.3);
  }
}

/** Parlament mit großer Kuppel nach dem Vorbild von Washington. */
export function kapitol(b: Bau, breit: number, h: number, r: number, wand: Stoff, dach: Stoff = wand) {
  b.quader(breit, h, breit * 0.2, 0, 0, 0, { ...wand, art: "fenster" });
  for (const x of [-0.42, 0, 0.42]) b.teil(x * breit, 0, breit * 0.09, () => tempel(b, breit * (x ? 0.17 : 0.25), h * 0.98, breit * 0.12, x ? 6 : 8, wand));
  b.zylinder(r * 1.15, r * 1.15, h * 0.3, 0, h, 0, wand, 32);
  for (let i = 0; i < 24; i++) b.teil(0, h * 1.3, 0, () => b.zylinder(r * 0.045, r * 0.045, r * 0.62, 0, 0, r * 1.02, wand, 8), (i / 24) * Math.PI * 2);
  b.zylinder(r * 1.08, r * 1.08, r * 0.08, 0, h * 1.3 + r * 0.62, 0, wand, 32);
  b.zylinder(r * 0.88, r * 0.88, r * 0.62, 0, h * 1.3, 0, wand, 32);
  kuppel(b, r * 0.93, 0, h * 1.3 + r * 0.7, 0, r * 0.25, wand, dach, 1.05);
}

/** Schild aus geraden Strichen. Es gibt nur die Buchstaben, die gebraucht werden. */
const striche: Record<string, number[][]> = {
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], O: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 0], [0, 1, 1, 1]], L: [[0, 0, 0, 1], [0, 0, 1, 0]],
  Y: [[0, 1, 0.5, 0.5], [1, 1, 0.5, 0.5], [0.5, 0.5, 0.5, 0]], W: [[0, 1, 0.25, 0], [0.25, 0, 0.5, 0.7], [0.5, 0.7, 0.75, 0], [0.75, 0, 1, 1]],
  D: [[0, 0, 0, 1], [0, 1, 0.8, 0.8], [0.8, 0.8, 0.8, 0.2], [0.8, 0.2, 0, 0]], A: [[0, 0, 0.5, 1], [1, 0, 0.5, 1], [0.2, 0.4, 0.8, 0.4]],
  E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]], S: [[1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5], [1, 0.5, 1, 0], [1, 0, 0, 0]],
  V: [[0, 1, 0.5, 0], [0.5, 0, 1, 1]], G: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 0.45], [1, 0.45, 0.55, 0.45]],
  I: [[0.5, 0, 0.5, 1]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]],
  P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5]], R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5], [0.4, 0.5, 1, 0]],
};
export function schrift(b: Bau, text: string, h: number, x: number, y: number, z: number, s: Stoff, dicke = h * 0.09) {
  [...text].forEach((c, i) => (striche[c] ?? []).forEach(([ax, ay, bx, by]) => {
    const px = x + (i - text.length / 2) * h * 0.92;
    b.balken([px + ax * h * 0.62, y + ay * h, z], [px + bx * h * 0.62, y + by * h, z], dicke, s, 4);
  }));
}

/** Heißluftballon. */
export function ballon(b: Bau, x: number, y: number, z: number, r: number, farbe: Farbe, zweite: Farbe) {
  b.teil(x, y, z, () => {
    const umriss = [[0.12, -1.15], [0.55, -0.72], [0.93, -0.2], [1, 0.2], [0.82, 0.65], [0.45, 0.93], [0, 1.02]].map(([a, h]): [number, number] => [a * r, h * r]);
    b.profil(umriss, 0, 0, 0, { farbe: (h) => (Math.floor(h / (r * 0.34) + 9) % 2 ? farbe : zweite), art: "strahler" }, 22);
    b.quader(r * 0.24, r * 0.18, r * 0.24, 0, -r * 1.55, 0, holz);
    for (const s of [-1, 1]) b.balken([s * r * 0.11, -r * 1.4, 0], [s * r * 0.12, -r * 1.14, 0], r * 0.012, holz, 3);
  });
}

/** Alleinstehende Palme, zum Beispiel auf einer Insel. */
export function palme(b: Bau, x: number, y: number, z: number, h: number) {
  const neig = (b.zufall() - 0.5) * h * 0.35;
  b.balken([x, y, z], [x + neig, y + h * 0.9, z], h * 0.022, holz, 5);
  for (let i = 0; i < 9; i++) {
    const w = i * 0.7;
    const p = (t: number): Punkt => [x + neig + Math.cos(w) * h * 0.38 * t, y + h * (0.9 + 0.12 * Math.sin(t * 2.6) - 0.16 * t * t), z + Math.sin(w) * h * 0.38 * t];
    b.flaeche(4, 1, (u, v) => { const [px, py, pz] = p(u); const q = (v - 0.5) * h * 0.09 * Math.sin(u * 2.9 + 0.2); return [px - Math.sin(w) * q, py - Math.abs(v - 0.5) * 0.02, pz + Math.cos(w) * q]; }, matt(0.05, 0.1, 0.025));
  }
}

/** Zeile aus Häusern auf Stelzen über dem Wasser. */
export function stelzenhaus(b: Bau, x: number, z: number, breit: number, wand: Stoff, dach: Stoff = stroh, y = 0) {
  b.bei(x, z, () => {
    for (const sx of [-0.4, 0.4]) for (const sz of [-0.35, 0.35]) b.balken([sx * breit, -3, sz * breit], [sx * breit, 3, sz * breit], 0.2, holz, 5);
    b.quader(breit * 1.15, 0.4, breit, 0, 2.8, 0, holz);
    b.quader(breit * 0.85, breit * 0.38, breit * 0.7, 0, 3.2, 0, wand);
    b.pyramide(breit * 1.15, breit * 0.5, breit, 0, 3.2 + breit * 0.34, 0, dach, 0.25);
    b.quader(breit * 0.18, breit * 0.26, 0.2, 0, 3.2, breit * 0.36, licht(0.7, 0.45, 0.18));
  }, { y });
}

/** Turm mit Uhr und spitzem Dach. */
export function uhrturm(b: Bau, h: number, w: number, s: Stoff, dach: Stoff, spitze = 0.2) {
  b.quader(w * 1.25, h * 0.08, w * 1.25, 0, 0, 0, s);
  b.quader(w, h * (1 - spitze), w, 0, 0, 0, s);
  b.quader(w * 1.14, h * 0.025, w * 1.14, 0, h * (0.76 - spitze), 0, s);
  b.quader(w * 1.18, h * 0.03, w * 1.18, 0, h * (1 - spitze) - h * 0.02, 0, s);
  uhr(b, w * 0.34, 0, h * (0.89 - spitze), w / 2 + 0.1);
  b.pyramide(w * 1.18, h * spitze, w * 1.18, 0, h * (1 - spitze), 0, dach);
}

/** Verdrehter oder sich verjüngender Turm. `form` gibt je Höhe Radius und Drehung. */
export function drehturm(b: Bau, h: number, ecken: number, form: (v: number) => [radius: number, dreh: number], s: Stoff, rund = 0) {
  b.flaeche(ecken * 6, 40, (u, v) => {
    const w = -u * Math.PI * 2;
    const [r, d] = form(v);
    const seite = (((-w + Math.PI / ecken) % ((Math.PI * 2) / ecken)) - Math.PI / ecken);
    const eckig = Math.cos(Math.PI / ecken) / Math.cos(seite);
    const q = r * (eckig * (1 - rund) + rund);
    return [Math.cos(w + d) * q, v * h, Math.sin(w + d) * q];
  }, s);
  const [r, d] = form(1);
  b.teil(0, h - 0.4, 0, () => b.zylinder(r * 0.9, r * 0.9, 0.5, 0, 0, 0, matt(0.1, 0.1, 0.11), ecken), -d);
}

/** Gewölbte Schale oder Muschel über einem Bogen, für moderne Bauten. */
export function haut(b: Bau, breit: number, h: number, tief: number, s: Stoff, hinten = 0.6) {
  b.flaeche(24, 12, (u, v) => {
    const a = u * Math.PI;
    const m = 1 - (1 - hinten) * v;
    return [-Math.cos(a) * breit * 0.5 * m, Math.sin(a) * h * m, tief * (0.5 - v)];
  }, s);
}

export const glasgruen = glas(0.08, 0.16, 0.15);
export { holz, stroh };

/** Rechteck am Boden: [x von, x bis, z von, z bis]. */
export type Feld = [number, number, number, number];
const laubgruen: Farbe = [0.045, 0.09, 0.03];
const dunkelbraun = matt(0.045, 0.04, 0.035);

/** Runder Busch auf Höhe y. */
export const busch = (b: Bau, x: number, y: number, z: number, r: number, f: Farbe = laubgruen) => b.kugel(r, x, y + r * 0.6, z, matt(...f), 0.8);
export function wald(b: Bau, anzahl: number, [x0, x1, z0, z1]: Feld, y: number, r = 9, farben: Farbe[] = [laubgruen]) {
  for (let i = 0; i < anzahl; i++) busch(b, x0 + b.zufall() * (x1 - x0), y, z0 + b.zufall() * (z1 - z0), r * (0.7 + b.zufall() * 0.6), farben[i % farben.length]);
}
export function tannen(b: Bau, anzahl: number, [x0, x1, z0, z1]: Feld, y: number, h = 18) {
  for (let i = 0; i < anzahl; i++) b.zylinder(h * 0.24, 0.1, h * (0.7 + b.zufall() * 0.6), x0 + b.zufall() * (x1 - x0), y, z0 + b.zufall() * (z1 - z0), matt(0.025, 0.06, 0.03), 7);
}
export const palmen = (b: Bau, anzahl: number, [x0, x1, z0, z1]: Feld, y: number, h = 14) => { for (let i = 0; i < anzahl; i++) palme(b, x0 + b.zufall() * (x1 - x0), y, z0 + b.zufall() * (z1 - z0), h * (0.75 + b.zufall() * 0.5)); };
/** Kreis als Umriss für Scheiben. */
export const kreis = (r: number, x = 0, y = 0, n = 24): [number, number][] => Array.from({ length: n }, (_, i): [number, number] => [x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * r]);

/** Spanische Kolonialkirche: breite Front, zwei Türme mit Hauben. */
export function kolonial(b: Bau, breit: number, h: number, wand: Stoff, zier: Stoff, haube: Stoff, tief = 1.6) {
  b.quader(breit * 0.8, h * 0.85, breit * tief, 0, 0, -breit * tief * 0.5, wand);
  b.quader(breit * 0.62, h, breit * 0.12, 0, 0, 0, wand);
  platte(b, [[-breit * 0.31, 0], [breit * 0.31, 0], [breit * 0.16, h * 0.14], [0, h * 0.24], [-breit * 0.16, h * 0.14]], breit * 0.1, 0, h, 0, wand);
  for (const y of [0.42, 0.78, 1]) b.quader(breit * 0.66, h * 0.03, breit * 0.16, 0, h * y, 0, zier);
  for (const x of [-0.24, -0.1, 0.1, 0.24]) for (const y of [0, 0.45]) b.zylinder(breit * 0.016, breit * 0.014, h * 0.36, x * breit, h * y, breit * 0.075, zier, 8);
  b.fuege(b.scheibe([[-0.07, 0], [0.07, 0], [0.07, 0.2], [0, 0.29], [-0.07, 0.2]].map(([x, y]): [number, number] => [x * breit, y * h]), 0.4).translate(0, 0, breit * 0.065), holz);
  b.fuege(b.scheibe(kreis(breit * 0.05, 0, h * 0.62), 0.4).translate(0, 0, breit * 0.065), dunkelbraun);
  for (const q of [-1, 1]) {
    const x = q * breit * 0.42; const w = breit * 0.22;
    b.quader(w, h * 1.05, w, x, 0, 0, wand); b.quader(w * 1.1, h * 0.03, w * 1.1, x, h * 1.02, 0, zier);
    b.bogenwand(w * 0.9, h * 0.32, w * 0.9, x, h * 1.05, 0, wand, 1, w * 0.4, h * 0.22);
    b.quader(w * 1.05, h * 0.03, w * 1.05, x, h * 1.36, 0, zier);
    kuppel(b, w * 0.44, x, h * 1.39, 0, h * 0.04, wand, haube, 1);
  }
}
