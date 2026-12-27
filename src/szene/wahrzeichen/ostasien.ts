/** Städte in China, Japan, Korea, Taiwan und der Mongolei. */
import {
  beton, dunkelstein, fenster, glas, glasblau, gold, licht, marmor, matt, putz, rot, saeulen, sandstein, schiefer, stahl, stein, strahler, ziegel, type Bau, type Farbe, type Stoff,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";
import {
  bogenbruecke, boot, drehturm, gipfel, holz, huegel, insel, jurte, kurve, mauer, pagode, pagodendach, platte, reiter, schraegseil, statue, steinbruecke, torii, uhr, vulkan, wehrturm, type Punkt,
} from "./teile.ts";

const weiss = strahler(0.5, 0.49, 0.46);
const dunkel = matt(0.045, 0.04, 0.035);
const dachgrau = strahler(0.12, 0.13, 0.14);
const dachgold = strahler(0.46, 0.3, 0.06);
const dachgruen = strahler(0.08, 0.24, 0.17);
const lack = strahler(0.36, 0.06, 0.035);
const eis = strahler(0.36, 0.45, 0.5);
const wald = (y: number): Farbe => [0.035 + y * 0.00004, 0.07, 0.03];

/** Japanische Burg: Steinsockel, weiße Stockwerke, geschwungene Dächer mit Giebeln. */
function burg(b: Bau, breit: number, etagen: number, wand: Stoff, dach: Stoff, zier: Stoff) {
  b.pyramide(breit * 1.45, breit * 0.45, breit * 1.25, 0, 0, 0, stein, 0.8);
  let y = breit * 0.45;
  for (let i = 0; i < etagen; i++) {
    const w = breit * (1 - i * 0.15);
    const h = breit * 0.2;
    b.quader(w, h, w * 0.82, 0, y, 0, wand);
    for (let k = 0; k < 5; k++) b.quader(w * 0.07, h * 0.4, 0.3, (k - 2) * w * 0.18, y + h * 0.3, w * 0.41, dunkel);
    b.teil(0, y + h, 0, () => pagodendach(b, w * 1.3, breit * 0.1, w * 1.1, 0, dach));
    if (i < etagen - 1) b.teil(0, y + h, w * 0.4, () => { b.dach(w * 0.4, breit * 0.13, breit * 0.2, 0, 0, 0, dach); platte(b, [[-w * 0.15, 0], [w * 0.15, 0], [0, breit * 0.09]], 0.4, 0, 0.3, breit * 0.1, zier); });
    y += h + breit * 0.07;
  }
  const w = breit * (1 - (etagen - 1) * 0.15);
  b.dach(w * 0.95, breit * 0.16, w * 0.95, 0, y + breit * 0.01, 0, dach, true);
  for (const s of [-1, 1]) b.teil(s * w * 0.42, y + breit * 0.16, 0, () => kurve(b, (t) => [-s * t * 1.4, t * breit * 0.09, 0], 4, breit * 0.018, gold));
}

/** Chinesische Halle auf roten Säulen mit einem oder zwei Dächern. */
function torhalle(b: Bau, breit: number, h: number, dach: Stoff, doppelt = true) {
  b.quader(breit * 0.86, h, breit * 0.36, 0, 0, 0, lack);
  saeulen(b, 8, -breit * 0.46, breit * 0.46, 0, breit * 0.24, h, breit * 0.013, rot);
  b.teil(0, h, 0, () => pagodendach(b, breit * 1.15, h * 0.5, breit * 0.66, 0, dach));
  if (!doppelt) return;
  b.quader(breit * 0.7, h * 0.7, breit * 0.28, 0, h * 1.3, 0, lack);
  b.teil(0, h * 2, 0, () => pagodendach(b, breit * 0.95, h * 0.7, breit * 0.52, 0, dach));
}

/** Rote Papierlaterne. */
const laterne = (b: Bau, x: number, y: number, z: number, r: number) => { b.kugel(r, x, y, z, licht(1.5, 0.16, 0.06), 0.85); b.zylinder(r * 0.4, r * 0.4, r * 0.3, x, y + r * 0.75, z, gold, 8); };

/** Rundlicher Baum oder Busch in eigener Farbe. */
const busch = (b: Bau, x: number, y: number, z: number, r: number, f: Farbe) => b.kugel(r, x, y + r * 0.7, z, matt(...f), 0.85);

export const ostasien: Record<string, Bauplan> = {
  Guangzhou: {
    bild: "Canton Tower am Perlfluss",
    wasser: "gruen",
    baum: "palme",
    baue(b) {
      b.bei(140, -540, () => {
        const f = (w: number, v: number): Punkt => { const r = 13 + 21 * Math.abs(v - 0.62) ** 1.35 * 1.5; const a = w + v * 1.9; return [Math.cos(a) * r * 1.15, v * 290, Math.sin(a) * r * 0.85]; };
        for (let i = 0; i < 24; i++) kurve(b, (v) => f(i * 0.2618, v), 26, 0.75, strahler(0.44, 0.4, 0.44), 5);
        for (let k = 0; k < 34; k++) kurve(b, (t) => f(t * 6.283, k / 33), 22, 0.35, strahler(0.4, 0.2, 0.36), 4);
        b.zylinder(7, 7, 290, 0, 0, 0, glasblau, 16);
        for (const y of [40, 110, 170, 240, 275]) b.zylinder(12, 12, 13, 0, y, 0, glasblau, 20);
        b.zylinder(2, 0.3, 90, 0, 290, 0, stahl, 8);
      });
      for (const [x, h] of [[-70, 250], [-20, 280]]) b.bei(x, -820, () => { b.quader(38, h, 34, 0, 0, 0, glasblau); b.quader(30, 18, 26, 0, h, 0, glasblau); });
      b.stadt("hochhaus", 50, [50, 170], [[90, 190, -640, -400]]); b.zeile("hell", -260, 90, -454, [18, 40]);
      boot(b, 30, -200, "faehre", [0.5, 0.46, 0.4], 1.2);
    },
  },
  Shenzhen: {
    bild: "Ping An Finance Centre",
    grund: "land",
    boden: "saftig",
    baum: "bambus",
    baue(b) {
      b.bei(120, -620, () => {
        drehturm(b, 270, 8, (v) => [25 * (1 - v * 0.42), 0.3927], glas(0.2, 0.25, 0.29), 0.6);
        for (let i = 0; i < 8; i++) { const w = i * 0.785 + 0.3927; kurve(b, (v) => { const r = 25.6 * (1 - v * 0.42); return [Math.cos(w) * r, v * 270, Math.sin(w) * r]; }, 4, 1.1, stahl, 5); }
        b.pyramide(22, 46, 22, 0, 270, 0, glas(0.2, 0.25, 0.29), 0.05);
      });
      b.bei(-52, -470, () => { drehturm(b, 200, 24, (v) => [17 * (0.55 + Math.sin(0.55 + v * 2.2) * 0.55), 0], glasblau, 1); b.zylinder(6, 0.2, 22, 0, 200, 0, glasblau, 20); }); // Frühlingsbambus
      b.bei(170, -500, () => { b.quader(30, 210, 30, 0, 0, 0, glas(0.1, 0.25, 0.22)); b.quader(22, 240, 22, 0, 0, 0, glas(0.1, 0.25, 0.22)); for (const x of [-5, 5]) b.zylinder(0.8, 0.2, 36, x, 240, 0, stahl, 6); });
      b.stadt("hochhaus", 110, [60, 200], [[60, 180, -720, -300], [-3000, 3000, -330, 0]]);
      for (let i = 0; i < 60; i++) busch(b, -170 + b.zufall() * 400, 4, -170 - b.zufall() * 90, 4 + b.zufall() * 5, [0.05, 0.12, 0.03]);
      b.bei(-20, -170, () => { b.flaeche(20, 6, (u, v) => [(u - 0.5) * 80, 9 + Math.sin(u * 9.4) * 4 + Math.sin(u * 3.14) * 5, (v - 0.5) * 24], strahler(0.44, 0.42, 0.4)); saeulen(b, 7, -34, 34, 0, 0, 10, 0.5, stahl); });
    },
  },
  Chongqing: {
    bild: "Hongya-Höhle, beleuchtete Pfahlhäuser am Jialing",
    wasser: "braun",
    baum: "bambus",
    baue(b) {
      b.bei(125, -470, () => {
        b.quader(170, 84, 34, 0, -4, -26, dunkelstein);
        const reihe = (x: number, y: number, w: number) => { b.quader(w, 10, 15, x, y, 0, { farbe: [0.36, 0.19, 0.08], art: "fenster" }); for (let k = 0; k < w / 6; k++) b.quader(0.7, 10, 0.7, x - w / 2 + 3 + k * 6, y, 7.8, holz); b.quader(w, 0.7, 3, x, y, 9, licht(1.4, 0.75, 0.2)); b.teil(x, y + 9.4, 0, () => pagodendach(b, w * 1.08, 4, 22, 0, dachgrau)); };
        for (let e = 0; e < 7; e++) { const w = 150 - e * 12; reihe(-w * 0.26, e * 11.4, w * 0.44); reihe(w * 0.26, e * 11.4 + (e % 2 ? 3 : 0), w * 0.44); reihe(0, e * 11.4 + 4, w * 0.2); }
        for (const x of [-44, 6, 46]) b.teil(x, 80, 0, () => pagode(b, 2, 17, 8, lack, dachgrau, 0.18));
        for (let i = 0; i < 22; i++) laterne(b, -76 + i * 7, 6 + (i % 4) * 11, 11, 1.1);
      });
      b.bei(-60, -420, () => schraegseil(b, 230, 78, 22, lack, { form: "A", seile: 9 }), { y: 0, dreh: 0.25 });
      b.stadt("hochhaus", 95, [80, 210], [[-3000, 3000, -540, 0]]);
      b.berg(-300, -1300, 1100, 400, 200, huegel, wald);
    },
  },
  Chengdu: {
    bild: "Anshun-Brücke und Pandas im Bambus",
    wasser: "gruen",
    boden: "saftig",
    baum: "bambus",
    baue(b) {
      b.bei(105, -350, () => { steinbruecke(b, 3, 44, 17, strahler(0.4, 0.36, 0.3), 24); b.teil(0, 19, 0, () => { b.quader(136, 11, 13, 0, 0, 0, { farbe: [0.34, 0.09, 0.04], art: "fenster" }); saeulen(b, 22, -68, 68, 0, 8, 11, 0.7, rot); b.teil(0, 11, 0, () => pagodendach(b, 146, 6, 24, 0, dachgrau)); for (const x of [-50, 0, 50]) b.teil(x, 15, 0, () => { b.quader(18, 7, 10, 0, 0, 0, lack); b.teil(0, 7, 0, () => pagodendach(b, 26, 6, 18, 0, dachgrau)); }); for (let i = 0; i < 20; i++) laterne(b, -64 + i * 6.7, 7.6, 11, 1.2); }); }, { y: 0 });
      // Panda am Ufer
      for (const [x, z, m, d] of [[9, -25, 1, -0.4], [-6.5, -26, 0.8, 0.5]]) b.bei(x, z, () => { const s = matt(0.03, 0.03, 0.03); const w = matt(0.46, 0.45, 0.42); b.kugel(1.25, 0, 1.15, 0, w, 1.05); b.kugel(0.95, 0, 2.75, 0.25, w, 0.9); for (const q of [-1, 1]) { b.kugel(0.32, q * 0.72, 3.45, 0.1, s); b.kugel(0.26, q * 0.36, 2.85, 1, s, 1.25); b.balken([q * 1.0, 1.75, 0.2], [q * 0.5, 1.3, 1.5], 0.36, s, 8); b.kugel(0.5, q * 0.85, 0.42, 1.15, s, 0.9); } b.kugel(0.15, 0, 2.6, 1.16, s); b.balken([-0.9, 1.0, 1.6], [0.9, 2.1, 1.5], 0.08, strahler(0.12, 0.3, 0.06), 6); }, { mass: m, dreh: d });
      b.zeile("asia", -260, 380, -456, [12, 20]); b.stadt("hochhaus", 40, [50, 150], [[-3000, 3000, -640, 0]]);
    },
  },
  "Xi’an": {
    bild: "Glockenturm und Terrakotta-Krieger",
    grund: "platz",
    pflaster: [0.3, 0.27, 0.24],
    baum: null,
    baue(b) {
      b.bei(46, -190, () => { b.quader(52, 14, 52, 0, 0, 0, ziegel); b.bogenwand(20, 12, 53, 0, 0, 0, ziegel, 1, 9, 10); b.quader(8.4, 9.6, 0.5, 0, 0, 26.6, dunkel); b.teil(0, 14, 0, () => { b.quader(27, 9, 27, 0, 0, 0, lack); for (const [w, y, h] of [[42, 8, 4], [37, 14, 4]]) b.teil(0, y, 0, () => pagodendach(b, w, h, w, 0, dachgruen)); b.quader(22, 7, 22, 0, 18, 0, lack); b.pyramide(36, 15, 36, 0, 24.5, 0, dachgruen, 0.03); b.kugel(1.6, 0, 40.6, 0, gold, 1.4); for (const q of [-12, -4, 4, 12]) laterne(b, q, 5, 15, 1.4); }); });
      const t = strahler(0.3, 0.2, 0.13); for (let z = 0; z < 5; z++) for (let i = 0; i < 9; i++) b.bei(-20 + i * 3.6 - z * 1.3, -37 - z * 5, () => { b.zylinder(0.55, 0.5, 1.1, 0, 0, 0, t, 8); b.zylinder(0.72, 0.56, 1.3, 0, 0.9, 0, t, 8); b.kugel(0.34, 0, 2.5, 0, t, 1.2); b.kugel(0.17, 0.14, 2.95, 0, t); for (const q of [-1, 1]) b.balken([q * 0.56, 2, 0], [q * 0.62, 1, 0.25], 0.17, t, 6); });
      mauer(b, [-260, -310], [320, -310], 24, strahler(0.24, 0.21, 0.18), { dick: 14, zinne: 2.4, y0: 4 }); for (const x of [-150, -40, 170]) b.bei(x, -310, () => torhalle(b, 34, 8, dachgrau), { y: 28 });
      b.bei(-105, -480, () => { for (let i = 0; i < 7; i++) { const w = 40 - i * 4.6; b.quader(w, 13, w, 0, i * 14.4, 0, strahler(0.4, 0.31, 0.2)); b.quader(w + 3, 1.5, w + 3, 0, i * 14.4 + 13, 0, strahler(0.4, 0.31, 0.2)); b.quader(3, 6, 0.5, 0, i * 14.4 + 3, w / 2, dunkel); } b.pyramide(14, 10, 14, 0, 101, 0, schiefer); });
      b.stadt("asia", 60, [14, 30], [[-3000, 3000, -340, 0]]);
    },
  },
  Wuhan: {
    bild: "Kranichturm und Jangtse-Brücke",
    wasser: "braun",
    baum: "laub",
    baue(b) {
      b.berg(150, -560, 300, 120, 54, huegel, wald); b.bei(150, -550, () => { let y = 0; for (let i = 0; i < 5; i++) { const w = 38 - i * 4.6; b.zylinder(w * 0.62, w * 0.6, 10, 0, y, 0, strahler(0.42, 0.18, 0.08), 8); for (let k = 0; k < 8; k++) b.teil(0, y + 9, 0, () => { b.teil(0, 0, w * 0.52, () => pagodendach(b, w * 0.62, 4.4, w * 0.42, 0, dachgold)); }, k * 0.785); y += 12; } b.pyramide(23, 9, 23, 0, y, 0, dachgold, 0.1); b.zylinder(1.2, 0.1, 9, 0, y + 8, 0, gold, 8); }, { y: 48, mass: 1.15 });
      b.bei(10, -400, () => { for (let i = 0; i < 5; i++) { b.quader(9, 34, 18, -190 + i * 95, -4, 0, beton); } b.quader(560, 2, 16, 0, 42, 0, stahl); b.quader(560, 2, 12, 0, 29, 0, stahl); for (const z of [-7, 7]) for (let i = 0; i < 50; i++) b.balken([-275 + i * 11, i % 2 ? 42 : 29, z], [-264 + i * 11, i % 2 ? 29 : 42, z], 0.6, stahl, 4); for (const x of [-190, 95]) b.quader(13, 62, 16, x, 0, 0, strahler(0.42, 0.36, 0.26)); }, { y: 0, dreh: 0.14 }); b.stadt("hochhaus", 45, [60, 180], [[-3000, 3000, -660, 0]]); b.zeile("hell", -300, 0, -458, [18, 34]);
    },
  },
  Hangzhou: {
    bild: "Leifeng-Pagode am Westsee",
    wasser: "gruen",
    boden: "saftig",
    baum: "laub",
    baue(b) {
      for (const [x, z, r, h] of [[-480, -1100, 600, 150], [160, -1300, 800, 210], [800, -1100, 600, 170], [260, -640, 300, 60]]) b.berg(x, z, r, r * 0.4, h, huegel, (y) => [0.05 + y * 0.0002, 0.085 + y * 0.0002, 0.06 + y * 0.0003]);
      b.bei(230, -620, () => pagode(b, 5, 38, 15, strahler(0.34, 0.12, 0.06), dachgrau, 0.11), { y: 56 });
      insel(b, 66, -240, 26, 13, 1.6, [0.06, 0.12, 0.035], [0.2, 0.19, 0.16]); b.bei(66, -240, () => { b.zylinder(6.6, 6.6, 0.8, 0, 0, 0, stein, 6); for (let i = 0; i < 6; i++) b.zylinder(0.4, 0.4, 6.4, Math.cos(i * 1.047) * 5.4, 0.8, Math.sin(i * 1.047) * 5.4, rot, 8); b.profil([[8.4, 0], [6, 1], [3, 3], [0.6, 6.4], [0, 7]], 0, 7, 0, dachgrau, 6); b.kugel(0.8, 0, 14.2, 0, gold); busch(b, -15, 0, 0, 5, [0.09, 0.15, 0.04]); busch(b, 15, 0, 2, 6, [0.07, 0.13, 0.04]); }, { y: 1.6, mass: 1.4 });
      b.bei(-36, -250, () => { for (let i = 0; i < 13; i++) { const y = (x: number) => 2 + 13 * Math.cos((x / 40) * 1.5); const x = -36 + i * 6; b.quader(6.1, 1.2, 8, x, y(x), 0, putz); b.quader(6.1, 1.6, 0.6, x, y(x) + 1.2, 3.8, putz); if (Math.abs(x) > 14) b.quader(6.1, y(x) + 3, 7.6, x, -3, 0, stein); } }, { y: 0, dreh: 0.2 });
      for (const [x, z] of [[24, -70], [38, -90], [10, -96]]) b.bei(x, z, () => { b.profil([[0, 0], [0.9, 0.5], [0.4, 1], [0.9, 1.6], [0.9, 2.3], [0.3, 2.8], [0, 3.6]], 0, 0, 0, stein, 14); b.kugel(0.2, 0, 1.9, 0.75, licht(2, 1.2, 0.4)); }, { y: 0 }); // Drei Teiche, die den Mond spiegeln
      boot(b, -30, -130, "einbaum", [0.24, 0.14, 0.07], 1.7);
      for (let i = 0; i < 34; i++) busch(b, -230 + i * 17, 1, -448, 6 + (i % 3) * 2, i % 5 ? [0.08, 0.14, 0.04] : [0.4, 0.2, 0.24]);
    },
  },
  Suzhou: {
    bild: "Tor des Orients hinter den alten Gärten",
    wasser: "gruen",
    boden: "saftig",
    baum: "kirsche",
    baue(b) {
      b.bei(210, -1000, () => { const g = glas(0.2, 0.25, 0.28); const u: [number, number][] = [[-52, 0], [-48, 160], [-34, 236], [-10, 262], [12, 262], [36, 236], [50, 160], [54, 0], [18, 0], [20, 110], [14, 176], [2, 192], [-10, 176], [-17, 110], [-16, 0]]; b.fuege(b.scheibe(u, 36), g); });
      b.bei(110, -462, () => { for (const [x, w, h] of [[-120, 60, 9], [-46, 44, 10], [62, 50, 9], [122, 44, 10]]) { b.quader(w, h, 16, x, 0, 0, putz); b.teil(x, h, 0, () => pagodendach(b, w * 1.14, 5, 24, 0, dachgrau)); for (let k = 0; k < 3; k++) b.fuege(b.scheibe(Array.from({ length: 16 }, (_, i): [number, number] => [Math.cos(i * 0.3927) * 2.6, 5 + Math.sin(i * 0.3927) * 2.6]), 0.4).translate(x - w * 0.3 + k * w * 0.3, 0, 8), dunkel); } b.quader(38, 11, 14, 8, 0, 4, lack); saeulen(b, 7, -10, 26, 0, 13, 11, 0.6, rot); b.teil(8, 11, 4, () => pagodendach(b, 48, 8, 26, 0, dachgrau)); b.quader(300, 5, 1, 0, 0, -12, putz); }, { mass: 1.05 });
      b.bei(-86, -520, () => pagode(b, 9, 22, 9, strahler(0.4, 0.24, 0.1), dachgrau, 0.07));
      for (let i = 0; i < 40; i++) busch(b, -240 + i * 15, 1, -444 - (i % 3) * 6, 5 + (i % 3) * 2, ([[0.07, 0.13, 0.04], [0.42, 0.2, 0.25], [0.1, 0.15, 0.04]] as Farbe[])[i % 3]);
      for (let i = 0; i < 8; i++) b.bei(-34 + i * 9, -120 - (i % 2) * 10, () => { b.quader(9.6, 0.8, 3, 0, 1.4, 0, stein); for (const q of [-1.2, 1.2]) b.quader(9.6, 0.4, 0.2, 0, 3, q, stein); b.quader(0.8, 4, 2.4, 0, -2.4, 0, stein); }, { y: 0, dreh: i % 2 ? 0.7 : -0.7 });
      b.stadt("hochhaus", 18, [50, 130], [[-3000, 3000, -900, 0], [100, 320, -3000, 0]]);
    },
  },
  Nanjing: {
    bild: "Treppen zum Sun-Yat-sen-Mausoleum",
    grund: "platz",
    pflaster: [0.4, 0.38, 0.34],
    baum: "nadel",
    baue(b) {
      const blau = strahler(0.05, 0.14, 0.34); b.berg(48, -520, 620, 330, 120, (r) => Math.max(0, 1 - r) ** 0.75, () => [0.035, 0.07, 0.03]);
      b.bei(46, -110, () => { for (let i = 0; i < 40; i++) { b.quader(44, 1.7, 5.4, 0, i * 1.7 - 1.7, -i * 5.4, i % 8 === 7 ? marmor : stein); if (i % 8 === 7) b.quader(48, 1.7, 9, 0, i * 1.7 - 1.7, -i * 5.4, marmor); for (const s of [-1, 1]) b.quader(3, 3.4, 5.4, s * 23.5, i * 1.7 - 1.7, -i * 5.4, putz); } b.teil(0, 66, -226, () => { b.quader(54, 22, 30, 0, 0, 0, putz); for (const x of [-19, 19]) b.quader(10, 27, 32, x, 0, 0, putz); for (const x of [-9, 0, 9]) { b.quader(4.4, 11, 0.5, x, 0, 15.4, dunkel); } b.teil(0, 17, 0, () => pagodendach(b, 46, 6, 42, 0, blau)); b.quader(28, 9, 20, 0, 22, 0, putz); b.teil(0, 30, 0, () => pagodendach(b, 44, 12, 34, 0, blau)); }); b.teil(0, 0, 8, () => { for (const x of [-15, -5, 5, 15]) b.quader(1.6, x * x > 100 ? 13 : 16, 1.6, x, 0, 0, putz); for (const [x, w, y] of [[0, 13, 14], [-10, 11, 11], [10, 11, 11]]) { b.quader(w, 1.6, 1.4, x, y - 2, 0, putz); b.teil(x, y, 0, () => pagodendach(b, w * 1.1, 2.4, 4, 0, blau)); } }); });
      for (let i = 0; i < 26; i++) for (const s of [-1, 1]) b.bei(46 + s * (36 + (i % 3) * 13), -112 - i * 8, () => { b.zylinder(0.8, 0.6, 5, 0, 0, 0, holz, 6); b.zylinder(4.6, 0.2, 17, 0, 3, 0, matt(0.03, 0.065, 0.03), 8); }, { y: 4 + Math.max(0, i * 1.2) });
      b.stadt("hochhaus", 20, [60, 160], [[-3000, 3000, -900, 0], [-140, 260, -3000, 0]]);
    },
  },
  Harbin: {
    bild: "Eispalast und Sophienkathedrale",
    grund: "land",
    boden: "tundra",
    baum: "birke",
    baue(b) {
      const e2 = strahler(0.3, 0.4, 0.5); const l: [number, number, number][] = [[0.2, 0.9, 1.3], [1.2, 0.35, 0.9], [0.35, 0.5, 1.5], [0.3, 1.2, 0.6]]; const turm = (x: number, z: number, r: number, h: number, i: number) => { b.zylinder(r, r * 0.86, h, x, 0, z, eis, 8); b.zylinder(r * 1.15, r * 1.15, h * 0.05, x, h, z, e2, 8); for (let k = 0; k < 8; k++) b.quader(r * 0.24, h * 0.06, r * 0.24, x + Math.cos(k * 0.785) * r, h * 1.05, z + Math.sin(k * 0.785) * r, eis); b.zylinder(r * 0.8, 0.1, h * 0.42, x, h * 1.05, z, eis, 8); for (const y of [0.22, 0.52, 0.82]) b.zylinder(r * 1.01, r * 1.01, h * 0.025, x, h * y, z, licht(...l[(i + Math.round(y * 10)) % 4]), 8); };
      b.bei(48, -170, () => { [[-42, 0, 6, 26], [-26, -6, 7, 36], [0, -14, 10, 52], [26, -6, 7, 36], [42, 0, 6, 26]].forEach(([x, z, r, h], i) => turm(x, z, r, h, i)); b.bogenwand(78, 17, 6, 0, 0, 0, eis, 5, 8, 12); for (let i = 0; i < 20; i++) b.quader(3, 2.4, 6, -38 + i * 4, 17, 0, eis); for (let i = 0; i < 8; i++) b.quader(24 - i * 1.4, 1, 14 - i * 1.6, 0, i, 9, e2); }, { mass: 1.2 });
      b.bei(-52, -220, () => { const z = strahler(0.3, 0.11, 0.065); b.quader(26, 24, 26, 0, 0, 0, z); b.quader(38, 17, 15, 0, 0, 0, z); b.quader(13, 34, 13, 0, 0, 13, z); b.zylinder(8, 8, 12, 0, 24, 0, z, 16); b.profil([[8.4, 0], [10.6, 5], [9, 11], [4, 16], [0.8, 20], [0, 26]], 0, 36, 0, dachgruen, 24); for (const [x, q, y] of [[0, 13, 34], [-16, 0, 17], [16, 0, 17]]) b.zylinder(5, 0.2, 15, x, y, q, dachgruen, 8); for (const x of [-7, 0, 7]) b.quader(2.4, 8, 0.4, x, 5, 19.7, dunkel); b.kugel(1, 0, 62.4, 0, gold); });
      for (const x of [-20, 12, 104]) b.bei(x, -110, () => { b.kugel(3, 0, 2.4, 0, strahler(0.5, 0.5, 0.5)); b.kugel(2, 0, 6.2, 0, strahler(0.5, 0.5, 0.5)); b.zylinder(0.3, 0.02, 1.3, 0, 6.2, 2, strahler(0.5, 0.2, 0.04), 6); for (const q of [-0.6, 0.6]) b.kugel(0.2, q, 6.9, 1.8, dunkel); });
      b.stadt("hell", 70, [14, 30], [[-3000, 3000, -290, 0]]);
    },
  },
  Guilin: {
    bild: "Karstberge am Li-Fluss",
    wasser: "gruen",
    boden: "saftig",
    baum: "bambus",
    baue(b) {
      for (const [x, z, r, h] of [[-330, -720, 80, 150], [-190, -900, 100, 230], [-60, -760, 74, 130], [60, -1000, 100, 260], [170, -760, 80, 190], [290, -900, 96, 240], [400, -740, 80, 160], [520, -1000, 110, 250], [-480, -1000, 110, 210], [200, -1500, 160, 330], [-160, -1500, 160, 300], [680, -1500, 180, 360]]) b.berg(x, z, r, r * 0.9, h, (t) => Math.max(0, 1 - t ** 2.6), (y) => (Math.sin(y * 0.07 + x) > 0.85 ? [0.26, 0.24, 0.2] : [0.04 + Math.abs(z) * 0.00003, 0.085, 0.04 + Math.abs(z) * 0.00003]));
      b.bei(110, -470, () => { b.fuege(b.scheibe([[-60, -4], [-62, 40], [-40, 74], [0, 84], [44, 70], [58, 36], [56, 0], [34, -4], [36, 26], [25, 38], [14, 26], [12, -4]], 34), { farbe: (y) => (y > 52 || Math.sin(y * 0.5) > 0.7 ? [0.05, 0.1, 0.035] : [0.27, 0.23, 0.18]), art: "matt" }); }); // Elefantenrüsselberg
      b.bei(16, -56, () => { for (let i = 0; i < 6; i++) b.balken([-5, 0.3, i * 0.42 - 1], [5, 0.3, i * 0.42 - 1], 0.2, strahler(0.28, 0.24, 0.1), 7); const m = matt(0.1, 0.1, 0.14); b.zylinder(0.4, 0.28, 1.6, 1, 0.4, 0, m, 8); b.kugel(0.26, 1, 2.2, 0, matt(0.3, 0.2, 0.13)); b.zylinder(0.85, 0.05, 0.42, 1, 2.35, 0, strahler(0.42, 0.33, 0.16), 14); b.balken([1.4, 0.2, 0.4], [2.6, 4.4, 0.2], 0.05, holz, 4); b.balken([1, 1.6, 0], [1.9, 2, 0.3], 0.09, m, 5); for (const x of [-2.6, -3.7]) { b.kugel(0.32, x, 0.9, 0, dunkel, 1.5); b.balken([x, 1.2, 0], [x + 0.2, 1.8, 0], 0.09, dunkel, 5); } b.kugel(0.24, -4.5, 0.8, 0.5, licht(3, 1.7, 0.5)); }, { y: 0, mass: 1.25, dreh: 0.3 }); // Kormoranfischer
      b.bei(-140, -470, () => { for (let i = 0; i < 7; i++) b.haus("asia", i * 16, 0, 10, 0); });
    },
  },
  Zhangjiajie: {
    bild: "Sandsteinsäulen von Wulingyuan",
    grund: "land",
    boden: "saftig",
    baum: "nadel",
    baue(b) {
      const f = (y: number): Farbe => (Math.sin(y * 0.16) > 0.86 ? [0.16, 0.12, 0.09] : Math.sin(y * 0.045) > 0.9 ? [0.05, 0.09, 0.03] : [0.33, 0.24, 0.17]);
      const s = (x: number, z: number, r: number, h: number) => { b.bei(x, z, () => { const k = b.zufall() * 6; b.flaeche(16, 14, (u, v) => { const w = -u * 6.283; const q = r * (1 + 0.16 * Math.sin(w * 3 + k) + 0.12 * Math.sin(v * 19 + w + k)) * (v < 0.1 ? 1.5 - v * 5 : 1); return [Math.cos(w) * q, v * h, Math.sin(w) * q * 0.85]; }, { farbe: f, art: "matt" }); for (let i = 0; i < 9; i++) { const a = b.zufall() * 6.3; const q = b.zufall() * r * 0.8; b.zylinder(r * 0.36, 0.1, r * 0.95, Math.cos(a) * q, h - r * 0.12, Math.sin(a) * q * 0.85, matt(0.035, 0.075, 0.03), 7); } for (let i = 0; i < 5; i++) { const a = b.zufall() * 6.3; b.kugel(r * 0.24, Math.cos(a) * r, h * (0.3 + b.zufall() * 0.5), Math.sin(a) * r * 0.85, matt(0.045, 0.09, 0.03)); } }); };
      for (const [x, z, r, h] of [[62, -250, 13, 128], [104, -300, 16, 150], [22, -330, 14, 118], [-44, -300, 17, 132], [150, -370, 19, 190], [-110, -380, 20, 176], [66, -420, 19, 200], [-20, -470, 20, 190], [200, -470, 24, 230], [-190, -500, 26, 220], [110, -560, 24, 250], [280, -540, 26, 220], [20, -620, 26, 240], [-100, -640, 28, 262], [-300, -640, 30, 240], [380, -700, 34, 280], [-24, -240, 9, 70]]) s(x, z, r, h);
      b.berg(60, -1500, 1700, 500, 330, huegel, (y) => [0.08 + y * 0.0002, 0.12 + y * 0.0002, 0.1 + y * 0.0003]); for (let i = 0; i < 90; i++) b.bei(-230 + b.zufall() * 520, -190 - b.zufall() * 90, () => b.zylinder(5, 0.2, 14 + b.zufall() * 8, 0, 0, 0, matt(0.03, 0.07, 0.03), 7));
      kurve(b, (t) => [-104 + t * 160, 176 + 16 - Math.sin(t * 3.14) * 14, -380 - t * 40], 14, 0.4, stahl, 4); b.bei(-30, -400, () => { b.quader(7, 6, 5, 0, 0, 0, glasblau); b.balken([0, 6, 0], [0, 12, 0], 0.3, stahl, 4); }, { y: 166 });
    },
  },
  Dunhuang: {
    bild: "Mondsichelsee zwischen singenden Dünen",
    grund: "land",
    boden: "wueste",
    baum: null,
    baue(b) {
      for (const [x, z, rx, rz, h] of [[-190, -520, 420, 230, 150], [250, -620, 520, 260, 230], [-600, -900, 700, 300, 260], [900, -900, 700, 300, 270], [60, -1200, 900, 320, 310]]) b.berg(x, z, rx, rz, h, (r) => Math.max(0, 1 - r) ** 0.9, () => [0.47, 0.32, 0.16]);
      b.fuege(b.scheibe([...Array.from({ length: 15 }, (_, i): [number, number] => [-Math.cos((i / 14) * 3.1416) * 62, -Math.sin((i / 14) * 3.1416) * 30]), ...Array.from({ length: 13 }, (_, i): [number, number] => [Math.cos(((i + 1) / 14) * 3.1416) * 60, -Math.sin(((i + 1) / 14) * 3.1416) * 12])], 0.5).rotateX(-1.5708).translate(34, 4.6, -164), glas(0.06, 0.2, 0.22));
      b.bei(48, -205, () => { b.quader(70, 3, 26, 0, 0, 0, sandstein); b.teil(0, 3, 0, () => { torhalle(b, 28, 7, dachgrau, false); for (const x of [-27, 26]) b.teil(x, 0, 2, () => torhalle(b, 16, 5, dachgrau, false)); b.teil(-4, 11, -4, () => pagode(b, 3, 14, 6.4, lack, dachgrau, 0.18)); }); });
      for (let i = 0; i < 16; i++) busch(b, -40 + i * 9.4, 4, -194 - (i % 3) * 5, 3 + (i % 3), [0.09, 0.15, 0.04]);
      for (let i = 0; i < 5; i++) b.bei(-38 + i * 7.4, -78 - i * 1.8, () => { const k = matt(0.3, 0.19, 0.1); b.kugel(1.15, 0, 2.5, 0, k, 0.75); for (const x of [-0.45, 0.5]) b.kugel(0.45, x, 3.3, 0, k, 1.3); for (const x of [-0.75, 0.75]) for (const z of [-0.35, 0.35]) b.zylinder(0.14, 0.13, 2, x, 0, z, k, 6); kurve(b, (t) => [1 + t * 1.3, 2.4 + t * t * 1.6, 0], 5, 0.2, k, 6); b.kugel(0.34, 2.6, 4.1, 0, k, 0.7); if (i % 2) { b.zylinder(0.4, 0.3, 1.2, 0, 3.4, 0, matt(0.4, 0.08, 0.05), 7); b.kugel(0.26, 0, 4.8, 0, matt(0.4, 0.36, 0.3)); } });
    },
  },
  Lhasa: {
    bild: "Potala-Palast",
    grund: "land",
    boden: "steppe",
    baum: null,
    baue(b) {
      gipfel(b, [[-900, -2700, 1000, 700], [200, -3000, 1300, 860], [1300, -2700, 1000, 740]], [0.22, 0.19, 0.17], 470); b.berg(58, -330, 210, 105, 74, (r) => Math.max(0, 1 - r) ** 0.6, () => [0.22, 0.17, 0.12]);
      const w = strahler(0.5, 0.48, 0.44); const r = strahler(0.27, 0.05, 0.035); const teil = (x: number, y: number, z: number, br: number, h: number, t: number, s: Stoff) => { b.pyramide(br, h, t, x, y, z, s, 0.92); const n = Math.floor(br / 5); for (let k = 0; k < n; k++) for (let e = 0; e < Math.floor(h / 8); e++) b.quader(1.8, 2.9, 0.4, x + (k - (n - 1) / 2) * 4.7, y + 5 + e * 7.4, z + t * 0.5 - (e * 7.4 + 5) / h * t * 0.04 + 0.1, dunkel); b.quader(br * 0.94, 2, t * 0.94, x, y + h, z, strahler(0.22, 0.05, 0.03)); };
      b.bei(58, -290, () => { teil(-66, 18, 0, 62, 44, 26, w); teil(64, 18, 0, 66, 40, 26, w); teil(0, 14, 4, 78, 50, 30, w); teil(0, 58, -6, 58, 42, 30, r); teil(-62, 60, -8, 34, 20, 22, w); teil(60, 56, -8, 36, 18, 22, w); for (const x of [-18, 0, 18]) b.teil(x, 101, -6, () => pagodendach(b, 17, 6, 13, 0, dachgold)); for (const x of [-26, 26]) b.kugel(1.4, x, 104, 8, gold, 1.6); b.quader(8, 26, 0.6, 0, 66, 9.4, strahler(0.5, 0.42, 0.2)); for (const s of [-1, 1]) platte(b, [[s * 6, 0], [s * 100, 0], [s * 96, 6], [s * 12, 34]], 6, 0, 6, 24, w); });
      for (let i = 0; i < 24; i++) { const t = i / 23; b.bei(-40 + t * 70, -110 - Math.sin(t * 3) * 6, () => b.quader(1.6, 1.6, 0.06, 0, 0, 0, matt(...([[0.05, 0.16, 0.45], [0.5, 0.49, 0.46], [0.48, 0.07, 0.05], [0.08, 0.32, 0.12], [0.5, 0.38, 0.04]] as Farbe[])[i % 5])), { y: 17 - Math.sin(t * 3.14) * 5 }); } for (const x of [-41, 31]) b.bei(x, -110, () => b.balken([0, 0, 0], [0, 15, 0], 0.2, holz, 5));
      b.viertel("hell", 30, [7, 10], [-170, 260, -215, -190]);
    },
  },
  Qinhuangdao: {
    bild: "Große Mauer am Gelben Meer",
    grund: "meer",
    boden: "strand",
    wasser: "blau",
    baum: "nadel",
    baue(b) {
      const s = strahler(0.33, 0.28, 0.21); const y = (x: number) => 3 + Math.max(0, x - 40) * 0.24 + 7 * Math.sin(x * 0.03) * Math.min(1, Math.max(0, x - 40) / 80); insel(b, 330, -390, 300, 100, 5, [0.09, 0.12, 0.05], [0.42, 0.36, 0.26]); b.berg(480, -520, 460, 160, 130, huegel, () => [0.07, 0.1, 0.04]);
      for (let i = 0; i < 15; i++) { const x = 20 + i * 24; b.bei(0, 0, () => mauer(b, [x, -300 - i * 4], [x + 24, -304 - i * 4], 15, s, { dick: 11, zinne: 2.4, y0: y(x) - 6, y1: y(x + 24) - 6 }), { y: 0 }); } for (const [x, h] of [[14, 22], [118, 26], [238, 28], [340, 28]]) b.bei(x, -302 - x / 7, () => { wehrturm(b, 0, 0, 12, h, s, { rund: false }); for (const q of [-5, 0, 5]) b.quader(2, 4, 0.5, q, h * 0.6, 12.2, dunkel); }, { y: Math.max(-3, y(x) - 7) }); b.bei(118, -318, () => torhalle(b, 24, 6, dachgrau), { y: y(118) + 19 });
      gipfel(b, [[-300, -2700, 1000, 300], [700, -2500, 1100, 460], [1500, -2600, 900, 380]], [0.17, 0.2, 0.17], 900); boot(b, -60, -240, "dschunke", [0.42, 0.2, 0.09], 1.2);
    },
  },
  Sanya: {
    bild: "Guanyin des Südmeers",
    grund: "meer",
    boden: "strand",
    wasser: "tuerkis",
    baum: "palme",
    baue(b) {
      insel(b, 150, -560, 70, 44, 3, [0.4, 0.38, 0.33], [0.4, 0.36, 0.28]); b.bei(150, -560, () => { b.zylinder(38, 34, 8, 0, 0, 0, marmor, 40); b.zylinder(26, 26, 8, 0, 8, 0, marmor, 40); for (let k = 0; k < 14; k++) b.teil(0, 16, 0, () => b.flaeche(5, 5, (u, v) => { const t = u * 2 - 1; return [t * 4.4 * Math.sin((1 - v * 0.95) * 1.57), v * 10, 14 + v * 7 - t * t * 2]; }, strahler(0.5, 0.4, 0.42)), k * 0.4488); b.teil(0, 20, 0, () => { b.profil([[11, 0], [10, 14], [8.4, 40], [9.4, 62], [8.6, 80], [5, 88], [2.6, 91]], 0, 0, 0, weiss, 24); b.kugel(5.4, 0, 97, 0, weiss, 1.25); b.profil([[7, 0], [6.6, 9], [4, 15], [0, 19]], 0, 90, -1.6, weiss, 18); b.zylinder(2.4, 1.2, 4, 0, 103, 3, gold, 10); for (const s of [-1, 1]) { b.balken([s * 8, 78, 1], [s * 10, 58, 6], 3, weiss, 10); b.balken([s * 10, 58, 6], [s * 3, 64, 10], 2.4, weiss, 10); } b.fuege(b.scheibe(Array.from({ length: 32 }, (_, i): [number, number] => [Math.cos(i * 0.196) * 11, 97 + Math.sin(i * 0.196) * 11]), 0.6).translate(0, 0, -4), gold); }); }, { y: 3, mass: 1.2 });
      b.bei(236, -560, () => b.quader(110, 2, 7, 0, 0, 0, marmor), { y: 3 }); b.berg(560, -900, 620, 260, 190, huegel, () => [0.04, 0.09, 0.035]); b.berg(-420, -1100, 420, 180, 90, huegel, () => [0.04, 0.09, 0.035]); insel(b, -150, -700, 60, 26, 26, [0.04, 0.09, 0.03]); b.viertel("hochhaus", 10, [40, 90], [330, 700, -640, -600], 12, 0.7); boot(b, 0, -160, "segel", [0.5, 0.49, 0.46], 1.3);
    },
  },
  Hongkong: {
    bild: "Skyline mit Dschunke im Victoria Harbour",
    wasser: "gruen",
    boden: "wiese",
    baum: "palme",
    baue(b) {
      b.berg(120, -1300, 1100, 320, 330, huegel, () => [0.035, 0.075, 0.03]); b.berg(-600, -1400, 800, 320, 250, huegel, () => [0.035, 0.075, 0.03]);
      b.bei(70, -560, () => { const g = glas(0.18, 0.25, 0.3); const h = [120, 165, 200, 236]; for (const [i, [x, z]] of ([[-10, 10], [10, 10], [-10, -10], [10, -10]] as [number, number][]).entries()) { b.quader(20, h[i], 20, x, 0, z, g); b.pyramide(20, 20, 20, x, h[i], z, g, 0.1); } for (let k = 0; k < 4; k++) { b.balken([-20, k * 40, 20.4], [20, k * 40 + 40, 20.4], 0.8, putz, 4); b.balken([20, k * 40, 20.4], [-20, k * 40 + 40, 20.4], 0.8, putz, 4); } for (const x of [6, 14]) b.zylinder(0.7, 0.2, 44, x, 246, -10, stahl, 6); }); // Bank of China
      b.bei(170, -580, () => { b.profil([[24, 0], [24, 180], [22, 236], [17, 268], [15, 276]], 0, 0, 0, glas(0.28, 0.32, 0.35), 8); for (let i = 0; i < 12; i++) b.quader(2.4, 12, 2.4, Math.cos(i * 0.5236) * 15, 272, Math.sin(i * 0.5236) * 15, stahl); }); // IFC
      b.bei(-60, -600, () => { b.quader(34, 190, 34, 0, 0, 0, glas(0.3, 0.24, 0.12)); b.pyramide(34, 34, 34, 0, 190, 0, glas(0.3, 0.24, 0.12), 0.1); b.zylinder(1, 0.1, 40, 0, 220, 0, stahl, 6); });
      b.stadt("hochhaus", 120, [70, 190], [[40, 200, -640, -400]]); b.bei(10, -455, () => { b.flaeche(16, 8, (u, v) => [(u - 0.5) * 90, 14 + 9 * Math.sin(u * 3.14) + 8 * Math.abs(v - 0.5), (v - 0.5) * 50], putz); b.quader(80, 14, 34, 0, 0, 0, glasblau); });
      b.bei(28, -118, () => { b.fuege(b.scheibe([[-12, 2.4], [-10, -1], [9, -1], [13, 3.4], [8, 2], [-7, 1.6], [-8, 4.6], [-12, 4.6]], 4.6), strahler(0.24, 0.11, 0.05)); const segel = strahler(0.46, 0.07, 0.04); for (const [x, h, w] of [[-7, 10, 5], [0, 16, 8], [7.6, 11, 5.4]]) { b.balken([x, 1, 0], [x, h + 3, 0], 0.22, holz, 6); const u: [number, number][] = [[-w * 0.35, 3], [w * 0.62, 3.4], [w * 0.72, h * 0.6], [w * 0.4, h], [-w * 0.24, h + 1.6]]; b.fuege(b.scheibe(u, 0.16).translate(x, 0, 0.2), segel); for (let k = 1; k < 6; k++) b.balken([x - w * 0.33, 3 + (k / 6) * (h - 2), 0.4], [x + w * 0.62, 3.2 + (k / 6) * (h - 3), 0.4], 0.09, holz, 4); } }, { y: 0.6, mass: 1.5, dreh: -0.2 }); boot(b, -70, -260, "faehre", [0.1, 0.3, 0.16], 1.1);
    },
  },
  Macau: {
    bild: "Ruinen von St. Paul und Grand Lisboa",
    grund: "platz",
    pflaster: [0.42, 0.4, 0.36],
    baum: null,
    baue(b) {
      const s = strahler(0.44, 0.38, 0.29); b.bei(44, -120, () => { for (let i = 0; i < 16; i++) b.quader(38 - i * 0.3, 0.8, 26 - i * 1.5, 0, i * 0.8, 14 - i * 0.75, stein); b.teil(0, 12.8, 0, () => { b.quader(28, 9, 3.4, 0, 0, 0, s); b.quader(28, 8, 3.4, 0, 9.6, 0, s); b.quader(20, 7, 3.4, 0, 18.4, 0, s); platte(b, [[-14, 0], [-10, 0], [-10, 6]], 3, 0, 17.6, 0, s); platte(b, [[14, 0], [10, 0], [10, 6]], 3, 0, 17.6, 0, s); b.quader(11, 5, 3.2, 0, 26, 0, s); platte(b, [[-6.6, 0], [6.6, 0], [0, 5]], 3.2, 0, 31, 0, s); for (const [y, h, n, w] of [[0, 9, 10, 27], [9.6, 8, 10, 27], [18.4, 7, 6, 18]]) { saeulen(b, n, -w / 2, w / 2, y, 2.2, h, 0.55, s); b.quader(w + 2.6, 0.8, 5.4, 0, y + h - 0.2, 0.4, s); } for (const x of [-8.5, 0, 8.5]) { b.quader(3.4, 6, 3.8, x, 0, 0, dunkel); b.quader(2.4, 4.4, 3.8, x, 11, 0, glasblau); } b.quader(0.5, 4, 0.5, 0, 36, 0, s); b.quader(2, 0.5, 0.5, 0, 38, 0, s); }); }, { mass: 1.15 });
      b.bei(-44, -430, () => { const g = glas(0.4, 0.28, 0.05); b.profil([[20, 0], [32, 16], [34, 28], [24, 40], [16, 46]], 0, 0, 0, g, 24); b.flaeche(24, 22, (u, v) => { const w = -u * 6.283; const r = 15 + 34 * v ** 2.4 * (0.35 + 0.65 * Math.max(0, Math.cos(w * 2.5)) ** 0.7); return [Math.cos(w) * r, 40 + v * 170, Math.sin(w) * r]; }, g); b.kugel(12, 0, 206, 0, gold, 0.5); }, { mass: 1.1 }); // Grand Lisboa
      for (let i = 0; i < 6; i++) for (const s2 of [-1, 1]) b.bei(44 + s2 * (43 + i * 3), -88 - i * 15 + 0, () => { b.quader(14, 13, 13, 0, 0, 0, { farbe: ([[0.5, 0.38, 0.14], [0.44, 0.24, 0.24], [0.26, 0.38, 0.34]] as Farbe[])[(i + s2 + 1) % 3], art: "fenster" }); b.quader(14.6, 1, 13.6, 0, 13, 0, putz); }); b.stadt("hochhaus", 40, [50, 130], [[-3000, 3000, -480, 0]]); b.stadt("bunt", 50, [12, 26], [[-3000, 3000, -240, 0]]);
    },
  },
  Taipeh: {
    bild: "Taipei 101",
    grund: "land",
    boden: "saftig",
    baum: "bambus",
    baue(b) {
      const g = glas(0.08, 0.26, 0.24); b.berg(300, -1100, 700, 260, 170, huegel, wald); b.berg(-420, -1200, 700, 260, 140, huegel, wald);
      b.bei(118, -590, () => { b.quader(80, 24, 60, 0, 0, 0, g); b.pyramide(48, 66, 48, 0, 0, 0, g, 0.74); for (let i = 0; i < 8; i++) { const y = 66 + i * 20; b.zylinder(23, 29, 18.6, 0, y, 0, g, 4); b.zylinder(30, 30, 1.4, 0, y + 18.6, 0, stahl, 4); for (let d = 0; d < 4; d++) b.teil(0, y + 9, 0, () => b.kugel(1.7, 0, 9, 19, gold), d * 1.5708); } b.quader(24, 16, 24, 0, 226, 0, g); b.quader(15, 14, 15, 0, 242, 0, g); b.zylinder(4, 3, 14, 0, 256, 0, stahl, 12); b.zylinder(1.4, 0.2, 36, 0, 270, 0, stahl, 8); });
      b.bei(-52, -210, () => { for (let i = 0; i < 4; i++) b.quader(44 - i * 4, 2, 44 - i * 4, 0, i * 2, 0, marmor); b.quader(26, 24, 26, 0, 8, 0, putz); b.bogenwand(12, 18, 27, 0, 8, 0, putz, 1, 7, 14); b.quader(6.6, 13, 0.5, 0, 8, 13.6, dunkel); const d = strahler(0.04, 0.13, 0.36); b.zylinder(21, 14, 5, 0, 31, 0, d, 8); b.zylinder(13, 13, 4, 0, 36, 0, putz, 8); b.zylinder(17, 0.4, 13, 0, 40, 0, d, 8); b.kugel(1.4, 0, 54, 0, gold); }); // Chiang-Kai-shek-Halle
      b.stadt("hochhaus", 26, [30, 90], [[50, 190, -700, -300]]); b.stadt("hell", 110, [14, 34], [[-3000, 3000, -290, 0]]);
    },
  },
  Kaohsiung: {
    bild: "Drache- und Tiger-Pagoden am Lotussee",
    wasser: "gruen",
    baum: "palme",
    baue(b) {
      for (const [x, i] of [[34, 0], [84, 1]]) { b.bei(x, -240, () => { b.quader(26, 4, 22, 0, -1, 0, putz); b.teil(0, 3, 0, () => pagode(b, 7, 17, 7.6, strahler(0.5, 0.36, 0.1), strahler(0.44, 0.13, 0.04), 0.015)); }, { y: 0 }); b.bei(x, -221, () => { const f = i ? strahler(0.48, 0.28, 0.05) : strahler(0.1, 0.34, 0.2); b.kugel(4.4, 0, 5.4, 0, f, 0.9); b.quader(5, 3.4, 5, 0, 1.4, 1.6, dunkel); b.quader(5.6, 1.2, 6, 0, 0.6, 1.6, rot); for (const q of [-1, 1]) { b.kugel(1.1, q * 2.2, 8, 2.8, putz); b.kugel(0.5, q * 2.2, 8.1, 3.8, dunkel); if (i) b.kugel(1.2, q * 3.4, 9.4, 0, f); else kurve(b, (t) => [q * (1.6 + t * 2.4), 9 + t * 5, -t * 3], 5, 0.5, gold); } for (let k = 0; k < 6; k++) b.pyramide(0.7, 1.2, 0.7, -1.9 + k * 0.76, 1.6, 4, weiss, 0.05); kurve(b, (t) => [Math.sin(t * 7) * 4 * (i ? 0.4 : 1), 5 + Math.sin(t * 5) * 1.6, -t * 15], 14, i ? 2 : 1.6, f, 9); if (i) for (let k = 0; k < 6; k++) b.quader(6, 0.5, 0.5, 0, 6.4, -k * 1.6, dunkel); }, { y: 1.6 }); }
      for (let i = 0; i < 12; i++) b.bei(-54 + i * 7, -214 - (i % 2) * 10, () => { b.quader(8.4, 0.8, 3.4, 0, 2, 0, stein); for (const q of [-1.5, 1.5]) b.quader(8.4, 0.5, 0.3, 0, 3.6, q, rot); b.quader(1, 5, 1, 0, -3, 0, stein); }, { y: 0, dreh: i % 2 ? 0.9 : -0.9 });
      b.bei(-96, -300, () => { insel(b, 0, 0, 0.1, 0.1, 0.1); b.zylinder(9, 9, 5, 0, -2, 0, putz, 8); b.teil(0, 3, 0, () => statue(b, 34, strahler(0.36, 0.2, 0.07), "schwert")); }, { y: 0 }); b.bei(230, -760, () => { const g = glas(0.1, 0.24, 0.24); for (const x of [-22, 22]) b.quader(20, 130, 26, x, 0, 0, g); b.quader(32, 200, 26, 0, 90, 0, g); b.pyramide(32, 24, 26, 0, 290, 0, g, 0.2); b.zylinder(1.6, 0.2, 34, 0, 312, 0, stahl, 6); }, { mass: 0.9 }); b.zeile("tropen", -260, 400, -458, [16, 30]); b.stadt("hochhaus", 16, [50, 120], [[-3000, 3000, -560, 0]]); for (let i = 0; i < 24; i++) b.bei(-30 + b.zufall() * 80, -50 - b.zufall() * 60, () => { b.zylinder(1.1, 1.1, 0.08, 0, 0, 0, matt(0.05, 0.14, 0.04), 9); if (i % 3 === 0) b.zylinder(0.1, 0.5, 0.7, 0.2, 0.2, 0, matt(0.5, 0.24, 0.34), 8); }, { y: 0 });
    },
  },
  Ulaanbaatar: {
    bild: "Dschingis-Khan-Reiterstatue und Jurten",
    grund: "land",
    boden: "steppe",
    baum: null,
    baue(b) {
      for (const [x, z, r, h] of [[-700, -1700, 1100, 210], [500, -1900, 1200, 260], [1500, -1700, 1000, 230]]) b.berg(x, z, r, 430, h, huegel, () => [0.2, 0.18, 0.09]);
      b.bei(62, -230, () => { b.zylinder(30, 30, 12, 0, 0, 0, sandstein, 36); saeulen(b, 13, -28, 28, 0, 30, 12, 1, putz); b.zylinder(33, 33, 2, 0, 12, 0, putz, 36); b.teil(0, 14, 0, () => reiter(b, 46, strahler(0.4, 0.42, 0.44)), -0.5); });
      for (const [x, z, r] of [[-12, -72, 4], [14, -86, 4.2], [-34, -96, 4.6], [-6, -118, 4.4], [104, -120, 5]]) jurte(b, x, z, r); for (let i = 0; i < 9; i++) b.bei(-44 + i * 5 + b.zufall() * 4, -140 - b.zufall() * 16, () => { const k = matt(...(i % 3 ? [0.16, 0.08, 0.04] : [0.36, 0.33, 0.28]) as Farbe); b.kugel(0.9, 0, 1.7, 0, k, 0.7); for (const x of [-0.6, 0.6]) for (const z of [-0.25, 0.25]) b.zylinder(0.13, 0.1, 1.4, x, 0, z, k, 6); b.balken([0.7, 1.9, 0], [1.4, 2.9, 0], 0.26, k, 6); b.balken([1.4, 2.9, 0], [1.9, 2.6, 0], 0.2, k, 6); });
    },
  },
  Pjöngjang: {
    bild: "Ryugyong-Hotel und Juche-Turm",
    wasser: "gruen",
    baum: "laub",
    baue(b) {
      const g = glas(0.18, 0.25, 0.3); b.bei(80, -900, () => { for (let d = 0; d < 3; d++) b.teil(0, 0, 0, () => b.fuege(b.scheibe([[0, 0], [84, 0], [66, 30], [16, 260], [6, 290], [0, 290]], 17), g), d * 2.094 + 0.5); for (let i = 0; i < 8; i++) b.zylinder(17 - i * 1.7, 16 - i * 1.7, 5, 0, 252 + i * 6, 0, stahl, 20); b.zylinder(2, 0.1, 26, 0, 300, 0, stahl, 8); });
      b.bei(200, -470, () => { b.quader(40, 5, 40, 0, 0, 0, stein); b.pyramide(18, 128, 18, 0, 5, 0, strahler(0.42, 0.4, 0.36), 0.62); for (let i = 1; i < 14; i++) b.quader(18.4 - i * 0.49, 0.7, 18.4 - i * 0.49, 0, 5 + i * 9, 0, stein); b.zylinder(6, 8, 4, 0, 133, 0, gold, 12); b.profil([[4, 0], [6, 4], [4.6, 10], [2, 16], [0, 20]], 0, 137, 0, { farbe: [0.9, 0.14, 0.05], art: "licht" }, 12); });
      for (let i = 0; i < 44; i++) { const [x, z] = [-300 + (i % 22) * 30, -500 - Math.floor(i / 22) * 90]; const h = 30 + ((i * 17) % 5) * 14; b.bei(x, z, () => { b.quader(24, h, 16, 0, 0, 0, fenster(...([[0.46, 0.34, 0.3], [0.32, 0.42, 0.38], [0.48, 0.44, 0.32], [0.36, 0.4, 0.46]] as Farbe[])[(i * 7) % 4])); }); } b.zeile("hell", -260, 170, -456, [12, 18]); b.bei(-60, -390, () => bogenbruecke(b, 150, 26, 15, stahl), { y: 0 });
    },
  },
  Busan: {
    bild: "Gwangan-Brücke und Marine City",
    grund: "meer",
    boden: "strand",
    wasser: "blau",
    baum: "nadel",
    baue(b) {
      b.bei(40, -520, () => { const s = strahler(0.44, 0.46, 0.48); for (const x of [-120, 120]) for (const z of [-10, 10]) { b.quader(8, 96, 6, x, -4, z, s); } for (const x of [-120, 120]) for (const y of [36, 82]) b.quader(7, 5, 24, x, y, 0, s); for (const y of [24, 34]) b.quader(900, 2, 22, 0, y, 0, s); for (const z of [-10, 10]) { kurve(b, (t) => [-120 + t * 240, 90 - 50 * (1 - (2 * t - 1) ** 2), z], 24, 1.1, s, 6); for (const q of [-1, 1]) kurve(b, (t) => [q * (120 + t * 120), 90 - 54 * t ** 0.8, z], 12, 1.1, s, 6); for (let i = 1; i < 24; i++) { const t = i / 24; b.balken([-120 + t * 240, 90 - 50 * (1 - (2 * t - 1) ** 2), z], [-120 + t * 240, 35, z], 0.3, s, 4); } for (let i = 0; i < 70; i++) b.balken([-385 + i * 11, i % 2 ? 34 : 25, z], [-374 + i * 11, i % 2 ? 25 : 34, z], 0.5, s, 4); } for (const x of [-330, -240, 240, 330, 420]) b.quader(9, 30, 20, x, -4, 0, beton); }, { y: 0, dreh: 0.12 });
      insel(b, 330, -960, 460, 120, 4, [0.1, 0.13, 0.06]); for (const [x, h, r] of [[150, 200, 15], [190, 250, 17], [232, 230, 16], [280, 300, 18], [325, 270, 17], [372, 210, 15]]) b.bei(x, -940, () => { b.flaeche(20, 14, (u, v) => { const w = -u * 6.283; const q = r * (1 - 0.35 * v ** 3) * (1 + 0.1 * Math.cos(3 * w)); return [Math.cos(w) * q + v * v * 8, v * h, Math.sin(w) * q]; }, glas(0.17, 0.26, 0.33)); b.zylinder(r * 0.6, 0.2, 14, 8, h - 2, 0, glasblau, 12); }, { y: 4 }); b.berg(-520, -1200, 640, 260, 190, huegel, wald); b.berg(80, -1500, 900, 300, 210, huegel, wald); insel(b, -500, -900, 260, 80, 3, [0.1, 0.13, 0.06]); b.viertel("bunt", 50, [16, 40], [-700, -300, -950, -870], 3, 1.2);
    },
  },
  Fukuoka: {
    bild: "Fukuoka Tower am Strand von Momochi",
    grund: "meer",
    boden: "strand",
    wasser: "blau",
    baum: "nadel",
    baue(b) {
      insel(b, 160, -640, 620, 150, 4, [0.09, 0.12, 0.05]);
      // Dreieckiger Turm, außen Spiegelglas, oben ein offener Mast
      b.bei(96, -560, () => {
        const spiegel = glas(0.24, 0.34, 0.42);
        b.quader(56, 13, 44, 0, 0, -4, glasblau); b.quader(60, 1.6, 48, 0, 13, -4, weiss);
        b.zylinder(20, 20, 148, 0, 6, 0, spiegel, 3);
        for (let i = 0; i < 3; i++) { const w = (i * Math.PI * 2) / 3; b.balken([Math.sin(w) * 20, 6, Math.cos(w) * 20], [Math.sin(w) * 20, 158, Math.cos(w) * 20], 1.3, weiss); }
        for (let y = 22; y < 150; y += 11) b.zylinder(20.4, 20.4, 0.5, 0, y, 0, stahl, 3);
        for (const y of [118, 128, 138]) b.zylinder(20.7, 20.7, 2.4, 0, y, 0, licht(0.9, 0.62, 0.3), 3);
        b.zylinder(21.4, 21.4, 3, 0, 154, 0, weiss, 3);
        for (let i = 0; i < 3; i++) { const w = (i * Math.PI * 2) / 3; b.balken([Math.sin(w) * 9, 157, Math.cos(w) * 9], [Math.sin(w) * 2, 214, Math.cos(w) * 2], 0.8, rot); }
        for (let y = 164; y < 212; y += 8) b.zylinder(9 - (y - 157) * 0.12, 9 - (y - 157) * 0.12, 0.8, 0, y, 0, y % 16 ? weiss : rot, 3);
        b.zylinder(1.6, 0.3, 34, 0, 206, 0, weiss, 8);
      }, { dreh: 0.35 });
      // Marizon: kleine Häuser auf Stelzen im Wasser
      b.bei(20, -330, () => {
        b.quader(74, 1.6, 30, 0, 3, 0, holz); for (let i = 0; i < 9; i++) for (const z of [-13, 13]) b.zylinder(0.7, 0.7, 9, -34 + i * 8.5, -5, z, holz, 8);
        b.quader(20, 9, 16, -20, 4.6, 0, putz); b.dach(22, 8, 18, -20, 13.6, 0, dachgruen); b.quader(9, 17, 9, -4, 4.6, 0, putz); b.pyramide(10.5, 12, 10.5, -4, 21.6, 0, dachgruen); b.quader(24, 7, 14, 18, 4.6, 0, putz); b.dach(26, 6, 16, 18, 11.6, 0, dachgruen, true);
      }, { y: 0 });
      // Rechts die große Kuppel des Stadions und das Hotel mit dem Bug wie ein Schiff
      b.bei(330, -760, () => { b.zylinder(96, 96, 26, 0, 0, 0, beton, 48); b.profil(Array.from({ length: 11 }, (_, i): [number, number] => [98 * Math.cos(i * 0.157), 46 * Math.sin(i * 0.157)]), 0, 26, 0, strahler(0.36, 0.39, 0.42), 48); }, { y: 3 });
      b.bei(212, -800, () => { b.fuege(b.scheibe([[-44, 0], [30, 0], [44, 118], [30, 128], [-26, 128], [-44, 96]], 22), fenster(0.5, 0.47, 0.42)); }, { y: 3, dreh: 0.2 });
      b.viertel("hochhaus", 26, [40, 105], [-320, 40, -760, -690], 3); b.viertel("hell", 34, [16, 40], [-330, 560, -690, -640], 3);
      for (const [x, z, rx, h] of [[-700, -1700, 800, 190], [250, -1900, 1000, 270], [1200, -1700, 800, 220]]) b.berg(x, z, rx, 320, h, huegel, wald);
    },
  },
  Osaka: {
    bild: "Burg von Osaka",
    wasser: "gruen",
    boden: "saftig",
    baum: "kirsche",
    baue(b) {
      mauer(b, [-300, -455], [460, -455], 26, strahler(0.24, 0.23, 0.2), { dick: 14, zinne: 0.1, y0: -2 }); b.bei(130, -510, () => burg(b, 62, 5, weiss, strahler(0.1, 0.27, 0.2), gold), { y: 22 }); for (const x of [-60, 300]) b.bei(x, -462, () => { b.quader(20, 9, 14, 0, 0, 0, weiss); b.teil(0, 9, 0, () => pagodendach(b, 28, 4, 22, 0, dachgrau)); b.quader(14, 7, 10, 0, 12, 0, weiss); b.teil(0, 19, 0, () => pagodendach(b, 22, 6, 18, 0, dachgrau)); }, { y: 24 });
      for (let i = 0; i < 46; i++) busch(b, -240 + i * 14, 24, -478 - (i % 3) * 7, 6 + (i % 3) * 2, i % 4 ? [0.45, 0.24, 0.29] : [0.06, 0.11, 0.04]); b.stadt("hochhaus", 40, [60, 170], [[-3000, 3000, -680, 0], [40, 220, -3000, 0]]); boot(b, 40, -240, "faehre", [0.42, 0.3, 0.06], 0.9);
    },
  },
  Kyoto: {
    bild: "Goldener Pavillon Kinkaku-ji",
    wasser: "gruen",
    boden: "saftig",
    baum: "herbst",
    baue(b) {
      b.berg(200, -760, 700, 260, 130, huegel, (y) => [0.06, 0.09 - y * 0.0001, 0.03]); const g = strahler(0.5, 0.34, 0.05); insel(b, 92, -300, 60, 28, 1.6, [0.07, 0.13, 0.035], [0.17, 0.16, 0.13]); b.bei(92, -300, () => { b.quader(34, 1, 26, 0, 0, 0, stein); b.quader(24, 8, 17, 0, 1, 0, putz); saeulen(b, 8, -14, 14, 1, 11, 8, 0.4, holz); b.quader(28, 0.7, 22, 0, 4.4, 0, holz); b.quader(33, 0.7, 25, 0, 9, 0, holz); b.quader(24, 7.4, 17, 0, 9.7, 0, g); saeulen(b, 8, -14, 14, 9.7, 11, 7.4, 0.4, g); b.quader(32, 1.6, 0.3, 0, 10.4, 12.4, g); b.teil(0, 17, 0, () => pagodendach(b, 42, 5, 33, 0, strahler(0.2, 0.13, 0.08))); b.quader(16, 7, 13, 0, 21, 0, g); for (const x of [-4.4, 4.4]) b.quader(3, 4.4, 0.4, x, 22, 6.7, dunkel); b.teil(0, 28, 0, () => pagodendach(b, 28, 7, 24, 0, strahler(0.2, 0.13, 0.08))); b.teil(0, 35, 0, () => { b.kugel(1, 0, 1.4, 0, gold, 1.2); kurve(b, (t) => [0, 1.6 + t * 1.8, t * 1], 4, 0.35, gold); for (const s of [-1, 1]) kurve(b, (t) => [s * t * 2.6, 1.6 + t * 1.6, -t], 4, 0.4, gold); }); }, { y: 1.6, mass: 1.35 });
      const rotlaub: Farbe[] = [[0.42, 0.08, 0.03], [0.46, 0.2, 0.03], [0.05, 0.1, 0.035], [0.48, 0.32, 0.05], [0.06, 0.11, 0.04]]; for (let i = 0; i < 130; i++) busch(b, -260 + b.zufall() * 640, 1, -446 - b.zufall() * 70, 7 + b.zufall() * 8, rotlaub[i % 5]); for (const [x, z, r] of [[14, -170, 9], [-52, -230, 12]]) { insel(b, x, z, r, r * 0.55, 1.4, [0.07, 0.13, 0.035], [0.17, 0.16, 0.13]); b.bei(x, z, () => { kurve(b, (t) => [t * 3 - 1, t * 6, 0], 5, 0.4, holz); for (const [a, c, q] of [[2, 6, 2.4], [-1, 5, 1.9], [4, 7.4, 1.8]]) b.kugel(q, a, c, 0, matt(0.04, 0.09, 0.035), 0.5); }, { y: 1 }); }
      b.bei(-128, -452, () => { for (let i = 0; i < 9; i++) b.teil(i * 3.4, 0, -i * 7, () => torii(b, 11, 11, strahler(0.48, 0.12, 0.03))); });
    },
  },
  Hiroshima: {
    bild: "Schwimmendes Torii von Miyajima",
    grund: "meer",
    boden: "strand",
    wasser: "gruen",
    baum: "nadel",
    baue(b) {
      b.bei(44, -155, () => { const s = strahler(0.46, 0.12, 0.035); for (const x of [-9, 9]) { b.zylinder(1.6, 1.2, 25, x, -3, 0, s, 12); for (const z of [-5, 5]) { b.zylinder(0.8, 0.7, 13, x, -3, z, s, 10); b.quader(1, 1.2, 11, x, 6, 0, s); b.quader(2.4, 0.8, 2.4, x, 10, z, dachgrau); } } b.quader(22, 1.8, 1.6, 0, 15, 0, s); b.quader(3, 3.4, 0.9, 0, 16.8, 0, dunkel); kurve(b, (t) => [-15.5 + t * 31, 20.8 + (2 * t - 1) ** 2 * 2.2, 0], 12, 1.4, s, 8); kurve(b, (t) => [-17 + t * 34, 22.8 + (2 * t - 1) ** 2 * 2.6, 0], 12, 1.1, dachgrau, 8); }, { y: 0, mass: 1.5 });
      for (const [x, z, rx, rz, h] of [[-260, -900, 460, 190, 200], [280, -1100, 640, 240, 300], [900, -1000, 520, 220, 220]]) b.berg(x, z, rx, rz, h, huegel, wald); insel(b, -150, -560, 210, 60, 3, [0.05, 0.09, 0.035], [0.3, 0.27, 0.2]); b.bei(-120, -520, () => { for (const [x, w] of [[-46, 44], [6, 54], [58, 34]]) { b.quader(w, 7, 14, x, 2, 0, putz); saeulen(b, 9, x - w / 2, x + w / 2, -3, 9, 12, 0.7, strahler(0.46, 0.12, 0.035)); b.teil(x, 9, 0, () => pagodendach(b, w * 1.15, 8, 26, 0, strahler(0.2, 0.13, 0.08))); } b.teil(-80, 4, -20, () => pagode(b, 5, 14, 7, strahler(0.46, 0.12, 0.035), dachgrau, 0.08)); }, { y: 2 }); boot(b, 130, -330, "fischer", [0.5, 0.48, 0.45], 1.2);
    },
  },
  Sapporo: {
    bild: "Alter Uhrturm und Fernsehturm im Odori-Park",
    grund: "land",
    boden: "wiese",
    baum: "birke",
    berge: 0.6,
    baue(b) {
      const w = strahler(0.5, 0.49, 0.45); const r = strahler(0.36, 0.08, 0.05); b.bei(36, -105, () => { b.quader(30, 12, 19, 0, 0, 0, w); for (let i = 1; i < 11; i++) b.quader(30.2, 0.15, 19.2, 0, i * 1.1, 0, stein); b.dach(33, 8, 22, 0, 12, 0, r, true); b.quader(11, 13, 3, 0, 0, 10, w); b.dach(12, 5, 6, 0, 13, 9, r); for (const y of [1.6, 7]) for (let i = 0; i < 6; i++) if (Math.abs(-12.5 + i * 5) > 5) b.quader(1.8, 3.2, 0.4, -12.5 + i * 5, y, 9.6, dunkel); b.quader(3, 5, 0.4, 0, 0, 11.6, holz); b.quader(6.4, 12, 6.4, 0, 14, 2, w); uhr(b, 2.3, 0, 22, 5.4); b.pyramide(8, 7, 8, 0, 26, 2, r, 0.05); b.zylinder(0.15, 0.05, 3, 0, 33, 2, stahl, 5); }, { mass: 1.25, dreh: -0.15 });
      b.bei(-42, -330, () => { const s = strahler(0.46, 0.13, 0.05); for (const x of [-1, 1]) for (const z of [-1, 1]) kurve(b, (t) => [x * (19 * (1 - t) ** 1.6 + 2.4), t * 126, z * (19 * (1 - t) ** 1.6 + 2.4)], 12, 1, s, 5); for (let k = 0; k < 12; k++) { const q = (t: number) => 19 * (1 - t) ** 1.6 + 2.4; const [t0, t1] = [k / 12, (k + 1) / 12]; for (const z of [-1, 1]) { b.balken([-q(t0), t0 * 126, z * q(t0)], [q(t1), t1 * 126, z * q(t1)], 0.45, s, 4); b.balken([q(t0), t0 * 126, z * q(t0)], [-q(t1), t1 * 126, z * q(t1)], 0.45, s, 4); } } b.quader(18, 8, 18, 0, 72, 0, dachgruen); b.quader(9, 5, 1, 0, 58, 10, licht(1.2, 0.5, 0.1)); b.zylinder(0.8, 0.1, 26, 0, 126, 0, s, 6); }); for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) b.bei(-40 + i * 14, -140 - k * 16, () => busch(b, 0, 0, 0, 2.4, ([[0.4, 0.12, 0.3], [0.34, 0.2, 0.45], [0.46, 0.36, 0.05]] as Farbe[])[k])); b.stadt("hochhaus", 60, [30, 90], [[-3000, 3000, -390, 0]]);
    },
  },
  Nagoya: {
    bild: "Burg Nagoya mit goldenen Delfinen und Sky Promenade",
    grund: "platz",
    pflaster: [0.36, 0.34, 0.29],
    baum: "nadel",
    baue(b) {
      b.bei(48, -165, () => { burg(b, 40, 4, weiss, strahler(0.13, 0.25, 0.2), weiss); for (const s of [-1, 1]) b.teil(s * 13, 54, 0, () => { kurve(b, (t) => [-s * Math.sin(t * 2) * 2.4, t * 7, 0], 7, 1.1 , gold, 8); platte(b, [[-2, 0], [2, 0], [0, -2.4]], 0.5, -s * 2.2, 8.6, 0, gold); }); b.teil(-52, 0, 6, () => burg(b, 21, 2, weiss, dachgrau, weiss)); b.quader(30, 11, 8, -32, 0, 2, stein); b.quader(30, 4, 5, -32, 11, 2, weiss); });
      b.bei(-60, -640, () => { b.quader(44, 200, 36, 0, 0, 0, glas(0.2, 0.22, 0.26)); b.fuege(b.scheibe([[-22, 0], [22, 0], [22, 34], [-22, 8]], 36).translate(0, 200, 0), glas(0.2, 0.22, 0.26)); }); b.bei(10, -660, () => { for (const x of [-26, 26]) b.zylinder(19, 19, 206, x, 0, 0, fenster(0.42, 0.4, 0.38), 24); b.quader(110, 60, 40, 0, 0, 0, fenster(0.42, 0.4, 0.38)); }); b.bei(150, -560, () => drehturm(b, 160, 5, (v) => [22 * (1 - v * 0.3), v * 2.2], glasblau, 0.7)); b.stadt("hochhaus", 40, [30, 90], [[-3000, 3000, -480, 0], [-120, 200, -3000, 0]]); for (let i = 0; i < 16; i++) busch(b, -60 + i * 13, 4, -240, 8, [0.045, 0.09, 0.035]);
    },
  },
  Fujiyoshida: {
    bild: "Chureito-Pagode vor dem Fuji",
    grund: "land",
    boden: "saftig",
    baum: "kirsche",
    baue(b) {
      vulkan(b, -260, -3000, 1900, 1080, [0.09, 0.12, 0.17], [0.74, 0.76, 0.8], 0.5); b.berg(140, -420, 330, 170, 62, huegel, wald); b.bei(96, -345, () => pagode(b, 5, 23, 10, strahler(0.48, 0.1, 0.04), strahler(0.14, 0.15, 0.16), 0.1), { y: 50, mass: 1.15 }); for (let i = 0; i < 110; i++) { const [x, z] = [-20 + b.zufall() * 330, -290 - b.zufall() * 110]; const h = 4 + 62 * huegel(Math.hypot((x - 140) / 330, (z + 420) / 170)); if (Math.hypot(x - 96, z + 345) < 20) continue; b.bei(0, 0, () => busch(b, x, h - 2, z, 5 + b.zufall() * 5, i % 5 ? [0.46, 0.25, 0.3] : [0.05, 0.1, 0.04]), { y: 0 }); }
      b.viertel("asia", 60, [7, 11], [-330, 20, -430, -330]); for (let i = 0; i < 6; i++) busch(b, -70 + i * 12, 3, -120 - (i % 2) * 14, 5, [0.46, 0.25, 0.3]);
    },
  },
};
