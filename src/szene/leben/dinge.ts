import { stoffe } from "./fahrzeuge.ts";
import type { Farbe, Form } from "./form.ts";

const { matt, lack, metall, lampe, tuch, neon, blatt, glas } = stoffe;
const schwarz: Farbe = [0.018, 0.019, 0.022];
const holz: Farbe = [0.24, 0.14, 0.07];
const stein: Farbe = [0.34, 0.33, 0.31];
const eisen: Farbe = [0.03, 0.045, 0.04];
type Zufall = () => number;

export type Laternenart = "modern" | "klassisch" | "lampion" | "stein" | "fackel" | "solar";
export type Gelaender = "stein" | "eisen" | "glas" | "holz" | "mauer" | "keins";
export type Standart = "markise" | "schirm" | "zelt" | "wagen" | "tuch";

export function laterne(f: Form, art: Laternenart, zurStrasse: number) {
  const warm: Farbe = [1, 0.72, 0.38];
  if (art === "modern" || art === "solar") {
    f.mit({ stoff: metall, farbe: [0.16, 0.17, 0.18] }).stab([0, 0, 0], [0, 6.6, 0], 0.09, 0.055, 8).stab([0, 6.5, 0], [0, 6.9, zurStrasse * 1.7], 0.05, 0.04, 6);
    f.quader(0.26, 0.09, 0.75, 0, 6.92, zurStrasse * 1.95);
    f.mit({ stoff: lampe, farbe: [1, 0.86, 0.62] }).quader(0.2, 0.03, 0.62, 0, 6.86, zurStrasse * 1.95);
    if (art === "solar") f.mit({ stoff: glas, farbe: [0.02, 0.03, 0.07] }).quader(0.9, 0.05, 0.6, 0, 7.2, 0, [0.5, 0, 0]);
  } else if (art === "klassisch") {
    f.mit({ stoff: matt, farbe: eisen }).profil([[0.19, 0], [0.17, 0.3], [0.1, 0.42], [0.09, 0.95], [0.12, 1.02], [0.055, 1.12], [0.045, 3.3], [0.09, 3.4], [0.05, 3.5]], 0, 0, 0, 8);
    f.stab([-0.62, 3.2, 0], [0.62, 3.2, 0], 0.025).stab([0, 3.4, 0], [0, 3.75, 0], 0.03);
    for (const [x, y] of [[-0.62, 3.25], [0.62, 3.25], [0, 3.75]]) {
      f.mit({ stoff: lampe, farbe: warm }).profil([[0.1, 0], [0.17, 0.12], [0.17, 0.3], [0.05, 0.42]], x, y, 0, 8);
      f.mit({ stoff: matt, farbe: eisen }).profil([[0.19, 0.36], [0.03, 0.5], [0, 0.6]], x, y, 0, 8);
    }
  } else if (art === "lampion") {
    f.mit({ stoff: matt, farbe: [0.2, 0.05, 0.03] }).stab([0, 0, 0], [0, 4.4, 0], 0.09, 0.07, 8).stab([-0.95, 4.1, 0], [0.95, 4.1, 0], 0.045);
    for (const x of [-0.8, 0.8]) f.mit({ stoff: lampe, farbe: [1, 0.12, 0.04] }).kugel([0.27, 0.23, 0.27], x, 3.65, 0, 9).mit({ stoff: matt, farbe: [0.5, 0.32, 0.05] }).stab([x, 3.42, 0], [x, 3.14, 0], 0.035, 0.05, 6).quader(0.16, 0.05, 0.16, x, 3.88, 0);
  } else if (art === "stein") {
    f.mit({ stoff: matt, farbe: [0.24, 0.24, 0.22] }).profil([[0.34, 0], [0.32, 0.16], [0.14, 0.24], [0.13, 1.0], [0.3, 1.14], [0.3, 1.22]], 0, 0, 0, 8);
    f.mit({ stoff: lampe, farbe: warm }).quader(0.3, 0.32, 0.3, 0, 1.38, 0).mit({ stoff: matt, farbe: [0.24, 0.24, 0.22] }).profil([[0.5, 0], [0.42, 0.1], [0.12, 0.3], [0.05, 0.46], [0, 0.5]], 0, 1.54, 0, 6);
  } else {
    f.mit({ stoff: matt, farbe: holz }).stab([0, 0, 0], [0, 2.2, 0], 0.045).mit({ stoff: lampe, farbe: [1, 0.45, 0.1] }).profil([[0.09, 0], [0.12, 0.12], [0, 0.42]], 0, 2.2, 0, 7);
  }
}

