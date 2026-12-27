/** Städte in Europa. Die ersten Weltstädte stehen in `welt.ts`, die deutschen in `deutschland.ts`. */
import {
  beton, dachrot, dunkelstein, fenster, glas, glasblau, gold, haengebruecke, kirche, kupfer, kuppel, licht, marmor, matt, putz, rot,
  saeulen, sandstein, schiefer, stahl, stein, strahler, ziegel, type Bau, type Farbe,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";
import {
  bogenbruecke, boot, drehturm, funkturm, gipfel, haut, holz, huegel, insel, kurve, leuchtturm, mauer, minarett, obelisk, palast, platte,
  reiter, schraegseil, statue, steinbruecke, triumphbogen, uhr, uhrturm, vulkan, wehrturm, zwiebel, type Punkt, kreis,
} from "./teile.ts";

const weiss = strahler(0.7, 0.69, 0.65);

export const europa: Record<string, Bauplan> = {
  Düsseldorf: {
    bild: "Rheinturm und Gehry-Bauten",
    wasser: "braun",
    baum: "laub",
    baue(b) {
      b.bei(150, -480, () => funkturm(b, 234, 7, { y: 0.71, r: 17, form: "kelch" }), { mass: 0.95 });
      for (const [x, s, f] of [[25, weiss, 0], [60, stahl, 1], [95, ziegel, 2]] as const) b.bei(x, -455, () => {
        for (let i = 0; i < 4; i++) drehturmSchief(b, i * 8 - 12, 26 + ((i * 7 + f * 5) % 17), s);
      });
      b.bei(-60, -500, () => schraegseil(b, 260, 95, 16, weiss, { pylone: [0.2], form: "nadel" }), { y: 0 });
      b.stadt("hell", 200, [14, 30], [[0, 190, -560, -400]]);
    },
  },
  Essen: {
    bild: "Zeche Zollverein",
    grund: "land",
    baum: "birke",
    boden: "steppe",
    baue(b) {
      const rost = strahler(0.34, 0.1, 0.055);
      b.bei(48, -175, () => { // Doppelbock
        for (const z of [-5, 5]) {
          for (const s of [-1, 1]) { b.balken([s * 24, 0, z], [s * 5, 50, z], 0.9, rost, 4); b.balken([s * 7, 0, z], [s * 5, 50, z], 0.8, rost, 4); }
          for (let i = 1; i < 6; i++) b.balken([-24 + i * 3.4, i * 9, z], [24 - i * 3.4, i * 9, z], 0.5, rost, 4);
        }
        for (const y of [44, 53]) for (const x of [-6, 6]) kurve(b, (t) => [x + Math.cos(t * 6.283) * 4.5, y, Math.sin(t * 6.283) * 0.1 + Math.sin(t * 6.283) * 4.5], 18, 0.4, rost);
        b.quader(20, 1.5, 13, 0, 49, 0, rost); b.quader(16, 3, 0.6, 0, 44, 6, rost);
      }, { mass: 1.1 });
      for (const [x, w, h] of [[-30, 50, 26], [18, 30, 34], [98, 46, 24]]) b.bei(x, -215, () => { b.quader(w, h, 26, 0, 0, 0, { farbe: [0.25, 0.1, 0.065], art: "fenster" }); b.quader(w + 1, 1, 27, 0, h, 0, matt(0.08, 0.08, 0.08)); });
      b.stadt("ziegelrot", 170, [9, 18]);
    },
  },
  Heidelberg: {
    bild: "Schloss und Alte Brücke",
    baum: "laub",
    baue(b) {
      b.berg(180, -780, 620, 300, 230, huegel, () => [0.05, 0.085, 0.03]);
      b.bei(150, -585, () => {
        const rotstein = strahler(0.36, 0.15, 0.1);
        b.quader(90, 26, 24, 0, 0, 0, { ...rotstein, art: "fenster" }); b.quader(34, 34, 26, -26, 0, 4, { ...rotstein, art: "fenster" });
        for (const x of [-34, -18]) platte(b, [[-8, 0], [8, 0], [5, 6], [0, 11], [-5, 6]], 2, x, 34, 17, rotstein);
        for (const [x, h] of [[-52, 34], [48, 30], [16, 38]]) { b.zylinder(8, 7.5, h, x, 0, 8, rotstein, 12); }
        b.profil([[8.5, 0], [6, 7], [2, 10], [2, 14], [0, 18]], 16, 38, 8, schiefer, 12);
      }, { y: 92 });
      b.bei(40, -345, () => { steinbruecke(b, 9, 30, 12, strahler(0.32, 0.16, 0.12)); for (const s of [-1, 1]) { b.zylinder(4, 4, 22, -128 + s * 6, 6, 6, weiss, 14); b.profil([[4.4, 0], [4.6, 3], [1.4, 7], [1.4, 9], [0, 13]], -128 + s * 6, 28, 6, schiefer, 14); } }, { y: 0 });
      b.bei(95, -470, () => kirche(b, { turm: 70, tuerme: 1, breite: 11, schiff: [46, 26], helm: "haube", helmhoehe: 30, wand: strahler(0.33, 0.16, 0.12) }));
      b.stadt("altstadt", 230, [10, 17], [[-3000, 3000, -3000, -560]]);
    },
  },
  Lübeck: {
    bild: "Holstentor",
    grund: "platz",
    pflaster: [0.13, 0.14, 0.1],
    baum: "laub",
    baue(b) {
      b.bei(44, -150, () => {
        for (const s of [-1, 1]) {
          b.zylinder(9, 9, 27, s * 13, 0, 0, ziegel, 28);
          for (const y of [7, 14, 21]) for (let i = 0; i < 9; i++) { const w = 0.25 + i * 0.33; b.quader(1.7, 4.2, 0.6, s * 13 + Math.cos(w) * 8.9, y, Math.sin(w) * 8.9, matt(0.03, 0.025, 0.02)); }
          for (const y of [6, 13, 20]) b.zylinder(9.25, 9.25, 0.6, s * 13, y, 0, strahler(0.4, 0.3, 0.2), 28);
          b.zylinder(10.4, 0.2, 19, s * 13, 27, 0, schiefer, 28);
        }
        b.bogenwand(16, 27, 14, 0, 0, -1, ziegel, 1, 6, 8);
        for (const [i, h] of [[-1, 7], [0, 10], [1, 7]]) b.quader(4.6, h, 2, i * 5, 27, 5, ziegel);
        b.dach(17, 7, 12, 0, 27, -2, dachrot, true);
      }, { mass: 1.25, dreh: -0.12 });
      for (const [x, z] of [[120, -330], [-20, -380]]) b.bei(x, z, () => kirche(b, { turm: 124, tuerme: 2, breite: 13, schiff: [80, 38], helm: "spitz", helmhoehe: 58, wand: ziegel, haube: kupfer, dach: kupfer }));
      b.stadt("ziegelrot", 160, [12, 18]);
    },
  },
  Potsdam: {
    bild: "Schloss Sanssouci mit Weinbergterrassen",
    grund: "land",
    boden: "saftig",
    baum: "laub",
    baue(b) {
      b.bei(48, -190, () => {
        for (let i = 0; i < 6; i++) { b.quader(118 - i * 3, 3.2, 14, 0, i * 3, 34 - i * 10, matt(0.33, 0.29, 0.22)); for (let k = 0; k < 13; k++) if (Math.abs(k - 6) > 1) { b.quader(5.5, 2.4, 0.5, -52 + k * 8.7, i * 3 + 0.3, 41.2 - i * 10, matt(0.04, 0.09, 0.03)); b.zylinder(0.9, 0.1, 3.6, -52 + k * 8.7 + 4, i * 3 + 3.2, 38 - i * 10, matt(0.025, 0.06, 0.02), 8); } }
        for (let i = 0; i < 18; i++) b.quader(13, 1.05, 3.6, 0, i, 42.5 - i * 3.3, marmor);
        const gelb = { farbe: [0.62, 0.44, 0.16] as [number, number, number], art: "fenster" as const };
        b.quader(97, 10, 14, 0, 18, -26, gelb); b.quader(99, 1, 15, 0, 28, -26, putz); b.zylinder(9, 9, 11, 0, 18, -20, gelb, 28); kuppel(b, 9, 0, 29, -20, 1, putz, kupfer, 0.75);
        for (const x of [-47, 47]) { b.zylinder(5, 5, 10, x, 18, -24, gelb, 20); b.profil([[5.4, 0], [4, 3], [0, 4.4]], x, 28, -24, kupfer, 20); }
      });
      b.bei(48, -118, () => { b.zylinder(17, 17, 0.8, 0, 0, 0, marmor, 40); b.zylinder(16, 16, 0.9, 0, 0, 0, glasblau, 40); b.zylinder(0.25, 0.7, 13, 0, 0.5, 0, licht(0.5, 0.55, 0.6), 8); });
    },
  },
  Trier: {
    bild: "Porta Nigra",
    grund: "platz",
    baum: "laub",
    pflaster: [0.24, 0.2, 0.17],
    baue(b) {
      const s = strahler(0.13, 0.115, 0.1);
      b.bei(42, -140, () => {
        b.bogenwand(18, 9, 16, 0, 0, 0, s, 2, 5, 7.5);
        for (const [y, h] of [[9, 8], [17, 7]]) b.bogenwand(18, h, 15, 0, y, 0, s, 4, 2.4, h * 0.72);
        for (const [x, e] of [[-14, 4], [14, 3]]) for (let i = 0; i < e; i++) {
          b.zylinder(7, 7, i ? 7.4 : 9, x, i ? 1.6 + i * 7.4 : 0, 2, s, 24); b.quader(13, i ? 7.4 : 9, 14, x, i ? 1.6 + i * 7.4 : 0, -4, s);
          b.zylinder(7.5, 7.5, 0.8, x, 8.2 + i * 7.4, 2, s, 24);
          if (i) for (let k = 0; k < 7; k++) { const w = 0.2 + k * 0.45; b.quader(1.8, 4.6, 0.7, x + Math.cos(w) * 6.9, 2.8 + i * 7.4, 2 + Math.sin(w) * 6.9, matt(0.02, 0.018, 0.016)); }
        }
      }, { mass: 1.6, dreh: -0.15 });
      b.stadt("altstadt", 200, [10, 16]);
    },
  },
  Ulm: {
    bild: "Ulmer Münster, der höchste Kirchturm der Welt",
    baum: "laub",
    baue(b) {
      b.bei(140, -520, () => {
        kirche(b, { turm: 162, tuerme: 1, breite: 22, schiff: [120, 42], helm: "spitz", helmhoehe: 74, wand: stein, haube: stein });
        for (const s of [-1, 1]) { b.quader(9, 58, 9, s * 16, 0, -112, stein); b.zylinder(4.5, 0.2, 28, s * 16, 58, -112, stein, 8); }
      }, { dreh: 0.35, mass: 1.15 });
      b.bei(20, -432, () => { b.quader(10, 34, 10, 0, 0, 0, ziegel); b.pyramide(11, 14, 11, 0, 34, 0, dachrot, 0.1); mauer(b, [-120, 0], [110, 0], 8, ziegel); }, { dreh: 0.03 });
      b.stadt("altstadt", 260, [10, 17], [[95, 200, -700, -400]]);
    },
  },
  Edinburgh: {
    bild: "Edinburgh Castle",
    baum: "laub",
    baue(b) {
      b.berg(150, -600, 150, 95, 78, (r) => (r < 0.6 ? 1 - r * 0.12 : Math.max(0, 0.93 * (1 - ((r - 0.6) / 0.4) ** 0.75))), (y) => (y > 14 ? [0.1, 0.095, 0.09] : [0.05, 0.08, 0.03]));
      b.bei(150, -590, () => {
        mauer(b, [-80, 26], [60, 32], 13, dunkelstein); mauer(b, [60, 32], [86, -10], 13, dunkelstein); wehrturm(b, 62, 30, 13, 20, dunkelstein);
        for (const [x, w, h] of [[-58, 26, 24], [-22, 34, 30], [18, 30, 26], [46, 18, 20]]) { b.quader(w, h, 18, x, 0, 0, fenster(0.15, 0.135, 0.12)); b.dach(w, 9, 18, x, h, 0, schiefer, true); }
        b.quader(9, 44, 9, -4, 0, -6, dunkelstein); b.pyramide(4, 7, 4, -4, 44, -6, dunkelstein);
      }, { y: 68 });
      b.bei(-50, -500, () => { b.quader(9, 40, 9, 0, 0, 0, dunkelstein); for (const x of [-1, 1]) for (const z of [-1, 1]) { b.balken([x * 12, 0, z * 12], [x * 4, 30, z * 4], 1.6, dunkelstein); b.pyramide(3, 14, 3, x * 7, 18, z * 7, dunkelstein); } b.pyramide(9, 34, 9, 0, 40, 0, dunkelstein); });
      b.berg(-420, -1500, 520, 300, 210, (r) => Math.max(0, 1 - r) ** 0.8, () => [0.11, 0.12, 0.05]);
      b.stadt("altstadt", 260, [14, 24], [[20, 300, -700, -480], [-80, -20, -560, -400]]);
    },
  },
  Liverpool: {
    bild: "Royal Liver Building und die Drei Grazien",
    wasser: "braun",
    baum: null,
    baue(b) {
      b.bei(70, -445, () => {
        b.quader(74, 46, 50, 0, 0, 0, fenster(0.36, 0.34, 0.3));
        for (const z of [18, -18]) { b.quader(17, 66, 17, 0, 0, z, fenster(0.36, 0.34, 0.3)); uhr(b, 6, 0, 57, z + 9); b.zylinder(6.5, 6, 11, 0, 66, z, stein, 14); kuppel(b, 5.5, 0, 77, z, 3, stein, kupfer, 1.1); platte(b, [[-5, 3], [-1, 0], [2, 1], [5, 4], [1, 3], [0, 6]], 0.8, 0, 88, z, kupfer); }
        for (const x of [-32, 32]) for (const z of [-20, 20]) kuppel(b, 4, x, 46, z, 5, stein, stein, 1);
      }, { mass: 1.15 });
      b.bei(160, -445, () => palast(b, 58, 32, 44, [0.46, 0.44, 0.39], null, { mitte: 0.4, hoeher: 1.05 }), { mass: 1.1 });
      b.bei(245, -450, () => { palast(b, 72, 34, 50, [0.55, 0.53, 0.47], null, { mitte: 0.3 }); kuppel(b, 14, 0, 40, 0, 14, putz, kupfer, 1.1); for (const x of [-1, 1]) kuppel(b, 5, x * 34, 36, 18, 4, putz, kupfer); }, { mass: 1.1 });
      boot(b, 40, -300, "faehre", [0.5, 0.06, 0.05], 1.2);
      b.stadt("ziegelrot", 160, [14, 30], [[20, 300, -520, -400]]); b.stadt("hochhaus", 10, [80, 140], [[-3000, 3000, -560, 0]]);
    },
  },
  Belfast: {
    bild: "Titanic Belfast und Werftkräne",
    baum: null,
    baue(b) {
      b.bei(130, -470, () => { for (let i = 0; i < 4; i++) b.teil(0, 0, 0, () => platte(b, [[0, 0], [30, 0], [46, 34], [40, 36], [0, 30]], 22, 0, 0, 14, glas(0.32, 0.35, 0.38)), i * 1.5708 + 0.78); b.zylinder(17, 14, 32, 0, 0, 0, glasblau, 20); }, { mass: 1.2 });
      for (const [x, z] of [[260, -640], [20, -700]]) b.bei(x, z, () => {
        const gelb = strahler(0.66, 0.42, 0.03);
        b.quader(140, 11, 12, 0, 84, 0, gelb); b.quader(9, 84, 12, -62, 0, 0, gelb); b.balken([60, 84, 0], [54, 0, 12], 2.4, gelb); b.balken([60, 84, 0], [54, 0, -12], 2.4, gelb); b.quader(10, 5, 9, 14, 79, 0, gelb);
      });
      b.berg(-120, -1700, 900, 320, 260, (r) => (r < 0.35 ? 1 : Math.max(0, 1 - ((r - 0.35) / 0.65) ** 0.7)), () => [0.09, 0.1, 0.05]);
      b.stadt("ziegelrot", 200, [8, 16], [[60, 330, -760, -400]]);
    },
  },
  Dublin: {
    bild: "Samuel-Beckett-Brücke und Ha’penny Bridge",
    wasser: "braun",
    baum: null,
    baue(b) {
      b.bei(140, -420, () => {
        b.quader(150, 3, 18, 0, 8, 0, weiss);
        const mast = (t: number): Punkt => [-30 + 34 * t * t - 26 * t, 6 + 62 * t, 0];
        kurve(b, mast, 12, 2, weiss, 8);
        for (let i = 0; i < 25; i++) b.balken(mast(0.25 + i * 0.031), [-24 + i * 3.9, 10, 0], 0.16, weiss, 3);
        for (let i = 0; i < 6; i++) b.balken(mast(0.6 + i * 0.07), [-70, 10, i * 2 - 5], 0.2, weiss, 3);
      }, { y: 0, mass: 1.25, dreh: 0.12 });
      b.bei(-40, -330, () => { for (const z of [-2, 2]) kurve(b, (t) => [(t - 0.5) * 64, 1 + 9 * Math.sin(t * Math.PI) ** 0.7, z], 18, 0.6, weiss); for (const x of [-1, 0, 1]) { kurve(b, (t) => [x * 20 - 2 + t * 4, 12.5 - Math.abs(x) * 3 + Math.sin(t * Math.PI) * 2, 0], 6, 0.16, weiss); } }, { y: 0, mass: 1.2 });
      for (const [x0, x1] of [[-260, 60], [200, 360]]) b.zeile("buntdach", x0, x1, -455, [13, 19]);
      b.bei(300, -560, () => { b.zylinder(20, 27, 42, 0, 0, 0, glas(0.14, 0.18, 0.2), 28); });
      b.stadt("ziegelrot", 170, [12, 20], [[-3000, 3000, -480, 0]]);
    },
  },
  Marseille: {
    bild: "Notre-Dame de la Garde und Vieux-Port",
    wasser: "blau",
    boden: "trocken",
    baum: "pinie",
    baue(b) {
      b.berg(160, -680, 230, 170, 130, (r) => Math.max(0, 1 - r) ** 0.8, (y) => (y > 60 ? [0.38, 0.35, 0.29] : [0.12, 0.13, 0.06]));
      b.bei(160, -680, () => {
        const streifen = strahler(0.5, 0.45, 0.36);
        b.quader(32, 12, 60, 0, 0, 0, stein); b.quader(22, 18, 46, 0, 12, -4, streifen); b.dach(22, 6, 46, 0, 30, -4, schiefer); kuppel(b, 9, 0, 30, -22, 8, streifen, schiefer, 1);
        for (let i = 0; i < 6; i++) b.quader(10.3, 2, 10.3, 0, 12 + i * 7, 20, matt(0.2, 0.18, 0.16));
        b.quader(10, 44, 10, 0, 12, 20, streifen); b.zylinder(4, 3.6, 9, 0, 56, 20, streifen, 12); statue3(b, 65, 20);
      }, { y: 118, mass: 1.35, dreh: 0.4 });
      for (const [x, z, h] of [[-90, -340, 0], [40, -350, 1]]) { b.bei(x, z, () => { if (h) wehrturm(b, 0, 0, 9, 28, sandstein, { rund: false }); else wehrturm(b, 0, 0, 8, 32, sandstein); mauer(b, [-40, -6], [40, -6], 12, sandstein); }, { y: 0 }); }
      for (let i = 0; i < 12; i++) boot(b, -40 + i * 26, -250 - (i % 4) * 22, "segel", [0.62, 0.62, 0.6], 0.8);
      b.stadt("ziegeldach", 320, [10, 22], [[120, 200, -760, -620]]);
    },
  },
  Lyon: {
    bild: "Basilika Notre-Dame de Fourvière",
    baum: "laub",
    baue(b) {
      b.hangstadt("ziegeldach", 170, [10, 18], { x: 120, z: -740, rx: 520, rz: 230, h: 120 });
      b.bei(140, -730, () => {
        b.quader(36, 30, 74, 0, 0, 0, weiss); b.dach(37, 8, 74, 0, 30, 0, schiefer); for (const x of [-20, 20]) for (const z of [-34, 38]) { b.zylinder(6.5, 5.5, 46, x, 0, z, weiss, 8); b.zylinder(6.8, 6.8, 4, x, 44, z, weiss, 8); }
        b.bogenwand(28, 20, 4, 0, 6, 40, weiss, 3, 6, 15); platte(b, [[-15, 0], [15, 0], [0, 10]], 3, 0, 28, 40, weiss);
      }, { y: 112, mass: 1.35, dreh: 0.25 });
      b.bei(240, -750, () => { for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1; b.balken([s * 11, 0, i < 2 ? 11 : -11], [s * 2, 62, i < 2 ? 2 : -2], 0.8, stahl, 4); } for (let y = 8; y < 60; y += 9) b.quader(22 - y * 0.32, 0.8, 22 - y * 0.32, 0, y, 0, stahl); b.zylinder(0.6, 0.2, 24, 0, 62, 0, stahl, 6); }, { y: 95, mass: 1.2 });
      b.bei(30, -340, () => steinbruecke(b, 7, 36, 11, stein), { y: 0 });
      b.zeile("ziegeldach", -200, 340, -450, [16, 22]);
    },
  },
  Bordeaux: {
    bild: "Place de la Bourse und Wasserspiegel",
    grund: "platz",
    pflaster: [0.3, 0.27, 0.22],
    baum: "laub",
    baue(b) {
      b.bei(40, -170, () => {
        const f: [number, number, number] = [0.5, 0.42, 0.28];
        for (const [x, z, d] of [[-62, 8, 0.75], [0, -22, 0], [62, 8, -0.75]] as const) b.teil(x, 0, z, () => palast(b, d ? 56 : 50, 19, 14, f, schiefer, { mitte: 0.3, hoeher: 1.1, saeulenzahl: 6 }), d);
        for (let i = 0; i < 3; i++) b.zylinder(8 - i * 2, 8 - i * 2, 1.2, 0, i * 1.2, 14, stein, 24);
        b.zylinder(2, 1.5, 5, 0, 3.6, 14, kupfer, 12); for (const x of [-1.2, 0, 1.2]) b.teil(x, 8, 14, () => statue(b, 4, kupfer));
      }, { mass: 1.15 });
      b.quader(150, 0.06, 38, 40, 4.3, -92, glas(0.12, 0.14, 0.16)); // Flacher Wasserspiegel
      b.bei(140, -330, () => { b.zylinder(6, 5, 60, 0, 0, 0, sandstein, 8); b.zylinder(6, 0.2, 54, 0, 60, 0, sandstein, 8); });
      b.stadt("hell", 180, [12, 18]);
    },
  },
  Nizza: {
    bild: "Promenade des Anglais mit Hotel Negresco",
    grund: "meer",
    boden: "strand",
    wasser: "blau",
    baum: "palme",
    baue(b) {
      insel(b, 230, -640, 620, 210, 5, [0.3, 0.29, 0.24]);
      b.bei(140, -470, () => {
        const w = fenster(0.68, 0.66, 0.6);
        b.quader(92, 26, 30, 0, 0, 0, w); b.pyramide(93, 7, 31, 0, 26, 0, matt(0.45, 0.2, 0.2), 0.85); b.zylinder(9, 9, 30, -46, 0, 12, w, 24); b.profil([[9.6, 0], [10.6, 4], [9, 9], [4, 13], [2, 15], [2, 18], [0, 21]], -46, 30, 12, strahler(0.6, 0.26, 0.28), 24);
      }, { mass: 1.35, y: 6 });
      b.zeile("ziegeldach", 215, 520, -480, [18, 26]); b.zeile("tropen", -60, 70, -480, [16, 24]);
      gipfel(b, [[-200, -2600, 900, 420], [500, -2900, 1200, 620], [1300, -2500, 900, 380]], [0.17, 0.17, 0.15], 480);
      b.viertel("ziegeldach", 90, [10, 18], [-40, 560, -720, -540], 5);
      boot(b, 30, -180, "segel", [0.6, 0.6, 0.58]); boot(b, -40, -260, "segel", [0.5, 0.1, 0.07]);
    },
  },
  Ajaccio: {
    bild: "Genueserturm und Îles Sanguinaires auf Korsika",
    grund: "meer",
    boden: "strand",
    wasser: "tuerkis",
    baum: "pinie",
    baue(b) {
      const fels = (y: number): Farbe => (y < 7 ? [0.4, 0.23, 0.15] : y < 34 ? [0.15, 0.15, 0.07] : [0.36, 0.22, 0.14]);
      const granit = strahler(0.46, 0.33, 0.23);
      // Landspitze Parata mit dem runden Wachturm
      b.berg(112, -430, 165, 90, 74, (r) => Math.max(0, 1 - r) ** 0.85, fels); b.berg(240, -480, 230, 100, 40, huegel, fels);
      b.bei(112, -430, () => {
        b.zylinder(13, 10.5, 12, 0, -3, 0, granit, 28); b.zylinder(10.5, 9.8, 17, 0, 9, 0, granit, 28); b.zylinder(9.9, 11.6, 2.6, 0, 26, 0, granit, 28); b.zylinder(11.6, 11.6, 2, 0, 28.6, 0, granit, 28);
        for (let i = 0; i < 14; i++) b.teil(0, 30.6, 0, () => b.quader(2.6, 2.6, 1.6, 0, 0, 10.8, granit), i * 0.4488);
        b.quader(2.4, 4.4, 1, 0, 12, 10.2, matt(0.04, 0.03, 0.025));
      }, { y: 68, mass: 1.25 });
      // Die drei roten Inseln, auf der größten steht der Leuchtturm
      for (const [x, z, rx, h] of [[-62, -560, 34, 20], [-125, -660, 56, 34], [-215, -780, 110, 58]] as const) b.berg(x, z, rx, rx * 0.5, h, (r) => Math.max(0, 1 - r) ** 0.7, fels);
      b.bei(-215, -780, () => { b.quader(26, 8, 12, 0, 0, 0, weiss); b.dach(27, 4, 13, 0, 8, 0, dachrot, true); b.teil(-17, 0, 0, () => leuchtturm(b, 30, 4.4, [weiss, weiss])); }, { y: 54 });
      // Hinten die Stadt an der Bucht und die hohen Berge der Insel
      insel(b, 560, -1050, 420, 120, 6, [0.12, 0.13, 0.06]); b.viertel("ziegeldach", 70, [14, 34], [270, 820, -1090, -970], 5, 1.3);
      gipfel(b, [[-900, -3100, 900, 330], [-150, -3300, 1000, 560], [500, -3100, 900, 760], [1150, -3000, 900, 600], [1800, -2800, 900, 480]], [0.17, 0.165, 0.16], 520);
      boot(b, 20, -230, "segel", [0.62, 0.62, 0.6]); boot(b, -80, -330, "fischer", [0.1, 0.24, 0.42], 1.1);
    },
  },
  Straßburg: {
    bild: "Straßburger Münster und Petite France",
    baum: "laub",
    baue(b) {
      const rosa = strahler(0.4, 0.21, 0.15);
      b.bei(150, -540, () => {
        for (const x of [-15, 15]) b.quader(20, 66, 20, x, 0, 0, rosa); b.quader(14, 60, 16, 0, 0, 0, rosa); b.quader(52, 3, 21, 0, 66, 0, rosa);
        b.fuege(b.scheibe(Array.from({ length: 28 }, (_, i): [number, number] => [Math.cos(i * 0.2244) * 6.5, 36 + Math.sin(i * 0.2244) * 6.5]), 0.6).translate(0, 0, 8.4), licht(0.4, 0.25, 0.4));
        b.zylinder(7.5, 6.5, 34, -15, 69, 0, rosa, 8); for (let i = 0; i < 4; i++) b.balken([-15 + (i % 2 ? 8 : -8), 69, i < 2 ? 8 : -8], [-15 + (i % 2 ? 6 : -6), 100, i < 2 ? 6 : -6], 1.3, rosa, 6);
        b.zylinder(7, 0.3, 39, -15, 103, 0, rosa, 8); b.quader(38, 32, 95, 0, 0, -56, rosa); b.dach(38, 14, 95, 0, 32, -56, kupfer);
      }, { mass: 1.15, dreh: 0.32 });
      b.zeile("altstadt", -120, 330, -448, [11, 18], 12);
      for (const x of [-30, 25, 80]) b.bei(x, -352, () => wehrturm(b, 0, 0, 5, 26, stein, { rund: false, dach: dachrot }), { y: 0 }); b.bei(25, -352, () => steinbruecke(b, 5, 26, 8, stein), { y: 0 });
      b.stadt("altstadt", 230, [11, 18], [[-3000, 3000, -470, 0], [100, 210, -680, -400]]);
    },
  },
  Madrid: {
    bild: "Puerta de Alcalá und Palacio de Cibeles",
    grund: "platz",
    pflaster: [0.22, 0.2, 0.18],
    baum: "laub",
    baue(b) {
      b.bei(32, -135, () => {
        b.bogenwand(38, 13, 10, 0, 0, 0, stein, 3, 6.5, 10.5); for (const x of [-22, 22]) b.quader(6, 11, 9, x, 0, 0, stein);
        for (let i = 0; i < 6; i++) b.zylinder(0.8, 0.7, 12, -19 + i * 7.6, 0, 5.6, marmor, 12); b.quader(52, 1.6, 11, 0, 13, 0, stein); b.quader(14, 6, 9, 0, 14.6, 0, stein); platte(b, [[-8, 0], [8, 0], [0, 3.4]], 9, 0, 20.6, 0, stein);
      }, { mass: 1.35, dreh: -0.1 });
      b.bei(120, -290, () => {
        const w = fenster(0.6, 0.57, 0.5); b.quader(90, 34, 40, 0, 0, 0, w); b.quader(30, 58, 30, 0, 0, 4, w); uhr(b, 4.5, 0, 48, 19.3);
        for (const [x, z, h] of [[-15, 18, 66], [15, 18, 66], [-45, 18, 48], [45, 18, 48], [-15, -10, 60], [15, -10, 60]]) { b.zylinder(4, 3.4, h, x, 0, z, weiss, 8); b.zylinder(3.6, 0.2, 12, x, h, z, weiss, 8); } b.pyramide(22, 14, 22, 0, 58, 4, schiefer, 0.4);
      }, { dreh: -0.2 });
      b.stadt("ziegeldach", 190, [16, 26]); for (const [x, s] of [[-140, 1], [-80, -1]]) b.bei(x, -900, () => b.fuege(b.scheibe([[-17, 0], [17, 0], [17 + s * 30, 114], [-17 + s * 30, 114]], 34), glas(0.12, 0.14, 0.16))); // Schiefe Türme
    },
  },
  Sevilla: {
    bild: "Plaza de España",
    grund: "platz",
    pflaster: [0.36, 0.25, 0.16],
    baum: "palme",
    baue(b) {
      const zk = strahler(0.42, 0.2, 0.11);
      b.bei(30, -190, () => {
        for (let i = 0; i < 17; i++) { const w = Math.PI + (i + 0.5) * (Math.PI / 17); b.teil(-Math.cos(w) * -88, 0, Math.sin(w) * 58 + 30, () => { b.bogenwand(17.5, 13, 12, 0, 0, 0, zk, 2, 6, 9.5); b.quader(17.5, 8, 11, 0, 13, 0, { farbe: [0.46, 0.25, 0.14], art: "fenster" }); b.dach(18, 4, 12, 0, 21, 0, dachrot, true); }, -(w + Math.PI / 2)); }
        for (const s of [-1, 1]) b.teil(s * 92, 0, 34, () => { b.quader(12, 48, 12, 0, 0, 0, zk); b.quader(9, 12, 9, 0, 48, 0, sandstein); b.zylinder(4, 3.6, 8, 0, 60, 0, sandstein, 8); b.profil([[4.4, 0], [3, 4], [0.5, 9], [0, 14]], 0, 68, 0, strahler(0.12, 0.24, 0.4), 12); });
        b.quader(28, 26, 14, 0, 0, -30, zk); b.dach(30, 7, 15, 0, 26, -30, dachrot);
        b.zylinder(9, 9, 1.4, 0, 0, 40, marmor, 28); b.zylinder(0.2, 0.8, 10, 0, 1, 40, licht(0.5, 0.55, 0.6), 8);
      });
      b.stadt("weiss", 160, [8, 14], [[-100, 160, -330, 0]]);
      b.bei(190, -420, () => { b.quader(14, 72, 14, 0, 0, 0, sandstein); for (let y = 12; y < 66; y += 11) b.quader(14.3, 6, 5, 0, y, 0, matt(0.2, 0.13, 0.08)); b.quader(11, 14, 11, 0, 72, 0, sandstein); b.quader(7, 8, 7, 0, 86, 0, sandstein); b.zylinder(2.4, 0.4, 10, 0, 94, 0, sandstein, 8); });
    },
  },
  Valencia: {
    bild: "Stadt der Künste und der Wissenschaften",
    wasser: "tuerkis",
    boden: "trocken",
    baum: "palme",
    baue(b) {
      b.bei(90, -440, () => { haut(b, 105, 38, 62, weiss, 0.75); b.kugel(23, 0, 6, 6, strahler(0.4, 0.42, 0.45), 0.85); for (let i = 0; i < 22; i++) kurve(b, (t) => [-50 + i * 4.76, 38 * Math.sin((i + 0.5) / 22 * Math.PI) * (1 - t * t), 32 + t * 13], 5, 0.4, weiss); }, { mass: 1.15 }); // L'Hemisfèric
      b.bei(245, -510, () => {
        b.flaeche(26, 14, (u, v) => { const a = (u - 0.5) * 2; return [a * 74, 66 * Math.sqrt(Math.max(0, 1 - a * a)) * (0.35 + 0.65 * Math.sin(v * 2.4 + 0.2)), (0.5 - v) * 52 * (1 - a * a * 0.6)]; }, weiss);
        kurve(b, (t) => [t * 130 - 95, 62 + 14 * Math.sin(t * 2.4), 8 * (1 - t)], 14, 3.2, weiss, 8);
      });
      b.bei(-70, -500, () => { b.quader(170, 5, 40, 0, 30, 0, weiss); for (let i = 0; i < 18; i++) { const x = -82 + i * 9.6; b.balken([x, 0, 22], [x, 36, 4], 0.9, weiss); b.balken([x, 0, 22], [x + 4.8, 30, 20], 0.5, weiss); b.balken([x + 9.6, 0, 22], [x + 4.8, 30, 20], 0.5, weiss); } b.quader(165, 30, 26, 0, 0, -4, glas(0.2, 0.26, 0.3)); });
      b.stadt("hell", 170, [16, 40], [[-170, 340, -640, -400]]);
    },
  },
  Bilbao: {
    bild: "Guggenheim-Museum",
    wasser: "braun",
    baum: "laub",
    baue(b) {
      const titan = glas(0.4, 0.37, 0.31);
      b.bei(125, -445, () => {
        for (const [x, z, r, h, d] of [[-66, 6, 22, 24, 0], [-34, 0, 26, 38, 0.8], [0, -4, 24, 54, 1.7], [30, 4, 28, 36, 2.6], [62, 0, 24, 26, 3.4], [4, 16, 18, 28, 4.4], [-18, 14, 14, 44, 5.2]]) b.teil(x, 0, z, () => b.flaeche(30, 12, (u, v) => {
          const w = -u * 6.283; const q = r * (1 + 0.28 * Math.sin(w * 2 + v * 1.8) + 0.13 * Math.sin(w * 3 - v * 3)) * (0.78 + 0.3 * v);
          return [Math.cos(w) * q + v * 9, v * h * (1 + 0.17 * Math.sin(w + d)), Math.sin(w) * q * 0.8];
        }, titan), d);
        b.quader(170, 13, 34, 0, 0, -20, sandstein); b.quader(11, 46, 22, 104, 0, 0, sandstein);
      }, { mass: 1.05 });
      b.bei(250, -400, () => { b.quader(180, 4, 14, 0, 24, 0, stahl); bogenOben(b, 90, 46, 24, rot); }, { y: 0, dreh: 0.3 });
      b.berg(60, -1700, 1500, 420, 290, huegel, () => [0.045, 0.085, 0.03]);
      b.stadt("ziegeldach", 170, [14, 28], [[10, 280, -560, -400]]); b.bei(-60, -700, () => b.pyramide(40, 165, 40, 0, 0, 0, glasblau, 0.55));
    },
  },
  Granada: {
    bild: "Alhambra vor der Sierra Nevada",
    grund: "land",
    boden: "trocken",
    baum: "zypresse",
    berge: 0.25,
    baue(b) {
      const lehmrot = strahler(0.44, 0.23, 0.13);
      b.hangstadt("weiss", 90, [6, 10], { x: 60, z: -430, rx: 380, rz: 200, h: 62, farbe: [0.08, 0.1, 0.04] });
      b.bei(95, -410, () => {
        for (const [x, w, h] of [[-120, 18, 30], [-92, 14, 22], [-58, 20, 26], [-20, 24, 36], [18, 16, 22], [52, 18, 28], [92, 16, 22], [128, 20, 24]]) wehrturm(b, x, 12, w / 2, h, lehmrot, { rund: false });
        mauer(b, [-120, 8], [130, 8], 15, lehmrot, { dick: 6 }); b.quader(52, 22, 52, 30, 0, -28, { ...sandstein, art: "fenster" }); for (const [x, b0] of [[-46, 30], [-4, 26], [76, 34]]) { b.quader(b0, 15, 20, x, 0, -14, { farbe: [0.46, 0.27, 0.16], art: "fenster" }); b.pyramide(b0 + 3, 6, 23, x, 15, -14, dachrot, 0.3); }
      }, { y: 60 });
      gipfel(b, [[-700, -3300, 1200, 720], [300, -3600, 1500, 950], [1400, -3300, 1300, 800]], [0.2, 0.18, 0.17], 380);
      for (let i = 0; i < 26; i++) b.bei(-60 + i * 11 + (i % 3) * 4, -300 - (i % 5) * 14, () => b.zylinder(1.9, 0.1, 15 + (i % 4) * 3, 0, 0, 0, matt(0.025, 0.05, 0.02), 9), { y: 14 });
      b.stadt("weiss", 90, [6, 10], [[-260, 420, -700, -100]]);
    },
  },
  "Palma de Mallorca": {
    bild: "Kathedrale La Seu",
    wasser: "tuerkis",
    boden: "strand",
    baum: "palme",
    baue(b) {
      const gold1 = strahler(0.55, 0.39, 0.2);
      b.bei(135, -470, () => {
        b.quader(170, 12, 60, 0, -4, 6, sandstein); for (let i = 0; i < 9; i++) { b.quader(4, 40, 9, -56 + i * 14, 8, 24, gold1); b.pyramide(4, 9, 4, -56 + i * 14, 48, 26, gold1); b.balken([-56 + i * 14, 42, 20], [-56 + i * 14, 56, 8], 1.1, gold1); }
        b.quader(122, 34, 30, 0, 8, 6, gold1); b.quader(120, 50, 20, 0, 8, -4, gold1); b.dach(120, 4, 20, 0, 58, -4, dachrot, true);
        for (const x of [-62, 62]) for (const z of [-14, 8]) { b.zylinder(4, 3, 60, x, 8, z, gold1, 8); b.zylinder(3, 0.2, 13, x, 68, z, gold1, 8); } b.quader(16, 56, 16, 30, 8, -26, gold1);
        for (let i = 0; i < 8; i++) b.quader(3.4, 17, 0.6, -49 + i * 14, 18, 21.4, matt(0.05, 0.04, 0.04));
      }, { mass: 1.15, dreh: 0.12 });
      for (let i = 0; i < 14; i++) boot(b, -80 + i * 24, -170 - ((i * 37) % 130), "segel", [0.62, 0.62, 0.6], 0.9);
      gipfel(b, [[-500, -2700, 900, 380], [300, -3000, 1100, 470], [1100, -2700, 800, 330]], [0.19, 0.18, 0.15]);
      b.stadt("ziegeldach", 260, [9, 18], [[25, 245, -600, -400]]);
    },
  },
  "Santa Cruz de Tenerife": {
    bild: "Auditorio de Tenerife vor dem Teide",
    grund: "meer",
    boden: "lavastrand",
    wasser: "blau",
    baum: "palme",
    baue(b) {
      insel(b, 200, -800, 900, 330, 5, [0.16, 0.13, 0.1], [0.1, 0.09, 0.08]);
      vulkan(b, 260, -3400, 2600, 980, [0.2, 0.15, 0.12], [0.7, 0.7, 0.72], 0.82);
      b.bei(120, -500, () => { b.flaeche(26, 10, (u, v) => { const t = u; const m: Punkt = [-60 + 108 * t, 8 + 56 * Math.sin(t * 2.2) ** 0.8, 0]; const br = 26 * (1 - t) ** 0.7; return [m[0], m[1] - Math.abs(v - 0.5) * 24 * (1 - t), (v - 0.5) * 2 * br]; }, weiss); for (const z of [-14, 14]) b.flaeche(16, 10, (u, v) => { const a = u * Math.PI; return [-Math.cos(a) * 34 - 10, Math.sin(a) * 34 * (1 - v * 0.5), z + (v - 0.5) * 24]; }, weiss); b.quader(110, 7, 60, -6, 0, 0, stein); }, { mass: 1.2, y: 5 });
      b.viertel("bunt", 120, [9, 30], [-300, 760, -900, -600], 5);
      boot(b, -50, -260, "faehre", [0.1, 0.16, 0.3], 1.6);
    },
  },
  Porto: {
    bild: "Ponte Dom Luís I und Ribeira",
    wasser: "braun",
    baum: null,
    baue(b) {
      b.hangstadt("buntdach", 210, [10, 18], { x: 230, z: -640, rx: 330, rz: 230, h: 105 });
      b.bei(-30, -420, () => { bogenbruecke(b, 270, 92, 98, stahl, 6); b.quader(270, 2.4, 14, 0, 15, 0, stahl); }, { y: 0, dreh: 0.24 });
      b.zeile("bunt", 130, 420, -448, [15, 23], 13);
      b.bei(230, -640, () => { b.quader(10, 48, 10, 0, 0, 0, stein); b.quader(8, 18, 8, 0, 48, 0, stein); kuppel(b, 4, 0, 66, 0, 3, stein, stein, 1.1); }, { y: 102, mass: 1.1 });
      for (const [x, z] of [[60, -250], [120, -290], [-20, -200]]) b.bei(x, z, () => { boot(b, 0, 0, "einbaum", [0.13, 0.08, 0.045], 2.2); for (let i = 0; i < 5; i++) b.fuege(b.scheibe(Array.from({ length: 12 }, (_, k): [number, number] => [Math.cos(k * 0.5236) * 0.9, Math.sin(k * 0.5236) * 0.9]), 1.8).rotateY(1.57).translate(i * 2.2 - 2, 1.7, 0), matt(0.24, 0.13, 0.06)); b.balken([1, 0, 0], [1, 14, 0], 0.16, holz); platte(b, [[-5, 5], [5, 5], [4.6, 13], [-4.6, 13]], 0.1, 1, 0, 0.4, matt(0.55, 0.52, 0.44)); }, { y: 0 });
      b.hangstadt("buntdach", 90, [9, 16], { x: -420, z: -620, rx: 300, rz: 200, h: 80 });
    },
  },
  Mailand: {
    bild: "Mailänder Dom",
    grund: "platz",
    pflaster: [0.34, 0.31, 0.3],
    baum: null,
    baue(b) {
      const m = strahler(0.64, 0.58, 0.54);
      b.bei(48, -190, () => {
        b.fuege(b.scheibe([[-34, 0], [34, 0], [34, 26], [18, 38], [0, 50], [-18, 38], [-34, 26]], 6), m); b.quader(66, 24, 120, 0, 0, -62, m); b.quader(26, 38, 118, 0, 0, -62, m);
        for (let i = 0; i < 7; i++) { const x = -34 + i * 11.33; const h = 60 - Math.abs(i - 3) * 9; b.quader(3.4, h - 10, 4, x, 0, 3.6, m); b.zylinder(1.5, 0.1, 15, x, h - 10, 3.6, m, 6); }
        for (const [x, h] of [[-22.6, 13], [-11.3, 15], [0, 19], [11.3, 15], [22.6, 13]]) { b.quader(5, h * 0.8, 0.5, x, 0, 3.3, matt(0.05, 0.035, 0.03)); b.quader(3.4, 7, 0.5, x, h + 4, 3.3, matt(0.05, 0.05, 0.06)); }
        for (let r = 0; r < 9; r++) for (const s of [-1, 1]) for (const [x, y] of [[33, 25], [16, 38]]) { b.zylinder(1, 0.1, 15, s * x, y, -8 - r * 13, m, 5); } b.zylinder(6, 4, 20, 0, 40, -70, m, 8); b.zylinder(3.4, 0.2, 40, 0, 60, -70, m, 8); b.kugel(1.6, 0, 100, -70, gold, 2);
      });
      b.bei(-42, -190, () => { b.quader(56, 22, 30, 0, 0, 0, fenster(0.5, 0.42, 0.3)); triumphbogen(b, 26, 36, 32, sandstein); });
      b.stadt("ziegeldach", 160, [16, 26]); b.stadt("hochhaus", 10, [120, 220], [[-3000, 3000, -700, 0], [60, 260, -3000, 0]]);
    },
  },
  Venedig: {
    bild: "Markusturm, Dogenpalast und Gondeln",
    wasser: "gruen",
    baum: null,
    baue(b) {
      b.bei(95, -440, () => { b.quader(12, 50, 12, 0, 0, 0, ziegel); for (const x of [-4, -1.4, 1.4, 4]) b.quader(0.8, 48, 0.4, x, 0, 6.1, strahler(0.3, 0.15, 0.1)); b.bogenwand(13, 9, 13, 0, 50, 0, marmor, 4, 2.2, 7); b.quader(12, 8, 12, 0, 59, 0, ziegel); b.pyramide(12.6, 24, 12.6, 0, 67, 0, kupfer); b.kugel(1, 0, 92, 0, gold); }, { mass: 1.55 });
      b.bei(185, -440, () => { b.bogenwand(82, 9, 6, 0, -2, 14, marmor, 17, 3.5, 7.5); b.bogenwand(82, 8, 6, 0, 7, 14, marmor, 34, 1.7, 6); b.quader(82, 15, 40, 0, 15, -3, strahler(0.6, 0.42, 0.36)); for (let i = 0; i < 7; i++) b.quader(4.5, 7.5, 0.5, -33 + i * 11, 18, 17.3, matt(0.07, 0.06, 0.06)); for (let i = 0; i < 27; i++) b.pyramide(1.8, 3.4, 1, -39 + i * 3, 30, 16.5, marmor); }, { mass: 1.4 });
      b.bei(110, -560, () => { for (const [x, z, r] of [[0, 0, 9], [18, 0, 7], [-18, 0, 7], [0, -18, 7]]) { b.zylinder(r, r, 20, x, 0, z, marmor, 20); b.profil([[r, 0], [r * 1.1, r * 0.6], [r * 0.7, r * 1.25], [r * 0.2, r * 1.5], [0, r * 1.9]], x, 20, z, strahler(0.4, 0.42, 0.44), 20); } }, { mass: 1.3 });
      b.bei(-110, -470, () => { b.zylinder(24, 24, 26, 0, 0, 0, weiss, 8); kuppel(b, 18, 0, 26, 0, 12, weiss, strahler(0.36, 0.4, 0.42), 1.1); kuppel(b, 9, 0, 22, -28, 10, weiss, strahler(0.36, 0.4, 0.42), 1); for (let i = 0; i < 8; i++) { const w = i * 0.785; b.zylinder(3, 4, 7, Math.cos(w) * 21, 26, Math.sin(w) * 21, weiss, 12); } }, { mass: 1.3 }); // Santa Maria della Salute
      for (const [x, z, d] of [[14, -60, 0.2], [32, -82, -0.3], [-8, -96, 0.1], [48, -120, 0.4], [20, -140, 0]]) boot(b, x, z, "gondel", undefined, 1.15, d);
      for (let i = 0; i < 9; i++) b.balken([4 + i * 5, -2, -52 - (i % 2) * 3], [4 + i * 5, 3.4, -52 - (i % 2) * 3], 0.16, i % 2 ? rot : weiss, 6);
      b.zeile("ziegeldach", 260, 480, -445, [14, 20]); b.stadt("ziegeldach", 210, [11, 18], [[-160, 270, -620, -400]]);
    },
  },
  Florenz: {
    bild: "Dom Santa Maria del Fiore und Ponte Vecchio",
    wasser: "gruen",
    baum: "zypresse",
    baue(b) {
      const w = strahler(0.56, 0.5, 0.42);
      b.bei(140, -580, () => {
        b.quader(38, 40, 100, 0, 0, 50, w); b.dach(38, 9, 100, 0, 40, 50, dachrot); b.zylinder(27, 27, 52, 0, 0, -18, w, 8);
        b.profil(Array.from({ length: 10 }, (_, i): [number, number] => [26 * Math.cos(i * 0.158), 36 * Math.sin(i * 0.17)]), 0, 52, -18, strahler(0.36, 0.13, 0.065), 8);
        b.zylinder(3.4, 3, 13, 0, 86, -18, weiss, 8); b.zylinder(3.2, 0.1, 8, 0, 99, -18, weiss, 8); b.kugel(1.5, 0, 108, -18, gold);
        b.quader(13, 82, 13, 32, 0, 92, w); for (const y of [30, 52, 74]) b.quader(3, 9, 13.4, 32, y, 92, matt(0.05, 0.04, 0.035)); b.quader(15, 2.4, 15, 32, 82, 92, w);
      }, { mass: 1.15, dreh: -0.95 });
      b.bei(-10, -500, () => { b.quader(38, 38, 36, 0, 0, 0, { ...sandstein, art: "fenster" }); mauer(b, [-20, 19], [20, 19], 4, sandstein, { y0: 37 }); b.quader(7, 40, 7, 4, 38, 8, sandstein); b.quader(9, 6, 9, 4, 78, 8, sandstein); b.pyramide(6, 9, 6, 4, 84, 8, schiefer); }, { mass: 1.2 });
      b.bei(110, -335, () => { steinbruecke(b, 3, 42, 11, sandstein, 14); for (let i = 0; i < 16; i++) if (Math.abs(i - 7.5) > 1) b.haus("buntdach", -56 + i * 7.4, 1, 8 + (i % 3) * 2, 0, 9, 0.5); }, { y: 0 });
      b.berg(200, -1700, 1200, 400, 170, huegel, () => [0.09, 0.11, 0.045]); b.stadt("ziegeldach", 330, [10, 17], [[60, 230, -720, -430], [-50, 40, -580, -400]]);
    },
  },
  Neapel: {
    bild: "Vesuv und Castel dell’Ovo",
    grund: "meer",
    boden: "lavastrand",
    wasser: "blau",
    baum: "pinie",
    baue(b) {
      insel(b, 420, -2100, 1900, 700, 6, [0.24, 0.21, 0.15]);
      b.berg(560, -2900, 1500, 900, 620, (r) => Math.max(0, 1 - r) ** 1.3 * (r < 0.07 ? 0.9 + r : 1), (y) => (y > 230 ? [0.17, 0.12, 0.1] : [0.07, 0.09, 0.04])); b.berg(120, -3000, 900, 700, 470, (r) => Math.max(0, 1 - r) ** 1.2, (y) => (y > 230 ? [0.17, 0.13, 0.1] : [0.07, 0.09, 0.04]));
      b.viertel("ziegeldach", 190, [14, 40], [-500, 1400, -1900, -1560], 6, 2);
      insel(b, 95, -390, 74, 40, 3, [0.3, 0.26, 0.19]); b.bei(95, -390, () => { b.quader(92, 20, 34, 0, 0, 0, strahler(0.44, 0.34, 0.2)); b.quader(48, 32, 30, -14, 0, 0, strahler(0.44, 0.34, 0.2)); wehrturm(b, 42, 8, 12, 24, strahler(0.44, 0.34, 0.2)); for (let i = 0; i < 7; i++) b.quader(4, 6, 0.5, -34 + i * 8, 15, 17.3, matt(0.05, 0.04, 0.03)); }, { y: 3, mass: 1.1 });
      for (const [x, z] of [[-30, -190], [10, -240], [160, -300]]) boot(b, x, z, "fischer", [0.1, 0.25, 0.4], 1.5);
    },
  },
  Pisa: {
    bild: "Schiefer Turm und Dom",
    grund: "land",
    boden: "saftig",
    baum: "pinie",
    baue(b) {
      const w = strahler(0.66, 0.62, 0.54);
      b.teil(62, 3.6, -150, () => b.teil(0, 0, 0, () => {
        const schief = 0.085; // Etwas mehr als in Wirklichkeit, damit man es sieht
        for (let e = 0; e < 8; e++) { const y = e * 6.8; const r = e === 7 ? 5.6 : 7.6; b.zylinder(r * 0.82, r * 0.82, 6.8, y * schief, y, 0, w, 24); b.zylinder(r * 1.05, r * 1.05, 0.7, (y + 6) * schief, y + 6.1, 0, w, 28); for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283; b.balken([y * schief + Math.cos(a) * r, y, Math.sin(a) * r], [(y + 6) * schief + Math.cos(a) * r, y + 6, Math.sin(a) * r], 0.26, w, 5); } }
      }), 0, 1.15);
      b.bei(-5, -185, () => { b.quader(26, 26, 74, 0, 0, 0, w); b.dach(26, 8, 74, 0, 26, 0, strahler(0.36, 0.36, 0.34)); b.quader(66, 17, 22, 0, 0, -10, w); b.dach(66, 6, 22, 0, 17, -10, strahler(0.36, 0.36, 0.34), true); for (let e = 0; e < 4; e++) b.bogenwand(26 - e * 4, 5, 2, 0, 11 + e * 4.6, 38, w, 9 - e * 2, 1.7, 4); b.profil([[8, 0], [7, 7], [4, 11], [0, 13]], 0, 30, -10, strahler(0.36, 0.36, 0.34), 20); }, { dreh: 0.35 });
      b.stadt("ziegeldach", 130, [9, 14]);
    },
  },
  Turin: {
    bild: "Mole Antonelliana vor den Alpen",
    baum: "laub",
    berge: 0.85,
    baue(b) {
      b.bei(135, -520, () => { const w = strahler(0.44, 0.38, 0.3); b.quader(40, 34, 40, 0, 0, 0, w); saeulen(b, 7, -17, 17, 0, 21, 28, 1.1, w); b.quader(44, 3, 44, 0, 32, 0, w); b.quader(34, 14, 34, 0, 35, 0, w); b.flaeche(24, 16, (u, v) => { const k = -u * 4; const s = Math.floor(k); const f = k - s; const e = 17 * Math.cos(v * 1.38); const p = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; const [a, c] = [p[((s % 4) + 4) % 4], p[(((s + 1) % 4) + 4) % 4]]; return [(a[0] + (c[0] - a[0]) * f) * e, 49 + v * 46, (a[1] + (c[1] - a[1]) * f) * e]; }, strahler(0.3, 0.3, 0.3)); for (const [y, r] of [[95, 5], [103, 4], [111, 3]]) { b.quader(r * 2, 7, r * 2, 0, y, 0, w); } b.zylinder(2.4, 0.2, 50, 0, 118, 0, w, 8); b.kugel(1.2, 0, 168, 0, gold); }, { mass: 1.2 });
      b.bei(20, -340, () => steinbruecke(b, 5, 34, 10, stein), { y: 0 }); b.stadt("ziegeldach", 300, [16, 24], [[90, 180, -640, -400]]);
    },
  },
  Palermo: {
    bild: "Kathedrale und Monte Pellegrino",
    grund: "platz",
    pflaster: [0.33, 0.28, 0.2],
    baum: "palme",
    baue(b) {
      b.berg(330, -1500, 620, 380, 400, (r) => (r < 0.45 ? 1 - r * 0.2 : Math.max(0, 0.91 * (1 - ((r - 0.45) / 0.55) ** 0.6))), (y) => (y > 60 ? [0.3, 0.25, 0.2] : [0.1, 0.11, 0.05]));
      b.bei(48, -185, () => { const s = strahler(0.5, 0.37, 0.2); b.quader(110, 20, 24, 0, 0, 0, s); mauer(b, [-55, 12], [55, 12], 3, s, { y0: 19, dick: 2, zinne: 1.4 }); for (const x of [-58, 58]) for (const z of [-10, 10]) { b.quader(7, 34, 7, x, 0, z, s); b.quader(5.4, 7, 5.4, x, 34, z, s); b.pyramide(5.6, 9, 5.6, x, 41, z, s); } kuppel(b, 9, 18, 20, 0, 9, s, strahler(0.4, 0.38, 0.33), 1.1); b.bogenwand(26, 17, 8, -8, 0, 15, s, 3, 6.5, 12); platte(b, [[-13, 0], [13, 0], [0, 6]], 8, -8, 17, 15, s); for (let i = 0; i < 12; i++) b.quader(2, 6, 0.4, -48 + i * 9, 10, 12.4, matt(0.05, 0.035, 0.025)); }, { mass: 1.1 });
      b.stadt("ziegeldach", 170, [10, 18]);
    },
  },
  Vatikanstadt: {
    bild: "Petersplatz",
    grund: "platz",
    pflaster: [0.21, 0.2, 0.19],
    baum: null,
    baue(b) {
      const t = strahler(0.56, 0.5, 0.4);
      for (const s of [-1, 1]) for (let i = 0; i < 24; i++) { const w = -1.05 + (i / 23) * 2.1; for (const r of [0, 7]) { const [x, z] = [26 + s * (56 + r) * Math.cos(w) * 1.15, -122 + (58 + r) * Math.sin(w)]; b.bei(x, z, () => { b.zylinder(1.2, 1, 12, 0, 0, 0, t, 10); if (r) b.teil(0, 14.4, 0, () => statue(b, 3.2, t)); }); } }
      for (const s of [-1, 1]) kurve(b, (k) => { const w = -1.05 + k * 2.1; return [26 + s * 60 * Math.cos(w) * 1.15, 17.2, -122 + 61 * Math.sin(w)]; }, 26, 1.5, t, 4);
      b.bei(26, -122, () => { obelisk(b, 25, 2.7, strahler(0.4, 0.24, 0.17)); });
      b.bei(26, -232, () => { b.quader(114, 40, 14, 0, 0, 0, t); saeulen(b, 8, -34, 34, 3, 8, 26, 1.7, t); b.quader(116, 6, 17, 0, 29, 0, t); platte(b, [[-22, 0], [22, 0], [0, 8]], 4, 0, 35, 8, t); b.quader(114, 9, 12, 0, 36, 0, { ...t, art: "fenster" }); for (let i = 0; i < 13; i++) b.teil(-52 + i * 8.7, 45, 4, () => statue(b, 5.4, t)); kuppel(b, 23, 0, 48, -60, 24, t, strahler(0.3, 0.34, 0.37), 1.25); for (const x of [-32, 32]) kuppel(b, 9, x, 42, -36, 9, t, strahler(0.3, 0.34, 0.37), 1.1); b.quader(90, 44, 110, 0, 0, -60, t); });
      b.viertel("ziegeldach", 40, [18, 24], [120, 320, -330, -190]); b.viertel("ziegeldach", 30, [18, 24], [-260, -80, -330, -190]);
    },
  },
  "San Marino": {
    bild: "Guaita-Festung auf dem Monte Titano",
    grund: "land",
    boden: "saftig",
    baum: "laub",
    baue(b) {
      b.berg(150, -620, 420, 170, 230, (r) => Math.max(0, 1 - r ** 1.7) ** 0.8, (y) => (y > 70 ? [0.3, 0.28, 0.24] : [0.05, 0.085, 0.03]));
      for (const [x, h, y] of [[60, 30, 214], [150, 38, 228], [260, 24, 196]]) b.bei(x, -600, () => { wehrturm(b, 0, 0, 8, h, stein, { rund: false }); mauer(b, [-36, 10], [36, 10], 12, stein); wehrturm(b, -30, 10, 5, 17, stein); b.quader(24, 12, 14, 18, 0, 0, { ...stein, art: "fenster" }); }, { y: y - 14, mass: 1.35 });
      b.viertel("ziegeldach", 50, [8, 13], [-40, 330, -500, -460], 50); b.berg(-900, -2600, 1200, 500, 240, huegel, () => [0.08, 0.11, 0.05]); b.stadt("ziegeldach", 60, [7, 11], [[-400, 700, -900, -100]]);
    },
  },
  Monaco: {
    bild: "Yachthafen und Fürstenpalast",
    wasser: "blau",
    boden: "trocken",
    baum: "palme",
    berge: 0.2,
    baue(b) {
      gipfel(b, [[40, -1500, 900, 520], [700, -1700, 900, 610], [-800, -1500, 800, 430]], [0.25, 0.24, 0.21]);
      b.berg(270, -560, 170, 90, 62, (r) => (r < 0.7 ? 1 : Math.max(0, 1 - ((r - 0.7) / 0.3) ** 0.6)), (y) => (y > 8 ? [0.32, 0.28, 0.22] : [0.08, 0.09, 0.04])); b.bei(255, -550, () => { palast(b, 90, 17, 26, [0.6, 0.47, 0.33], dachrot, { mitte: 0.12, saeulenzahl: 0 }); for (const x of [-46, -30, 40]) wehrturm(b, x, 10, 6, 26, sandstein, { rund: false }); }, { y: 60 });
      b.hangstadt("hell", 230, [18, 70], { x: -20, z: -760, rx: 560, rz: 330, h: 170, farbe: [0.16, 0.16, 0.1] });
      for (let i = 0; i < 16; i++) b.bei(-120 + ((i * 47) % 330), -190 - ((i * 29) % 150), () => { const l = 14 + (i % 5) * 6; b.fuege(b.scheibe([[-0.5, 0], [0.4, 0], [0.56, 0.12], [-0.5, 0.1]].map(([x, y]): [number, number] => [x * l, y * l]), l * 0.2), weiss); b.quader(l * 0.55, l * 0.08, l * 0.16, -l * 0.08, l * 0.1, 0, glas(0.05, 0.06, 0.08)); b.quader(l * 0.36, l * 0.07, l * 0.14, -l * 0.12, l * 0.18, 0, weiss); b.balken([-l * 0.15, l * 0.25, 0], [-l * 0.2, l * 0.42, 0], 0.1, weiss); }, { y: 0, dreh: (i % 3) * 0.4 });
    },
  },
  "Andorra la Vella": {
    bild: "Casa de la Vall in den Pyrenäen",
    grund: "land",
    boden: "saftig",
    berge: 0.9,
    baue(b) {
      gipfel(b, [[-500, -900, 560, 420], [560, -950, 600, 460], [60, -1700, 900, 640]], [0.09, 0.1, 0.06], 380);
      b.bei(45, -140, () => { b.quader(26, 16, 18, 0, 0, 0, { ...stein, art: "fenster" }); b.pyramide(28, 7, 20, 0, 16, 0, schiefer, 0.35); wehrturm(b, 15, 8, 3, 18, stein, { dach: schiefer }); b.quader(7, 13, 7, -18, 0, 4, stein); b.pyramide(8, 6, 8, -18, 13, 4, schiefer); }, { mass: 1.4, dreh: -0.3 });
      b.bei(-22, -170, () => { b.quader(6, 32, 6, 0, 0, 0, stein); for (const y of [12, 19, 26]) b.quader(2, 4, 6.3, 0, y, 0, matt(0.03, 0.03, 0.03)); b.pyramide(6.6, 6, 6.6, 0, 32, 0, schiefer); b.quader(12, 10, 22, 9, 0, -4, stein); b.dach(13, 5, 23, 9, 10, -4, schiefer); }, { mass: 1.2 });
      b.viertel("asia", 70, [9, 18], [-260, 320, -420, -230]);
    },
  },
  Vaduz: {
    bild: "Schloss Vaduz",
    grund: "land",
    boden: "saftig",
    berge: 1,
    baue(b) {
      b.berg(150, -520, 330, 210, 135, huegel, () => [0.04, 0.075, 0.025]); gipfel(b, [[420, -1200, 700, 640], [-300, -1500, 900, 560]], [0.13, 0.13, 0.12], 400);
      b.bei(135, -490, () => { wehrturm(b, 26, 0, 13, 30, putz, { dach: dachrot, dachhoehe: 14 }); b.quader(44, 24, 18, -8, 0, 0, fenster(0.5, 0.48, 0.42)); b.dach(45, 11, 19, -8, 24, 0, dachrot, true); wehrturm(b, -34, 4, 10, 25, putz, { dach: dachrot, dachhoehe: 11 }); mauer(b, [-44, 14], [44, 14], 9, putz); }, { y: 122, mass: 1.35 });
      for (let k = 0; k < 9; k++) for (let i = 0; i < 26; i++) b.bei(-40 + i * 6 + k, -120 - k * 9, () => b.kugel(1, 0, 0.9, 0, matt(0.06, 0.12, 0.03))); // Weinberg
      b.viertel("ziegeldach", 40, [7, 12], [-240, 260, -330, -230]);
    },
  },
  Valletta: {
    bild: "Festungsstadt mit Karmelitenkuppel",
    wasser: "blau",
    boden: "trocken",
    baum: null,
    baue(b) {
      const g = strahler(0.56, 0.43, 0.25);
      b.bei(110, -470, () => { for (const [x0, x1, h] of [[-190, -60, 26], [-60, 80, 32], [80, 210, 24]]) { b.fuege(b.scheibe([[x0, -4], [x1, -4], [x1 - 4, h], [x0 + 4, h]], 26), g); } for (const x of [-60, 80, 206]) { b.pyramide(30, h2(x), 40, x, -4, 6, g, 0.8); kuppel(b, 3, x, h2(x) - 2, 14, 5, g, g, 0.9); } b.bogenwand(80, 15, 4, -6, 32, -2, g, 8, 6, 12); });
      for (let r = 0; r < 4; r++) for (let i = 0; i < 24; i++) b.haus("sand", -90 + i * 17 + r * 5, -505 - r * 24, 14 + b.zufall() * 9, 0, 26 + r * 7);
      b.bei(140, -560, () => { b.zylinder(17, 17, 22, 0, 0, 0, g, 24); kuppel(b, 16, 0, 22, 0, 8, g, strahler(0.5, 0.4, 0.26), 1.4); b.quader(9, 46, 9, 30, 0, 4, g); b.zylinder(5, 0.2, 34, 30, 46, 4, g, 8); }, { y: 40 });
      for (const [x, z, f] of [[20, -150, 0], [60, -210, 1], [-30, -240, 2]]) boot(b, x, z, "fischer", [[0.6, 0.45, 0.05], [0.05, 0.25, 0.5], [0.5, 0.08, 0.06]][f] as [number, number, number], 1.3);
    },
  },
  Luxemburg: {
    bild: "Adolphe-Brücke und Bockfelsen",
    grund: "land",
    boden: "saftig",
    baum: "laub",
    baue(b) {
      b.bei(48, -230, () => { b.bogenwand(88, 48, 8, 0, 0, 5, sandstein, 1, 80, 42); b.bogenwand(88, 48, 8, 0, 0, -9, sandstein, 1, 80, 42); for (const s of [-1, 1]) b.bogenwand(44, 48, 22, s * 66, 0, -2, sandstein, 2, 17, 42); b.quader(230, 2.4, 26, 0, 48, -2, sandstein); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) if (i > 4) b.quader(2, 48 - 42 * Math.sqrt(Math.max(0, 1 - (i * 4.6 / 41) ** 2)), 8, s * i * 4.6, 42 * Math.sqrt(Math.max(0, 1 - (i * 4.6 / 41) ** 2)), 5, sandstein); });
      b.berg(-100, -360, 170, 80, 46, (r) => (r < 0.75 ? 1 : Math.max(0, 1 - ((r - 0.75) / 0.25) ** 0.6)), (y) => (y > 5 ? [0.3, 0.24, 0.17] : [0.05, 0.09, 0.03])); b.berg(260, -360, 180, 90, 47, (r) => (r < 0.75 ? 1 : Math.max(0, 1 - ((r - 0.75) / 0.25) ** 0.6)), () => [0.06, 0.1, 0.035]);
      b.viertel("asia", 26, [9, 14], [-210, -10, -380, -340], 44); b.viertel("asia", 26, [12, 18], [160, 370, -390, -340], 45); b.bei(-60, -365, () => { for (const x of [-14, 0, 14]) { b.quader(8, 26, 8, x, 0, 0, stein); b.zylinder(4.5, 0.2, 40, x, 26, 0, schiefer, 8); } }, { y: 45 });
      b.stadt("asia", 90, [10, 16], [[-300, 500, -520, -100]]); b.quader(30, 0.1, 130, 48, 4.1, -200, glasblau);
    },
  },
  Brüssel: {
    bild: "Atomium",
    grund: "land",
    boden: "saftig",
    baum: "laub",
    baue(b) {
      b.bei(48, -175, () => {
        const s = glas(0.42, 0.44, 0.47); const [e, h] = [30, 52]; const c = Math.PI / 4;
        const ecken: Punkt[] = [[0, 9, 0], [0, h * 1.73 + 9, 0], ...[0, 1, 2].map((i): Punkt => [Math.sin(c + i * 2.094) * e * 0.82, 9 + e, Math.cos(c + i * 2.094) * e * 0.82]), ...[0, 1, 2].map((i): Punkt => [Math.sin(c + 1.047 + i * 2.094) * e * 0.82, 9 + e * 2, Math.cos(c + 1.047 + i * 2.094) * e * 0.82]), [0, 9 + e * 1.5, 0]];
        ecken[1] = [0, 9 + e * 3, 0]; for (const p of ecken) b.kugel(9, ...p, s);
        for (let i = 0; i < 9; i++) for (let k = i + 1; k < 9; k++) { const d = Math.hypot(...ecken[i].map((q, j) => q - ecken[k][j])); if (d < 47 ) b.balken(ecken[i], ecken[k], 1.6, s, 8); }
        for (let i = 0; i < 3; i++) b.balken(ecken[2 + i], [ecken[2 + i][0] * 1.25, 0, ecken[2 + i][2] * 1.25], 1.1, stahl); b.zylinder(12, 12, 3, 0, 0, 0, beton);
      }, { mass: 0.92 });
      b.stadt("altstadt", 140, [10, 18]);
    },
  },
  Brügge: {
    bild: "Belfried an der Gracht",
    wasser: "gruen",
    baum: "laub",
    baue(b) {
      b.bei(140, -500, () => { b.quader(60, 24, 40, 0, 0, 0, { farbe: [0.33, 0.21, 0.13], art: "fenster" }); b.dach(61, 9, 41, 0, 24, 0, schiefer, true); const s = strahler(0.36, 0.23, 0.14); b.quader(17, 46, 17, 0, 0, 12, s); b.quader(13.5, 24, 13.5, 0, 46, 12, s); for (const x of [-7.5, 7.5]) for (const z of [4.5, 19.5]) b.pyramide(3, 11, 3, x, 46, z, s); b.zylinder(6.2, 5.8, 22, 0, 70, 12, s, 8); for (let i = 0; i < 8; i++) b.pyramide(1.4, 5, 1.4, Math.cos(i * 0.785) * 5.8, 92, 12 + Math.sin(i * 0.785) * 5.8, s); uhr(b, 3.3, 0, 60, 18.9); }, { mass: 1.45 });
      b.zeile("ziegelrot", -230, 80, -440, [11, 17], 12); b.zeile("altstadt", 215, 460, -440, [11, 17], 12); b.bei(20, -345, () => { b.bogenwand(60, 14, 8, 0, -2, 0, ziegel, 3, 14, 9); }, { y: 0 });
      b.bei(-60, -620, () => { b.quader(14, 70, 14, 0, 0, 0, ziegel); b.zylinder(8.5, 0.2, 46, 0, 70, 0, ziegel, 8); }); for (let i = 0; i < 7; i++) b.bei(12 + i * 4 + (i % 2) * 3, -62 - i * 6, () => { b.kugel(0.7, 0, 0.4, 0, weiss, 0.6); b.balken([0.6, 0.5, 0], [0.9, 1.6, 0], 0.12, weiss); b.kugel(0.2, 1, 1.7, 0, matt(0.6, 0.25, 0.04)); }, { y: 0 }); // Schwäne
      b.stadt("altstadt", 130, [9, 15], [[80, 215, -620, -400]]);
    },
  },
  Rotterdam: {
    bild: "Erasmusbrücke und Kubushäuser",
    wasser: "braun",
    baum: null,
    baue(b) {
      b.bei(110, -420, () => { const mast = [[-20, 8], [-34, 60], [6, 139]]; b.quader(420, 4, 22, 40, 13, 0, weiss); for (const z of [-8, 8]) { b.balken([mast[0][0], 8, z], [mast[1][0], 60, z * 0.5], 2.4, weiss, 8); b.balken([mast[1][0], 60, z * 0.5], [mast[2][0], 139, 0], 2.2, weiss, 8); } b.balken([-100, 14, 0], [mast[1][0], 60, 0], 1.6, weiss); b.balken([-100, 14, 0], [4, 136, 0], 0.6, stahl); for (let i = 0; i < 16; i++) for (const z of [-9, 9]) b.balken([6 - i * 1.6, 137 - i * 3.2, 0], [218 - i * 12, 16, z], 0.24, stahl, 3); }, { y: 0 });
      for (let i = 0; i < 9; i++) b.bei(-150 + i * 13, -440, () => { b.zylinder(2.6, 2.6, 9, 0, 0, 0, beton, 6); b.teil(0, 15, 0, () => { const g = 8; b.flaeche(1, 1, (u, v) => [(u - 0.5) * 2 * g, g * (u + v - 1) * 1.2, g * (v - 0.5) * 2], strahler(0.68, 0.44, 0.04)); b.zylinder(0.1, g, g * 0.95, 0, -g * 0.95, 0, strahler(0.7, 0.45, 0.04), 4); b.zylinder(g, 0.1, g * 0.95, 0, 0, 0, fenster(0.55, 0.5, 0.42), 4); }); });
      for (const [x, z, h, w] of [[250, -560, 165, 34], [290, -600, 150, 30], [330, -560, 148, 28], [180, -700, 152, 26], [40, -640, 110, 40]]) b.bei(x, z, () => { b.quader(w, h * 0.62, w * 0.8, 0, 0, 0, glas(0.16, 0.18, 0.2)); b.quader(w * 0.8, h * 0.38, w * 0.8, w * 0.22, h * 0.62, 0, glas(0.13, 0.15, 0.17)); });
      boot(b, -10, -210, "faehre", [0.1, 0.1, 0.12], 1.8); b.stadt("hochhaus", 40, [30, 110], [[-3000, 3000, -520, 0]]);
    },
  },
  Genf: {
    bild: "Jet d’Eau vor dem Mont Blanc",
    wasser: "blau",
    baum: "laub",
    berge: 0.9,
    baue(b) {
      gipfel(b, [[420, -3300, 1500, 1050], [-600, -3300, 1300, 720]], [0.16, 0.17, 0.2], 380);
      b.bei(115, -400, () => { const w = licht(0.5, 0.54, 0.6); b.flaeche(12, 20, (u, v) => [(u - 0.5) * (2 + v * 15) + v * v * 13, 140 * Math.sin(v * 1.55), 0], w); for (let i = 0; i < 26; i++) b.balken([12 + i * 0.7, 138 - i * i * 0.13, 0], [18 + i * 1.7, Math.max(0, 100 - i * 6), (i % 5) - 2], 0.35, w, 3); b.kugel(3, 0, 1, 0, w); }, { y: 0, mass: 1.05 });
      b.bei(230, -520, () => { b.quader(26, 30, 60, 0, 0, 0, stein); for (const x of [-11, 11]) b.quader(10, 48, 10, x, 0, 26, stein); b.zylinder(5, 0.2, 40, 0, 30, 0, kupfer, 8); }, { y: 34 }); b.hangstadt("ziegeldach", 110, [12, 20], { x: 230, z: -560, rx: 240, rz: 130, h: 34 });
      for (let i = 0; i < 9; i++) boot(b, -120 + i * 34, -180 - ((i * 53) % 150), "segel", [0.62, 0.62, 0.6]); boot(b, -30, -300, "dampfer", undefined, 1.1); b.stadt("hell", 150, [18, 26], [[60, 420, -760, -400]]);
    },
  },
  Bern: {
    bild: "Bundeshaus über der Aare",
    wasser: "tuerkis",
    baum: "laub",
    berge: 0.6,
    baue(b) {
      b.berg(120, -590, 560, 150, 40, (r) => (r < 0.75 ? 1 : Math.max(0, 1 - ((r - 0.75) / 0.25))), () => [0.045, 0.085, 0.03]);
      b.bei(150, -530, () => { const w: [number, number, number] = [0.36, 0.37, 0.31]; palast(b, 66, 26, 30, w, schiefer, { mitte: 0.4, hoeher: 1.1 }); kuppel(b, 13, 0, 28, 0, 9, stein, kupfer, 1.05); for (const x of [-82, 82]) b.teil(x, 0, 0, () => palast(b, 78, 22, 26, w, schiefer, { mitte: 0.2, saeulenzahl: 0 })); }, { y: 38, mass: 1.05 });
      b.bei(-50, -560, () => { b.quader(13, 60, 13, 0, 0, 0, stein); b.zylinder(6.5, 5.5, 14, 0, 60, 0, stein, 8); b.zylinder(5.5, 0.2, 30, 0, 74, 0, stein, 8); b.quader(26, 22, 64, 0, 0, -36, stein); b.dach(26, 14, 64, 0, 22, -36, dachrot); }, { y: 38 });
      b.bei(20, -350, () => bogenbruecke(b, 150, 34, 38, strahler(0.2, 0.26, 0.24), 4), { y: 0 }); b.viertel("altstadt", 90, [12, 17], [-300, 480, -660, -590], 38);
    },
  },
  Luzern: {
    bild: "Kapellbrücke mit Wasserturm",
    wasser: "gruen",
    baum: "laub",
    berge: 0.8,
    baue(b) {
      gipfel(b, [[-420, -1600, 800, 560], [700, -2100, 1200, 640]], [0.16, 0.16, 0.16], 390);
      b.bei(60, -270, () => { for (let i = 0; i < 26; i++) { const x = -130 + i * 10; const y = Math.sin(i * 0.12) * 6; b.teil(x, 0, y, () => { for (const z of [-2, 2]) b.balken([0, -3, z], [0, 6, z], 0.35, holz); b.quader(10.4, 0.6, 4.6, 0, 3, 0, holz); b.quader(10.4, 1.2, 0.3, 0, 3.4, 2.2, holz); for (let k = 0; k < 5; k++) b.kugel(0.35, -4 + k * 2, 3.7, 2.6, k % 2 ? rot : weiss, 0.8); b.dach(10.6, 2.6, 6.4, 0, 6.4, 0, matt(0.22, 0.085, 0.05), true); }); } b.teil(38, 0, -9, () => { b.zylinder(6, 6, 26, 0, -2, 0, stein, 8); b.zylinder(7.4, 0.2, 13, 0, 24, 0, matt(0.22, 0.085, 0.05), 8); }); }, { y: 0, mass: 1.25, dreh: 0.12 });
      b.bei(150, -480, () => { b.quader(22, 24, 44, 0, 0, 0, weiss); b.dach(23, 10, 45, 0, 24, 0, dachrot); for (const x of [-10, 10]) { b.quader(8, 34, 8, x, 0, 22, weiss); b.profil([[4.6, 0], [5, 4], [2, 9], [2, 12], [0, 18]], x, 34, 22, kupfer, 12); } }, { mass: 1.35, dreh: -0.2 }); b.zeile("ziegeldach", -200, 110, -445, [14, 20]); b.zeile("ziegeldach", 200, 400, -445, [14, 20]); b.stadt("ziegeldach", 120, [10, 17], [[-3000, 3000, -480, 0]]);
    },
  },
  Salzburg: {
    bild: "Festung Hohensalzburg",
    wasser: "gruen",
    baum: "laub",
    berge: 0.7,
    baue(b) {
      b.berg(170, -760, 250, 130, 135, (r) => (r < 0.5 ? 1 - r * 0.1 : Math.max(0, 0.95 * (1 - ((r - 0.5) / 0.5) ** 0.8))), (y) => (y > 70 ? [0.25, 0.24, 0.21] : [0.04, 0.075, 0.025]));
      b.bei(170, -735, () => { b.quader(74, 32, 24, 0, 0, 0, fenster(0.62, 0.6, 0.55)); b.dach(75, 9, 25, 0, 32, 0, schiefer, true); for (const x of [-60, -38, 44, 74]) { wehrturm(b, x, 6, 9, 25 + (x > 40 ? 6 : 0), putz, { rund: x % 4 === 0, dach: schiefer, dachhoehe: 9 }); } mauer(b, [-110, 14], [110, 14], 15, putz); }, { y: 122, mass: 1.15 });
      b.bei(120, -520, () => { for (const x of [-13, 13]) { b.quader(13, 48, 13, x, 0, 0, weiss); b.profil([[7, 0], [7.5, 5], [4, 10], [4, 15], [0, 21]], x, 48, 0, kupfer, 8); } b.quader(30, 34, 60, 0, 0, -30, weiss); kuppel(b, 13, 0, 34, -50, 14, weiss, kupfer, 1.1); }, { mass: 1.2 });
      b.bei(10, -540, () => { b.quader(20, 24, 46, 0, 0, 0, weiss); b.quader(9, 50, 9, 0, 0, 24, weiss); b.profil([[5.5, 0], [6, 5], [2.6, 10], [2.6, 14], [0, 24]], 0, 50, 24, kupfer, 8); }); b.stadt("hell", 230, [13, 20], [[70, 170, -640, -400], [-3000, 3000, -3000, -640]]);
    },
  },
  Innsbruck: {
    bild: "Bunte Häuser am Inn vor der Nordkette",
    wasser: "tuerkis",
    baum: "nadel",
    berge: 1,
    baue(b) {
      gipfel(b, [[-300, -1700, 900, 760], [260, -1800, 900, 900], [800, -1700, 900, 780], [-900, -1800, 900, 700]], [0.19, 0.19, 0.2], 480);
      const f: [number, number, number][] = [[0.62, 0.42, 0.12], [0.5, 0.22, 0.2], [0.24, 0.4, 0.34], [0.6, 0.55, 0.42], [0.2, 0.3, 0.46], [0.6, 0.3, 0.12]];
      for (let i = 0; i < 22; i++) b.bei(-190 + i * 25, -448, () => { const h = 24 + ((i * 7) % 9); b.quader(24.6, h, 18, 0, -3, 0, { farbe: f[i % 6], art: "fenster" }); b.pyramide(26, 7, 19, 0, h - 3, 0, schiefer, 0.55); b.quader(5, h * 0.7, 2, (i % 2 ? 5 : -5), 3, 9.5, { farbe: f[(i + 2) % 6], art: "fenster" }); });
      b.bei(140, -500, () => { b.quader(12, 44, 12, 0, 0, 0, stein); b.zylinder(7, 6.4, 9, 0, 44, 0, stein, 16); b.profil([[7, 0], [7.4, 4], [3.4, 9], [3.4, 13], [0, 21]], 0, 53, 0, kupfer, 16); }, { mass: 1.3 });
      b.bei(20, -900, () => { b.zylinder(5, 4, 44, 0, 0, 0, beton, 14); b.quader(12, 7, 12, 0, 44, 0, glasblau); kurve(b, (t) => [t * 80, 46 - 46 * t ** 0.7, 0], 14, 1.8, stahl); }, { y: 110, mass: 1.4 }); b.berg(20, -900, 330, 190, 120, huegel, () => [0.03, 0.06, 0.02]); b.stadt("asia", 90, [12, 18], [[-3000, 3000, -480, 0]]);
    },
  },
  Graz: {
    bild: "Uhrturm auf dem Schlossberg und Kunsthaus",
    baum: "laub",
    baue(b) {
      b.berg(180, -640, 210, 130, 96, (r) => Math.max(0, 1 - r ** 2) ** 0.85, () => [0.045, 0.085, 0.028]);
      b.bei(170, -590, () => { b.quader(12, 18, 12, 0, 0, 0, putz); b.quader(14, 6, 14, 0, 16, 0, holz); for (let d = 0; d < 4; d++) b.teil(0, 11, 0, () => { b.fuege(b.scheibe(Array.from({ length: 24 }, (_, i): [number, number] => [Math.cos(i * 0.2618) * 4.7, Math.sin(i * 0.2618) * 4.7]), 0.3).translate(0, 0, 6.2), putz); b.balken([0, 0, 6.6], [2.6, 2.6, 6.6], 0.3, gold); b.balken([0, 0, 6.6], [-1.8, 0.6, 6.6], 0.4, gold); }, d * 1.5708); b.pyramide(16.5, 14, 16.5, 0, 22, 0, dachrot, 0.12); mauer(b, [-40, 9], [40, 9], 7, stein); }, { y: 82, mass: 1.9 });
      b.bei(40, -450, () => { b.flaeche(30, 14, (u, v) => { const w = -u * 6.283; const a = v * Math.PI * 0.5; return [Math.cos(w) * 34 * Math.cos(a) * (1 + 0.16 * Math.sin(w * 2)), 7 + 19 * Math.sin(a), Math.sin(w) * 21 * Math.cos(a)]; }, glas(0.07, 0.17, 0.28)); for (let i = 0; i < 11; i++) b.teil(-22 + i * 4.4, 23 - Math.abs(i - 5) * 0.9, (i % 3) * 5 - 5, () => { b.balken([0, 0, 0], [0.9, 4, 2], 1.1, glas(0.07, 0.17, 0.28), 8); }); b.zylinder(22, 26, 8, 0, 0, 0, glas(0.2, 0.22, 0.24), 20); }, { mass: 1.35 }); b.stadt("ziegeldach", 260, [12, 18], [[-10, 90, -520, -400], [100, 260, -760, -560]]);
    },
  },
  Krakau: {
    bild: "Marienkirche und Tuchhallen",
    grund: "platz",
    pflaster: [0.26, 0.24, 0.22],
    baum: "laub",
    baue(b) {
      b.bei(70, -190, () => { for (const [x, h] of [[-11, 58], [11, 48]]) { b.quader(11, h, 11, x, 0, 0, ziegel); for (let y = 12; y < h - 6; y += 10) b.quader(2, 6, 11.4, x, y, 0, matt(0.05, 0.035, 0.03)); } b.zylinder(5.6, 5, 9, -11, 58, 0, ziegel, 8); b.zylinder(4, 0.2, 21, -11, 67, 0, kupfer, 8); for (let i = 0; i < 8; i++) b.zylinder(0.8, 0.1, 9, -11 + Math.cos(i * 0.785) * 5, 66, Math.sin(i * 0.785) * 5, kupfer, 5); b.kugel(2, -11, 72, 0, gold, 0.6); b.profil([[6, 0], [6, 3], [3, 8], [0, 12]], 11, 48, 0, kupfer, 8); b.quader(28, 28, 58, 0, 0, -32, ziegel); b.dach(28, 18, 58, 0, 28, -32, matt(0.2, 0.1, 0.06)); }, { dreh: -0.35 });
      b.bei(-10, -170, () => { b.bogenwand(100, 8, 18, 0, 0, 0, strahler(0.52, 0.4, 0.24), 15, 4.4, 6); b.quader(96, 7, 12, 0, 8, 0, strahler(0.52, 0.4, 0.24)); for (let i = 0; i < 25; i++) b.pyramide(2.2, 3, 1.6, -47 + i * 3.9, 15, 6, strahler(0.52, 0.4, 0.24)); b.dach(96, 5, 11, 0, 14, 0, dachrot, true); for (const x of [-48, 48, 0]) platte(b, [[-8, 0], [8, 0], [5, 5], [0, 9], [-5, 5]], 3, x, 13, 9, strahler(0.52, 0.4, 0.24)); }, { dreh: 0.25 });
      b.stadt("ziegeldach", 170, [14, 19]);
    },
  },
  Danzig: {
    bild: "Krantor an der Mottlau",
    wasser: "gruen",
    baum: null,
    baue(b) {
      b.bei(110, -440, () => { for (const x of [-10, 10]) b.zylinder(8, 8, 30, x, -2, 0, ziegel, 20); b.quader(16, 40, 12, 0, 8, 3, holz); b.quader(15, 13, 16, 0, 28, 8, holz); b.quader(13, 9, 14, 0, 41, 9, holz); b.dach(16, 13, 22, 0, 50, 4, dachrot); for (const x of [-10, 10]) b.zylinder(8.8, 0.3, 8, x, 28, 0, dachrot, 20); b.quader(6, 20, 0.5, 0, 0, 9.2, matt(0.02, 0.015, 0.01)); }, { mass: 1.6 });
      const f: [number, number, number][] = [[0.42, 0.3, 0.16], [0.36, 0.13, 0.09], [0.5, 0.45, 0.34], [0.22, 0.28, 0.24], [0.5, 0.34, 0.16]];
      for (let i = 0; i < 34; i++) { const x = -240 + i * 17; if (x > 72 && x < 148) continue; const h = 26 + ((i * 11) % 9); b.bei(x, -448, () => { b.quader(16, h, 16, 0, -3, 0, { farbe: f[i % 5], art: "fenster" }); platte(b, [[-8, 0], [8, 0], [6, 4], [3.4, 5], [2, 11], [-2, 11], [-3.4, 5], [-6, 4]], 1.6, 0, h - 3, 7.4, { farbe: f[i % 5], art: "strahler" }); b.dach(16, 10, 15, 0, h - 3, -0.6, dachrot); }); }
      b.bei(220, -640, () => { b.quader(34, 34, 100, 0, 0, -30, ziegel); b.dach(35, 20, 100, 0, 34, -30, dachrot); b.quader(20, 78, 20, 0, 0, 24, ziegel); b.dach(20, 9, 20, 0, 78, 24, dachrot, true); }, { mass: 1.2, dreh: 0.4 }); b.bei(20, -620, () => { b.quader(10, 60, 10, 0, 0, 0, ziegel); b.profil([[6, 0], [6, 5], [3, 10], [3, 18], [1.4, 24], [0, 36]], 0, 60, 0, kupfer, 8); }, { mass: 1.15 }); boot(b, 20, -240, "dau", [0.5, 0.46, 0.36], 1.8);
      b.stadt("ziegelrot", 100, [13, 19], [[-3000, 3000, -480, 0]]);
    },
  },
  Budapest: {
    bild: "Parlament und Kettenbrücke",
    wasser: "blau",
    baum: null,
    baue(b) {
      const w = strahler(0.56, 0.5, 0.39);
      b.bei(165, -470, () => { b.quader(230, 24, 44, 0, 0, 0, { ...w, art: "fenster" }); b.dach(228, 13, 34, 0, 24, 0, matt(0.2, 0.08, 0.06), true); for (let i = 0; i < 25; i++) { b.quader(1.8, 28, 2, -114 + i * 9.5, 0, 23, w); b.pyramide(1.8, 7, 1.8, -114 + i * 9.5, 28, 23, w); } b.zylinder(17, 17, 40, 0, 0, 0, w, 16); b.profil(Array.from({ length: 9 }, (_, i): [number, number] => [15 * Math.cos(i * 0.185), 24 * Math.sin(i * 0.19)]), 0, 40, 0, matt(0.24, 0.09, 0.06), 16); for (let i = 0; i < 16; i++) b.zylinder(1, 0.1, 13, Math.cos(i * 0.3927) * 17, 38, Math.sin(i * 0.3927) * 17, w, 5); b.zylinder(3, 0.2, 32, 0, 63, 0, w, 8); for (const x of [-34, 34, -112, 112]) for (const z of [-19, 19]) { b.quader(5, 36, 5, x, 0, z, w); b.zylinder(2.8, 0.1, 20, x, 36, z, w, 8); } });
      b.bei(-80, -400, () => { haengebruecke(b, 190, 48, 15, strahler(0.4, 0.36, 0.29), stahl); for (const x of [-95, 95]) b.bogenwand(24, 42, 13, x, -4, 0, strahler(0.4, 0.36, 0.29), 1, 9, 34); }, { y: 0, dreh: 0.35 });
      b.stadt("hell", 260, [16, 24], [[30, 300, -540, -400]]);
    },
  },
  Bratislava: {
    bild: "Burg und UFO-Brücke",
    wasser: "braun",
    baum: "laub",
    baue(b) {
      b.berg(200, -640, 220, 140, 82, (r) => Math.max(0, 1 - r ** 2) ** 0.8, () => [0.055, 0.09, 0.035]);
      b.bei(200, -620, () => { b.quader(66, 30, 52, 0, 0, 0, fenster(0.7, 0.68, 0.62)); b.pyramide(67, 12, 53, 0, 30, 0, matt(0.36, 0.13, 0.07), 0.72); for (const x of [-32, 32]) for (const z of [-25, 25]) { b.quader(11, 40, 11, x, 0, z, weiss); b.pyramide(12, 13, 12, x, 40, z, matt(0.36, 0.13, 0.07), 0.12); } }, { y: 76, mass: 1.15, dreh: 0.3 });
      b.bei(20, -420, () => { b.quader(330, 4, 20, 0, 14, 0, stahl); for (const z of [-8, 8]) b.balken([70, 0, z], [92, 84, z * 0.7], 2.2, stahl); b.zylinder(6, 17, 5, 92, 84, 0, stahl, 28); b.zylinder(17, 13, 5, 92, 89, 0, glasblau, 28); for (const x of [-80, -30, 20]) b.balken([90, 82, 0], [x, 16, 0], 0.5, stahl); b.balken([92, 82, 0], [160, 16, 0], 0.7, stahl); }, { y: 0, dreh: 0.2 }); b.bei(110, -500, () => kirche(b, { turm: 82, tuerme: 1, breite: 12, schiff: [52, 28], helm: "spitz", helmhoehe: 34, wand: stein, haube: kupfer, dach: dachrot })); b.stadt("ziegeldach", 200, [11, 18], [[90, 300, -760, -540]]);
    },
  },
  Ljubljana: {
    bild: "Drachenbrücke und Burg",
    wasser: "gruen",
    baum: "laub",
    baue(b) {
      b.berg(160, -640, 220, 130, 92, huegel, () => [0.04, 0.08, 0.025]); b.bei(160, -625, () => { mauer(b, [-46, 10], [46, 10], 14, stein); wehrturm(b, 10, 0, 6, 36, putz, { rund: false, dach: dachrot }); wehrturm(b, -44, 8, 9, 19, stein, { dach: dachrot, dachhoehe: 9 }); b.quader(60, 17, 14, -4, 0, -6, fenster(0.55, 0.5, 0.42)); b.dach(61, 7, 15, -4, 17, -6, dachrot, true); }, { y: 86, mass: 1.25 });
      const gruenspan = strahler(0.14, 0.36, 0.28); b.bei(60, -120, () => { b.bogenwand(66, 9.5, 14, 0, -4, 0, beton, 1, 52, 8); b.quader(80, 1, 15, 0, 5.4, 0, beton); for (const x of [-34, 34]) for (const z of [-6.5, 6.5]) { b.quader(4, 6.5, 3.4, x, 4, z, beton); b.teil(x, 10.5, z, () => { const s = x < 0 ? 1 : -1; b.kugel(1.5, 0, 1.4, 0, gruenspan, 1.1); kurve(b, (t) => [s * (0.6 + 2 * t), 2 + 2.6 * Math.sin(t * 2), 0], 6, 0.5, gruenspan); b.kugel(0.75, s * 2.8, 4.4, 0, gruenspan, 0.8); kurve(b, (t) => [-s * (0.8 + 3 * t), 0.8 + Math.sin(t * 5) * 0.6, 0], 7, 0.35, gruenspan); for (const w of [-1, 1]) platte(b, [[0, 0], [-s * 3.4, 3.6], [-s * 2.4, 1.6], [-s * 3.6, 0.8]], 0.2, 0, 2, w * 0.8, gruenspan, w * 0.4); }); } }, { y: 0, dreh: 0.18 }); b.stadt("ziegeldach", 210, [12, 18], [[80, 240, -760, -540]]);
    },
  },
  Zagreb: {
    bild: "Markuskirche mit buntem Dach",
    grund: "platz",
    pflaster: [0.24, 0.22, 0.2],
    baum: "laub",
    baue(b) {
      b.bei(48, -135, () => { b.quader(20, 13, 34, 0, 0, 0, putz); for (let i = 0; i < 5; i++) b.quader(20.3, 7, 1.8, 0, 4, -13 + i * 6.4, matt(0.08, 0.06, 0.05)); const rauten = (y: number, x: number): [number, number, number] => ((Math.floor(x * 0.5 + 50) + Math.floor(y * 0.7 + 50)) % 3 === 0 ? [0.5, 0.06, 0.04] : (Math.floor(x * 0.5 + 50) + Math.floor(y * 0.7 + 50)) % 3 === 1 ? [0.62, 0.6, 0.55] : [0.05, 0.12, 0.35]); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let k = 0; k < 14; k++) b.balken([s * (11 - i * 1.22), 13 + i * 1.5, -16 + k * 2.5], [s * (9.9 - i * 1.22), 14.4 + i * 1.5, -16 + k * 2.5], 1.15, { farbe: rauten(i * 1.43, k * 2), art: "strahler" }, 4); b.quader(7, 22, 7, -9, 0, 16, putz); b.profil([[4.4, 0], [4.8, 3], [2, 6], [2, 9], [0, 13]], -9, 22, 16, schiefer, 10); b.quader(5, 7, 0.6, 3, 0, 17.2, holz); }, { dreh: 0.95, mass: 1.2 });
      b.bei(190, -420, () => { for (const x of [-12, 12]) { b.quader(12, 62, 12, x, 0, 0, stein); b.zylinder(6.5, 0.2, 44, x, 62, 0, stein, 8); } b.quader(32, 34, 66, 0, 0, -36, stein); b.dach(33, 16, 66, 0, 34, -36, dachrot); }); b.stadt("ziegeldach", 170, [10, 15]);
    },
  },
  Dubrovnik: {
    bild: "Stadtmauern über der Adria",
    grund: "meer",
    boden: "trocken",
    wasser: "tuerkis",
    baum: "zypresse",
    baue(b) {
      const k = strahler(0.56, 0.5, 0.4); insel(b, 150, -560, 330, 140, 14, [0.32, 0.29, 0.23], [0.3, 0.28, 0.24]);
      b.bei(150, -470, () => { const p: [number, number][] = [[-215, -20], [-140, 14], [-40, 26], [70, 26], [160, 10], [220, -30]]; p.slice(1).forEach((q, i) => mauer(b, p[i], q, 26, k, { dick: 7, zinne: 3 })); for (const [x, z] of p) wehrturm(b, x, z, 11, 32, k); wehrturm(b, -190, -90, 20, 52, k); }, { y: 8 }); b.viertel("ziegeldach", 130, [12, 19], [-20, 320, -660, -500], 27, 0.95);
      b.bei(180, -580, () => { b.quader(20, 32, 30, 0, 0, 0, putz); kuppel(b, 9, 0, 32, 0, 10, putz, strahler(0.3, 0.33, 0.34), 1.1); }, { y: 16 }); b.bei(90, -580, () => { b.quader(9, 40, 9, 0, 0, 0, k); kuppel(b, 4, 0, 40, 0, 4, k, k); }, { y: 16 }); b.berg(260, -1300, 1300, 420, 330, (r) => Math.max(0, 1 - r) ** 0.8, () => [0.28, 0.27, 0.21]); insel(b, -330, -720, 150, 80, 34, [0.04, 0.075, 0.03]); boot(b, -20, -220, "segel", [0.62, 0.62, 0.6], 1.3);
    },
  },
  Sarajevo: {
    bild: "Sebilj-Brunnen in der Baščaršija",
    grund: "platz",
    pflaster: [0.27, 0.25, 0.23],
    baum: "laub",
    berge: 0.35,
    baue(b) {
      b.bei(27, -88, () => { b.zylinder(6.4, 6, 1.4, 0, 0, 0, stein, 8); b.zylinder(4, 4, 7, 0, 1.4, 0, holz, 8); for (let i = 0; i < 8; i++) b.teil(0, 1.4, 0, () => { b.quader(2, 4, 0.2, 0, 1.8, 3.8, matt(0.3, 0.2, 0.1)); b.zylinder(0.2, 0.2, 7, 1.6, 0, 3.9, holz, 6); }, i * 0.785); b.zylinder(6.6, 6.2, 0.5, 0, 8.2, 0, holz, 8); b.profil([[6.4, 0], [4, 1.4], [3, 3.6], [1.6, 5], [0, 5.6]], 0, 8.6, 0, kupfer, 8); b.zylinder(0.15, 0.05, 2, 0, 14, 0, gold, 6); }, { mass: 1.35 });
      b.hangstadt("ziegeldach", 110, [7, 11], { x: 330, z: -520, rx: 320, rz: 260, h: 130 }); b.hangstadt("ziegeldach", 100, [7, 11], { x: -330, z: -560, rx: 330, rz: 260, h: 150 });
      for (const [x, z] of [[82, -190], [-34, -210]]) b.bei(x, z, () => { b.quader(20, 11, 20, 0, 0, 0, stein); kuppel(b, 9, 0, 11, 0, 3, stein, strahler(0.3, 0.33, 0.34), 0.85); minarett(b, 14, 8, 42, putz); }); b.zeile("asia", -90, 2, -135, [6, 8], 9); b.zeile("asia", 58, 170, -140, [6, 8], 9);
    },
  },
  Mostar: {
    bild: "Stari Most über der Neretva",
    wasser: "tuerkis",
    baum: "zypresse",
    boden: "trocken",
    berge: 0.2,
    baue(b) {
      const k = strahler(0.52, 0.47, 0.38); b.bei(125, -400, () => { const n = 22; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * 2 - 1; const u = Math.sqrt(Math.max(0, 1 - t * t)); b.quader(5.2, 6 + 6 * (1 - Math.abs(t)) + 0.1 + (1 - u) * 22, 12, t * 57, 3 + u * 40 - (1 - u) * 22, 0, k); } for (const s of [-1, 1]) { b.quader(22, 60, 26, s * 74, -6, -2, k); b.pyramide(23, 9, 27, s * 74, 54, -2, k, 0.5); b.quader(60, 28, 20, s * 108, -6, 0, k); } }, { y: 0, mass: 1.15, dreh: 0.12 });
      for (const [x, z] of [[-60, -480], [280, -500]]) b.bei(x, z, () => { b.quader(26, 14, 26, 0, 0, 0, k); kuppel(b, 11, 0, 14, 0, 4, k, strahler(0.3, 0.33, 0.33), 0.9); minarett(b, 20, 6, 56, k); }, { mass: 1.2 }); b.berg(100, -1700, 1500, 500, 330, (r) => Math.max(0, 1 - r) ** 0.8, () => [0.3, 0.28, 0.22]); b.hangstadt("asia", 80, [8, 13], { x: -110, z: -560, rx: 260, rz: 150, h: 44 }); b.hangstadt("asia", 70, [8, 13], { x: 340, z: -560, rx: 220, rz: 150, h: 50 });
    },
  },
  Belgrad: {
    bild: "Dom des Heiligen Sava",
    grund: "platz",
    pflaster: [0.32, 0.31, 0.29],
    baum: "laub",
    baue(b) {
      b.bei(52, -200, () => { b.quader(70, 26, 60, 0, 0, 0, weiss); b.quader(46, 38, 46, 0, 0, 0, weiss); for (const [x, z] of [[0, 30], [-35, 0], [35, 0]]) { kuppel(b, 13, x, 24, z, 1, weiss, kupfer, 1); } b.bogenwand(24, 26, 4, 0, 0, 38, weiss, 3, 5, 16); for (const x of [-29, -20, 20, 29]) for (const y of [5, 15]) b.quader(3, 6, 0.6, x, y, 30.2, matt(0.05, 0.06, 0.07)); b.zylinder(19, 19, 14, 0, 38, 0, weiss, 28); for (let i = 0; i < 20; i++) b.teil(0, 41, 0, () => b.quader(2, 9, 0.5, 0, 0, 18.9, matt(0.05, 0.06, 0.07)), i * 0.314); kuppel(b, 19, 0, 52, 0, 1, weiss, kupfer, 1); for (const x of [-26, 26]) for (const z of [-24, 24]) { b.quader(8, 40, 8, x, 0, z, weiss); kuppel(b, 4.4, x, 40, z, 5, weiss, kupfer, 1.1); b.quader(0.4, 5, 0.4, x, 51, z, gold); } b.quader(0.9, 12, 0.9, 0, 74, 0, gold); b.quader(6, 0.9, 0.9, 0, 80, 0, gold); }, { dreh: -0.3, mass: 1.05 });
      b.stadt("ziegeldach", 150, [12, 26]);
    },
  },
  Podgorica: {
    bild: "Millennium-Brücke über die Morača",
    wasser: "tuerkis",
    boden: "trocken",
    baum: "zypresse",
    berge: 0.45,
    baue(b) {
      b.bei(90, -440, () => { b.quader(330, 3.4, 20, 0, 18, 0, weiss); b.balken([-40, 0, 0], [22, 72, 0], 3, weiss, 10); for (let i = 0; i < 12; i++) for (const z of [-8, 8]) b.balken([-40 + 62 * (0.42 + i * 0.05), 72 * (0.42 + i * 0.05), 0], [30 + i * 11, 20, z], 0.24, weiss, 3); for (let i = 0; i < 9; i++) b.balken([-40 + 62 * (0.5 + i * 0.055), 72 * (0.5 + i * 0.055), 0], [-78 - i * 3, 20, i % 2 ? 7 : -7], 0.24, weiss, 3); }, { y: 0, dreh: 0.12, mass: 1.15 });
      b.bei(240, -600, () => { b.quader(36, 24, 30, 0, 0, 0, stein); for (const x of [-15, 15]) { b.quader(8, 38, 8, x, 0, 13, stein); kuppel(b, 4, x, 38, 13, 4, stein, gold); } kuppel(b, 9, 0, 24, 0, 10, stein, gold, 1); }, { mass: 1.3 }); gipfel(b, [[-300, -2300, 900, 420], [500, -2500, 1100, 520]], [0.29, 0.28, 0.24]); b.stadt("ziegeldach", 170, [10, 30], [[200, 290, -680, -400]]);
    },
  },
  Pristina: {
    bild: "Nationalbibliothek mit 99 Kuppeln",
    grund: "land",
    boden: "wiese",
    baum: "laub",
    baue(b) {
      b.bei(46, -150, () => { for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) { const h = 9 + ((i * 5 + k * 3) % 4) * 4; b.quader(11, h, 11, -36 + i * 12, 0, 12 - k * 12, fenster(0.42, 0.4, 0.36)); kuppel(b, 4.6, -36 + i * 12, h, 12 - k * 12, 0.6, weiss, glas(0.45, 0.46, 0.46), 0.95); for (let n = 0; n < 9; n++) b.quader(0.35, h, 0.35, -41 + i * 12 + n * 1.25, 0, 17.9 - k * 12, stahl); } b.quader(24, 26, 20, 0, 0, -8, fenster(0.42, 0.4, 0.36)); kuppel(b, 9, 0, 26, -8, 1, weiss, glas(0.45, 0.46, 0.46), 1); }, { dreh: -0.3, mass: 1.15 });
      b.bei(-46, -170, () => { b.quader(14, 16, 26, 0, 0, 0, ziegel); b.dach(15, 6, 27, 0, 16, 0, schiefer); }); b.stadt("ziegeldach", 170, [12, 34]);
    },
  },
  Skopje: {
    bild: "Steinerne Brücke und Reiterdenkmal",
    wasser: "braun",
    baum: "laub",
    baue(b) {
      b.bei(110, -345, () => steinbruecke(b, 9, 25, 14, sandstein), { y: 0, dreh: 0.08 }); b.bei(150, -450, () => { for (let i = 0; i < 3; i++) b.zylinder(17 - i * 3, 17 - i * 3, 2, 0, i * 2, 0, marmor, 28); b.zylinder(4, 3.6, 26, 0, 6, 0, marmor, 20); for (const y of [12, 20, 28]) b.zylinder(4.6, 4.6, 1.4, 0, y, 0, strahler(0.3, 0.18, 0.08), 20); b.teil(0, 32, 0, () => reiter(b, 17, strahler(0.3, 0.18, 0.08)), -0.4); }, { mass: 1.35 }); for (const [x, w] of [[250, 90], [30, 90]]) b.bei(x, -470, () => { palast(b, w, 26, 24, [0.6, 0.57, 0.5], null, { mitte: 0.24, saeulenzahl: 8 }); if (x > 100) kuppel(b, 9, 0, 30, 0, 6, weiss, strahler(0.3, 0.33, 0.35)); }, { mass: 1.1 }); b.berg(-300, -1700, 900, 420, 340, huegel, () => [0.06, 0.09, 0.04]); b.bei(-300, -1700, () => { for (let i = 0; i < 4; i++) b.balken([i % 2 ? 6 : -6, 0, i < 2 ? 6 : -6], [0, 60, 0], 1.6, stahl); b.quader(4, 66, 4, 0, 0, 0, stahl); b.quader(42, 4, 4, 0, 44, 0, stahl); }, { y: 335, mass: 1.6 }); b.stadt("ziegeldach", 160, [10, 24], [[-30, 310, -560, -400]]);
    },
  },
  Tirana: {
    bild: "Skanderbeg-Platz und Pyramide",
    grund: "platz",
    pflaster: [0.38, 0.32, 0.27],
    baum: "laub",
    berge: 0.3,
    baue(b) {
      b.bei(18, -95, () => { b.quader(10, 5, 5, 0, 0, 0, stein); b.teil(0, 5, 0, () => reiter(b, 11, strahler(0.16, 0.12, 0.08))); }, { dreh: 0.25 }); b.bei(72, -185, () => { for (let i = 0; i < 12; i++) b.teil(0, 0, 0, () => { b.balken([0, 24, 4], [0, 0, 36], 1.8, weiss, 4); for (let k = 0; k < 8; k++) b.quader(8 - k * 0.4, 0.6, 3, 0, 1.8 + k * 2.8, 32 - k * 3.6, beton); }, i * 0.5236); b.zylinder(33, 3, 24, 0, 0, 0, glas(0.1, 0.13, 0.15), 12); for (const [x, z, f] of [[-30, 26, rot], [36, 20, strahler(0.6, 0.42, 0.05)], [20, 36, strahler(0.05, 0.25, 0.45)]] as const) b.quader(6, 6, 6, x, 0, z, f); }, { mass: 1.05 }); b.bei(-36, -160, () => { b.quader(20, 9, 20, 0, 0, 0, strahler(0.5, 0.38, 0.24)); kuppel(b, 8, 0, 9, 0, 3, putz, strahler(0.4, 0.2, 0.12), 0.9); minarett(b, 13, 6, 34, putz); b.teil(28, 0, 4, () => uhrturm(b, 32, 6, sandstein, dachrot)); }); b.stadt("bunt", 170, [14, 32]);
    },
  },
  Sofia: {
    bild: "Alexander-Newski-Kathedrale",
    grund: "platz",
    pflaster: [0.42, 0.33, 0.13],
    baum: "laub",
    berge: 0.4,
    baue(b) {
      b.bei(50, -175, () => { const [g, kp] = [strahler(0.62, 0.4, 0.09), strahler(0.16, 0.34, 0.28)]; b.quader(56, 17, 70, 0, 0, -10, putz); for (const x of [-20, 20]) b.quader(16, 22, 54, x, 0, -10, putz); b.quader(30, 28, 40, 0, 0, -10, putz); kuppel(b, 13, 0, 28, -10, 9, putz, g, 0.8); for (const [x, z, y] of [[-19, 6, 22], [19, 6, 22], [-19, -30, 22], [19, -30, 22]]) kuppel(b, 6, x, y, z, 5, putz, kp, 0.8); b.quader(20, 38, 14, 0, 0, 24, putz); b.bogenwand(12, 9, 12, 0, 38, 24, putz, 2, 3.4, 7); kuppel(b, 6.4, 0, 47, 24, 3, putz, g, 1); b.bogenwand(58, 9, 4, 0, 0, 33, putz, 7, 5, 7); for (let i = 0; i < 9; i++) b.quader(2.4, 6, 0.5, -24 + i * 6, 10, 25.4, matt(0.06, 0.05, 0.04)); }, { dreh: -0.4, mass: 1.15 }); gipfel(b, [[-200, -3000, 1700, 640]], [0.1, 0.12, 0.1], 470); b.stadt("ziegeldach", 170, [14, 24]);
    },
  },
  Bukarest: {
    bild: "Parlamentspalast",
    grund: "platz",
    pflaster: [0.3, 0.3, 0.28],
    baum: "laub",
    baue(b) {
      b.bei(75, -290, () => { const f: [number, number, number] = [0.6, 0.56, 0.47]; for (const [w, h, t] of [[250, 24, 90], [200, 40, 76], [150, 56, 62], [96, 72, 50], [60, 84, 40]]) { b.quader(w, h, t, 0, 0, 0, { farbe: f, art: "fenster" }); b.quader(w + 2, 1.6, t + 2, 0, h, 0, putz); } b.bogenwand(96, 20, 4, 0, 0, 46, putz, 9, 7, 16); saeulen(b, 12, -44, 44, 24, 40, 14, 1.4, putz); for (const x of [-94, 94]) b.quader(20, 48, 80, x, 0, 0, { farbe: f, art: "fenster" }); }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.bei(38 + s * 12 - i, -80 - i * 14, () => { b.balken([0, 0, 0], [0, 7, 0], 0.13, matt(0.05, 0.05, 0.05)); b.kugel(0.5, 0, 7.2, 0, licht(2, 1.7, 1.1)); }); b.bei(26, -150, () => { b.zylinder(13, 13, 1, 0, 0, 0, marmor, 32); for (let i = 0; i < 12; i++) kurve(b, (t) => [Math.cos(i * 0.5236) * t * 9, 1 + 9 * t * (1.6 - t * 1.5), Math.sin(i * 0.5236) * t * 9], 6, 0.2, licht(0.5, 0.55, 0.6), 4); }); b.stadt("hell", 170, [24, 38], [[-70, 220, -400, -200]]);
    },
  },
  Chișinău: {
    bild: "Triumphbogen und Kathedrale",
    grund: "platz",
    pflaster: [0.3, 0.27, 0.24],
    baum: "laub",
    baue(b) {
      b.bei(28, -100, () => { triumphbogen(b, 13, 15, 10, weiss); uhr(b, 1.5, 0, 13.5, 5.4); }, { mass: 1.25 }); b.bei(48, -185, () => { b.quader(36, 15, 36, 0, 0, 0, weiss); for (let d = 0; d < 4; d++) b.teil(0, 0, 0, () => { saeulen(b, 6, -11, 11, 0, 21, 13, 0.9, weiss); b.quader(26, 2.4, 6, 0, 13, 20, weiss); platte(b, [[-13, 0], [13, 0], [0, 5]], 5, 0, 15.4, 20, weiss); }, d * 1.5708); kuppel(b, 12, 0, 15, 0, 8, weiss, strahler(0.3, 0.33, 0.36), 0.9); b.quader(0.5, 5, 0.5, 0, 40, 0, gold); }, { mass: 1.1 }); b.bei(98, -170, () => { b.quader(9, 12, 9, 0, 0, 0, weiss); b.bogenwand(8, 11, 8, 0, 12, 0, weiss, 1, 4, 8); b.zylinder(3.4, 3.4, 7, 0, 23, 0, weiss, 14); kuppel(b, 3.6, 0, 30, 0, 1, weiss, strahler(0.3, 0.33, 0.36), 1); }, { mass: 1.2 }); b.stadt("tropen", 160, [9, 22]);
    },
  },
  Kyjiw: {
    bild: "Höhlenkloster und Mutter-Heimat-Statue",
    wasser: "blau",
    baum: "laub",
    baue(b) {
      b.berg(150, -680, 640, 200, 72, huegel, () => [0.045, 0.09, 0.03]); b.bei(250, -660, () => { b.pyramide(30, 38, 30, 0, 0, 0, stein, 0.5); b.teil(0, 38, 0, () => { statue(b, 58, stahl, "schwert"); b.quader(9, 13, 1.2, -13, 46, 2, stahl); b.balken([-8, 45, 0], [-13, 56, 2], 1.6, stahl); }); }, { y: 66, mass: 1.15 });
      const gr = strahler(0.12, 0.3, 0.2); for (const [x, h, m] of [[60, 20, 1.2], [110, 16, 0.9], [10, 15, 0.9], [160, 15, 0.8]]) b.bei(x, -620, () => { b.quader(26, h, 24, 0, 0, 0, weiss); for (const [dx, dz, r] of [[0, 0, 5.4], [-9, 8, 3.4], [9, 8, 3.4], [-9, -8, 3.4], [9, -8, 3.4]]) { b.zylinder(r, r, r * 1.8, dx, h, dz, weiss, 16); b.profil([[r, 0], [r * 1.2, r * 0.7], [r * 0.9, r * 1.5], [r * 0.3, r * 2.1], [r * 0.25, r * 2.8], [0, r * 3.5]], dx, h + r * 1.8, dz, dx || dz ? gr : gold, 18); } }, { y: 66, mass: m }); b.bei(84, -640, () => { for (const [r, y, h] of [[10, 0, 26], [8, 26, 18], [6, 44, 14], [4.6, 58, 12]]) { b.zylinder(r, r, h, 0, y, 0, weiss, 8); b.zylinder(r * 1.12, r * 1.12, 1.2, 0, y + h - 1.2, 0, weiss, 8); } b.profil([[4.6, 0], [5.2, 3], [2, 7], [1.6, 10], [0, 14]], 0, 70, 0, gold, 16); }, { y: 66, mass: 1.1 }); b.stadt("hell", 130, [14, 40], [[-3000, 3000, -900, 0]]);
    },
  },
  Odesa: {
    bild: "Opernhaus und Potemkinsche Treppe",
    grund: "platz",
    pflaster: [0.22, 0.2, 0.19],
    baum: "laub",
    baue(b) {
      b.bei(48, -165, () => { const w = strahler(0.62, 0.48, 0.28); b.zylinder(27, 27, 12, 0, 0, 0, { ...w, art: "fenster" }, 40); for (let i = 0; i < 20; i++) { const a = i * 0.165; b.zylinder(0.7, 0.6, 9, Math.cos(a) * 27.8, 12, Math.sin(a) * 27.8, weiss, 10); } b.zylinder(26, 26, 9, 0, 12, 0, { ...w, art: "fenster" }, 40); b.zylinder(28.6, 28.6, 1.4, 0, 21, 0, weiss, 40); b.zylinder(20, 20, 9, 0, 22, -4, { ...w, art: "fenster" }, 40); b.profil([[21, 0], [17, 6], [9, 9], [0, 10]], 0, 31, -4, strahler(0.3, 0.34, 0.36), 40); b.quader(24, 26, 12, 0, 0, 24, w); b.bogenwand(20, 13, 3, 0, 0, 31, weiss, 3, 4.4, 10); platte(b, [[-12, 0], [12, 0], [0, 6]], 6, 0, 26, 27, w); b.quader(6, 5, 3, 0, 31, 27, strahler(0.16, 0.12, 0.09)); b.quader(40, 26, 46, 0, 0, -30, { ...w, art: "fenster" }); }); for (let i = 0; i < 18; i++) b.quader(32 - i * 0.6, 0.45, 2, -28, 4 + i * 0.42, -90 - i * 2, strahler(0.36, 0.33, 0.3)); b.bei(-28, -130, () => { b.quader(4, 5, 4, 0, 0, 0, strahler(0.35, 0.14, 0.1)); b.teil(0, 5, 0, () => statue(b, 5, kupfer)); }, { y: 11.6 }); b.stadt("ziegeldach", 170, [13, 20]);
    },
  },
  Minsk: {
    bild: "Nationalbibliothek, ein Kristall aus Glas",
    grund: "land",
    baum: "birke",
    baue(b) {
      b.bei(48, -175, () => { b.zylinder(38, 34, 9, 0, 0, 0, glas(0.18, 0.2, 0.22), 40); const r = 31; const g = glas(0.16, 0.24, 0.32); const c = r * 0.86; const e = r * 0.42; for (let i = 0; i < 8; i++) { const [w0, w1] = [i, i + 1].map((k) => (k + 0.5) * 0.7854); const p = (w: number, q: number, y: number): Punkt => [Math.cos(w) * q, 46 + y, Math.sin(w) * q]; const stufen: [number, number][] = [[e * 1.3, -c], [r, -e], [r, e], [e * 1.3, c]]; for (let k = 0; k < 3; k++) { const [[q0, y0], [q1, y1]] = [stufen[k], stufen[k + 1]]; b.flaeche(1, 1, (u, v) => { const [q, y] = [q0 + (q1 - q0) * v, y0 + (y1 - y0) * v]; const [a, d] = [p(w1, q, y), p(w0, q, y)]; return [a[0] + (d[0] - a[0]) * u, a[1], a[2] + (d[2] - a[2]) * u]; }, k === 1 ? g : glas(0.22, 0.3, 0.37)); b.balken(p(w0, q0, y0), p(w0, q1, y1), 0.5, licht(0.25, 0.45, 0.8), 4); } } b.zylinder(e * 1.3, e * 1.3, 0.5, 0, 46 + c, 0, stahl, 8); b.zylinder(13, 13, 12, 0, 8, 0, beton, 12); }, { mass: 1.05 }); b.stadt("hell", 170, [24, 55]);
    },
  },
  Vilnius: {
    bild: "Kathedrale und Gediminas-Turm",
    grund: "platz",
    pflaster: [0.34, 0.31, 0.29],
    baum: "laub",
    baue(b) {
      b.bei(50, -155, () => { b.quader(34, 15, 58, 0, 0, -14, weiss); tempelvorn(b, 34, 19, 6); b.dach(35, 6, 58, 0, 15, -14, strahler(0.3, 0.33, 0.35)); for (const [x, y] of [[0, 24.5], [-15, 19], [15, 19]]) b.teil(x, y, 16, () => statue(b, 5, weiss)); }, { mass: 1.15, dreh: -0.25 }); b.bei(-10, -145, () => { b.zylinder(7, 6.6, 18, 0, 0, 0, weiss, 20); b.zylinder(6, 5.6, 12, 0, 18, 0, weiss, 8); b.zylinder(5, 4.6, 9, 0, 30, 0, weiss, 8); uhr(b, 1.8, 0, 35, 4.9); b.profil([[5, 0], [4, 3], [1.4, 5], [1.4, 8], [0, 14]], 0, 39, 0, strahler(0.28, 0.22, 0.16), 12); }, { mass: 1.15 }); b.berg(130, -330, 130, 90, 50, huegel, () => [0.045, 0.09, 0.03]); b.bei(130, -330, () => { b.zylinder(10, 9, 20, 0, 0, 0, ziegel, 8); b.balken([0, 20, 0], [0, 34, 0], 0.2, stahl); for (const [y, s] of [[31, strahler(0.6, 0.42, 0.03)], [29.4, strahler(0.03, 0.25, 0.1)], [27.8, strahler(0.45, 0.04, 0.04)]] as const) b.quader(8, 1.6, 0.2, 4, y, 0, s); }, { y: 48, mass: 1.3 }); b.stadt("ziegeldach", 180, [11, 17]);
    },
  },
  Riga: {
    bild: "Schwarzhäupterhaus und Petrikirche",
    grund: "platz",
    pflaster: [0.25, 0.23, 0.21],
    baum: null,
    baue(b) {
      b.bei(38, -128, () => { for (const [x, w, h] of [[-9, 19, 15], [12, 20, 14]]) { b.quader(w, h, 26, x, 0, -13, { farbe: [0.42, 0.13, 0.08], art: "fenster" }); const g = strahler(0.42, 0.13, 0.08); const zacken: [number, number][] = [[-w / 2, 0], [w / 2, 0], [w / 2, 3], [w * 0.38, 3.4], [w * 0.38, 7], [w * 0.25, 7.4], [w * 0.25, 11], [w * 0.12, 11.4], [w * 0.1, 15], [-w * 0.1, 15], [-w * 0.12, 11.4], [-w * 0.25, 11], [-w * 0.25, 7.4], [-w * 0.38, 7], [-w * 0.38, 3.4], [-w / 2, 3]]; platte(b, zacken, 1.4, x, h, 0, g); for (const y of [0, 5, 10]) b.quader(w + 0.6, 0.6, 0.6, x, y + 4, 0.3, weiss); b.dach(w - 1, 13, 25, x, h, -13, dachrot); uhr(b, 2, x, h + 4, 0.8); for (const [ex, ey] of [[-0.44, 3.4], [0.44, 3.4], [-0.31, 7.4], [0.31, 7.4], [0, 15]]) b.teil(x + ex * w, h + ey, 0, () => statue(b, 2.4, gold)); b.quader(3.4, 5.5, 0.6, x, 0, 0.4, weiss); } }, { mass: 1.5 }); b.bei(110, -215, () => { b.quader(13, 48, 13, 0, 0, 0, ziegel); for (const [y, r, h] of [[48, 6.4, 12], [66, 4.8, 11], [82, 3.4, 9]]) { b.zylinder(r, r * 0.9, h, 0, y, 0, kupfer, 8); b.profil([[r * 1.15, 0], [r * 0.9, 3], [r * 0.6, 7]], 0, y + h, 0, kupfer, 8); } b.zylinder(1.6, 0.1, 26, 0, 97, 0, kupfer, 8); b.quader(26, 24, 60, 0, 0, -34, ziegel); b.dach(27, 14, 60, 0, 24, -34, dachrot); }); b.stadt("buntdach", 170, [13, 19]);
    },
  },
  Tallinn: {
    bild: "Viru-Tor und mittelalterliche Stadtmauer",
    grund: "land",
    baum: "laub",
    baue(b) {
      for (const x of [22, 52]) b.bei(x, -110, () => wehrturm(b, 0, 0, 5.4, 18, stein, { dach: matt(0.38, 0.13, 0.06), dachhoehe: 13 })); for (const [p, q] of [[[-190, -150], [-120, -140]], [[-120, -140], [-55, -128]], [[-55, -128], [22, -116]], [[52, -116], [120, -128]], [[120, -128], [200, -150]]] as [[number, number], [number, number]][]) b.bei(0, 0, () => { mauer(b, p, q, 11, stein, { dick: 3 }); b.teil(p[0], 0, p[1], () => wehrturm(b, 0, 0, 6, 20, stein, { dach: matt(0.38, 0.13, 0.06), dachhoehe: 13 })); });
      b.bei(120, -330, () => { b.quader(14, 66, 14, 0, 0, 0, putz); b.zylinder(8.4, 0.2, 58, 0, 66, 0, schiefer, 8); b.quader(26, 30, 60, 0, 0, -34, putz); b.dach(27, 18, 60, 0, 30, -34, dachrot); }); b.berg(-40, -420, 160, 80, 34, (r) => (r < 0.75 ? 1 : 1 - (r - 0.75) / 0.25), () => [0.06, 0.09, 0.035]); b.bei(-30, -410, () => { b.quader(30, 18, 30, 0, 0, 0, strahler(0.45, 0.22, 0.2)); for (const [x, z, r] of [[0, 0, 5], [-10, 10, 3], [10, 10, 3]]) zwiebel(b, x, z, 26, r, schiefer); b.teil(46, 0, 0, () => wehrturm(b, 0, 0, 5, 42, stein)); }, { y: 33 }); b.viertel("buntdach", 60, [10, 16], [-150, 190, -300, -160]); b.stadt("buntdach", 60, [9, 14], [[-150, 200, -560, -100]]);
    },
  },
  Helsinki: {
    bild: "Weißer Dom am Senatsplatz",
    grund: "platz",
    pflaster: [0.27, 0.26, 0.26],
    baum: null,
    baue(b) {
      b.bei(46, -190, () => { for (let i = 0; i < 22; i++) b.quader(96, 0.6, 30 - i, 0, i * 0.6, 34 - i * 0.5, strahler(0.45, 0.43, 0.4)); b.teil(0, 13, 0, () => { b.quader(30, 18, 30, 0, 0, 0, weiss); for (let d = 0; d < 4; d++) b.teil(0, 0, 0, () => { b.quader(22, 16, 12, 0, 0, 18, weiss); saeulen(b, 6, -10, 10, 0, 25.4, 14, 1, weiss); b.quader(23, 2.4, 14, 0, 14, 19, weiss); platte(b, [[-12, 0], [12, 0], [0, 5]], 14, 0, 16.4, 19, weiss); }, d * 1.5708); b.zylinder(9.4, 9.4, 16, 0, 18, 0, weiss, 28); for (let i = 0; i < 16; i++) b.zylinder(0.6, 0.6, 12, Math.cos(i * 0.3927) * 9.8, 19, Math.sin(i * 0.3927) * 9.8, weiss, 8); kuppel(b, 9.6, 0, 34, 0, 0.6, weiss, kupfer, 1.15); for (const x of [-15, 15]) for (const z of [-15, 15]) { b.quader(7, 26, 7, x, 0, z, weiss); kuppel(b, 3.2, x, 26, z, 3, weiss, kupfer, 1.1); } }); }); b.bei(-30, -150, () => palast(b, 60, 15, 18, [0.62, 0.48, 0.2], schiefer), { dreh: 1.1 }); b.bei(150, -180, () => palast(b, 60, 15, 18, [0.62, 0.48, 0.2], schiefer), { dreh: -1.1 }); b.bei(16, -88, () => { b.quader(3, 3.6, 3, 0, 0, 0, strahler(0.3, 0.16, 0.12)); b.teil(0, 3.6, 0, () => statue(b, 3.6, kupfer)); }); b.stadt("hell", 130, [16, 22]);
    },
  },
  Oslo: {
    bild: "Opernhaus und Barcode-Skyline",
    baum: "nadel",
    berge: 0.15,
    baue(b) {
      b.bei(110, -430, () => { const m = strahler(0.74, 0.74, 0.74); b.flaeche(1, 1, (u, v) => [-95 + u * 190, -1.5 + v * 15 * (1 - u * 0.6) + (v > 0.5 ? 0 : 0), 60 - v * 60], m); b.flaeche(1, 1, (u, v) => [-95 + u * 90, 1 + u * 27 + v * 3, 30 - v * 46], m); b.quader(66, 26, 34, 14, 0, -8, glas(0.2, 0.27, 0.3)); b.fuege(b.scheibe([[-46, 25], [54, 30], [52, 32.5], [-46, 28]], 52).translate(14, 0, -6), m); b.quader(44, 18, 26, 16, 28, -14, strahler(0.55, 0.55, 0.55)); }, { y: 2, mass: 1.15, dreh: 0.12 }); [[44, 9], [58, 12], [36, 8], [66, 14], [50, 9], [62, 11], [40, 13], [54, 8], [70, 12], [46, 10], [60, 9]].reduce((x, [h, w], i) => { b.bei(x + w * 0.8, -580, () => b.quader(w * 1.6, h * 1.35, 60, 0, 0, 0, i % 3 === 0 ? glas(0.14, 0.16, 0.18) : i % 3 === 1 ? fenster(0.6, 0.6, 0.58) : fenster(0.2, 0.19, 0.18))); return x + w * 1.6 + 5; }, 5); b.bei(-60, -450, () => { const f = fenster(0.24, 0.1, 0.065); b.quader(50, 28, 30, 0, 0, 0, f); for (const x of [-20, 20]) b.quader(18, 60, 22, x, 0, -8, f); }, { mass: 1.05 }); boot(b, 20, -240, "segel", [0.62, 0.62, 0.6], 1.2); b.berg(60, -2100, 1900, 500, 260, huegel, () => [0.03, 0.055, 0.025]); b.stadt("ziegelrot", 120, [12, 22], [[-100, 280, -660, -400]]);
    },
  },
  Bergen: {
    bild: "Hansehäuser von Bryggen",
    baum: "nadel",
    baue(b) {
      const f: [number, number, number][] = [[0.42, 0.07, 0.04], [0.62, 0.42, 0.1], [0.62, 0.6, 0.54], [0.36, 0.05, 0.03], [0.55, 0.26, 0.07]]; for (let i = 0; i < 19; i++) b.bei(-110 + i * 19, -446, () => { const h = 17 + (i % 3); b.quader(18, h, 34, 0, -2, -10, { farbe: f[i % 5], art: "fenster" }); b.dach(19.5, 13, 35, 0, h - 2, -10, matt(0.09, 0.08, 0.08)); b.fuege(b.scheibe([[-9, 0], [9, 0], [0, 12]], 0.6).translate(0, h - 2, 7.6), { farbe: f[i % 5], art: "strahler" }); b.quader(3.4, 5, 0.6, 0, h - 1, 7.8, matt(0.6, 0.6, 0.55)); }); b.quader(420, 3, 16, 80, -1, -420, holz); b.berg(-40, -1100, 640, 420, 360, huegel, (y) => (y > 260 ? [0.16, 0.16, 0.14] : [0.03, 0.06, 0.022])); b.berg(560, -1200, 620, 420, 440, huegel, (y) => (y > 280 ? [0.17, 0.16, 0.15] : [0.03, 0.06, 0.022])); b.hangstadt("holz", 150, [8, 13], { x: 120, z: -700, rx: 520, rz: 220, h: 100, farbe: [0.04, 0.08, 0.03] }); boot(b, 40, -230, "dschunke", [0.5, 0.48, 0.42], 1.5); boot(b, 130, -290, "fischer", [0.5, 0.1, 0.06], 1.5); boot(b, -30, -300, "fischer", [0.1, 0.2, 0.35], 1.5);
    },
  },
  Malmö: {
    bild: "Turning Torso und Öresundbrücke",
    grund: "meer",
    boden: "strand",
    baum: null,
    baue(b) {
      insel(b, 200, -640, 420, 130, 4, [0.09, 0.12, 0.05]); b.bei(135, -600, () => { for (let i = 0; i < 9; i++) for (let k = 0; k < 6; k++) b.teil(0, i * 21.5 + k * 3.3, 0, () => { b.quader(27, 3.1, 25, 0, 0, 0, glas(0.4, 0.42, 0.44)); b.fuege(b.scheibe([[-13, 0], [0, -6], [13, 0]], 3.1).rotateX(-1.5708).translate(0, 1.55, -12), glas(0.4, 0.42, 0.44)); }, ((i * 6 + k) / 54) * 1.5708); for (let i = 0; i < 20; i++) { const [a, c] = [i / 20, (i + 1) / 20].map((t) => t * 1.5708 + 2.6); b.balken([Math.cos(a) * 19, i * 9.6, -Math.sin(a) * 19], [Math.cos(c) * 19, i * 9.6 + 9.6, -Math.sin(c) * 19], 0.8, weiss); } }, { y: 4 }); b.bei(-500, -1700, () => { schraegseil(b, 490, 200, 62, beton, { form: "H" }); b.quader(2600, 9, 20, 0, 58, 0, beton); for (let i = -9; i < 10; i++) if (Math.abs(i) > 2) b.quader(9, 62, 18, i * 130, 0, 0, beton); }, { y: 0, dreh: 0.35 }); b.viertel("hell", 60, [12, 22], [-60, 460, -700, -570], 4);
    },
  },
  Reykjavík: {
    bild: "Hallgrímskirkja",
    grund: "land",
    boden: "tundra",
    baum: null,
    berge: 0.25,
    baue(b) {
      b.bei(48, -165, () => { const s = strahler(0.52, 0.51, 0.47); for (let i = 0; i < 15; i++) for (const q of [-1, 1]) { const h = 62 * Math.exp(-i * 0.24) + 4; b.quader(2.2, h, 6 + (14 - i) * 0.2, q * (4 + i * 2.2), 0, 0, s); } b.quader(8, 62, 10, 0, 0, 0, s); b.pyramide(8, 11, 10, 0, 62, 0, s, 0.12); b.quader(0.6, 6, 0.6, 0, 72, 0, s); b.quader(3, 0.6, 0.6, 0, 75, 0, s); b.quader(4, 9, 0.6, 0, 0, 5.4, matt(0.05, 0.04, 0.03)); b.quader(3, 22, 0.6, 0, 18, 5.3, glas(0.1, 0.12, 0.14)); b.quader(22, 26, 52, 0, 0, -28, s); b.dach(23, 13, 52, 0, 26, -28, s); }, { mass: 1.05 }); b.bei(30, -92, () => { b.fuege(b.scheibe([[-3, 0], [3, 0], [2, 5], [-1.6, 5]], 3), strahler(0.3, 0.17, 0.14)); b.teil(0, 5, 0, () => statue(b, 5, kupfer)); }); for (let i = 0; i < 70; i++) { const [x, z] = [(b.zufall() - 0.5) * 560, -150 - b.zufall() * 260]; if (Math.abs(x + z * 0.27) > 48) b.haus("holz", x, z, 6 + b.zufall() * 4); } b.berg(-500, -2800, 1700, 500, 430, (r) => Math.max(0, 1 - r) ** 0.6, (y) => (y > 280 ? [0.62, 0.65, 0.7] : [0.12, 0.13, 0.15]));
    },
  },
  Tórshavn: {
    bild: "Grasdachhäuser auf Tinganes",
    grund: "meer",
    boden: "saftig",
    baum: null,
    baue(b) {
      insel(b, 140, -330, 190, 60, 9, [0.055, 0.12, 0.03], [0.09, 0.09, 0.085]); const dunkelrot = { farbe: [0.32, 0.045, 0.03] as [number, number, number], art: "fenster" as const }; for (let i = 0; i < 20; i++) b.bei(30 + ((i * 53) % 210), -318 - (i % 4) * 11, () => { const w = 15 + (i % 4) * 4; b.quader(w, 4, 10, 0, -3, 0, stein); b.quader(w, 7, 10, 0, 1, 0, i % 5 === 2 ? { farbe: [0.03, 0.03, 0.03], art: "fenster" } : dunkelrot); b.dach(w + 1, 5.6, 11.5, 0, 8, 0, matt(0.06, 0.14, 0.03), true); }, { y: 9 }); for (const [x, z, r, h] of [[-420, -1500, 700, 390], [500, -1300, 900, 470], [1300, -1700, 800, 560], [-1200, -1800, 700, 420]]) b.berg(x, z, r, 330, h, (t) => (t < 0.3 ? 1 - t * 0.5 : Math.max(0, 0.85 * (1 - ((t - 0.3) / 0.7) ** 0.8))), (y) => (Math.sin(y * 0.13) > 0.6 ? [0.09, 0.09, 0.085] : [0.05, 0.11, 0.03])); boot(b, 20, -190, "fischer", [0.1, 0.25, 0.45], 1.7); boot(b, 74, -240, "fischer", [0.55, 0.5, 0.45], 1.5); boot(b, -60, -300, "segel", [0.5, 0.1, 0.06], 1.3); b.viertel("holz", 50, [7, 10], [320, 760, -1080, -960], 40, 1.4);
    },
  },
  Nuuk: {
    bild: "Bunte Holzhäuser und Eisberge",
    grund: "meer",
    boden: "tundra",
    wasser: "blau",
    baum: null,
    baue(b) {
      insel(b, 170, -420, 260, 80, 17, [0.12, 0.115, 0.1], [0.11, 0.105, 0.1]); for (let i = 0; i < 44; i++) b.haus("holz", 10 + b.zufall() * 330, -390 - b.zufall() * 60, 6 + b.zufall() * 4, b.zufall() - 0.5, 16); b.bei(120, -392, () => { b.quader(14, 9, 26, 0, 0, 0, strahler(0.45, 0.05, 0.035)); b.dach(15, 8, 27, 0, 9, 0, matt(0.08, 0.08, 0.09)); b.quader(6, 17, 6, 0, 0, 14, strahler(0.45, 0.05, 0.035)); b.pyramide(6.6, 13, 6.6, 0, 17, 14, matt(0.08, 0.08, 0.09)); }, { y: 16, mass: 1.35, dreh: 0.4 }); for (const [x, z, r, h] of [[-70, -260, 22, 24], [30, -210, 10, 9], [-180, -430, 50, 44], [90, -250, 7, 5], [420, -560, 60, 60], [-20, -170, 5, 3.6]]) b.berg(x, z, r * 1.3, r, h, (t) => Math.max(0, 1 - t ** 4) * (1 - 0.5 * t) * (1 + 0.35 * Math.sin(t * 7 + x)), (y) => (y < 2.5 ? [0.25, 0.5, 0.58] : [0.68, 0.76, 0.82])); gipfel(b, [[-500, -2300, 800, 720], [500, -2500, 1100, 900], [1500, -2400, 900, 640], [-1500, -2600, 900, 600]], [0.17, 0.16, 0.17], 420);
    },
  },
  Thessaloniki: {
    bild: "Weißer Turm an der Uferpromenade",
    grund: "meer",
    boden: "trocken",
    wasser: "blau",
    baum: "palme",
    baue(b) {
      insel(b, 260, -560, 560, 170, 4, [0.3, 0.28, 0.24], [0.33, 0.31, 0.28]); b.bei(110, -420, () => { wehrturm(b, 0, 0, 13, 34, strahler(0.62, 0.56, 0.45)); wehrturm(b, 0, 0, 6.5, 42, strahler(0.62, 0.56, 0.45)); for (const [w, y] of [[0.8, 8], [1.6, 16], [2.3, 12], [1.2, 25], [2, 27]]) b.quader(1, 2.6, 0.8, Math.cos(w) * 13.2, y, Math.sin(w) * 13.2, matt(0.03, 0.025, 0.02)); b.balken([0, 42, 0], [0, 54, 0], 0.2, stahl); }, { y: 4, mass: 1.5 }); for (let i = 0; i < 26; i++) b.haus("hell", 190 + (i % 13) * 34, -480 - Math.floor(i / 13) * 40, 26 + b.zufall() * 9, 0, 4, 1.3); for (let i = 0; i < 9; i++) b.haus("hell", -200 + i * 32, -520, 24 + b.zufall() * 9, 0, 4, 1.2); for (let i = 0; i < 9; i++) b.teil(240 + i * 5, 4, -404 + (i % 3) * 5, () => { b.balken([0, 0, 0], [0, 13 + (i % 4) * 3, 0], 0.12, stahl); b.kugel(2.4, 0, 14 + (i % 4) * 3, 0, strahler(0.5, 0.5, 0.52), 0.35); }); b.berg(400, -1700, 1500, 500, 330, huegel, () => [0.14, 0.14, 0.08]); boot(b, 0, -230, "dau", [0.35, 0.1, 0.07], 1.7);
    },
  },
  Santorin: {
    bild: "Weiße Häuser von Oia mit blauen Kuppeln",
    grund: "meer",
    boden: "lava",
    wasser: "blau",
    baum: null,
    baue(b) {
      b.berg(260, -560, 380, 210, 120, (r) => (r < 0.55 ? 1 - r * 0.08 : Math.max(0, 0.95 * (1 - ((r - 0.55) / 0.45) ** 0.75))), (y) => (Math.sin(y * 0.24) > 0.4 ? [0.27, 0.1, 0.07] : y > 60 ? [0.2, 0.15, 0.12] : [0.11, 0.08, 0.07])); const blau = strahler(0.05, 0.2, 0.52); for (let i = 0; i < 95; i++) { const s = b.zufall(); const x = 30 + b.zufall() * 420; const t = Math.abs(x - 260) / 380; const [z, y] = [-390 - s * 70 - t * t * 90, 76 + s * 34 - t * 16]; b.bei(x, z, () => { const w = 9 + b.zufall() * 8; b.quader(w, 9, 11, 0, -3, 0, weiss); if (i % 4 === 0) kurveTonne(b, w, 6); else if (i % 9 === 1) kuppel(b, 4.6, 0, 6, 0, 1.6, weiss, blau, 0.95); b.quader(2, 3.4, 0.3, 1.5, 0, 5.6, i % 3 ? blau : matt(0.05, 0.05, 0.06)); }, { y }); } b.bei(120, -404, () => { b.quader(20, 12, 24, 0, -3, 0, weiss); kuppel(b, 8.4, 0, 9, 0, 4, weiss, blau, 0.95); for (const x of [-4, 0, 4]) b.bogenwand(4, 6, 2, x, 9, 14, weiss, 1, 2.2, 4.4); platte(b, [[-3, 0], [3, 0], [0, 3.4]], 2, 0, 15, 14, weiss); }, { y: 100, mass: 1.5 }); b.bei(330, -420, () => { b.zylinder(7, 6.4, 14, 0, -2, 0, weiss, 20); b.zylinder(7.4, 0.3, 7, 0, 12, 0, stroh2, 20); for (let i = 0; i < 12; i++) b.balken([0, 14, 8], [Math.cos(i * 0.5236) * 11, 14 + Math.sin(i * 0.5236) * 11, 8], 0.16, holz, 3); }, { y: 104 }); insel(b, -300, -1100, 330, 150, 60, [0.1, 0.075, 0.07], [0.09, 0.07, 0.065]); boot(b, 0, -220, "segel", [0.62, 0.62, 0.6], 1.2); boot(b, -80, -330, "faehre", [0.5, 0.5, 0.5], 2);
    },
  },
  Nikosia: {
    bild: "Famagusta-Tor und Selimiye-Moschee",
    grund: "land",
    boden: "trocken",
    baum: "palme",
    baue(b) {
      const s = strahler(0.56, 0.42, 0.23); b.bei(30, -125, () => { for (const x of [-1, 1]) for (let r = 0; r < 6; r++) b.quader(66 - r * 0.8, 1.45, 12 - r * 0.5, x * 42, r * 1.5, 0, r % 2 ? strahler(0.5, 0.37, 0.2) : s); b.bogenwand(22, 15, 14, 0, 0, 0, s, 1, 8, 11); b.quader(8, 11, 1, 0, 0, -5, strahler(0.2, 0.1, 0.05)); b.quader(24, 1.6, 15, 0, 15, 0, s); for (const x of [-7, 7]) b.fuege(b.scheibe(kreis(1.2, x, 11, 14), 0.4).translate(0, 0, 7), matt(0.05, 0.04, 0.03)); for (let i = 0; i < 9; i++) b.quader(1.6, 1.6, 2, -10 + i * 2.5, 16.6, 6, s); }); b.bei(70, -215, () => { b.bogenwand(38, 26, 5, 0, 0, 24, s, 3, 9, 19); b.quader(34, 28, 62, 0, 0, -10, s); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) b.balken([q * 26, 0, 14 - i * 11], [q * 16, 26, 14 - i * 11], 1.2, s); for (const x of [-15, 15]) { b.quader(11, 30, 11, x, 0, 22, s); minarett(b, x, 22, 62, s); } }, { mass: 1.2, dreh: -0.3 }); b.stadt("sand", 200, [7, 14]); gipfel(b, [[-300, -2700, 900, 330], [500, -2900, 1200, 420], [1300, -2700, 900, 340]], [0.3, 0.26, 0.2]);
    },
  },
  "Sankt Petersburg": {
    bild: "Auferstehungskirche am Gribojedow-Kanal",
    baum: "birke",
    baue(b) {
      const farben = [strahler(0.62, 0.4, 0.05), strahler(0.06, 0.24, 0.5), strahler(0.1, 0.36, 0.2), strahler(0.62, 0.6, 0.55)]; b.bei(140, -460, () => { const z = strahler(0.36, 0.17, 0.09); b.quader(34, 26, 46, 0, 0, 0, z); b.quader(20, 34, 30, 0, 0, 0, z); b.quader(16, 46, 16, -26, 0, 0, z); const hell = strahler(0.6, 0.56, 0.46); for (const y of [7, 15, 25]) b.quader(35, 0.9, 47, 0, y, 0, hell); for (const y of [7, 15, 25, 35, 45]) b.quader(17, 0.9, 17, -26, y, 0, hell); for (const [x, y] of [...[-12, -4, 4, 12].flatMap((q) => [[q, 1], [q, 16]]), ...[1, 16, 26, 36].map((q) => [-26, q])]) { const v = x === -26 ? 8 : 23; b.fuege(b.scheibe([[-2.4, 0], [2.4, 0], [2.4, 4.4], [0, 7], [-2.4, 4.4]], 0.5).translate(x, y, v), hell); b.fuege(b.scheibe([[-1.4, 0], [1.4, 0], [1.4, 3.8], [0, 5.4], [-1.4, 3.8]], 0.7).translate(x, y, v + 0.1), matt(0.05, 0.07, 0.1)); } for (const [x, q, y, r, i] of [[0, 0, 34, 6, 3], [-11, 12, 28, 4, 0], [11, 12, 28, 4, 1], [-11, -12, 28, 4, 2], [11, -12, 28, 4, 1], [-26, 0, 46, 7, 0]]) { b.zylinder(r * 0.7, r * 0.7, r * 2.2, x, y, q, putz, 14); b.profil([[r * 0.7, 0], [r * 1.12, r * 0.6], [r * 1.18, r * 1.1], [r * 0.8, r * 1.9], [r * 0.25, r * 2.6], [0, r * 3.3]], x, y + r * 2.2, q, i === 0 ? gold : { farbe: (h) => (Math.floor(h * 0.9) % 2 ? (farben[i].farbe as [number, number, number]) : [0.6, 0.58, 0.5]), art: "strahler" }, 20); b.quader(0.3, r, 0.3, x, y + r * 5.4, q, gold); } b.zylinder(6, 0.6, 26, 0, 40, 0, putz, 8); b.profil([[2, 0], [3.6, 2], [3.4, 4], [1, 8], [0, 11]], 0, 64, 0, farben[2], 18); for (let i = 0; i < 6; i++) platte(b, [[-3, 0], [3, 0], [2.4, 3], [0, 5], [-2.4, 3]], 1, -14 + i * 5.6, 26, 23, farben[i % 4]); }, { mass: 1.45, dreh: 0.35 }); for (const [x0, x1] of [[-260, 60], [220, 460]]) for (let x = x0; x < x1; x += 34) b.bei(x, -446, () => palast(b, 33, 21, 16, ([[0.6, 0.42, 0.14], [0.5, 0.3, 0.26], [0.26, 0.42, 0.36], [0.58, 0.54, 0.44]] as [number, number, number][])[Math.abs(Math.round(x / 34)) % 4], schiefer, { saeulenzahl: 4, ecken: false })); b.bei(20, -640, () => { b.quader(56, 28, 56, 0, 0, 0, stein); for (let d = 0; d < 4; d++) b.teil(0, 0, 0, () => saeulen(b, 8, -18, 18, 4, 30, 20, 1.4, strahler(0.35, 0.2, 0.16)), d * 1.5708); b.zylinder(13, 13, 22, 0, 28, 0, stein, 24); kuppel(b, 13.4, 0, 50, 0, 2, stein, gold, 1.15); }, { mass: 1.2 }); b.bei(20, -340, () => { b.bogenwand(70, 9, 12, 0, -3, 0, stein, 1, 46, 7); }, { y: 0 }); b.stadt("ziegeldach", 120, [16, 22], [[-60, 260, -760, -400]]);
    },
  },
  Kasan: {
    bild: "Kul-Scharif-Moschee im Kreml",
    wasser: "blau",
    baum: "birke",
    baue(b) {
      const tuerkis = strahler(0.08, 0.42, 0.5); b.berg(150, -560, 400, 140, 22, (r) => (r < 0.75 ? 1 : 1 - (r - 0.75) / 0.25), () => [0.05, 0.1, 0.035]); b.bei(140, -500, () => { b.zylinder(26, 26, 16, 0, 0, 0, weiss, 8); for (let i = 0; i < 8; i++) b.teil(0, 0, 0, () => { b.quader(14, 24, 3, 0, 0, 24, weiss); platte(b, [[-7, 0], [7, 0], [0, 9]], 3, 0, 24, 24, weiss); b.quader(6, 13, 0.6, 0, 5, 25.8, glas(0.1, 0.25, 0.3)); }, i * 0.785); b.profil([[15, 0], [16, 4], [13, 11], [7, 17], [2, 21], [0, 25]], 0, 26, 0, tuerkis, 8); for (let i = 0; i < 4; i++) { const w = i * 1.5708 + 0.785; b.teil(Math.cos(w) * 34, 0, Math.sin(w) * 34, () => { b.zylinder(3.4, 2.6, 44, 0, 0, 0, weiss, 8); b.zylinder(4, 4, 1.4, 0, 34, 0, weiss, 8); b.zylinder(3, 0.1, 17, 0, 44, 0, tuerkis, 8); }); } b.kugel(1, 0, 52, 0, gold); }, { y: 21, mass: 1.35 }); b.bei(140, -436, () => { mauer(b, [-190, 0], [190, -8], 14, weiss, { dick: 5 }); for (const x of [-190, -95, 0, 95, 190]) wehrturm(b, x, -4, 8, 20, weiss, { dach: matt(0.12, 0.22, 0.13), dachhoehe: 14 }); }, { y: 6 }); b.bei(10, -540, () => { for (const [w, y, h] of [[13, 0, 24], [11, 24, 14], [9, 38, 12], [7, 50, 10], [5, 60, 8]]) b.quader(w, h, w, 0, y, 0, ziegel); b.pyramide(5, 14, 5, 0, 68, 0, ziegel); }, { y: 21, mass: 1.1 }); b.bei(270, -540, () => { b.quader(26, 24, 26, 0, 0, 0, weiss); for (const [x, q] of [[0, 0], [-8, 8], [8, 8], [-8, -8], [8, -8]]) zwiebel(b, x, q, 32, x ? 2.4 : 3.4, x ? strahler(0.06, 0.2, 0.42) : gold); }, { y: 21 }); b.stadt("hell", 120, [16, 45], [[-3000, 3000, -760, 0]]);
    },
  },
  Wolgograd: {
    bild: "Statue Mutter Heimat ruft",
    grund: "land",
    boden: "steppe",
    baum: "birke",
    baue(b) {
      b.berg(110, -430, 380, 220, 62, huegel, () => [0.09, 0.115, 0.05]); b.bei(118, -430, () => { const s = strahler(0.46, 0.44, 0.4); b.quader(18, 3, 18, 0, 0, 0, s); b.teil(0, 3, 0, () => { b.profil([[8, 0], [6, 12], [5, 24], [5.6, 34], [4, 40], [2, 43]], 0, 0, 0, s, 16); b.kugel(3.2, 0.5, 46, 1, s, 1.25); platte(b, [[0, 34], [-17, 30], [-24, 16], [-13, 8], [-3, 14]], 3, 0, 0, -3, s); b.balken([3, 40, 0], [13, 55, 1], 1.6, s, 8); b.balken([12, 52, 1], [21, 84, 1], 0.9, stahl, 5); b.balken([-3, 39, 0], [-18, 44, 4], 1.5, s, 8); b.balken([2, 22, 2], [9, 3, 6], 2, s, 8); }); }, { y: 60, mass: 1.55, dreh: -0.35 }); for (let i = 0; i < 26; i++) b.quader(14, 0.9, 5, 60 + i * 2, 4 + i * 1.9, -210 - i * 6, strahler(0.42, 0.4, 0.37)); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) b.bei(48 + s * 14 + i * 1.6, -120 - i * 8, () => b.zylinder(1.2, 0.1, 10, 0, 0, 0, matt(0.05, 0.1, 0.03), 8)); b.stadt("hell", 70, [14, 30], [[-300, 520, -700, -100]]);
    },
  },
  Jekaterinburg: {
    bild: "Kathedrale auf dem Blut und Iset Tower",
    baum: "birke",
    baue(b) {
      b.bei(120, -460, () => { b.quader(50, 12, 60, 0, 0, 0, strahler(0.34, 0.16, 0.12)); b.quader(34, 28, 36, 0, 12, 0, weiss); for (let d = 0; d < 4; d++) b.teil(0, 40, 0, () => { for (const x of [-11, 0, 11]) platte(b, [[-5.4, 0], [5.4, 0], [4, 4], [0, 6], [-4, 4]], 2, x, 0, 17.6, weiss); }, d * 1.5708); for (const [x, z, r] of [[0, 0, 7], [-12, 12, 4], [12, 12, 4], [-12, -12, 4], [12, -12, 4]]) { b.zylinder(r, r, r * 2, x, 42, z, weiss, 18); b.profil([[r, 0], [r * 1.12, r * 0.4], [r * 0.85, r], [r * 0.3, r * 1.5], [0, r * 2]], x, 42 + r * 2, z, gold, 20); b.quader(0.4, r * 0.9, 0.4, x, 42 + r * 3.9, z, gold); } }, { mass: 1.35, dreh: 0.35 }); b.bei(255, -700, () => { for (const [w, y, h] of [[20, 0, 209]]) b.zylinder(w, w * 0.86, h, 0, y, 0, glas(0.15, 0.2, 0.24), 28); b.fuege(b.scheibe([[-17, 0], [17, 0], [17, 14], [-17, 2]], 30).translate(0, 208, 0), glas(0.15, 0.2, 0.24)); }); b.bei(320, -760, () => b.quader(38, 188, 38, 0, 0, 0, glasblau)); b.stadt("hochhaus", 40, [50, 130], [[-3000, 3000, -560, 0], [60, 200, -3000, 0]]); b.stadt("hell", 100, [14, 32], [[70, 190, -560, -400]]);
    },
  },
  Nowosibirsk: {
    bild: "Opernhaus mit der großen Silberkuppel",
    grund: "platz",
    pflaster: [0.24, 0.24, 0.25],
    baum: "birke",
    baue(b) {
      b.bei(48, -185, () => { const w: [number, number, number] = [0.5, 0.47, 0.42]; b.quader(110, 18, 50, 0, 0, -20, { farbe: w, art: "fenster" }); b.zylinder(33, 33, 20, 0, 0, -16, { farbe: w, art: "fenster" }, 40); b.profil(Array.from({ length: 9 }, (_, i): [number, number] => [34 * Math.cos(i * 0.196), 24 * Math.sin(i * 0.196)]), 0, 20, -16, strahler(0.44, 0.46, 0.49), 40); for (let i = 0; i < 26; i++) b.teil(0, 0, -16, () => kurve(b, (t) => { const a = t * 1.5; return [0, 20.4 + 24 * Math.sin(a), 34.4 * Math.cos(a)]; }, 7, 0.22, strahler(0.3, 0.31, 0.33), 3), i * 0.2417); b.quader(66, 17, 20, 0, 0, 20, { farbe: w, art: "fenster" }); saeulen(b, 12, -30, 30, 0, 33, 14, 1.2, putz); b.quader(68, 3, 8, 0, 14, 31, putz); }); b.bei(20, -100, () => { b.quader(12, 1.4, 6, 0, 0, 0, stein); for (const [x, h] of [[0, 9], [-4, 6.5], [4, 6.5], [-7, 6], [7, 6]]) b.teil(x, 1.4, 0, () => statue(b, h, strahler(0.16, 0.14, 0.12))); }); b.stadt("hell", 180, [20, 48]);
    },
  },
  Jakutsk: {
    bild: "Holzfestung und Mammut im Permafrost",
    grund: "land",
    boden: "tundra",
    baum: "birke",
    baue(b) {
      const h0 = matt(0.24, 0.15, 0.085); for (const [x, z, h] of [[-8, -165, 17], [104, -165, 17], [48, -170, 24]]) b.bei(x, z, () => { b.quader(11, h, 11, 0, 0, 0, h0); for (let i = 0; i < h; i += 1.2) b.quader(11.4, 0.3, 11.4, 0, i, 0, matt(0.14, 0.085, 0.05)); b.quader(13, 4, 13, 0, h, 0, h0); b.pyramide(14.5, 11, 14.5, 0, h + 4, 0, matt(0.2, 0.13, 0.08), 0.08); b.quader(2, 3.4, 2, 0, h + 14, 0, h0); }); for (let i = 0; i < 52; i++) b.bei(-4 + i * 2.05, -165, () => { b.zylinder(0.9, 0.9, 8, 0, 0, 0, h0, 7); b.zylinder(0.9, 0.05, 1.6, 0, 8, 0, h0, 7); }); b.bei(28, -92, () => { const m = matt(0.12, 0.065, 0.035); b.kugel(3.4, 0, 6, 0, m, 0.95); b.kugel(2.7, -2.6, 5.2, 0, m, 0.95); b.kugel(2.1, 3.6, 7.8, 0, m, 1.15); for (const [x, z] of [[2, 1.4], [2, -1.4], [-3.4, 1.3], [-3.4, -1.3]]) b.zylinder(0.95, 0.85, 4.6, x, 0, z, m, 10); kurve(b, (t) => [5.2 + Math.sin(t * 2.4) * 1.1, 7.2 - t * 6, 0], 8, 0.55, m, 8); for (const z of [-1, 1]) kurve(b, (t) => [5 + 3.4 * Math.sin(t * 2.2), 6.4 - 3 * Math.sin(t * 3.1) + t * 1.4, z * (0.8 + t * 0.5)], 10, 0.24, putz, 8); }, { mass: 1.25, dreh: -0.5 }); for (let i = 0; i < 44; i++) { const [x, z] = [(b.zufall() - 0.5) * 700, -240 - b.zufall() * 260]; b.bei(x, z, () => { const h = 13 + b.zufall() * 14; for (const q of [-9, 0, 9]) b.quader(1, 2.4, 9, q, 0, 0, beton); b.quader(26, h, 12, 0, 2.2, 0, { farbe: ([[0.5, 0.36, 0.2], [0.32, 0.4, 0.44], [0.46, 0.44, 0.4]] as [number, number, number][])[i % 3], art: "fenster" }); }); }
    },
  },
  Wladiwostok: {
    bild: "Goldene Brücke über das Goldene Horn",
    grund: "meer",
    boden: "tundra",
    baum: null,
    baue(b) {
      b.berg(420, -760, 460, 240, 110, huegel, () => [0.06, 0.09, 0.04]); b.berg(-420, -760, 430, 240, 90, huegel, () => [0.06, 0.09, 0.04]); b.bei(40, -560, () => { b.quader(900, 4, 22, 0, 52, 0, beton); for (const x of [-150, 190]) { for (const s of [-1, 1]) { b.balken([x, 0, s * 9], [x + s * 26, 190, s * 6], 3, weiss, 8); } for (let i = 1; i < 15; i++) for (const s of [-1, 1]) for (const q of [-1, 1]) b.balken([x + q * 26 * (0.55 + i * 0.03), 190 * (0.55 + i * 0.03), q * 6], [x + s * i * 11.5, 54, q * 9], 0.26, i % 3 === 0 ? rot : i % 3 === 1 ? weiss : strahler(0.1, 0.2, 0.5), 3); } for (const x of [-260, -330, 300, 370]) b.quader(7, 52, 16, x, 0, 0, beton); }, { y: 0, dreh: 0.12 }); b.hangstadt("hell", 90, [16, 50], { x: 420, z: -770, rx: 420, rz: 230, h: 104 }); b.hangstadt("hell", 80, [16, 45], { x: -420, z: -770, rx: 400, rz: 230, h: 84 }); boot(b, 30, -290, "faehre", [0.2, 0.22, 0.25], 2.6); b.bei(-70, -230, () => leuchtturm(b, 18, 3, [weiss, rot]), { y: 1 }); b.quader(90, 2, 5, -115, -0.6, -230, matt(0.12, 0.12, 0.12));
    },
  },
};

