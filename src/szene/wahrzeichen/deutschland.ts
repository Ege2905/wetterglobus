import {
  beton, dachrot, dunkelstein, fenster, glas, glasblau, gold, kirche, kupfer, licht, matt, putz, rot, saeulen, sandstein,
  schiefer, stahl, stein, strahler, ziegel, type Bau,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";

/** Rot-weißer Sendemast. */
function antenne(b: Bau, x: number, von: number, bis: number, dick: number) {
  const n = 7;
  for (let i = 0; i < n; i++) {
    const h = (bis - von) / n;
    b.zylinder(dick * (1 - i / n) + 0.3, dick * (1 - (i + 1) / n) + 0.3, h, x, von + i * h, 0, i % 2 ? putz : rot, 12);
  }
  b.kugel(1.6, x, bis, 0, licht(6, 0.4, 0.2));
}

function leuchtturm(b: Bau, h: number, farben: [ReturnType<typeof strahler>, ReturnType<typeof strahler>], streifen: number) {
  for (let i = 0; i < streifen; i++) {
    const r = (k: number) => h * (0.13 - 0.05 * (k / streifen));
    b.zylinder(r(i), r(i + 1), (h * 0.8) / streifen, 0, (i * h * 0.8) / streifen, 0, farben[i % 2]);
  }
  b.zylinder(h * 0.11, h * 0.11, h * 0.02, 0, h * 0.8, 0, stahl);
  b.zylinder(h * 0.055, h * 0.055, h * 0.1, 0, h * 0.82, 0, licht(4, 3.2, 1.8));
  b.zylinder(h * 0.075, 0.1, h * 0.08, 0, h * 0.92, 0, farben[0]);
}

export const deutschland: Record<string, Bauplan> = {
  Berlin: {
    bild: "Fernsehturm und Brandenburger Tor",
    baum: "laub",
    baue(b) {
      b.bei(205, -800, () => {
        b.profil([[17, -6], [12, 6], [8.5, 30], [6.4, 90], [4.8, 198]], 0, 0, 0, beton);
        b.kugel(16, 0, 213, 0, strahler(0.42, 0.44, 0.47));
        for (const y of [207, 213]) b.zylinder(16.1, 16.1, 2.2, 0, y - 1, 0, glas(0.1, 0.12, 0.14), 40);
        b.zylinder(6, 4, 18, 0, 228, 0, stahl);
        antenne(b, 0, 246, 368, 3.2);
      });
      b.bei(45, -455, () => {
        for (const z of [-5, 5]) saeulen(b, 6, -13.5, 13.5, 0, z, 15, 1.15, sandstein);
        b.quader(33, 5.5, 13, 0, 15, 0, sandstein);
        b.quader(18, 3, 10, 0, 20.5, 0, sandstein);
        for (const x of [-22, 22]) {
          saeulen(b, 4, x - 5, x + 5, 0, 5, 9, 0.7, sandstein);
          b.quader(12, 9, 8, x, 0, -1, sandstein);
          b.dach(13, 3, 12, x, 9, 0, sandstein);
        }
        for (const x of [-3, -1, 1, 3]) b.quader(0.8, 2.6, 3, x, 23.5, 3, kupfer); // Die vier Pferde der Quadriga
        b.zylinder(1.4, 0.5, 5.5, 0, 23.5, -1, kupfer, 8);
      }, { mass: 1.5, dreh: -0.15 });
      b.stadt("hell", 260, [16, 26], [[-10, 105, -600, -400], [170, 240, -840, -500]]);
    },
  },
  Bremen: {
    bild: "Bremer Dom und Rathaus",
    baum: "birke", wasser: "gruen",
    baue(b) {
      b.bei(130, -500, () => kirche(b, { turm: 98, tuerme: 2, breite: 15, schiff: [80, 28], helm: "spitz", helmhoehe: 34, wand: sandstein, dach: kupfer }));
      b.bei(48, -480, () => {
        b.bogenwand(41, 6, 3, 0, 0, 9, sandstein, 11, 2.6, 5);
        b.quader(41, 15, 15, 0, 0, 0, fenster(0.32, 0.12, 0.07));
        b.pyramide(43, 11, 17, 0, 15, 0, kupfer, 0.5);
        for (const x of [-13, 0, 13]) b.dach(x ? 6 : 10, x ? 8 : 12, 3, x, 15, 8, sandstein);
      }, { mass: 1.3 });
      b.stadt("altstadt", 330, [10, 18], [[15, 175, -620, -420]]);
    },
  },
  Dortmund: {
    bild: "Dortmunder U und Florianturm",
    baum: "herbst",
    baue(b) {
      b.bei(90, -500, () => {
        b.quader(46, 28, 40, 0, -4, 0, fenster(0.24, 0.1, 0.06));
        b.quader(30, 22, 30, 0, 24, 0, fenster(0.24, 0.1, 0.06));
        b.quader(24, 14, 24, 0, 46, 0, licht(0.7, 0.55, 0.3));
        // Das goldene U auf dem Dach
        for (const x of [-3.2, 3.2]) b.quader(1.8, 6.5, 1.8, x, 62, 0, gold);
        b.quader(8.2, 1.8, 1.8, 0, 60.5, 0, gold);
      }, { mass: 1.35, dreh: 0.3 });
      b.bei(260, -850, () => {
        b.zylinder(6, 4, 138, 0, 0, 0, beton);
        b.profil([[4, 0], [13, 5], [13, 10], [8, 14], [8, 18], [3, 20]], 0, 136, 0, stahl);
        antenne(b, 0, 156, 208, 2);
      });
      b.stadt("hell", 260, [12, 40], [[40, 145, -600, -420]]);
    },
  },
  Dresden: {
    bild: "Frauenkirche",
    baum: "laub", boden: "saftig",
    baue(b) {
      b.bei(125, -490, () => {
        b.quader(42, 30, 42, 0, 0, 0, sandstein);
        b.zylinder(27, 27, 32, 0, 0, 0, sandstein, 8);
        for (const x of [-18, 18]) for (const z of [-18, 18]) {
          b.quader(9, 44, 9, x, 0, z, sandstein);
          b.profil([[5, 0], [5.4, 3], [3, 7], [1, 9], [0, 14]], x, 44, z, sandstein, 12);
        }
        // Die „steinerne Glocke“
        b.profil([[21, 0], [16, 5], [13.5, 12], [12.8, 20], [11, 27], [7, 32], [5, 34], [5, 44], [3, 49], [0.4, 54], [0, 60]], 0, 32, 0, sandstein);
        for (const w of [0, 1, 2, 3]) b.teil(0, 6, 0, () => b.bogenwand(12, 20, 1, 0, 0, 27, stein, 1, 5, 16), (w * Math.PI) / 2);
      }, { mass: 1.25, dreh: 0.5 });
      b.bei(20, -560, () => kirche(b, { turm: 86, tuerme: 1, breite: 13, schiff: [50, 24], helm: "haube", helmhoehe: 26, wand: sandstein, haube: kupfer }));
      b.stadt("altstadt", 320, [14, 22], [[80, 175, -600, -420], [-5, 45, -640, -500]]);
    },
  },
  Erfurt: {
    bild: "Mariendom und Severikirche",
    baum: "herbst", boden: "saftig",
    baue(b) {
      b.berg(110, -540, 120, 90, 20, (r) => Math.max(0, 1 - r ** 4), () => [0.07, 0.09, 0.03]);
      b.bei(85, -540, () => {
        kirche(b, { turm: 81, tuerme: 1, breite: 17, schiff: [70, 30], helm: "spitz", helmhoehe: 32, wand: stein });
        for (const x of [-11, 11]) { b.quader(7, 44, 9, x, 0, 0, stein); b.zylinder(4.5, 0.1, 22, x, 44, 0, schiefer, 8); }
      }, { y: 22 });
      b.bei(155, -535, () => {
        b.quader(28, 22, 40, 0, 0, -16, stein);
        b.dach(28, 18, 40, 0, 22, -16, dachrot);
        for (const x of [-8, 0, 8]) { b.quader(7, 34, 7, x, 0, 4, stein); b.zylinder(4.6, 0.1, x ? 24 : 32, x, 34, 4, schiefer, 8); }
      }, { y: 22 });
      b.bei(118, -478, () => { for (let i = 0; i < 14; i++) b.quader(26, 1.4, 4, 0, i * 1.2, -i * 3, sandstein); });
      b.stadt("altstadt", 330, [9, 16], [[-10, 230, -640, -420]]);
    },
  },
  "Frankfurt am Main": {
    bild: "Skyline mit Commerzbank und Messeturm",
    baum: "laub", wasser: "gruen",
    baue(b) {
      const buero = fenster(0.3, 0.29, 0.27);
      b.bei(120, -700, () => { // Commerzbank
        b.zylinder(33, 33, 190, 0, 0, 0, buero, 3);
        for (const w of [0, 1, 2]) b.teil(0, 0, 0, () => b.quader(17, [222, 240, 206][w], 17, 0, 0, 26, buero), (w * Math.PI * 2) / 3);
        b.zylinder(1.6, 0.3, 70, 0, 230, 20, stahl, 8);
        b.kugel(1.6, 0, 300, 20, licht(6, 0.4, 0.2));
      });
      b.bei(-15, -900, () => { // Messeturm
        b.quader(41, 175, 41, 0, 0, 0, fenster(0.33, 0.16, 0.12));
        b.zylinder(20.5, 20.5, 45, 0, 175, 0, glasblau, 32);
        b.pyramide(33, 37, 33, 0, 220, 0, licht(0.55, 0.42, 0.28));
      });
      b.bei(62, -640, () => { // Main Tower
        b.zylinder(17, 17, 200, 0, 0, 0, glasblau, 40);
        b.quader(24, 170, 26, 16, 0, -8, glas(0.08, 0.1, 0.12));
        antenne(b, 0, 200, 240, 1.6);
      });
      for (const x of [0, 34]) b.bei(192 + x, -730 - x, () => { // Zwillingstürme
        b.zylinder(17, 17, 155, 0, 0, 0, glas(0.12, 0.15, 0.18), 6);
        b.zylinder(17, 9, 8, 0, 155, 0, glas(0.12, 0.15, 0.18), 6);
      }, { dreh: x });
      b.bei(265, -760, () => { b.quader(38, 208, 28, 0, 0, 0, fenster(0.36, 0.33, 0.28)); b.zylinder(19, 19, 3, 0, 206, 14, stein, 24); }); // Westend 1
      b.bei(28, -720, () => b.quader(30, 233, 26, 0, 0, 0, fenster(0.38, 0.38, 0.37)));
      b.bei(158, -590, () => { b.quader(26, 120, 22, 0, 0, 0, glasblau); b.quader(18, 142, 18, 6, 0, -4, glasblau); });
      b.bei(330, -620, () => kirche(b, { turm: 95, tuerme: 1, breite: 15, schiff: [55, 26], helm: "haube", helmhoehe: 28, wand: ziegel, haube: ziegel }));
      b.stadt("hell", 260, [14, 34], [[-50, 300, -930, -560]]);
      b.stadt("hochhaus", 26, [60, 150], [[-3000, -40, -3000, 0], [310, 3000, -3000, 0], [-3000, 3000, -560, 0]]);
      for (let i = -3; i < 4; i++) b.bei(i * 74, -330, () => b.bogenwand(74, 13, 11, 0, -4, 0, ziegel, 2, 28, 11), { y: 0 }); // Alte Brücke
    },
  },
  Freiburg: {
    bild: "Freiburger Münster",
    berge: 0.35,
    baum: "nadel", boden: "saftig", wasser: "blau",
    baue(b) {
      b.bei(120, -490, () => {
        kirche(b, { turm: 70, tuerme: 1, breite: 16, schiff: [90, 30], helm: "flach", helmhoehe: 0, wand: ziegel, dach: dachrot });
        b.zylinder(9.5, 8, 14, 0, 70, 0, ziegel, 8);
        // Der Turmhelm ist durchbrochen: acht Rippen statt eines Dachs
        for (let i = 0; i < 8; i++) {
          const w = (i / 8) * Math.PI * 2;
          const [c, s] = [Math.cos(w), Math.sin(w)];
          b.balken([c * 7.6, 82, s * 7.6], [c * 0.3, 116, s * 0.3], 0.7, ziegel);
          for (const [y, r] of [[89, 6], [97, 4.2], [105, 2.4]]) b.balken([c * r, y, s * r], [Math.cos(w + 0.785) * r, y, Math.sin(w + 0.785) * r], 0.4, ziegel, 4);
        }
        for (const x of [-15, 15]) { b.quader(7, 44, 7, x, 0, -58, ziegel); b.zylinder(4.5, 0.1, 22, x, 44, -58, ziegel, 8); }
      }, { mass: 1.15, dreh: 0.45 });
      b.stadt("altstadt", 340, [9, 16], [[70, 180, -640, -420]]);
    },
  },
  "Garmisch-Partenkirchen": {
    bild: "Alpen mit Pfarrkirche St. Martin",
    berge: 1,
    baum: "nadel", wasser: "tuerkis",
    baue(b) {
      b.bei(120, -470, () => kirche(b, { turm: 62, tuerme: 1, breite: 10, schiff: [38, 17], helm: "haube", helmhoehe: 24, wand: putz, haube: kupfer, dach: dachrot }));
      b.stadt("altstadt", 90, [7, 11], [[95, 145, -540, -420]]);
    },
  },
  Hamburg: {
    bild: "Elbphilharmonie und Michel",
    baum: "laub", wasser: "blau",
    baue(b) {
      b.bei(95, -452, () => {
        b.quader(108, 41, 44, 0, -4, 0, fenster(0.23, 0.09, 0.055));
        // Glasbau mit Wellendach
        const oben = Array.from({ length: 41 }, (_, i): [number, number] => {
          const u = 1 - i / 40;
          return [(u - 0.5) * 108, 82 - 22 * u + 11 * Math.abs(Math.sin(u * Math.PI * 2.5 + 0.7)) ** 0.7 + 14 * (1 - u) ** 3];
        });
        b.fuege(b.scheibe([[-54, 41], [54, 41], ...oben], 44), glas(0.17, 0.21, 0.26));
      }, { dreh: -0.35, mass: 1.15 });
      b.bei(-40, -640, () => {
        kirche(b, { turm: 82, tuerme: 1, breite: 17, schiff: [52, 26], helm: "flach", helmhoehe: 0, wand: ziegel, dach: kupfer });
        saeulen(b, 4, -6, 6, 82, 6, 14, 0.9, kupfer);
        saeulen(b, 4, -6, 6, 82, -6, 14, 0.9, kupfer);
        b.profil([[11, 0], [10, 3], [7, 8], [3, 11], [2.5, 20], [0, 36]], 0, 96, 0, kupfer, 16);
      });
      for (const x of [240, 285, 330]) b.bei(x, -470, () => { // Hafenkräne
        for (const s of [-8, 8]) for (const z of [-8, 8]) b.balken([s, 0, z], [s * 0.7, 42, z * 0.7], 0.9, matt(0.1, 0.16, 0.3));
        b.quader(8, 3, 74, 0, 42, 14, matt(0.1, 0.16, 0.3));
        b.balken([0, 62, 0], [0, 44, 48], 0.5, stahl);
      });
      b.stadt("altstadt", 260, [14, 24], [[20, 175, -560, -400], [-75, 0, -720, -560], [215, 350, -540, -400]]);
    },
  },
  Hannover: {
    bild: "Neues Rathaus",
    baum: "kirsche",
    baue(b) {
      b.bei(110, -480, () => {
        b.quader(116, 26, 40, 0, 0, 0, fenster(0.36, 0.3, 0.2));
        b.pyramide(118, 14, 42, 0, 26, 0, kupfer, 0.7);
        for (const x of [-48, 48]) { b.quader(16, 34, 44, x, 0, 0, sandstein); b.pyramide(17, 18, 45, x, 34, 0, kupfer); }
        b.quader(30, 48, 32, 0, 0, 2, sandstein);
        for (const x of [-12, 12]) b.pyramide(6, 14, 6, x, 48, 14, kupfer);
        b.zylinder(13, 13, 14, 0, 48, 0, sandstein, 8);
        b.profil([[14, 0], [14.5, 4], [12, 14], [7, 22], [3.5, 25], [3.5, 33], [1.5, 38], [0, 50]], 0, 62, 0, kupfer, 16);
      }, { mass: 1.1 });
      b.stadt("hell", 260, [12, 22], [[30, 190, -560, -400]]);
    },
  },
  Kassel: {
    bild: "Herkules im Bergpark Wilhelmshöhe",
    baum: "herbst", wasser: "gruen",
    baue(b) {
      b.berg(150, -1000, 520, 420, 190, (r) => (Math.cos(Math.min(1, r) * Math.PI) + 1) / 2, (y) => (y > 1 ? [0.045, 0.075, 0.025] : [0.06, 0.09, 0.03]));
      b.bei(150, -960, () => {
        b.bogenwand(70, 22, 30, 0, 0, 10, dunkelstein, 5, 9, 17);
        b.zylinder(36, 34, 24, 0, 18, -5, dunkelstein, 8);
        b.pyramide(16, 30, 16, 0, 42, -5, dunkelstein, 0.2);
        b.quader(3.6, 6, 2.6, 0, 72, -5, kupfer);
        b.kugel(1.3, 0, 79, -5, kupfer);
        for (const s of [-1, 1]) b.balken([s * 1, 66, -5], [s * 1.2, 73, -5], 0.9, kupfer);
        b.balken([-2, 77, -5], [-3.5, 72, -4], 0.6, kupfer);
      }, { y: 186, mass: 1.5 });
      b.bei(150, -700, () => { for (let i = 0; i < 26; i++) b.quader(16, 5, 9, 0, i * 5.6 - 4, -i * 8.4, putz); }, { y: 30 }); // Kaskaden
      b.stadt("altstadt", 220, [10, 18], [[70, 230, -1200, -440]]);
    },
  },
  Köln: {
    bild: "Kölner Dom und Hohenzollernbrücke",
    baum: "laub", wasser: "braun",
    baue(b) {
      b.bei(150, -590, () => {
        kirche(b, { turm: 157, tuerme: 2, breite: 25, schiff: [120, 44], helm: "spitz", helmhoehe: 62, wand: dunkelstein, haube: dunkelstein });
        for (let i = 1; i < 9; i++) for (const s of [-1, 1]) b.balken([s * 40, 20, -i * 13], [s * 25, 42, -i * 13], 1, dunkelstein);
        b.zylinder(5, 0.1, 50, 0, 58, -74, dunkelstein, 8);
        b.bogenwand(24, 26, 2, 0, 0, 13, dunkelstein, 1, 10, 22);
      });
      for (const x of [-190, -60, 70]) b.bei(x, -380, () => { // Drei Stahlbögen
        const y = (t: number) => 9 + 26 * Math.sin(t * Math.PI);
        for (const z of [-9, 0, 9]) for (let i = 0; i < 14; i++) {
          const [a, c] = [i / 14, (i + 1) / 14];
          b.balken([(a - 0.5) * 126, y(a), z], [(c - 0.5) * 126, y(c), z], 1.1, kupfer);
          b.balken([(c - 0.5) * 126, 9, z], [(c - 0.5) * 126, y(c), z], 0.35, kupfer, 4);
        }
        b.quader(130, 2, 26, 0, 8, 0, kupfer);
        for (const s of [-65, 65]) b.quader(6, 14, 28, s, -5, 0, stein);
      }, { y: 0 });
      b.stadt("altstadt", 320, [12, 22], [[100, 205, -740, -400]]);
    },
  },
  Leipzig: {
    bild: "Völkerschlachtdenkmal",
    baum: "birke",
    baue(b) {
      b.bei(130, -540, () => {
        for (let i = 0; i < 9; i++) b.quader(120 - i * 7, 3.4, 90 - i * 6, 0, i * 3.4 - 4, 0, dunkelstein);
        b.quader(56, 30, 56, 0, 26, 0, dunkelstein);
        b.pyramide(52, 26, 52, 0, 56, 0, dunkelstein, 0.62);
        b.zylinder(19, 17, 16, 0, 72, 0, dunkelstein, 12);
        for (let i = 0; i < 12; i++) b.teil(0, 68, 0, () => { b.quader(4, 12, 4, 0, 0, 19, dunkelstein); b.kugel(2, 0, 13, 19, dunkelstein); }, (i / 12) * Math.PI * 2);
        b.profil([[17, 0], [14, 5], [9, 9], [0, 11]], 0, 88, 0, dunkelstein, 12);
        b.bogenwand(24, 26, 3, 0, 26, 29, dunkelstein, 1, 14, 20);
      }, { mass: 1.1 });
      b.stadt("hell", 230, [12, 24], [[50, 210, -640, -400]]);
    },
  },
  Magdeburg: {
    bild: "Magdeburger Dom",
    baum: "laub", boden: "trocken",
    baue(b) {
      b.bei(125, -510, () => kirche(b, { turm: 104, tuerme: 2, breite: 17, schiff: [100, 32], helm: "spitz", helmhoehe: 30, wand: stein }), { dreh: 0.35, mass: 1.1 });
      b.stadt("hell", 230, [12, 24], [[70, 190, -640, -420]]);
    },
  },
  München: {
    bild: "Frauenkirche und Olympiaturm",
    berge: 0.5,
    baum: "laub", boden: "saftig", wasser: "gruen",
    baue(b) {
      b.bei(105, -500, () => kirche(b, { turm: 99, tuerme: 2, breite: 14, schiff: [100, 34], helm: "haube", helmhoehe: 22, wand: ziegel, haube: kupfer, dach: dachrot }), { dreh: 0.3, mass: 1.1 });
      b.bei(275, -880, () => {
        b.zylinder(8, 5, 180, 0, 0, 0, beton);
        b.zylinder(11, 11, 12, 0, 174, 0, stahl);
        b.zylinder(13, 13, 5, 0, 190, 0, stahl);
        antenne(b, 0, 195, 291, 3);
      });
      b.bei(20, -560, () => { b.quader(13, 60, 13, 0, 0, 0, stein); b.quader(90, 26, 20, 0, 0, -8, fenster(0.3, 0.27, 0.22)); b.zylinder(7, 0.1, 25, 0, 60, 0, kupfer, 8); });
      b.stadt("altstadt", 320, [14, 22], [[50, 165, -660, -420], [-30, 70, -600, -480]]);
    },
  },
  Nürnberg: {
    bild: "Kaiserburg",
    baum: "herbst", boden: "trocken",
    baue(b) {
      b.berg(130, -540, 170, 100, 34, (r) => Math.max(0, 1 - r ** 3), (y) => (y > 8 ? [0.16, 0.12, 0.08] : [0.07, 0.09, 0.03]));
      b.bei(130, -530, () => {
        b.zylinder(7.5, 7.5, 34, 60, 0, 0, sandstein); b.zylinder(9, 9, 5, 60, 34, 0, sandstein); b.zylinder(9.5, 0.1, 13, 60, 39, 0, dachrot, 16); // Sinwellturm
        b.quader(64, 17, 16, -30, 0, 0, fenster(0.36, 0.26, 0.17)); b.dach(66, 13, 17, -30, 17, 0, dachrot, true);
        b.quader(40, 14, 14, 22, 0, -8, fenster(0.36, 0.26, 0.17)); b.dach(42, 11, 15, 22, 14, -8, dachrot, true);
        b.quader(11, 38, 11, -4, 0, -6, sandstein); b.pyramide(12, 12, 12, -4, 38, -6, dachrot);
        b.quader(150, 8, 3, 0, -3, 14, sandstein);
      }, { y: 34 });
      b.stadt("altstadt", 380, [9, 16], [[10, 250, -640, -455]]);
    },
  },
  Rostock: {
    bild: "Leuchtturm Warnemünde",
    baum: "pinie", boden: "strand", wasser: "blau",
    baue(b) {
      b.bei(95, -452, () => leuchtturm(b, 37, [putz, putz], 6), { mass: 2 });
      b.bei(150, -458, () => { // Teepott mit geschwungenem Dach
        b.zylinder(18, 18, 7, 0, 0, 0, glas(0.12, 0.14, 0.16));
        b.flaeche(24, 24, (u, v) => { const [x, z] = [(u - 0.5) * 46, (0.5 - v) * 46]; return [x, 9 + (x * x - z * z) * 0.012, z]; }, beton);
      }, { mass: 1.3 });
      b.stadt("altstadt", 150, [8, 14], [[60, 200, -520, -400]]);
    },
  },
  Saarbrücken: {
    bild: "Ludwigskirche",
    baum: "laub", boden: "saftig", wasser: "braun",
    baue(b) {
      b.bei(115, -480, () => {
        b.quader(38, 22, 34, 0, 0, 0, putz); b.quader(17, 24, 60, 0, 0, 0, putz);
        b.pyramide(40, 9, 36, 0, 22, 0, schiefer, 0.4); b.dach(18, 6, 61, 0, 24, 0, sandstein);
        for (const x of [-7, -2.5, 2.5, 7]) b.quader(1.4, 22, 1.4, x, 0, 30.5, sandstein);
        b.quader(13, 20, 13, 0, 24, 6, putz); b.profil([[7.5, 0], [7.5, 2], [4, 4], [0, 5]], 0, 44, 6, sandstein, 16);
      }, { mass: 1.5, dreh: 0.35 });
      b.stadt("hell", 260, [12, 20], [[60, 170, -560, -420]]);
    },
  },
  Stuttgart: {
    bild: "Fernsehturm Stuttgart",
    baum: "birke", boden: "saftig",
    baue(b) {
      b.berg(180, -900, 420, 300, 90, (r) => (Math.cos(Math.min(1, r) * Math.PI) + 1) / 2, () => [0.045, 0.08, 0.025]);
      b.bei(180, -880, () => {
        b.profil([[12, -4], [5.4, 4], [4.2, 60], [2.6, 137]], 0, 0, 0, beton);
        b.profil([[2.6, 0], [6.5, 1], [7.5, 12], [6.8, 13], [6.8, 15], [2, 16]], 0, 136, 0, stahl);
        antenne(b, 0, 152, 217, 1.6);
      }, { y: 88, mass: 1.15 });
      b.bei(50, -520, () => { b.quader(12, 56, 12, 0, 0, 0, beton); b.quader(80, 18, 22, 30, 0, 0, fenster(0.3, 0.26, 0.2)); b.zylinder(5, 5, 1, 0, 58, 0, licht(1.4, 1.5, 1.7)); }); // Hauptbahnhof
      b.stadt("hell", 280, [12, 24], [[20, 140, -570, -470], [80, 280, -1300, -700]]);
    },
  },
  Westerland: {
    bild: "Leuchtturm in Kampen auf Sylt",
    baum: null, boden: "strand",
    baue(b) {
      b.berg(115, -480, 130, 60, 13, (r) => Math.max(0, 1 - r * r), () => [0.32, 0.29, 0.19]);
      b.bei(115, -478, () => leuchtturm(b, 40, [putz, matt(0.03, 0.03, 0.035)], 3), { y: 15, mass: 1.7 });
      for (const [x, z] of [[30, -470], [195, -480], [235, -505], [-20, -500]]) b.bei(x, z, () => { b.quader(20, 4, 9, 0, 0, 0, fenster(0.45, 0.43, 0.4)); b.dach(22, 8, 11, 0, 4, 0, matt(0.14, 0.115, 0.08), true); }, { dreh: x });
    },
  },
};