/** Bank mit Blick nach +z. */
export function bank(f: Form, farbe: Farbe = holz) {
  f.mit({ stoff: matt, farbe });
  for (let i = 0; i < 4; i++) f.quader(1.8, 0.035, 0.1, 0, 0.46, -0.16 + i * 0.12);
  for (let i = 0; i < 3; i++) f.quader(1.8, 0.09, 0.03, 0, 0.6 + i * 0.13, -0.24 - i * 0.025);
  f.mit({ farbe: schwarz });
  for (const x of [-0.7, 0.7]) f.quader(0.05, 0.45, 0.45, x, 0.22, 0).quader(0.05, 0.5, 0.05, x, 0.68, -0.27, [0.16, 0, 0]);
}

export function gelaender(f: Form, art: Gelaender, x0: number, x1: number, z: number, y: number) {
  const n = Math.round((x1 - x0) / 2.4);
  const schritt = (x1 - x0) / n;
  if (art === "keins") return;
  if (art === "mauer") {
    f.mit({ stoff: matt, farbe: [0.4, 0.36, 0.29] }).quader(x1 - x0, 0.62, 0.5, (x0 + x1) / 2, y + 0.31, z).mit({ farbe: [0.44, 0.41, 0.35] }).quader(x1 - x0, 0.1, 0.62, (x0 + x1) / 2, y + 0.66, z);
    return;
  }
  const farbe: Farbe = art === "stein" ? [0.44, 0.41, 0.35] : art === "holz" ? [0.42, 0.36, 0.28] : art === "glas" ? [0.4, 0.41, 0.42] : eisen;
  f.mit({ stoff: art === "glas" ? metall : matt, farbe }).quader(x1 - x0, art === "stein" ? 0.15 : 0.06, art === "stein" ? 0.4 : 0.08, (x0 + x1) / 2, y + 1.02, z);
  if (art === "stein") f.quader(x1 - x0, 0.14, 0.42, (x0 + x1) / 2, y + 0.07, z);
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * schritt;
    f.mit({ stoff: art === "glas" ? metall : matt, farbe }).quader(art === "stein" ? 0.42 : 0.07, 1.05, art === "stein" ? 0.42 : 0.07, x, y + 0.52, z);
    if (i === n) break;
    if (art === "stein") for (let k = 1; k < 6; k++) f.profil([[0.05, 0], [0.09, 0.22], [0.05, 0.5], [0.08, 0.8]], x + (k * schritt) / 6, y + 0.14, z, 6);
    else if (art === "eisen") for (let k = 1; k < 9; k++) f.quader(0.02, 0.86, 0.02, x + (k * schritt) / 9, y + 0.56, z);
    else if (art === "holz") for (const h of [0.35, 0.68]) f.quader(schritt, 0.07, 0.04, x + schritt / 2, y + h, z);
    else f.mit({ stoff: glas, farbe: [0.09, 0.13, 0.14] }).quader(schritt - 0.12, 0.8, 0.02, x + schritt / 2, y + 0.52, z);
  }
}

export function kuebel(f: Form, zufall: Zufall, bluete: Farbe) {
  f.mit({ stoff: matt, farbe: stein }).profil([[0.36, 0], [0.5, 0.5], [0.54, 0.56], [0.46, 0.56], [0.44, 0.48], [0, 0.48]], 0, 0, 0, 10);
  for (let i = 0; i < 16; i++) {
    const [w, r] = [i * 2.4, 0.4 * Math.sqrt(i / 16)];
    f.mit({ stoff: blatt, farbe: i % 3 === 0 ? bluete : [0.05, 0.11, 0.03] }).kugel(0.13 + zufall() * 0.06, Math.cos(w) * r, 0.62 + zufall() * 0.16, Math.sin(w) * r, 5);
  }
}

