/** Städte in Süd- und Südostasien. */
import {
  beton, dachrot, dunkelstein, glas, glasblau, gold, kuppel, licht, marmor, matt, putz, rot, saeulen, sandstein, schiefer, stahl, stein, strahler, ziegel, type Bau, type Farbe, type Stoff,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";
import {
  boot, drehturm, gipfel, halle, holz, huegel, insel, karst, kurve, mauer, minarett, moschee, pagodendach, palast, palme, platte, statue, stelzenhaus, stroh, type Punkt,
} from "./teile.ts";

const weiss = strahler(0.5, 0.49, 0.46);
const rotsand = strahler(0.4, 0.17, 0.11);
const dunkel = matt(0.045, 0.04, 0.035);
const blattgold = strahler(0.5, 0.33, 0.06);
const palmgruen: Farbe = [0.035, 0.08, 0.02];

/** Goldene Stupa: Glocke auf Terrassen mit langer Spitze. */
function stupa(b: Bau, r: number, h: number, s: Stoff, unten = s) {
  for (let i = 0; i < 4; i++) b.zylinder(r * (1.5 - i * 0.13), r * (1.46 - i * 0.13), h * 0.06, 0, i * h * 0.06, 0, unten, 8);
  b.profil([[1.02, 0.24], [0.98, 0.3], [0.8, 0.38], [0.62, 0.48], [0.34, 0.54], [0.3, 0.6], [0.2, 0.7], [0.1, 0.84], [0.04, 0.93], [0.09, 0.95], [0, 1]].map(([x, y]): [number, number] => [x * r, y * h]), 0, 0, 0, s, 28);
}

/** Nordindischer Tempelturm mit gewölbten Seiten. */
function shikhara(b: Bau, breit: number, h: number, s: Stoff) {
  drehturm(b, h * 0.9, 8, (v) => [breit * 0.5 * (1 - v ** 2.4 * 0.75), 0.3927], s);
  for (let i = 1; i < 8; i++) { const v = i / 8.4; b.zylinder(breit * 0.53 * (1 - v ** 2.4 * 0.75), breit * 0.53 * (1 - v ** 2.4 * 0.75), h * 0.018, 0, h * 0.9 * v, 0, s, 8); }
  b.zylinder(breit * 0.19, breit * 0.19, h * 0.05, 0, h * 0.9, 0, s, 16);
  b.zylinder(breit * 0.05, 0.05, h * 0.09, 0, h * 0.95, 0, gold, 8);
}

/** Boden voller Palmen auf einer Insel oder am Ufer. */
function palmen(b: Bau, anzahl: number, [x0, x1, z0, z1]: [number, number, number, number], y: number, h = 12) {
  for (let i = 0; i < anzahl; i++) palme(b, x0 + b.zufall() * (x1 - x0), y, z0 + b.zufall() * (z1 - z0), h * (0.75 + b.zufall() * 0.5));
}

export const suedasien: Record<string, Bauplan> = {
  Karatschi: {
    bild: "Mazar-e-Quaid, das Mausoleum Jinnahs",
    grund: "land",
    boden: "wiese",
    baum: "palme",
    baue(b) {
      b.bei(42, -170, () => {
        for (let i = 0; i < 4; i++) b.quader(92 - i * 6, 2, 78 - i * 6, 0, i * 2, 0, marmor);
        b.pyramide(46, 27, 46, 0, 8, 0, weiss, 0.86);
        for (let d = 0; d < 4; d++) b.teil(0, 8, 0, () => b.fuege(b.scheibe([[-7, 0], [7, 0], [7.4, 12], [5, 18], [0, 22], [-5, 18], [-7.4, 12]], 0.8).translate(0, 0, 22.6), dunkel), d * 1.5708);
        kuppel(b, 18, 0, 35, 0, 1.5, weiss, weiss, 1.12);
      });
      b.stadt("hell", 170, [12, 34]); b.stadt("hochhaus", 8, [90, 210], [[-3000, 3000, -560, 0], [-60, 190, -3000, 0]]);
      for (let i = 0; i < 9; i++) b.bei(30 - i * 0.6, -66 - i * 8, () => b.zylinder(0.12, 0.5, 4, 0, 0, 0, licht(0.4, 0.45, 0.5), 6));
    },
  },
  Lahore: {
    bild: "Badshahi-Moschee",
    grund: "platz",
    pflaster: [0.4, 0.19, 0.13],
    baum: null,
    baue(b) {
      b.bei(44, -190, () => {
        b.quader(96, 21, 28, 0, 0, 0, rotsand); b.bogenwand(96, 17, 2, 0, 0, 15, rotsand, 11, 5.4, 13); b.quader(25, 29, 6, 0, 0, 14, rotsand); b.bogenwand(24, 27, 1, 0, 0, 17.4, rotsand, 1, 15, 22);
        for (let i = 0; i < 25; i++) b.pyramide(2, 3, 1, -47 + i * 3.9, 21, 14, weiss);
        for (const [x, r] of [[0, 14], [-29, 11], [29, 11]]) kuppel(b, r, x, 21, -2, r * 0.45, weiss, weiss, 1.12);
        for (const x of [-54, 54]) for (const z of [-14, 16]) { b.zylinder(3, 2.6, 27, x, 0, z, rotsand, 8); kuppel(b, 2.7, x, 27, z, 2, weiss, weiss); }
      });
      for (const x of [-38, 124]) b.bei(x, -150, () => { b.zylinder(4.4, 3.4, 58, 0, 0, 0, rotsand, 8); for (const y of [18, 36, 56]) b.zylinder(4.6, 4.8, 1.6, 0, y, 0, rotsand, 8); b.zylinder(2.6, 2.6, 6, 0, 58, 0, weiss, 8); kuppel(b, 3.4, 0, 63, 0, 0.6, weiss, weiss, 1); });
      b.stadt("ziegelrot", 120, [9, 20]);
    },
  },
  Islamabad: {
    bild: "Faisal-Moschee vor den Margalla-Hügeln",
    grund: "land",
    boden: "wiese",
    baum: "laub",
    baue(b) {
      for (const [x, z, r, h] of [[-700, -1500, 800, 330], [150, -1700, 900, 420], [1000, -1500, 800, 360]]) b.berg(x, z, r, 420, h, huegel, () => [0.045, 0.08, 0.03]);
      b.bei(46, -200, () => {
        b.quader(140, 7, 84, 0, 0, 4, weiss);
        const p = (x: number, z: number, y: number): Punkt => [x, y, z]; const spitze = p(0, 0, 47);
        for (let d = 0; d < 4; d++) b.teil(0, 6, 0, () => { b.flaeche(1, 1, (u, v) => { const [a, c] = [[-34, 5, 34], [0, 19, 34]]; const q = [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, a[2]]; return [q[0] * (1 - v), q[1] + (spitze[1] - q[1]) * v, q[2] * (1 - v)]; }, weiss); b.flaeche(1, 1, (u, v) => { const [a, c] = [[0, 19, 34], [34, 5, 34]]; const q = [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, a[2]]; return [q[0] * (1 - v), q[1] + (spitze[1] - q[1]) * v, q[2] * (1 - v)]; }, weiss); platte(b, [[-33, 0], [33, 0], [33, 5], [0, 18.4], [-33, 5]], 0.5, 0, 0, 32, glasblau); }, d * 1.5708);
        for (const x of [-46, 46]) for (const z of [-42, 42]) { b.pyramide(5, 82, 5, x, 0, z, weiss, 0.7); b.pyramide(3.5, 20, 3.5, x, 82, z, weiss); }
        b.zylinder(0.4, 0.1, 5, 0, 53, 0, gold, 8);
      });
      b.stadt("hell", 60, [9, 20], [[-90, 190, -3000, 0]]);
    },
  },
  Delhi: {
    bild: "India Gate und Lotustempel",
    grund: "platz",
    pflaster: [0.42, 0.26, 0.17],
    baum: "laub",
    baue(b) {
      const s = strahler(0.46, 0.34, 0.2);
      b.bei(28, -118, () => { b.bogenwand(19, 27, 10, 0, 0, 0, s, 1, 9, 21); b.quader(22, 2, 12, 0, 0, 0, rotsand); b.quader(21, 1.6, 11.6, 0, 25, 0, s); b.quader(19, 4.4, 10, 0, 27, 0, s); for (const [w, y] of [[15, 31.4], [11, 33], [6, 34.4]]) b.quader(w, 1.6, w * 0.6, 0, y, 0, s); b.quader(7, 2, 8, 0, 0, 14, dunkelstein); b.kugel(0.4, 0, 2.4, 14, licht(4, 2, 0.6), 1.6); }, { mass: 1.45 });
      b.bei(118, -250, () => { const w = weiss; for (const [n, r0, r1, h, a] of [[9, 25, 34, 14, 0.35], [9, 20, 24, 26, 0], [9, 14, 8, 33, 0.35]]) for (let i = 0; i < n; i++) b.teil(0, 0, 0, () => b.flaeche(8, 8, (u, v) => { const t = Math.abs(u * 2 - 1); const breit = 9.5 * Math.sin(Math.min(1, 1.15 - v * 1.1) * 1.5708); return [(u * 2 - 1) * breit, v * h * (1 - t * t * 0.25 * (1 - v)), r0 + (r1 - r0) * v * v - t * t * 2.5]; }, w), a + (i * 6.283) / n); b.zylinder(38, 38, 2, 0, 0, 0, sandstein, 9); });
      b.bei(-44, -330, () => { let y = 0; for (const [r, h] of [[9, 32], [7, 22], [5.4, 17], [3.8, 13], [2.6, 9]]) { b.zylinder(r, r * 0.8, h, 0, y, 0, rotsand, 20); y += h; b.zylinder(r * 1.05, r * 1.1, 1.6, 0, y - 1, 0, s, 20); } }); // Qutb Minar
      b.stadt("hell", 130, [9, 20], [[60, 180, -400, 0]]);
    },
  },
  Agra: {
    bild: "Taj Mahal",
    wasser: "braun",
    boden: "wiese",
    baum: "palme",
    baue(b) {
      const m = strahler(0.5, 0.49, 0.47);
      b.bei(130, -470, () => {
        b.quader(260, 12, 100, 0, -5, 0, rotsand); b.quader(104, 7, 104, 0, 7, -4, m);
        b.teil(0, 14, -4, () => {
          b.zylinder(34, 34, 26, 0, 0, 0, m, 8);
          for (let i = 0; i < 4; i++) b.teil(0, 0, 0, () => { b.quader(20, 34, 5, 0, 0, 30.4, m); b.fuege(b.scheibe([[-6.5, 0], [6.5, 0], [6.5, 16], [4, 22], [0, 26], [-4, 22], [-6.5, 16]], 0.5).translate(0, 1, 33), strahler(0.2, 0.19, 0.19)); for (const x of [-19, 19]) for (const y of [2, 14]) b.fuege(b.scheibe([[-3, 0], [3, 0], [3, 6], [0, 9.4], [-3, 6]], 0.5).translate(x * 0.86, y, 31), strahler(0.24, 0.23, 0.23)); }, i * 1.5708);
          b.zylinder(15, 15, 15, 0, 26, 0, m, 32); b.profil([[15, 0], [17.4, 5], [17.6, 11], [14.6, 19], [8, 26], [2, 30], [1, 33], [0, 37]], 0, 41, 0, m, 40); b.zylinder(0.5, 0.1, 8, 0, 77, 0, gold, 8);
          for (const x of [-20, 20]) for (const z of [-20, 20]) { b.zylinder(6, 6, 7, x, 26, z, m, 8); b.profil([[6, 0], [7, 2], [6, 7], [2, 10], [0, 14]], x, 33, z, m, 20); }
        });
        for (const x of [-48, 48]) for (const z of [-50, 44]) { b.zylinder(4, 2.8, 52, x, 14, z, m, 16); for (const y of [30, 46, 62]) b.zylinder(4.2, 4.6, 1.6, x, y, z, m, 16); kuppel(b, 3.4, x, 66, z, 2.6, m, m, 1); }
        for (const x of [-108, 108]) { b.quader(42, 24, 30, x, 7, -8, rotsand); for (const q of [-14, 0, 14]) kuppel(b, q ? 6 : 9, x + q, 31, -8, 3, m, m, 1); }
      }, { mass: 1.05 });
    },
  },
  Jaipur: {
    bild: "Hawa Mahal, der Palast der Winde",
    grund: "platz",
    pflaster: [0.38, 0.27, 0.21],
    baum: null,
    baue(b) {
      const r = strahler(0.46, 0.18, 0.12); const w = strahler(0.5, 0.4, 0.34);
      b.bei(34, -108, () => {
        b.quader(52, 9, 12, 0, 0, 0, r);
        const reihen: [number, number, number][] = [[9, 9, 7], [9, 16, 7], [7, 23, 6], [5, 29, 5.4], [3, 34.4, 5]];
        for (const [n, y, h] of reihen) { b.quader(n * 5.6 + 2, h, 8, 0, y, 0, r); for (let i = 0; i < n; i++) b.teil((i - (n - 1) / 2) * 5.6, y, 4.4, () => { b.zylinder(2.3, 2.3, h - 2, 0, 0, 0, r, 8); b.profil([[2.6, 0], [2.2, 1], [0, 2]], 0, h - 2.2, 0, w, 8); for (const q of [-0.9, 0, 0.9]) b.quader(0.6, 2, 0.3, q, h * 0.28, 2.2 - Math.abs(q) * 0.35, dunkel); b.quader(4.4, 0.3, 0.5, 0, 0.2, 2.2, w); b.zylinder(0.1, 0.03, 1.4, 0, h - 0.2, 0, gold, 6); }); }
        b.quader(5, 7, 0.6, 0, 0, 6.2, dunkel); for (const x of [-17, 17]) b.quader(4, 5, 0.6, x, 0, 6.2, dunkel);
      }, { mass: 1.25 });
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.bei(34 + s * (47 + i * 21), -112 + i * 3, () => { b.quader(20, 15 + (i % 2) * 3, 12, 0, 0, 0, { farbe: [0.44, 0.19, 0.13], art: "fenster" }); b.quader(20.6, 0.8, 12.6, 0, 11, 0, w); });
      b.berg(240, -900, 700, 300, 150, huegel, () => [0.17, 0.15, 0.08]); b.bei(200, -880, () => mauer(b, [-200, 0], [200, 0], 20, sandstein), { y: 140 });
    },
  },
  Kolkata: {
    bild: "Howrah-Brücke",
    wasser: "braun",
    baum: "dschungel",
    baue(b) {
      const s = strahler(0.27, 0.28, 0.3);
      b.bei(120, -420, () => { const y = (x: number) => { const t = Math.abs(x) / 150; return t > 0.55 ? 82 - Math.abs(t - 0.62) * 105 : 40 + (t / 0.55) ** 2 * 36; }; for (const z of [-11, 11]) for (let i = -20; i < 20; i++) { const [x0, x1] = [i * 9, i * 9 + 9]; const [o0, o1] = [Math.max(16, y(x0)), Math.max(16, y(x1))]; b.balken([x0, o0, z], [x1, o1, z], 1.7, s, 4); b.balken([x0, 15, z], [x0, o0, z], 0.9, s, 4); b.balken([x0, 15, z], [x1, o1, z], 0.8, s, 4); } b.quader(420, 4, 30, 0, 12, 0, s); for (const x of [-93, 93]) { for (const z of [-11, 11]) b.quader(6, 82, 6, x, 0, z, s); b.quader(5, 3, 24, x, 60, 0, s); b.quader(16, 14, 34, x, -4, 0, beton); } }, { y: 0, dreh: 0.12 });
      for (const [x, z] of [[-20, -170], [40, -230], [100, -190]]) boot(b, x, z, "einbaum", [0.2, 0.1, 0.05], 1.6); b.bei(280, -640, () => { palast(b, 100, 26, 50, [0.5, 0.48, 0.45], null, { mitte: 0.3, saeulenzahl: 6 }); kuppel(b, 16, 0, 32, 0, 12, weiss, weiss, 1); }); b.zeile("bunt", -260, 380, -462, [13, 22]); b.stadt("tropen", 120, [12, 28], [[200, 350, -760, -560], [-3000, 3000, -480, 0]]);
    },
  },
  Chennai: {
    bild: "Kapaleeshwarar-Tempel mit buntem Gopuram",
    grund: "platz",
    pflaster: [0.36, 0.29, 0.22],
    baum: "palme",
    baue(b) {
      const f = [strahler(0.1, 0.32, 0.42), strahler(0.5, 0.35, 0.08), strahler(0.46, 0.14, 0.16), strahler(0.14, 0.36, 0.18), strahler(0.5, 0.42, 0.34)];
      const gopuram = (breit: number, etagen: number) => { b.quader(breit * 1.1, breit * 0.36, breit * 0.72, 0, 0, 0, stein); b.quader(breit * 0.22, breit * 0.3, breit * 0.74, 0, 0, 0, dunkel); let y = breit * 0.36; for (let e = 0; e < etagen; e++) { const w = breit * (1 - e * 0.088); const h = breit * 0.17; b.quader(w, h, w * 0.62, 0, y, 0, f[e % 5]); b.quader(w * 1.05, h * 0.16, w * 0.67, 0, y + h * 0.86, 0, f[(e + 1) % 5]); const n = Math.round(w / 2.4); for (let i = 0; i < n; i++) b.teil((i - (n - 1) / 2) * 2.35, y + h * 0.05, w * 0.33, () => { b.zylinder(0.6, 0.4, h * 0.62, 0, 0, 0, f[(i + e * 2) % 5], 7); b.kugel(0.42, 0, h * 0.72, 0, f[(i + e + 3) % 5]); }); y += h; } const w = breit * (1 - etagen * 0.088); b.fuege(b.scheibe(Array.from({ length: 12 }, (_, i): [number, number] => [Math.cos((i / 11) * 3.1416) * w * 0.32, Math.sin((i / 11) * 3.1416) * w * 0.36]), w).rotateY(1.5708).translate(0, y, 0), f[1]); for (let i = 0; i < 7; i++) b.zylinder(0.4, 0.05, 2.4, (i - 3) * w * 0.15, y + w * 0.34, 0, gold, 8); };
      b.bei(36, -115, () => gopuram(27, 7), { mass: 1.05 }); b.bei(-26, -170, () => gopuram(16, 4)); b.bei(100, -200, () => gopuram(18, 5)); mauer(b, [-90, -122], [21, -118], 6, strahler(0.46, 0.3, 0.2), { y0: 4 }); mauer(b, [51, -118], [150, -122], 6, strahler(0.46, 0.3, 0.2), { y0: 4 }); b.stadt("bunt", 150, [9, 20]); palmen(b, 9, [-100, 160, -200, -130], 4, 15);
    },
  },
  Bengaluru: {
    bild: "Vidhana Soudha",
    grund: "land",
    boden: "saftig",
    baum: "laub",
    baue(b) {
      const g = strahler(0.4, 0.38, 0.35);
      b.bei(56, -230, () => { b.quader(180, 28, 44, 0, 0, 0, { farbe: [0.4, 0.38, 0.35], art: "fenster" }); b.quader(184, 2, 47, 0, 28, 0, g); for (const x of [-84, 84]) { b.quader(20, 34, 50, x, 0, 0, { farbe: [0.4, 0.38, 0.35], art: "fenster" }); kuppel(b, 6.4, x, 34, 14, 5, g, g, 0.95); } for (let i = 0; i < 12; i++) b.quader(50 - i * 0.6, 0.8, 26 - i * 1.4, 0, i * 0.8, 34, g); saeulen(b, 12, -26, 26, 9.6, 27, 16, 1.5, g); b.quader(58, 5, 14, 0, 26, 21, g); b.quader(40, 10, 40, 0, 30, 0, g); kuppel(b, 13, 0, 40, 0, 10, g, g, 1); b.kugel(1.2, 0, 66, 0, gold); for (const x of [-26, 26]) kuppel(b, 4.6, x, 31, 18, 5, g, g, 0.95); });
      b.stadt("hochhaus", 46, [40, 130], [[-3000, 3000, -430, 0], [-50, 170, -3000, 0]]); b.stadt("tropen", 60, [10, 20], [[-60, 180, -3000, 0]]);
    },
  },
  Hyderabad: {
    bild: "Charminar",
    grund: "platz",
    pflaster: [0.33, 0.29, 0.25],
    baum: null,
    baue(b) {
      const s = strahler(0.47, 0.37, 0.23);
      b.bei(34, -118, () => { for (const d of [0, 1]) b.teil(0, 0, 0, () => { for (const z of [-10, 10]) b.bogenwand(22, 21, 2.4, 0, 0, z, s, 1, 12, 17); }, d * 1.5708); b.quader(23, 1.4, 23, 0, 20, 0, s); for (const [y, n] of [[21.4, 9], [26, 13]]) for (const d of [0, 1, 2, 3]) b.teil(0, y, 0, () => b.bogenwand(21, 4.4, 1, 0, 0, 10, s, n, 21 / n * 0.6, 3.4), d * 1.5708); b.quader(20, 8, 20, 0, 21.4, 0, dunkel); b.quader(23, 0.9, 23, 0, 30.4, 0, s); for (const x of [-11, 11]) for (const z of [-11, 11]) { b.zylinder(2.5, 2.1, 45, x, 0, z, s, 12); for (const y of [20, 30, 38, 44]) b.zylinder(2.3, 3.3, 1.2, x, y, z, s, 12); kuppel(b, 2.3, x, 45, z, 1.4, s, s, 1.15); } }, { mass: 1.2, dreh: -0.3 });
      for (const s2 of [-1, 1]) for (let i = 0; i < 7; i++) b.bei(34 + s2 * (46 + i * 3), -96 - i * 17, () => { b.quader(15, 10 + (i % 3) * 3, 15, 0, 0, 0, { farbe: ([[0.42, 0.33, 0.2], [0.26, 0.36, 0.36], [0.46, 0.24, 0.2]] as Farbe[])[i % 3], art: "fenster" }); platte(b, [[-7, 0], [7, 0], [7, 0.4], [-7, 0.4]], 5, -s2 * 9, 4, 0, strahler(...([[0.5, 0.2, 0.05], [0.1, 0.3, 0.4], [0.4, 0.06, 0.14]] as Farbe[])[(i + 1) % 3]), 1.57); }); b.stadt("tropen", 110, [9, 18], [[-3000, 3000, -230, 0]]); b.bei(-16, -290, () => moschee(b, 44, 18, 9, s, s, [[-24, 14, 50], [24, 14, 50]], { neben: 5 }));
    },
  },
  Varanasi: {
    bild: "Ghats am Ganges",
    wasser: "braun",
    boden: "strand",
    baum: null,
    baue(b) {
      const stufen = [strahler(0.4, 0.2, 0.12), strahler(0.44, 0.33, 0.2), strahler(0.36, 0.3, 0.25)]; for (let i = 0; i < 16; i++) b.bei(-160 + i * 34, -452, () => { for (let k = 0; k < 9; k++) b.quader(33.6, 2.2, 5, 0, -4 + k * 2.2, 12 - k * 4.4, stufen[i % 3]); const h = 22 + ((i * 7) % 5) * 5; const farbe = ([[0.44, 0.24, 0.13], [0.5, 0.4, 0.24], [0.42, 0.18, 0.15], [0.3, 0.34, 0.36], [0.5, 0.34, 0.1]] as Farbe[])[i % 5]; b.quader(30, h, 26, 0, 14, -44, { farbe, art: "fenster" }); if (i % 3 === 1) b.teil(8, 14, -26, () => shikhara(b, 12, 32, strahler(...(i % 2 ? [0.44, 0.2, 0.12] : [0.46, 0.4, 0.3]) as Farbe))); else if (i % 4 === 0) for (const x of [-13, 13]) { b.zylinder(4, 4, h + 6, x, 14, -31, { farbe, art: "strahler" }, 8); kuppel(b, 4, x, h + 20, -31, 0.8, putz, putz, 0.9); } for (let k = 0; k < 4; k++) b.teil(-12 + k * 8, 2, 4, () => { b.balken([0, 0, 0], [0, 4, 0], 0.12, holz, 4); b.zylinder(2.4, 0.05, 0.8, 0, 3.8, 0, matt(...([[0.5, 0.3, 0.06], [0.42, 0.36, 0.26], [0.46, 0.12, 0.06]] as Farbe[])[k % 3]), 10); }); }); for (let i = 0; i < 13; i++) boot(b, -110 + i * 27, -170 - ((i * 41) % 190), "einbaum", ([[0.1, 0.25, 0.4], [0.45, 0.12, 0.06], [0.42, 0.34, 0.12]] as Farbe[])[i % 3], 1.5); for (let i = 0; i < 14; i++) b.bei(-20 + i * 9, -60 - ((i * 13) % 60), () => { b.zylinder(0.4, 0.5, 0.2, 0, 0, 0, matt(0.3, 0.2, 0.1), 8); b.kugel(0.14, 0, 0.4, 0, licht(4, 2.2, 0.7), 1.5); }, { y: 0 }); b.stadt("tropen", 90, [22, 34], [[-3000, 3000, -540, 0]]);
    },
  },
  Amritsar: {
    bild: "Goldener Tempel",
    grund: "meer",
    boden: "strand",
    wasser: "gruen",
    baum: null,
    baue(b) {
      b.bei(70, -240, () => { b.quader(38, 3, 38, 0, -1, 0, marmor); b.quader(27, 8, 27, 0, 2, 0, marmor); b.quader(27, 12, 27, 0, 10, 0, blattgold); for (const y of [10, 21.4]) b.quader(29, 0.9, 29, 0, y, 0, blattgold); for (const d of [0, 1, 2, 3]) b.teil(0, 0, 0, () => { b.bogenwand(24, 7, 0.8, 0, 2, 13.8, marmor, 3, 5, 5.6); for (let i = 0; i < 5; i++) b.quader(2.8, 5.4, 0.5, -10 + i * 5, 13, 13.6, matt(0.16, 0.09, 0.03)); }, d * 1.5708); b.quader(15, 6, 15, 0, 22, 0, blattgold); b.profil([[7, 0], [8.4, 2], [7.6, 5.4], [3, 8.4], [0, 10]], 0, 28, 0, blattgold, 24); b.zylinder(0.3, 0.05, 4, 0, 38, 0, gold, 8); for (const x of [-12, 12]) for (const z of [-12, 12]) { b.zylinder(2.2, 2.2, 3.4, x, 22, z, blattgold, 8); kuppel(b, 2.5, x, 25.4, z, 0.3, blattgold, blattgold, 1); } b.quader(70, 1.6, 8, 54, 0, 0, marmor); for (let i = 0; i < 9; i++) for (const z of [-3.6, 3.6]) { b.zylinder(0.16, 0.16, 3, 24 + i * 7.4, 1.6, z, blattgold, 6); b.kugel(0.4, 24 + i * 7.4, 5, z, licht(1.6, 1.1, 0.4)); } }, { y: 0, mass: 1.3 });
      insel(b, 60, -480, 900, 60, 3, [0.46, 0.45, 0.42], [0.46, 0.45, 0.42]); b.bei(60, -470, () => { b.bogenwand(460, 13, 10, 0, 0, 0, putz, 50, 5.6, 9.4); b.quader(460, 8, 9, 0, 13, 0, { farbe: [0.5, 0.49, 0.46], art: "fenster" }); for (const x of [-220, -80, 100, 220]) { b.quader(22, 30, 16, x, 0, 0, putz); for (const q of [-8, 0, 8]) kuppel(b, q ? 3 : 5, x + q, 30, 0, 1.4, putz, putz, 1); } b.quader(16, 54, 16, -140, 0, -10, putz); kuppel(b, 7, -140, 54, -10, 5, putz, blattgold, 1); }, { y: 3 });
    },
  },
  Kochi: {
    bild: "Chinesische Fischernetze",
    grund: "meer",
    boden: "strand",
    wasser: "gruen",
    baum: "palme",
    baue(b) {
      for (const [x, z, m] of [[30, -62, 1.1], [58, -84, 1.2], [92, -112, 1.3], [-24, -92, 1.1]]) b.bei(x, z, () => { b.quader(9, 0.6, 7, 4, 2, 0, holz); for (const [px, pz] of [[0, -3], [0, 3], [8, -3], [8, 3]]) b.balken([px, -3, pz], [px, 2.4, pz], 0.22, holz); const kopf: Punkt = [-9, 16, 0]; for (const q of [-3, 3]) { b.balken([1, 2.4, q], [-9, 16, 0], 0.22, holz); b.balken([1, 2.4, q], [10, 15, 0], 0.2, holz); } b.balken([10, 15, 0], kopf, 0.1, holz, 3); const ecken: Punkt[] = [[-18, 5, -8], [-3, 5, -8], [-3, 5, 8], [-18, 5, 8]]; for (const e of ecken) kurve(b, (t) => [kopf[0] + (e[0] - kopf[0]) * t, kopf[1] + (e[1] - kopf[1]) * t + Math.sin(t * 3.14) * 2, kopf[2] + (e[2] - kopf[2]) * t], 7, 0.16, holz, 4); for (let i = 0; i <= 8; i++) for (const q of [0, 1]) kurve(b, (t) => { const [u, v] = q ? [i / 8, t] : [t, i / 8]; return [-18 + u * 15, 5 - 4 * Math.sin(u * 3.14) * Math.sin(v * 3.14), -8 + v * 16]; }, 7, 0.06, matt(0.2, 0.26, 0.24), 3); for (let i = 0; i < 4; i++) { b.balken([10 + i, 15, 0], [10 + i, 6 - i, 0], 0.05, holz, 3); b.kugel(0.6, 10 + i, 5.6 - i, 0, dunkelstein); } }, { y: 0, mass: m, dreh: 0.4 }); insel(b, 120, -620, 900, 90, 4, palmgruen, [0.4, 0.33, 0.22]); palmen(b, 90, [-420, 640, -650, -570], 5, 20); b.bei(220, -590, () => { b.quader(26, 22, 40, 0, 0, 0, putz); b.dach(27, 9, 41, 0, 22, 0, dachrot); for (const x of [-12, 12]) { b.quader(8, 34, 8, x, 0, 20, putz); b.pyramide(8, 15, 8, x, 34, 20, putz); } }, { y: 4, mass: 1.3 }); boot(b, -60, -260, "dau", [0.46, 0.35, 0.2], 1.4); boot(b, 150, -330, "einbaum", [0.18, 0.1, 0.05], 2);
    },
  },
  Kathmandu: {
    bild: "Große Stupa von Boudhanath",
    grund: "platz",
    pflaster: [0.36, 0.28, 0.22],
    baum: null,
    berge: 0.6,
    baue(b) {
      b.bei(42, -165, () => { for (let i = 0; i < 3; i++) { b.quader(86 - i * 14, 4.4, 60 - i * 6, 0, i * 4.4, 0, weiss); b.quader(60 - i * 6, 4.4, 86 - i * 14, 0, i * 4.4, 0, weiss); } b.profil(Array.from({ length: 11 }, (_, i): [number, number] => [27 * Math.cos(i * 0.15), 20 * Math.sin(i * 0.157)]), 0, 13.2, 0, weiss, 40); b.quader(9, 8, 9, 0, 32, 0, gold); for (let d = 0; d < 4; d++) b.teil(0, 32, 0, () => { for (const x of [-2, 2]) { b.fuege(b.scheibe([[-1.5, 0], [0, 0.75], [1.5, 0], [0, -0.55]], 0.2).translate(x, 4.6, 4.6), weiss); b.kugel(0.44, x, 4.7, 4.8, matt(0.02, 0.05, 0.16)); kurve(b, (t) => [x - 1.6 + t * 3.2, 5.7 + Math.sin(t * 3.14) * 0.6, 4.7], 5, 0.16, dunkel, 4); } kurve(b, (t) => [Math.sin(t * 6) * 0.4, 3.8 - t * 2, 4.7], 6, 0.15, matt(0.4, 0.06, 0.04), 4); }, d * 1.5708); for (let i = 0; i < 13; i++) b.quader(8.4 - i * 0.55, 0.95, 8.4 - i * 0.55, 0, 40 + i * 1.05, 0, blattgold); b.zylinder(3.4, 3.4, 0.6, 0, 54, 0, gold, 20); b.zylinder(0.9, 0.05, 5, 0, 54.6, 0, gold, 10); const fahnen: Farbe[] = [[0.05, 0.16, 0.45], [0.5, 0.49, 0.46], [0.48, 0.07, 0.05], [0.08, 0.32, 0.12], [0.5, 0.38, 0.04]]; for (let i = 0; i < 12; i++) { const w = i * 0.5236; for (let k = 1; k < 20; k++) { const t = k / 20; const [r, y] = [t * 46, 54 - 48 * t - Math.sin(t * 3.14) * 7]; b.teil(Math.cos(w) * r, y, Math.sin(w) * r, () => b.quader(1.5, 1.5, 0.08, 0, -1.5, 0, matt(...fahnen[(k + i) % 5])), -w); } kurve(b, (t) => [Math.cos(w) * t * 46, 54 - 48 * t - Math.sin(t * 3.14) * 7, Math.sin(w) * t * 46], 10, 0.07, putz, 3); } });
      for (let i = 0; i < 18; i++) { const w = 0.35 + i * 0.145; b.bei(42 - Math.cos(w) * 118, -185 - Math.sin(w) * 60, () => b.haus("ziegelrot", 0, 0, 15 + (i % 4) * 2, 0)); } gipfel(b, [[-800, -3000, 900, 900], [100, -3200, 1100, 1250], [1000, -3000, 900, 980]], [0.18, 0.18, 0.2], 520);
    },
  },
  Thimphu: {
    bild: "Tashichho-Dzong, Klosterburg in Bhutan",
    grund: "land",
    boden: "saftig",
    baum: "nadel",
    berge: 0.35,
    baue(b) {
      b.berg(-420, -760, 520, 330, 300, huegel, () => [0.035, 0.065, 0.025]); b.berg(480, -820, 560, 330, 350, huegel, () => [0.035, 0.065, 0.025]); const dach = strahler(0.4, 0.24, 0.06); const trakt = (w: number, h: number, t: number) => { b.pyramide(w, h, t, 0, 0, 0, { ...weiss, art: "strahler" }, 0.95); b.quader(w * 0.97, h * 0.13, t * 0.98, 0, h * 0.8, 0, strahler(0.3, 0.06, 0.035)); for (let i = 0; i < Math.floor(w / 5); i++) for (const y of [0.35, 0.58]) b.quader(2, h * 0.14, 0.5, (i - (Math.floor(w / 5) - 1) / 2) * 5, h * y, t * 0.495, holz); b.dach(w * 1.12, h * 0.16, t * 1.3, 0, h * 1.02, 0, dach, w > t); }; b.bei(44, -200, () => { for (const [x, z, w, t] of [[0, 18, 74, 12], [0, -22, 74, 12], [-36, -2, 12, 42], [36, -2, 12, 42]]) b.teil(x, 0, z, () => trakt(w, 19, t)); for (const [x, z] of [[-37, 18], [37, 18], [-37, -22], [37, -22]]) b.teil(x, 0, z, () => { trakt(17, 25, 17); b.quader(10, 4, 10, 0, 28, 0, holz); b.pyramide(16, 5, 16, 0, 32, 0, dach, 0.2); b.zylinder(0.7, 0.05, 4, 0, 36, 0, gold, 8); }); b.teil(0, 0, -2, () => { trakt(22, 34, 20); b.quader(14, 6, 13, 0, 38, 0, holz); b.pyramide(22, 7, 20, 0, 44, 0, dach, 0.2); b.zylinder(1, 0.05, 6, 0, 50, 0, gold, 8); }); }); for (let i = 0; i < 9; i++) b.bei(-44 + (i % 5) * 8, -120 - i * 5, () => { b.balken([0, 0, 0], [0, 12, 0], 0.13, holz, 4); b.quader(1.1, 10, 0.06, 0.6, 1.8, 0, matt(...([[0.5, 0.49, 0.46], [0.46, 0.08, 0.05], [0.5, 0.36, 0.05], [0.06, 0.18, 0.42]] as Farbe[])[i % 4])); }); b.stadt("asia", 26, [8, 12], [[-30, 130, -3000, 0]]);
    },
  },
  Dhaka: {
    bild: "Nationalparlament von Louis Kahn",
    wasser: "gruen",
    boden: "saftig",
    baum: "palme",
    baue(b) {
      const s = strahler(0.36, 0.34, 0.31); const linie = strahler(0.5, 0.49, 0.46); b.bei(130, -480, () => { b.zylinder(38, 38, 52, 0, 0, 0, s, 8); for (let i = 0; i < 8; i++) b.teil(0, 0, 0, () => { const rund = i % 2; if (rund) { b.zylinder(16, 16, 44, 0, 0, 46, s, 28); for (let k = 1; k < 8; k++) b.zylinder(16.2, 16.2, 0.5, 0, k * 5.5, 46, linie, 28); } else { b.quader(34, 48, 22, 0, 0, 44, s); for (let k = 1; k < 9; k++) b.quader(34.4, 0.5, 22.4, 0, k * 5.4, 44, linie); if (i % 4 === 0) b.fuege(b.scheibe(Array.from({ length: 28 }, (_, q): [number, number] => [Math.cos(q * 0.2244) * 11, 22 + Math.sin(q * 0.2244) * 11]), 0.6).translate(0, 0, 55.2), dunkel); else b.fuege(b.scheibe([[-11, 8], [11, 8], [0, 34]], 0.6).translate(0, 0, 55.2), dunkel); } }, i * 0.785 + 0.12); b.zylinder(26, 26, 10, 0, 52, 0, s, 16); }, { mass: 1.15 }); for (let i = 0; i < 12; i++) for (const q of [-1, 1]) b.bei(130 + q * (90 + (i % 6) * 17), -500 - Math.floor(i / 6) * 40, () => { b.quader(15, 15, 15, 0, 0, 0, ziegel); b.fuege(b.scheibe(Array.from({ length: 18 }, (_, k): [number, number] => [Math.cos(k * 0.349) * 4.4, 7.5 + Math.sin(k * 0.349) * 4.4]), 0.5).translate(0, 0, 7.5), dunkel); }); b.stadt("tropen", 90, [16, 34], [[-3000, 3000, -600, 0]]); boot(b, 30, -200, "einbaum", [0.18, 0.09, 0.04], 1.8);
    },
  },
  Colombo: {
    bild: "Lotus Tower",
    wasser: "gruen",
    baum: "palme",
    baue(b) {
      b.bei(150, -560, () => { b.zylinder(26, 12, 12, 0, 0, 0, strahler(0.1, 0.3, 0.16), 16); b.zylinder(9, 6.4, 200, 0, 10, 0, strahler(0.12, 0.34, 0.2), 20); b.profil([[7, 0], [13, 8], [22, 20], [25, 32], [22, 40], [0, 42]], 0, 208, 0, strahler(0.34, 0.08, 0.3), 24); for (let i = 0; i < 12; i++) b.teil(0, 208, 0, () => b.flaeche(6, 6, (u, v) => { const t = u * 2 - 1; const br = 7 * Math.sin(Math.min(1, (1 - v) * 1.4 + 0.02) * 1.5708); return [t * br, v * 46, 9 + 19 * Math.sin(v * 1.5) - t * t * 2]; }, i % 2 ? strahler(0.5, 0.2, 0.42) : strahler(0.36, 0.08, 0.32)), i * 0.5236); b.zylinder(2.4, 0.3, 92, 0, 248, 0, putz, 10); }, { mass: 1 }); b.bei(20, -460, () => { for (const [w, y, h] of [[34, 0, 9], [26, 9, 8], [18, 17, 7]]) { b.quader(w, h, 18, 0, y, 0, strahler(0.46, 0.4, 0.3)); b.teil(0, y + h, 0, () => pagodendach(b, w * 1.2, 4, 24, 0, dachrot)); } }, { mass: 1.2 }); b.stadt("hochhaus", 34, [60, 170], [[80, 240, -760, -400]]); b.stadt("tropen", 90, [10, 24]); palmen(b, 26, [-190, 330, -452, -442], 1, 15);
    },
  },
  Sigiriya: {
    bild: "Löwenfelsen von Sigiriya",
    grund: "land",
    boden: "saftig",
    baum: "dschungel",
    baue(b) {
      b.berg(130, -520, 170, 105, 200, (r) => (r < 0.72 ? 1 - r * 0.03 : Math.max(0, 0.978 * (1 - ((r - 0.72) / 0.28) ** 1.5))), (y) => (y > 192 ? [0.07, 0.11, 0.035] : Math.sin(y * 0.09) > 0.72 ? [0.2, 0.14, 0.1] : [0.38, 0.23, 0.14])); b.berg(130, -520, 420, 260, 44, huegel, () => palmgruen); for (const x of [70, 110]) b.bei(x, -398, () => { b.quader(14, 5, 18, 0, 0, 0, strahler(0.42, 0.3, 0.19)); for (const q of [-4.5, 0, 4.5]) b.kugel(3.2, q, 2, 9, strahler(0.42, 0.3, 0.19), 0.9); b.quader(16, 12, 12, 0, 4, -6, strahler(0.42, 0.3, 0.19)); }, { y: 34, mass: 1.2 }); kurve(b, (t) => [90 + t * 60 * (t < 0.5 ? 1 : 2 - t * 2), 46 + t * 152, -416 - t * 6], 18, 2, stahl); b.bei(130, -520, () => { mauer(b, [-70, 40], [80, 40], 5, ziegel); mauer(b, [-40, 20], [60, 20], 7, ziegel); }, { y: 196 }); for (let i = 0; i < 130; i++) b.bei(-240 + b.zufall() * 660, -200 - b.zufall() * 170, () => b.kugel(8 + b.zufall() * 6, 0, 5, 0, matt(0.03 + b.zufall() * 0.02, 0.07 + b.zufall() * 0.03, 0.018), 0.85)); for (const [x, z] of [[14, -120], [50, -120], [14, -156], [50, -156]]) b.quader(24, 0.2, 24, x + 6, 4.1, z, glasblau);
    },
  },
  Malé: {
    bild: "Bungalows über der Lagune",
    grund: "meer",
    boden: "strand",
    wasser: "tuerkis",
    baum: "palme",
    baue(b) {
      kurve(b, (t) => [14 + t * 150, 2.4, -34 - t * 210 + Math.sin(t * 4) * 16], 40, 1.3, holz, 4); for (let i = 0; i < 11; i++) { const t = 0.12 + i * 0.085; const [x, z] = [14 + t * 150, -34 - t * 210 + Math.sin(t * 4) * 16]; stelzenhaus(b, x + (i % 2 ? 13 : -13), z - (i % 2 ? 4 : -4), 9, holz, stroh, 0); } insel(b, -110, -330, 90, 40, 2, palmgruen, [0.5, 0.45, 0.35]); palmen(b, 34, [-165, -55, -350, -312], 3, 14); insel(b, 260, -900, 330, 90, 3, palmgruen, [0.5, 0.45, 0.35]); b.viertel("bunt", 70, [20, 50], [130, 400, -940, -860], 3, 1); b.bei(250, -850, () => { b.quader(34, 14, 28, 0, 0, 0, weiss); kuppel(b, 13, 0, 14, 0, 3, weiss, gold, 0.85); minarett(b, 24, 0, 52, weiss); }, { y: 3, mass: 1.3 }); boot(b, 0, -150, "dau", [0.5, 0.49, 0.45], 1.1); insel(b, -420, -1200, 160, 50, 2, palmgruen, [0.5, 0.45, 0.35]);
    },
  },
  Rangun: {
    bild: "Shwedagon-Pagode",
    wasser: "gruen",
    baum: "dschungel",
    baue(b) {
      b.berg(140, -560, 330, 150, 32, huegel, () => palmgruen); b.bei(140, -545, () => { b.quader(140, 9, 100, 0, 0, 0, weiss); b.teil(0, 9, 0, () => stupa(b, 34, 118, blattgold)); for (let i = 0; i < 28; i++) { const w = i * 0.2244; b.teil(Math.cos(w) * 58, 9, Math.sin(w) * 42, () => stupa(b, 4.4, 20, i % 4 ? blattgold : weiss)); } for (const x of [-52, 0, 52]) b.teil(x, 9, 50, () => { for (let k = 0; k < 5; k++) { b.pyramide(17 - k * 3, 3.4, 13 - k * 2.4, 0, 9 + k * 3.6, 0, rot, 0.6); b.quader(12 - k * 2, 3, 9 - k * 1.6, 0, 7 + k * 3.6, 0, blattgold); } b.zylinder(0.7, 0.05, 9, 0, 27, 0, gold, 8); b.quader(13, 9, 9, 0, 0, 0, weiss); }); }, { y: 24 }); b.stadt("tropen", 130, [12, 24], [[-40, 320, -760, -400]]); boot(b, 40, -210, "einbaum", [0.18, 0.1, 0.05], 1.7); b.zeile("ziegelrot", -260, -40, -450, [17, 24]);
    },
  },
  Bagan: {
    bild: "Tempelebene mit Ziegelpagoden",
    grund: "land",
    boden: "savanne",
    baum: "akazie",
    baue(b) {
      const z = strahler(0.36, 0.17, 0.1); const t = (m: number, golden: boolean) => { const s = golden ? blattgold : z; for (let i = 0; i < 4; i++) { b.quader(30 - i * 5, 4.4, 30 - i * 5, 0, i * 4.4, 0, z); for (const x of [-1, 1]) for (const q of [-1, 1]) b.pyramide(2.4, 5, 2.4, x * (14 - i * 2.5), i * 4.4 + 4.4, q * (14 - i * 2.5), z); } for (const d of [0, 1, 2, 3]) b.teil(0, 0, 0, () => { b.quader(9, 11, 5, 0, 0, 16, z); b.dach(10, 5, 6, 0, 11, 16, z); b.quader(3.4, 6, 0.5, 0, 0, 18.6, dunkel); }, d * 1.5708); b.profil([[7, 0], [7, 5], [5.6, 11], [3, 15], [1.2, 20], [0, 27]], 0, 17.6, 0, s, 20); return m; }; b.bei(44, -160, () => t(1, true), { mass: 1.3 }); for (let i = 0; i < 44; i++) { const [x, zz] = [(b.zufall() - 0.45) * 900, -200 - b.zufall() * 620]; if (Math.hypot(x - 44, zz + 160) < 70) continue; b.bei(x, zz, () => t(1, i % 9 === 0), { mass: 0.4 + b.zufall() * 0.8 }); } for (let i = 0; i < 90; i++) b.bei((b.zufall() - 0.45) * 800, -130 - b.zufall() * 500, () => b.kugel(4 + b.zufall() * 4, 0, 3, 0, matt(0.07, 0.09, 0.03), 0.8)); b.berg(300, -2400, 1800, 400, 210, huegel, () => [0.12, 0.13, 0.09]);
    },
  },
  "Chiang Mai": {
    bild: "Goldener Tempel Doi Suthep",
    grund: "platz",
    pflaster: [0.36, 0.18, 0.13],
    baum: "dschungel",
    baue(b) {
      b.berg(-120, -1300, 1300, 460, 380, huegel, () => [0.03, 0.065, 0.025]); b.bei(38, -120, () => { b.quader(26, 3, 26, 0, 0, 0, blattgold); b.teil(0, 3, 0, () => { b.zylinder(10, 9, 4, 0, 0, 0, blattgold, 8); b.zylinder(8.4, 7, 6, 0, 4, 0, blattgold, 8); b.profil([[6.4, 0], [5.4, 4], [3, 7], [1.8, 12], [0.8, 18], [0, 27]], 0, 10, 0, blattgold, 8); }); for (const x of [-11, 11]) for (const zz of [-11, 11]) b.teil(x, 3, zz, () => { b.balken([0, 0, 0], [0, 11, 0], 0.16, gold); for (let i = 0; i < 5; i++) b.zylinder(2.2 - i * 0.38, 1.8 - i * 0.36, 0.5, 0, 7 + i * 1.2, 0, gold, 16); }); }, { mass: 1.1 }); for (const [x, d] of [[-24, 0.5], [92, -0.5]]) b.bei(x, -135, () => { b.quader(20, 8, 28, 0, 0, 0, weiss); for (const [w, y] of [[25, 8], [20, 13]]) { b.dach(w, 10, 30, 0, y, 0, strahler(0.36, 0.1, 0.05)); platte(b, [[-w * 0.46, 0], [w * 0.46, 0], [0, 9.2]], 0.4, 0, y, 15.4, blattgold); kurve(b, (t) => [t * 2, y + 10 + t * t * 4, 15.4], 5, 0.4, gold); } saeulen(b, 4, -8, 8, 0, 15, 8, 0.6, blattgold); b.quader(4, 6, 0.4, 0, 0, 14.2, blattgold); }, { dreh: d }); b.viertel("tropen", 40, [8, 14], [-220, 250, -330, -230]);
    },
  },
  Phuket: {
    bild: "Kalkfelsen in der Bucht von Phang Nga",
    grund: "meer",
    boden: "strand",
    wasser: "gruen",
    baum: "palme",
    baue(b) {
      b.bei(92, -330, () => b.profil([[4, -3], [4.6, 2], [9, 14], [13, 34], [12, 52], [7, 62], [0, 65]], 0, 0, 0, { farbe: (y) => (y > 50 || Math.sin(y * 0.4) > 0.6 ? [0.05, 0.1, 0.03] : [0.36, 0.28, 0.2]), art: "matt" }, 11), { y: 0, mass: 1.15 }); for (const [x, z, r, h] of [[-120, -520, 60, 120], [220, -620, 76, 160], [330, -540, 50, 110], [-260, -760, 90, 190], [40, -900, 100, 170], [160, -1050, 110, 230], [-60, -1200, 120, 200], [480, -900, 120, 240], [-460, -1100, 130, 220]]) karst(b, x, z, r, h, [0.045, 0.09, 0.03], [0.34, 0.27, 0.2]); for (const [x, z, f] of [[14, -44, 0], [32, -58, 1], [-22, -72, 2]]) boot(b, x, z, "einbaum", ([[0.26, 0.13, 0.05], [0.1, 0.25, 0.4], [0.4, 0.1, 0.06]] as Farbe[])[f], 1.4, 0.3); for (const [x, z, f] of [[14, -44, 0], [32, -58, 1], [-22, -72, 2]]) b.bei(x, z, () => { b.quader(6, 0.25, 2.4, -0.5, 3, 0, matt(0.4, 0.36, 0.26)); for (const px of [-3, 2]) b.balken([px, 0.6, 0], [px, 3, 0], 0.08, holz, 4); for (let k = 0; k < 3; k++) b.quader(0.2, 1.4, 0.3, 5 + k * 0.2, 0.6, 0, matt(...([[0.5, 0.1, 0.1], [0.5, 0.4, 0.05], [0.1, 0.35, 0.15]] as Farbe[])[(k + f) % 3])); }, { y: 0, mass: 1.4, dreh: 0.3 });
    },
  },
  Vientiane: {
    bild: "Pha That Luang",
    grund: "platz",
    pflaster: [0.34, 0.32, 0.29],
    baum: "palme",
    baue(b) {
      b.bei(42, -170, () => { b.quader(86, 7, 70, 0, 0, 0, blattgold); mauer(b, [-43, 35], [43, 35], 2, blattgold, { y0: 6.5, dick: 1, zinne: 1.4 }); b.quader(62, 7, 52, 0, 7, 0, blattgold); for (let i = 0; i < 30; i++) { const w = i * 0.2094; const q = 1 / Math.max(Math.abs(Math.cos(w)) / 28, Math.abs(Math.sin(w)) / 23); b.teil(Math.cos(w) * q, 14, Math.sin(w) * q, () => { b.quader(3, 2.6, 3, 0, 0, 0, blattgold); b.pyramide(2.4, 7, 2.4, 0, 2.6, 0, blattgold, 0.1); }); } b.quader(38, 6, 34, 0, 14, 0, blattgold); b.pyramide(30, 6, 28, 0, 20, 0, blattgold, 0.55); b.flaeche(16, 14, (u, v) => { const w = -u * 6.283; const e = 1 / Math.max(Math.abs(Math.cos(w)), Math.abs(Math.sin(w))); const r = (6.4 + 1.6 * Math.sin(v * 3)) * (1 - v ** 1.6 * 0.86); return [Math.cos(w) * r * e, 26 + v * 26, Math.sin(w) * r * e]; }, blattgold); b.zylinder(1, 0.05, 9, 0, 52, 0, gold, 8); }); for (const [x, d] of [[-34, 0.3], [126, -0.3]]) b.bei(x, -200, () => { b.quader(24, 9, 34, 0, 0, 0, weiss); for (const [w, y] of [[34, 7], [26, 12], [18, 17]]) b.dach(w, 9, 38, 0, y, 0, strahler(0.36, 0.12, 0.05)); }, { dreh: d }); b.stadt("tropen", 110, [8, 16]);
    },
  },
  "Phnom Penh": {
    bild: "Königspalast am Tonle Sap",
    wasser: "braun",
    baum: "palme",
    baue(b) {
      const dach = strahler(0.5, 0.36, 0.08); const bau = (w: number, h: number, turm: number) => { b.quader(w, h, 26, 0, 0, 0, weiss); saeulen(b, Math.round(w / 6), -w / 2, w / 2, 0, 15, h, 0.8, putz); for (let i = 0; i < 3; i++) { b.dach(w * (1.12 - i * 0.24), 10, 32 - i * 5, 0, h + i * 5, 0, i % 2 ? strahler(0.1, 0.3, 0.16) : dach, true); for (const s of [-1, 1]) kurve(b, (t) => [s * w * (0.56 - i * 0.12) + s * t * 3, h + i * 5 + 2 + t * t * 7, 0], 5, 0.6, gold); } b.dach(w * 0.34, 12, 36, 0, h + 5, 0, dach); if (turm) { for (let i = 0; i < 5; i++) b.quader(9 - i * 1.5, 4, 9 - i * 1.5, 0, h + 17 + i * 4, 0, dach); b.zylinder(1.6, 0.05, turm, 0, h + 37, 0, gold, 10); } }; b.bei(150, -480, () => bau(70, 17, 24), { mass: 1.25 }); b.bei(20, -500, () => bau(44, 13, 0), { mass: 1.2 }); b.bei(290, -500, () => bau(40, 13, 16), { mass: 1.2 }); mauer(b, [-120, -452], [420, -452], 9, strahler(0.5, 0.42, 0.22), { y0: 1 }); for (const x of [78, 226]) b.bei(x, -470, () => stupa(b, 9, 46, weiss)); b.stadt("tropen", 100, [14, 34], [[-3000, 3000, -560, 0]]); for (const x of [30, -50]) boot(b, x, -200, "einbaum", [0.2, 0.12, 0.06], 1.8); palmen(b, 18, [-160, 420, -446, -440], 1, 17);
    },
  },
  "Siem Reap": {
    bild: "Angkor Wat",
    wasser: "gruen",
    boden: "saftig",
    baum: "palme",
    baue(b) {
      const s = strahler(0.25, 0.21, 0.165); const turm = (x: number, z: number, y: number, h: number, r: number) => { b.profil([[r, 0], [r * 1.06, h * 0.2], [r, h * 0.38], [r * 0.82, h * 0.58], [r * 0.52, h * 0.8], [r * 0.2, h * 0.94], [0, h]], x, y, z, s, 12); for (let i = 1; i < 8; i++) { const v = i / 9; const q = r * (v < 0.4 ? 1.1 : 1.1 * Math.cos(((v - 0.4) / 0.6) * 1.35)); b.zylinder(q, q * 0.94, h * 0.028, x, y + h * v, z, s, 12); } }; b.bei(125, -500, () => { b.bogenwand(290, 11, 8, 0, 0, 52, s, 41, 4, 7.6); b.dach(290, 4.4, 10, 0, 11, 52, s, true); for (const x of [-34, 0, 34]) { b.quader(15, 16, 14, x, 0, 54, s); turm(x, 54, 14, 17, 7); } b.quader(170, 18, 90, 0, 0, -14, s); b.dach(172, 5, 12, 0, 18, 26, s, true); b.pyramide(90, 22, 76, 0, 18, -22, s, 0.82); for (const [x, z] of [[-35, 6], [35, 6], [-35, -52], [35, -52]]) turm(x, z, 38, 36, 9); turm(0, -22, 40, 58, 12); for (const x of [-80, 80]) turm(x, 24, 16, 24, 7); }); b.stadt("tropen", 0, [1, 2]); for (let i = 0; i < 90; i++) { const x = -330 + b.zufall() * 900; b.bei(x, -640 - b.zufall() * 60, () => b.kugel(16 + b.zufall() * 10, 0, 10, 0, matt(0.03, 0.07, 0.02), 1.1)); } palmen(b, 16, [-60, 330, -446, -436], 1, 22); for (let i = 0; i < 26; i++) b.bei(-30 + b.zufall() * 90, -50 - b.zufall() * 60, () => { b.zylinder(0.9, 0.9, 0.08, 0, 0, 0, matt(0.05, 0.14, 0.04), 9); if (i % 3 === 0) b.zylinder(0.1, 0.4, 0.5, 0.2, 0.1, 0, matt(0.5, 0.2, 0.32), 8); }, { y: 0 });
    },
  },
  Hanoi: {
    bild: "Schildkrötenturm und rote Brücke im Hoan-Kiem-See",
    wasser: "gruen",
    baum: "laub",
    baue(b) {
      insel(b, 60, -250, 24, 14, 1.6, [0.05, 0.1, 0.03], [0.14, 0.12, 0.09]); b.bei(60, -250, () => { const s = strahler(0.4, 0.37, 0.3); for (const [w, y, h, n] of [[15, 0, 7, 3], [12, 7, 5, 3], [8, 12, 4.4, 1]]) { b.bogenwand(w, h, w * 0.62, 0, y, 0, s, n, w / n * 0.52, h * 0.76); b.quader(w + 1, 0.6, w * 0.66, 0, y + h, 0, s); } b.teil(0, 17, 0, () => pagodendach(b, 9, 3.4, 7, 0, s)); }, { y: 1.6, mass: 1.6 }); b.bei(-30, -170, () => { for (let i = 0; i < 24; i++) { const x = -34 + i * 3; const y = 3 + 4.6 * Math.sin((i / 23) * 3.14); b.quader(3.1, 0.5, 5, x, y, 0, rot); for (const z of [-2.4, 2.4]) { b.balken([x, -2, z], [x, y + 2.6, z], 0.18, rot, 6); b.balken([x, y + 2.3, z], [x + 3, 3 + 4.6 * Math.sin(((i + 1) / 23) * 3.14) + 2.3, z], 0.16, rot, 4); } } }, { y: 0, mass: 1.05, dreh: -0.1 }); b.bei(-92, -180, () => { insel(b, 0, 0, 0.1, 0.1, 0.1); halle(b, 22, 14, 12, dachrot); }, { y: 3 }); insel(b, -96, -182, 34, 18, 2.4, [0.05, 0.1, 0.03], [0.16, 0.14, 0.1]); for (let i = 0; i < 40; i++) b.haus("bunt", -260 + i * 17, -470 - (i % 2) * 14, 20 + b.zufall() * 16, 0, undefined, 0.8); b.stadt("tropen", 110, [18, 36], [[-3000, 3000, -500, 0]]); for (let i = 0; i < 46; i++) b.bei(-280 + i * 15, -446, () => b.kugel(8, 0, 7, 0, matt(0.035, 0.08, 0.025), 0.9)); b.stadt("hochhaus", 5, [90, 200], [[-3000, 3000, -900, 0]]);
    },
  },
  "Ho-Chi-Minh-Stadt": {
    bild: "Bitexco-Turm, Landmark 81 und Rathaus",
    wasser: "braun",
    baum: "palme",
    baue(b) {
      b.bei(120, -540, () => { b.flaeche(24, 26, (u, v) => { const w = -u * 6.283; const r = 1 - 0.55 * v ** 2.2; return [Math.cos(w) * 23 * r + 6 * Math.sin(v * 2), v * 262, Math.sin(w) * 17 * r]; }, glasblau); b.zylinder(17, 17, 2.6, 17, 190, 8, stahl, 28); b.zylinder(10, 17, 4, 17, 186, 8, stahl, 28); b.zylinder(1, 0.1, 22, 6, 260, 0, stahl, 8); }); b.bei(290, -760, () => { const h = [250, 300, 360, 430, 390, 320, 270]; h.forEach((k, i) => b.quader(15, k, 26 + (i % 2) * 8, -48 + i * 16, 0, 0, glas(0.13, 0.16, 0.19))); b.zylinder(3, 0.2, 40, 0, 430, 0, stahl, 8); }, { mass: 0.82 }); b.bei(10, -455, () => { palast(b, 74, 16, 18, [0.5, 0.4, 0.2], dachrot, { mitte: 0.24, saeulenzahl: 4 }); b.quader(8, 34, 8, 0, 0, 0, strahler(0.5, 0.4, 0.2)); b.pyramide(9, 8, 9, 0, 34, 0, dachrot, 0.1); }, { mass: 1.15 }); b.stadt("hochhaus", 40, [40, 130], [[80, 170, -700, -400]]); b.stadt("tropen", 90, [14, 30], [[-50, 160, -580, -400]]); for (const x of [40, -40, 110]) boot(b, x, -210 - x, "fischer", [0.1, 0.25, 0.4], 1.4);
    },
  },
  "Da Nang": {
    bild: "Drachenbrücke",
    wasser: "blau",
    baum: "palme",
    baue(b) {
      const g = strahler(0.5, 0.35, 0.05); b.bei(90, -400, () => { b.quader(420, 3.4, 26, 0, 12, 0, beton); for (const x of [-150, -75, 0, 75, 150]) b.quader(8, 14, 20, x, -2, 0, beton); const r = (t: number): Punkt => [-190 + t * 380, 15 + 30 * Math.abs(Math.sin(t * 9.42)) ** 0.9 * (0.75 + t * 0.35), 0]; kurve(b, r, 60, 3.8, g, 10); for (let i = 2; i < 58; i++) { const p = r(i / 60); b.pyramide(1.6, 6, 0.8, p[0], p[1] + 3, 0, g); if (i % 2) for (const z of [-5, 5]) b.balken(p, [p[0], 14, z], 0.4, g, 4); } const [kx, ky] = [194, 16]; b.balken([188, 20, 0], [208, 44, 0], 4.4, g, 10); b.teil(208, 46, 0, () => { b.kugel(7, 0, 0, 0, g, 0.9); b.balken([4, 1, 0], [19, 4, 0], 3, g, 8); b.balken([4, -3, 0], [16, -7, 0], 2, g, 8); for (const z of [-3, 3]) { b.kugel(1.4, 4, 5, z, licht(2, 0.7, 0.3)); kurve(b, (t) => [-2 - t * 13, 5 + t * t * 9, z * (1 + t)], 6, 0.9, g); } }); b.kugel(0.1, kx, ky, 0, g); kurve(b, (t) => [-190 - t * 22, 15 + t * t * 26, 0], 7, 2.4, g, 8); }, { y: 0, mass: 1.05 }); b.stadt("hochhaus", 24, [40, 120], [[-3000, 3000, -500, 0]]); b.stadt("bunt", 110, [10, 24]); for (const [x, z, r, h] of [[-420, -1500, 220, 180], [500, -1700, 420, 300], [900, -1500, 300, 240]]) karst(b, x, z, r, h);
    },
  },
  "George Town": {
    bild: "Kek-Lok-Si-Tempel und bunte Ladenhäuser",
    grund: "platz",
    pflaster: [0.26, 0.24, 0.23],
    baum: "palme",
    baue(b) {
      b.berg(140, -420, 420, 200, 110, huegel, () => [0.035, 0.08, 0.025]); b.bei(118, -390, () => { b.quader(70, 12, 40, 0, 0, 0, putz); b.teil(0, 12, 0, () => { let y = 0; for (let i = 0; i < 7; i++) { const w = 21 - i * 1.7; b.zylinder(w * 0.54, w * 0.52, 8.4, 0, y, 0, strahler(0.5, 0.46, 0.34), 8); b.zylinder(w * 0.7, w * 0.54, 1.8, 0, y + 7, 0, strahler(0.48, 0.26, 0.08), 8); for (let k = 0; k < 8; k++) b.teil(0, y + 1.4, 0, () => b.quader(2.4, 4.6, 0.4, 0, 0, w * 0.5, dunkel), k * 0.785 + 0.39); y += 8.4; } b.profil([[7, 0], [5, 3], [2, 6], [1, 10], [0, 16]], 0, y, 0, gold, 16); }); }, { y: 92 }); const f: Farbe[] = [[0.5, 0.2, 0.16], [0.12, 0.34, 0.42], [0.5, 0.4, 0.12], [0.2, 0.36, 0.2], [0.48, 0.46, 0.4], [0.36, 0.16, 0.34]]; for (const s of [-1, 1]) for (let i = 0; i < 14; i++) b.bei(30 + s * (34 + i * 3.4), -58 - i * 11, () => { b.quader(10.6, 9.5, 13, 0, 0, 0, { farbe: f[(i + (s + 1)) % 6], art: "fenster" }); b.dach(11, 3.4, 13, 0, 9.5, 0, dachrot, true); b.quader(10.4, 0.4, 3, 0, 4.6, 7.6, putz); for (let k = 0; k < 3; k++) { b.quader(1.7, 3, 0.3, -3.2 + k * 3.2, 5.6, 6.7, f[(i + k + 3) % 6][0] > 0.3 ? strahler(0.1, 0.25, 0.3) : strahler(0.5, 0.46, 0.36)); b.zylinder(0.4, 0.4, 0.7, -3.2 + k * 3.2, 3.8, 8.8, licht(1.6, 0.25, 0.1), 8); } }, { dreh: -s * 1.27 }); b.stadt("tropen", 40, [9, 18], [[-3000, 3000, -300, 0]]);
    },
  },
  Jakarta: {
    bild: "Nationaldenkmal Monas",
    grund: "platz",
    pflaster: [0.38, 0.35, 0.31],
    baum: "palme",
    baue(b) {
      b.bei(42, -190, () => { b.quader(52, 3, 52, 0, 0, 0, marmor); b.zylinder(17, 9, 6, 0, 3, 0, marmor, 4); b.zylinder(9, 28, 9, 0, 8, 0, marmor, 4); b.zylinder(28, 28, 2.4, 0, 17, 0, marmor, 4); drehturm(b, 92, 4, (v) => [7.4 - 4.8 * v ** 0.6, 0.785], marmor, 0.3); b.zylinder(3, 9, 4, 0, 90, 0, marmor, 4); b.quader(11, 2.4, 11, 0, 94, 0, marmor); b.profil([[1.6, 0], [4.2, 3], [4, 6.4], [2, 11], [0, 16]], 0, 96, 0, { farbe: [0.5, 0.33, 0.05], art: "licht" }, 14); }); b.stadt("hochhaus", 90, [70, 230], [[-3000, 3000, -430, 0]]); b.bei(-60, -330, () => { b.quader(50, 16, 40, 0, 0, 0, weiss); kuppel(b, 18, 0, 16, 0, 3, weiss, weiss, 0.9); b.zylinder(3, 2, 66, 34, 0, 0, stahl, 12); b.zylinder(1.6, 0.05, 20, 34, 66, 0, stahl, 8); }); b.stadt("tropen", 60, [10, 20], [[-3000, 3000, -400, 0]]);
    },
  },
  Yogyakarta: {
    bild: "Tempelberg Borobudur vor dem Merapi",
    grund: "land",
    boden: "saftig",
    baum: "palme",
    baue(b) {
      const s = strahler(0.19, 0.175, 0.16); b.berg(420, -3000, 1500, 900, 760, (r) => Math.max(0, 1 - r) ** 1.5, (y) => (y > 420 ? [0.17, 0.15, 0.14] : [0.05, 0.085, 0.04])); b.bei(46, -200, () => { const stupaKlein = (h: number) => { b.zylinder(h * 0.42, h * 0.42, h * 0.1, 0, 0, 0, s, 14); b.profil([[h * 0.38, h * 0.1], [h * 0.36, h * 0.35], [h * 0.22, h * 0.58], [h * 0.08, h * 0.64], [0.05, h]], 0, 0, 0, s, 14); }; for (let i = 0; i < 6; i++) { const w = 108 - i * 12; b.quader(w, 4.2, w * 0.8, 0, i * 4.2, 0, s); const n = 15 - i * 2; for (let k = 0; k < n; k++) b.teil((k - (n - 1) / 2) * (w / n), i * 4.2 + 4.2, w * 0.4 - 1.6, () => stupaKlein(4.4)); } for (const [r, y, n] of [[22, 25, 24], [16, 28, 16], [10, 31, 10]]) { b.zylinder(r + 2.4, r + 2.4, 3, 0, y, 0, s, 36); for (let k = 0; k < n; k++) { const w = (k / n) * 6.283; b.teil(Math.cos(w) * r, y + 3, Math.sin(w) * r, () => stupaKlein(6)); } } b.teil(0, 34, 0, () => stupaKlein(20)); b.fuege(b.scheibe([[0, 0], [58, 0], [22, 26], [0, 26]], 7).rotateY(-1.5708), strahler(0.24, 0.22, 0.2)); }); palmen(b, 60, [-330, 440, -420, -270], 4, 19);
    },
  },
  Denpasar: {
    bild: "Wassertempel Ulun Danu auf Bali",
    grund: "meer",
    boden: "saftig",
    wasser: "blau",
    baum: "palme",
    baue(b) {
      b.berg(-300, -1500, 900, 420, 420, huegel, () => [0.035, 0.07, 0.035]); b.berg(600, -1600, 1000, 420, 500, huegel, () => [0.035, 0.07, 0.035]); const meru = (n: number, w: number) => { b.quader(w * 0.8, w * 0.4, w * 0.8, 0, 0, 0, strahler(0.36, 0.18, 0.12)); b.quader(w * 0.5, w * 0.5, w * 0.5, 0, w * 0.4, 0, holz); for (let i = 0; i < n; i++) { const q = w * (1.25 - i * (0.85 / n)); b.pyramide(q, w * 0.24, q, 0, w * 0.86 + i * w * 0.27, 0, matt(0.07, 0.06, 0.05), 0.45); b.quader(q * 0.36, w * 0.1, q * 0.36, 0, w * 0.86 + i * w * 0.27 + w * 0.2, 0, strahler(0.4, 0.15, 0.06)); } b.zylinder(w * 0.05, 0.05, w * 0.24, 0, w * 0.86 + n * w * 0.27, 0, gold, 8); }; insel(b, 70, -190, 30, 16, 2, [0.06, 0.13, 0.035], [0.18, 0.17, 0.15]); insel(b, 30, -205, 14, 9, 2, [0.06, 0.13, 0.035], [0.18, 0.17, 0.15]); b.bei(70, -190, () => { meru(11, 12); b.quader(40, 1.6, 0.8, 0, 0, 10, dunkelstein); }, { y: 2, mass: 1.1 }); b.bei(30, -205, () => meru(3, 12), { y: 2 }); insel(b, -120, -260, 70, 30, 2, [0.06, 0.13, 0.035], [0.18, 0.17, 0.15]); b.bei(-104, -250, () => { for (const s of [-1, 1]) platte(b, [[s * 1.6, 0], [s * 8, 0], [s * 8, 3], [s * 6.4, 5], [s * 6.4, 8], [s * 4.6, 10], [s * 4.6, 13], [s * 3, 15.4], [s * 1.6, 20]], 4, 0, 0, 0, strahler(0.36, 0.18, 0.12)); for (const x of [-15, 15]) kurve(b, (t) => [x + t * t * 5, t * 20 - t ** 6 * 5, 3], 9, 0.16, strahler(0.45, 0.38, 0.12), 4); }, { y: 2, mass: 1.2 }); palmen(b, 14, [-165, -80, -275, -250], 2, 14); boot(b, 4, -110, "einbaum", [0.45, 0.4, 0.3], 1.4); for (let i = 0; i < 20; i++) b.bei(48 + (i % 10) * 4.4, -176 - Math.floor(i / 10) * 28, () => b.kugel(1.2, 0, 1, 0, matt(...(i % 3 ? [0.06, 0.14, 0.03] : [0.45, 0.1, 0.16]) as Farbe)), { y: 1.4 });
    },
  },
  "Bandar Seri Begawan": {
    bild: "Omar-Ali-Saifuddien-Moschee mit Steinboot",
    wasser: "gruen",
    baum: "palme",
    baue(b) {
      b.bei(140, -500, () => { moschee(b, 58, 22, 17, weiss, blattgold, [], { spitz: 1.05 }); for (const x of [-27, 27]) for (const z of [-21, 21]) { b.zylinder(4, 3.6, 30, x, 0, z, weiss, 8); kuppel(b, 4, x, 30, z, 1.4, weiss, blattgold, 1.1); } b.quader(9, 60, 9, 42, 0, 6, marmor); b.zylinder(4.4, 4, 9, 42, 60, 6, marmor, 8); kuppel(b, 4.6, 42, 69, 6, 1, marmor, blattgold, 1.1); }, { mass: 1.35 }); b.bei(-10, -360, () => { b.fuege(b.scheibe([[-42, 7], [-34, -2], [34, -2], [44, 9], [40, 5], [-36, 4]], 13), marmor); for (const x of [-22, 0, 22]) { for (const p of [-6, 6]) for (const z of [-4, 4]) b.zylinder(0.6, 0.5, 9, x + p, 4, z, weiss, 8); b.pyramide(17, x ? 6 : 10, 12, x, 13, 0, blattgold, 0.15); } b.balken([-34, 3, 0], [-62, 14, 0], 0.01, weiss); }, { y: 0, mass: 1.15 }); for (let i = 0; i < 30; i++) stelzenhaus(b, 260 + (i % 10) * 17, -390 - Math.floor(i / 10) * 18, 11, { farbe: ([[0.4, 0.2, 0.12], [0.16, 0.34, 0.4], [0.46, 0.4, 0.26], [0.2, 0.36, 0.2]] as Farbe[])[i % 4], art: "matt" }, matt(0.25, 0.24, 0.24), 0); b.stadt("tropen", 60, [10, 24], [[40, 240, -640, -400]]); b.berg(-400, -1500, 1200, 400, 170, huegel, () => palmgruen); palmen(b, 26, [-200, 90, -470, -445], 1, 18);
    },
  },
  Dili: {
    bild: "Cristo Rei über der Bucht",
    grund: "meer",
    boden: "strand",
    wasser: "tuerkis",
    baum: "palme",
    baue(b) {
      b.berg(150, -560, 220, 150, 130, huegel, (y) => (y > 90 ? [0.17, 0.16, 0.08] : [0.07, 0.11, 0.035])); b.berg(480, -760, 520, 240, 210, huegel, () => [0.09, 0.12, 0.045]); b.berg(-60, -500, 90, 40, 34, huegel, () => [0.09, 0.12, 0.045]); b.bei(150, -556, () => { b.kugel(11, 0, 5, 0, strahler(0.1, 0.22, 0.36)); b.teil(0, 14, 0, () => statue(b, 36, strahler(0.32, 0.24, 0.14), "kreuz")); }, { y: 128, mass: 1.35 }); for (let i = 0; i < 26; i++) b.quader(9, 1.6, 4, 60 + i * 3.4, 4 + i * 4.8 * (i / 26) ** 0.4, -430 - i * 4.8, strahler(0.46, 0.44, 0.4)); insel(b, 60, -470, 190, 40, 2, palmgruen, [0.5, 0.44, 0.32]); palmen(b, 34, [-60, 190, -470, -440], 2, 14); boot(b, 10, -130, "einbaum", [0.42, 0.12, 0.06], 1.5); boot(b, -60, -230, "fischer", [0.12, 0.3, 0.4], 1.2);
    },
  },
  Manila: {
    bild: "Kathedrale und Jeepneys in Intramuros",
    grund: "platz",
    pflaster: [0.27, 0.25, 0.23],
    baum: "palme",
    baue(b) {
      const s = strahler(0.42, 0.37, 0.29); b.bei(48, -165, () => { b.quader(40, 26, 60, 0, 0, -22, s); b.dach(41, 9, 60, 0, 26, -22, schiefer); b.quader(42, 24, 6, 0, 0, 10, s); b.bogenwand(40, 14, 3, 0, 0, 14, s, 3, 7, 11); b.fuege(b.scheibe([[-14, 0], [14, 0], [9, 9], [0, 13], [-9, 9]], 5).translate(0, 24, 10), s); b.fuege(b.scheibe(Array.from({ length: 24 }, (_, i): [number, number] => [Math.cos(i * 0.2618) * 4, Math.sin(i * 0.2618) * 4]), 0.4).translate(0, 20, 14), glas(0.2, 0.16, 0.3)); kuppel(b, 10, 0, 32, -34, 9, s, kupferdach, 1); b.quader(12, 40, 12, 27, 0, 6, s); b.bogenwand(12, 9, 12, 27, 40, 6, s, 1, 5, 7); b.pyramide(13, 6, 13, 27, 49, 6, dachrot, 0.2); }, { mass: 1.15 }); for (const [x, z, i] of [[-14, -66, 0], [16, -84, 1], [44, -72, 2]]) b.bei(x, z, () => { const f = ([[0.48, 0.1, 0.06], [0.08, 0.25, 0.45], [0.5, 0.36, 0.05]] as Farbe[])[i]; b.quader(7.6, 1.2, 2.2, 0, 0.7, 0, matt(...f)); b.quader(5.4, 1.1, 2.1, -1, 1.9, 0, glas(0.05, 0.06, 0.07)); b.quader(6, 0.35, 2.4, -1, 3, 0, stahl); b.quader(6, 0.3, 2.3, -1, 1.7, 0, matt(...([[0.5, 0.4, 0.05], [0.5, 0.48, 0.44], [0.06, 0.3, 0.4]] as Farbe[])[i])); for (const px of [-2.6, 2.4]) for (const pz of [-1, 1]) b.fuege(b.scheibe(Array.from({ length: 12 }, (_, k): [number, number] => [Math.cos(k * 0.5236) * 0.6, 0.6 + Math.sin(k * 0.5236) * 0.6]), 0.3).translate(px, 0, pz), matt(0.02, 0.02, 0.02)); }, { mass: 1.2, dreh: 0.15 * i }); b.stadt("hochhaus", 50, [60, 200], [[-3000, 3000, -480, 0]]); b.stadt("tropen", 80, [9, 20]);
    },
  },
  Cebu: {
    bild: "Magellan-Kreuz und Basilika Santo Niño",
    grund: "platz",
    pflaster: [0.42, 0.38, 0.31],
    baum: "palme",
    baue(b) {
      b.bei(24, -76, () => { b.zylinder(6.6, 6.6, 1, 0, 0, 0, stein, 8); for (let i = 0; i < 8; i++) { const w = i * 0.785 + 0.39; b.quader(1.3, 5.6, 1.3, Math.cos(w) * 5.4, 1, Math.sin(w) * 5.4, putz); } b.zylinder(6.4, 6.4, 0.9, 0, 6.4, 0, putz, 8); b.zylinder(7, 0.6, 4.4, 0, 7.3, 0, dachrot, 8); b.quader(0.5, 5, 0.5, 0, 1, 0, holz); b.quader(2.6, 0.5, 0.5, 0, 4, 0, holz); b.zylinder(0.1, 0.05, 2, 0, 11.6, 0, gold, 6); }, { mass: 1.35 }); b.bei(66, -150, () => { const s = strahler(0.36, 0.3, 0.22); b.quader(30, 24, 56, 0, 0, -26, s); b.dach(31, 9, 56, 0, 24, -26, dachrot); b.fuege(b.scheibe([[-16, 0], [16, 0], [16, 22], [9, 26], [6, 33], [0, 37], [-6, 33], [-9, 26], [-16, 22]], 3).translate(0, 0, 3), s); for (const [x, y] of [[0, 1], [-8, 12], [8, 12], [0, 13], [0, 24]]) b.quader(3.4, 6, 0.5, x, y, 4.7, dunkel); for (const y of [10.5, 22]) b.quader(33, 0.8, 1, 0, y, 4.8, s); b.quader(11, 30, 11, -23, 0, -2, s); b.zylinder(5.4, 5, 10, -23, 30, -2, s, 8); kuppel(b, 5.4, -23, 40, -2, 0.6, s, s, 0.95); }, { mass: 1.1 }); b.berg(-200, -1300, 1500, 400, 230, huegel, () => [0.04, 0.08, 0.03]); b.stadt("bunt", 140, [9, 22]); palmen(b, 7, [-70, 0, -160, -110], 4, 14);
    },
  },
};

const kupferdach = strahler(0.13, 0.29, 0.23);