const stroh2 = matt(0.3, 0.22, 0.12);
const h2 = (x: number) => (x < 0 ? 34 : x < 100 ? 36 : 28);

/** Zwei leicht schiefe Türme mit welliger Wand, wie die Gehry-Bauten im Düsseldorfer Hafen. */
function drehturmSchief(b: Bau, x: number, h: number, s: typeof weiss) {
  b.teil(x, 0, 0, () => drehturm(b, h, 4, (v) => [7.5 - v * 1.5 + Math.sin(v * 5 + x) * 0.6, v * 0.3 + x], { ...s, art: "fenster" }, 0.35));
}

/** Kleine Marienfigur auf einem Glockenturm. */
function statue3(b: Bau, y: number, z: number) {
  b.teil(0, y, z, () => statue(b, 13, gold));
}

function bogenOben(b: Bau, breit: number, h: number, y: number, s: typeof weiss) {
  for (const z of [-7, 7]) kurve(b, (t) => [(t - 0.5) * breit, y + Math.sin(t * Math.PI) * h, z], 18, 1.4, s);
}

/** Säulenvorbau mit Giebel vor einer schon vorhandenen Halle. */
function tempelvorn(b: Bau, breit: number, z: number, anzahl: number) {
  saeulen(b, anzahl, -breit / 2 + 2, breit / 2 - 2, 0, z, 13, 1.2, weiss);
  b.quader(breit, 2.4, 7, 0, 13, z - 1.5, weiss);
  platte(b, [[-breit / 2, 0], [breit / 2, 0], [0, 6]], 7, 0, 15.4, z - 1.5, weiss);
}

/** Tonnendach quer über einem Würfel. */
function kurveTonne(b: Bau, breit: number, y: number) {
  b.flaeche(10, 1, (u, v) => [-Math.cos(u * Math.PI) * breit * 0.5, y + Math.sin(u * Math.PI) * breit * 0.36, (0.5 - v) * 11], weiss);
  platte(b, Array.from({ length: 9 }, (_, i): [number, number] => [Math.cos((i / 8) * Math.PI) * breit * 0.5, Math.sin((i / 8) * Math.PI) * breit * 0.36]), 0.3, 0, y, 5.4, weiss);
}