/** Marktstand mit Blick nach +z. `ware` bestimmt, was auf dem Tisch liegt. */
export function stand(f: Form, art: Standart, farben: [Farbe, Farbe], ware: "obst" | "stoff" | "essen" | "krug" | "blumen" | "andenken" | "fisch", zufall: Zufall) {
  const breit = 2.6;
  f.mit({ stoff: matt, farbe: holz }).quader(breit, 0.08, 1.1, 0, 0.82, 0.2);
  if (art === "wagen") {
    f.mit({ stoff: lack, farbe: farben[0] }).quader(breit * 0.8, 0.7, 0.95, 0, 0.62, 0.2);
    for (const x of [-0.7, 0.7]) f.mit({ stoff: stoffe.gummi, farbe: schwarz }).reifen(0.3, 0.04, x, 0.34, 0.72);
  } else if (ware !== "krug") f.mit({ stoff: tuch, farbe: farben[1], stueck: 0 }).quader(breit, 0.72, 0.03, 0, 0.45, 0.74);
  const pfosten = (h0: number, h1: number, b = breit) => {
    f.mit({ stoff: metall, farbe: [0.3, 0.3, 0.31] });
    for (const x of [-b / 2, b / 2]) f.stab([x, 0, -0.6], [x, h0, -0.6], 0.025).stab([x, 0, 0.85], [x, h1, 0.85], 0.025);
  };
  if (art === "markise") {
    pfosten(2.55, 2.15);
    for (let i = 0; i < 8; i++) {
      const [x0, x1] = [-breit / 2 - 0.1 + (i * (breit + 0.2)) / 8, -breit / 2 - 0.1 + ((i + 1) * (breit + 0.2)) / 8];
      f.mit({ stoff: tuch, farbe: farben[i % 2] }).flaeche([x0, 2.6, -0.7], [x1, 2.6, -0.7], [x1, 2.12, 1.15], [x0, 2.12, 1.15]).flaeche([x0, 2.12, 1.15], [x1, 2.12, 1.15], [x1, 1.92, 1.16], [(x0 + x1) / 2, 1.86, 1.16], [x0, 1.92, 1.16]);
    }
  } else if (art === "schirm" || art === "wagen") f.bei(0.5, 0, -0.1, () => schirm(f, farben, 1.5, 2.15));
  else if (art === "zelt") {
    pfosten(2.05, 2.05);
    const [a, h] = [breit / 2 + 0.15, 2.05];
    const spitze: [number, number, number] = [0, 2.95, 0.12];
    const e: [number, number, number][] = [[-a, h, -0.75], [a, h, -0.75], [a, h, 1.0], [-a, h, 1.0]];
    e.forEach((p, i) => f.mit({ stoff: tuch, farbe: farben[0] }).flaeche(p, e[(i + 1) % 4], spitze).mit({ farbe: farben[1] }).flaeche(p, e[(i + 1) % 4], [e[(i + 1) % 4][0], h - 0.22, e[(i + 1) % 4][2]], [p[0], h - 0.22, p[2]]));
  } else {
    pfosten(2.3, 2.0, breit + 0.4);
    for (let i = 0; i < 4; i++) { const u = (k: number) => -breit / 2 - 0.3 + (k * (breit + 0.6)) / 4; const d = (k: number) => -0.22 * Math.sin((k / 4) * Math.PI); f.mit({ stoff: tuch, farbe: farben[0], stueck: 1 }).flaeche([u(i), 2.32 + d(i), -0.8], [u(i + 1), 2.32 + d(i + 1), -0.8], [u(i + 1), 2.0 + d(i + 1), 1.3], [u(i), 2.0 + d(i), 1.3]); f.stueck = 0; }
  }
  const obst: Farbe[] = [[0.6, 0.24, 0.02], [0.5, 0.04, 0.02], [0.5, 0.42, 0.04], [0.14, 0.26, 0.04], [0.28, 0.04, 0.14]];
  if (ware === "obst" || ware === "blumen") {
    for (let i = 0; i < 5; i++) {
      const farbe = obst[(i + Math.floor(zufall() * 2)) % 5];
      f.mit({ stoff: matt, farbe: holz }).quader(0.48, 0.12, 0.85, -1.02 + i * 0.51, 0.93, 0.22, [0.14, 0, 0]);
      for (let k = 0; k < 14; k++) f.mit({ stoff: ware === "obst" ? lack : blatt, farbe: farbe.map((c) => c * (0.8 + zufall() * 0.4)) as Farbe }).kugel(ware === "obst" ? 0.065 : 0.09, -1.16 + i * 0.51 + (k % 3) * 0.14, 1.0 + (k % 2) * 0.05 + (ware === "blumen" ? zufall() * 0.25 : 0), -0.1 + Math.floor(k / 3) * 0.15, 5);
    }
  } else if (ware === "stoff") {
    for (let i = 0; i < 9; i++) f.mit({ stoff: tuch, farbe: obst[i % 5].map((c) => c * (0.7 + zufall() * 0.5)) as Farbe }).quader(0.26, 0.1 + zufall() * 0.25, 0.7, -1.12 + i * 0.28, 0.98, 0.2);
    for (let i = 0; i < 6; i++) f.mit({ farbe: obst[(i * 2 + 1) % 5] }).quader(0.36, 0.9, 0.03, -1.05 + i * 0.42, 1.62, -0.58);
  } else if (ware === "krug") {
    for (let i = 0; i < 9; i++) f.mit({ stoff: matt, farbe: [0.36, 0.16 + zufall() * 0.06, 0.08] }).profil([[0.08, 0], [0.17, 0.16], [0.13, 0.3], [0.06, 0.36], [0.08, 0.42]], -1.1 + (i % 5) * 0.54, i < 5 ? 0.86 : 0, i < 5 ? 0.2 : 1.05, 9);
  } else if (ware === "fisch") {
    f.mit({ stoff: matt, farbe: [0.55, 0.58, 0.6] }).quader(2.4, 0.08, 0.95, 0, 0.9, 0.22, [0.1, 0, 0]);
    for (let i = 0; i < 14; i++) f.mit({ stoff: metall, farbe: [0.34, 0.38, 0.42] }).kugel([0.045, 0.035, 0.2], -1.05 + i * 0.16, 0.98, 0.2 + (i % 2) * 0.16, 6);
  } else if (ware === "essen") {
    f.mit({ stoff: metall, farbe: [0.36, 0.36, 0.37] }).quader(0.9, 0.22, 0.6, -0.6, 0.98, 0.2);
    for (let i = 0; i < 6; i++) f.mit({ stoff: matt, farbe: [0.3, 0.13, 0.04] }).kugel([0.06, 0.05, 0.13], -0.95 + i * 0.14, 1.12, 0.2, 5);
    for (let i = 0; i < 4; i++) f.mit({ stoff: matt, farbe: [0.5, 0.48, 0.42] }).profil([[0.08, 0], [0.12, 0.1]], 0.2 + i * 0.27, 0.87, 0.3, 8);
  } else for (let i = 0; i < 18; i++) f.mit({ stoff: lack, farbe: obst[Math.floor(zufall() * 5)] }).quader(0.1 + zufall() * 0.08, 0.12 + zufall() * 0.22, 0.1, -1.1 + (i % 9) * 0.27, 0.98, i < 9 ? 0 : 0.38);
  f.mit({ stoff: lampe, farbe: [1, 0.72, 0.36] }).kugel(0.075, 0, 1.95, 0.3, 6);
}

export function schirm(f: Form, farben: [Farbe, Farbe], r: number, h: number) {
  f.mit({ stoff: matt, farbe: [0.42, 0.4, 0.36] }).stab([0, 0, 0], [0, h + 0.3, 0], 0.025);
  const eck = (i: number): [number, number, number] => [Math.cos((i / 8) * 6.283) * r, h - 0.12, Math.sin((i / 8) * 6.283) * r];
  for (let i = 0; i < 8; i++) f.mit({ stoff: tuch, farbe: farben[i % 2] }).flaeche([0, h + 0.3, 0], eck(i), eck(i + 1));
}

/** Kleiner runder Tisch mit zwei Stühlen links und rechts. */
export function tisch(f: Form, farbe: Farbe) {
  f.mit({ stoff: matt, farbe: [0.44, 0.42, 0.38] }).profil([[0.36, 0.72], [0.36, 0.75], [0, 0.75]], 0, 0, 0, 12).mit({ farbe: schwarz }).stab([0, 0, 0], [0, 0.72, 0], 0.03).profil([[0.22, 0], [0.03, 0.05]], 0, 0, 0, 8);
  for (const s of [-1, 1]) {
    f.mit({ stoff: matt, farbe }).quader(0.42, 0.04, 0.42, s * 0.72, 0.45, 0).quader(0.04, 0.4, 0.42, s * 0.93, 0.72, 0);
    for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) f.stab([s * 0.72 + x, 0, z], [s * 0.72 + x, 0.45, z], 0.015, 0.015, 4);
  }
  f.mit({ stoff: matt, farbe: [0.55, 0.54, 0.5] }).profil([[0.035, 0.75], [0.045, 0.84]], 0.14, 0, 0.06, 7).profil([[0.035, 0.75], [0.045, 0.84]], -0.12, 0, -0.08, 7);
}

export function liege(f: Form, farbe: Farbe) {
  f.mit({ stoff: matt, farbe: [0.46, 0.4, 0.3] }).quader(0.66, 0.05, 1.3, 0, 0.32, 0.25).quader(0.66, 0.05, 0.75, 0, 0.5, -0.68, [0.55, 0, 0]);
  f.mit({ stoff: tuch, farbe }).quader(0.6, 0.06, 1.28, 0, 0.36, 0.25).quader(0.6, 0.06, 0.72, 0, 0.55, -0.67, [0.55, 0, 0]);
  f.mit({ stoff: matt, farbe: holz });
  for (const x of [-0.28, 0.28]) for (const z of [-0.4, 0.8]) f.stab([x, 0, z], [x, 0.32, z], 0.02);
}

export function ampel(f: Form, seite: number) {
  f.mit({ stoff: metall, farbe: [0.14, 0.15, 0.15] }).stab([0, 0, 0], [0, 4.4, 0], 0.07, 0.06, 8).stab([0, 4.3, 0], [0, 4.5, seite * 3.4], 0.05);
  for (const [y, z] of [[2.7, 0.0], [4.1, seite * 3.4]]) f.mit({ stoff: matt, farbe: schwarz }).quader(0.24, 0.8, 0.28, 0.16, y, z);
}

export function haltestelle(f: Form, farbe: Farbe) {
  f.mit({ stoff: metall, farbe: [0.24, 0.25, 0.26] });
  for (const x of [-1.9, 1.9]) f.quader(0.08, 2.5, 0.08, x, 1.25, -0.6);
  f.mit({ stoff: lack, farbe }).quader(4.3, 0.12, 1.6, 0, 2.55, 0);
  f.mit({ stoff: glas, farbe: [0.05, 0.07, 0.08] }).quader(3.8, 1.9, 0.03, 0, 1.35, -0.62).mit({ stoff: neon, farbe: [0.55, 0.6, 0.62] }).quader(0.06, 1.6, 1.0, 2.02, 1.3, 0.05);
  f.mit({ stoff: matt, farbe: holz }).quader(2.6, 0.06, 0.36, -0.3, 0.46, -0.35).mit({ stoff: lack, farbe }).stab([2.9, 0, 0.5], [2.9, 2.6, 0.5], 0.04).quader(0.06, 0.5, 0.5, 2.9, 2.6, 0.5);
}

export function fahne(f: Form, farben: Farbe[], hoch: number, senkrecht: boolean) {
  f.mit({ stoff: metall, farbe: [0.5, 0.5, 0.51] }).stab([0, 0, 0], [0, hoch, 0], 0.05, 0.035, 7).kugel(0.08, 0, hoch, 0, 6);
  const [b, h] = [hoch * 0.26, hoch * 0.165];
  farben.forEach((farbe, i) => {
    f.mit({ stoff: tuch, farbe, stueck: 1.4 });
    for (let k = 0; k < 5; k++) {
      const [x0, x1] = [0.05 + (k * b) / 5, 0.05 + ((k + 1) * b) / 5];
      const n = farben.length;
      if (senkrecht) f.flaeche([0.05 + ((i + k / 5) * b) / n, hoch - 0.1 - h, 0], [0.05 + ((i + (k + 1) / 5) * b) / n, hoch - 0.1 - h, 0], [0.05 + ((i + (k + 1) / 5) * b) / n, hoch - 0.1, 0], [0.05 + ((i + k / 5) * b) / n, hoch - 0.1, 0]);
      else f.flaeche([x0, hoch - 0.1 - ((i + 1) * h) / n, 0], [x1, hoch - 0.1 - ((i + 1) * h) / n, 0], [x1, hoch - 0.1 - (i * h) / n, 0], [x0, hoch - 0.1 - (i * h) / n, 0]);
    }
  });
  f.stueck = 0;
}

/** Schnur mit bunten Wimpeln oder Lampions zwischen zwei Punkten. */
export function girlande(f: Form, a: [number, number, number], b: [number, number, number], art: "wimpel" | "lichter" | "gebet", zufall: Zufall) {
  const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.55);
  const p = (i: number): [number, number, number] => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * n * 0.05, a[2] + (b[2] - a[2]) * t]; };
  const bunt: Farbe[] = art === "gebet" ? [[0.03, 0.12, 0.42], [0.55, 0.54, 0.5], [0.5, 0.04, 0.03], [0.05, 0.28, 0.08], [0.58, 0.42, 0.03]] : [[0.55, 0.05, 0.04], [0.58, 0.4, 0.03], [0.04, 0.26, 0.42], [0.1, 0.32, 0.1], [0.5, 0.1, 0.3]];
  for (let i = 0; i < n; i++) {
    const [q, r] = [p(i), p(i + 1)];
    f.mit({ stoff: matt, farbe: schwarz }).stab(q, r, 0.008, 0.008, 3);
    if (art === "lichter") f.mit({ stoff: lampe, farbe: [1, 0.7, 0.3] }).kugel(0.05, q[0], q[1] - 0.08, q[2], 5);
    else if (art === "gebet") f.mit({ stoff: tuch, farbe: bunt[i % 5], stueck: 0.6 }).flaeche(q, r, [r[0], r[1] - 0.42, r[2]], [q[0], q[1] - 0.42, q[2]]);
    else f.mit({ stoff: tuch, farbe: bunt[Math.floor(zufall() * 5)], stueck: 0.6 }).flaeche(q, r, [(q[0] + r[0]) / 2, q[1] - 0.45, (q[2] + r[2]) / 2]);
    f.stueck = 0;
  }
}

export function strandkorb(f: Form, farbe: Farbe) {
  f.mit({ stoff: matt, farbe: [0.5, 0.47, 0.4] }).quader(1.15, 0.45, 0.8, 0, 0.25, 0).quader(0.06, 1.2, 0.8, -0.56, 0.9, -0.05).quader(0.06, 1.2, 0.8, 0.56, 0.9, -0.05).quader(1.15, 1.2, 0.07, 0, 0.95, -0.4, [0.14, 0, 0]).quader(1.2, 0.06, 0.95, 0, 1.56, -0.08);
  f.mit({ stoff: tuch, farbe }).quader(1.0, 0.1, 0.62, 0, 0.52, 0.02).quader(1.0, 0.8, 0.06, 0, 0.98, -0.32, [0.14, 0, 0]).quader(1.2, 0.25, 0.03, 0, 1.45, 0.42);
}

export function turm(f: Form) {
  f.mit({ stoff: matt, farbe: [0.5, 0.48, 0.44] });
  for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) f.stab([x * 1.3, 0, z * 1.3], [x, 2.2, z], 0.05);
  f.quader(2.2, 0.1, 2.2, 0, 2.2, 0).mit({ farbe: [0.55, 0.08, 0.04] }).quader(1.7, 1.3, 1.5, 0, 2.9, -0.2).mit({ farbe: [0.55, 0.54, 0.5] }).quader(2.3, 0.1, 2.3, 0, 3.65, -0.1).mit({ stoff: glas, farbe: [0.04, 0.05, 0.06] }).quader(1.4, 0.6, 0.04, 0, 3.05, 0.58);
  f.mit({ stoff: matt, farbe: holz });
  for (let i = 0; i < 6; i++) f.quader(0.7, 0.05, 0.2, 0, 0.3 + i * 0.35, 1.9 - i * 0.17);
}

export function telefonzelle(f: Form) {
  const rot: Farbe = [0.5, 0.02, 0.015];
  f.mit({ stoff: lack, farbe: rot }).quader(0.9, 0.2, 0.9, 0, 0.1, 0).quader(0.95, 0.35, 0.95, 0, 2.3, 0).kugel([0.46, 0.14, 0.46], 0, 2.46, 0, 10);
  for (const x of [-0.41, 0.41]) for (const z of [-0.41, 0.41]) f.quader(0.09, 2.1, 0.09, x, 1.15, z);
  f.mit({ stoff: glas, farbe: [0.06, 0.07, 0.07] }).quader(0.78, 1.95, 0.78, 0, 1.18, 0).mit({ stoff: lack, farbe: rot });
  for (let i = 1; i < 7; i++) f.quader(0.84, 0.025, 0.84, 0, 0.22 + i * 0.28, 0);
  f.mit({ stoff: neon, farbe: [0.7, 0.66, 0.5] }).quader(0.7, 0.14, 0.97, 0, 2.32, 0);
}

export function briefkasten(f: Form, farbe: Farbe) {
  f.mit({ stoff: lack, farbe }).profil([[0.24, 0], [0.22, 0.08], [0.2, 0.1], [0.2, 1.25], [0.25, 1.3], [0.22, 1.42], [0, 1.5]], 0, 0, 0, 12).mit({ stoff: matt, farbe: schwarz }).quader(0.24, 0.05, 0.05, 0, 1.15, 0.19);
}
export function hydrant(f: Form) {
  f.mit({ stoff: lack, farbe: [0.5, 0.05, 0.02] }).profil([[0.16, 0], [0.13, 0.06], [0.12, 0.55], [0.15, 0.6], [0.11, 0.72], [0, 0.8]], 0, 0, 0, 9).stab([-0.2, 0.45, 0], [0.2, 0.45, 0], 0.06, 0.06, 7, true);
}
export function teppiche(f: Form, zufall: Zufall) {
  for (let i = 0; i < 4; i++) {
    const farbe: Farbe = [0.3 + zufall() * 0.15, 0.03 + zufall() * 0.05, 0.03 + zufall() * 0.06];
    f.mit({ stoff: matt, farbe }).quader(1.4, 0.03, 2.1, i * 1.65, 0.02 + i * 0.002, 0, [0, (zufall() - 0.5) * 0.2, 0]).mit({ farbe: [0.5, 0.36, 0.16] }).quader(1.0, 0.032, 1.6, i * 1.65, 0.022 + i * 0.002, 0).mit({ farbe: [0.05, 0.1, 0.2] }).quader(0.6, 0.034, 1.0, i * 1.65, 0.024 + i * 0.002, 0);
  }
}
export function feuerstelle(f: Form) {
  for (let i = 0; i < 9; i++) f.mit({ stoff: matt, farbe: [0.12, 0.115, 0.11] }).kugel([0.16, 0.12, 0.16], Math.cos(i * 0.698) * 0.6, 0.06, Math.sin(i * 0.698) * 0.6, 6);
  f.mit({ farbe: holz }).stab([-0.4, 0.06, 0], [0.3, 0.34, 0.1], 0.05).stab([0.4, 0.06, 0.1], [-0.2, 0.36, -0.1], 0.05).mit({ stoff: neon, farbe: [2.2, 0.7, 0.1] }).profil([[0.18, 0.08], [0.2, 0.2], [0.08, 0.5], [0, 0.72]], 0, 0, 0, 7);
}
export function zelt(f: Form, farbe: Farbe) {
  const e: [number, number, number][] = [[-1.2, 0, -1], [1.2, 0, -1], [1.2, 0, 1], [-1.2, 0, 1]];
  f.mit({ stoff: tuch, farbe }).flaeche(e[0], e[3], [0, 1.4, 0.6], [0, 1.4, -0.6]).flaeche(e[1], e[2], [0, 1.4, 0.6], [0, 1.4, -0.6]).flaeche(e[0], e[1], [0, 1.4, -0.6]);
}
