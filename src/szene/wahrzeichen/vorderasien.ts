/** Städte von der Türkei bis Kasachstan. */
import {
  dachrot, dunkelstein, fenster, glas, glasblau, gold, kuppel, licht, marmor, matt, putz, rot, saeulen, sandstein, schiefer, stahl, stein, strahler, type Farbe,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";
import {
  ballon, boot, drehturm, funkturm, gipfel, holz, huegel, insel, kurve, mauer, minarett, moschee, palast, palme, platte, reiter, statue, uhr, vulkan, wehrturm,
} from "./teile.ts";

const weiss = strahler(0.5, 0.49, 0.46);
const tuerkis = strahler(0.05, 0.32, 0.36);
const lehm = strahler(0.42, 0.29, 0.17);
const dunkel = matt(0.045, 0.04, 0.035);
const kahl: Farbe = [0.3, 0.24, 0.17];

export const vorderasien: Record<string, Bauplan> = {
  Ankara: {
    bild: "Anıtkabir, das Mausoleum Atatürks",
    grund: "platz",
    pflaster: [0.36, 0.3, 0.22],
    baum: "zypresse",
    baue(b) {
      const s = strahler(0.46, 0.35, 0.2);
      b.bei(46, -195, () => {
        for (let i = 0; i < 12; i++) b.quader(96 - i * 0.8, 0.8, 72 - i * 2, 0, i * 0.8, 6 - i, s);
        b.teil(0, 9.6, 0, () => {
          b.quader(46, 24, 34, 0, 0, -2, s);
          for (let i = 0; i < 8; i++) b.quader(3, 20, 3, -29 + i * 8.3, 0, 20, s);
          for (const x of [-29, 29]) for (let i = 1; i < 10; i++) b.quader(3, 20, 3, x, 0, 20 - i * 5.2, s);
          b.quader(64, 4, 54, 0, 20, -4, s);
          b.quader(48, 7, 36, 0, 24, -4, s);
          b.quader(9, 14, 0.6, 0, 0, 15.4, dunkel);
        });
      });
      // Löwenstraße und Fahnenmast
      for (let i = 0; i < 6; i++) for (const q of [-1, 1]) b.bei(30 + q * 13 - i * 1.5, -84 - i * 10, () => { b.quader(2.6, 1.4, 5, 0, 0, 0, s); b.kugel(1.1, 0, 2, 0, stein, 0.8); b.kugel(0.8, 0, 2.6, 1.6, stein); });
      b.bei(-14, -150, () => { b.balken([0, 0, 0], [0, 33, 0], 0.3, stahl); platte(b, [[0, 26], [9, 26.6], [9, 32.4], [0, 32]], 0.1, 0, 0, 0, rot); b.quader(12, 9, 12, -20, 0, 0, s); b.pyramide(13, 6, 13, -20, 9, 0, s, 0.05); });
      b.stadt("buntdach", 130, [14, 34]);
    },
  },
  Izmir: {
    bild: "Uhrturm auf dem Konak-Platz",
    grund: "platz",
    pflaster: [0.3, 0.27, 0.26],
    baum: "palme",
    baue(b) {
      const s = strahler(0.5, 0.42, 0.33);
      b.bei(28, -88, () => {
        b.zylinder(7.4, 7.4, 1, 0, 0, 0, s, 8);
        b.zylinder(3.4, 3.2, 7, 0, 1, 0, s, 8);
        for (let i = 0; i < 4; i++) { const w = i * 1.571 + 0.785; b.teil(Math.cos(w) * 5, 1, Math.sin(w) * 5, () => { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.zylinder(0.22, 0.2, 4, x, 0, z, s, 8); b.quader(2.8, 0.6, 2.8, 0, 4, 0, s); kuppel(b, 1.2, 0, 4.6, 0, 0.3, s, schiefer); }); }
        for (const [y, r, h] of [[8, 3.6, 0.6], [8.6, 2.5, 6], [14.6, 3.1, 0.6], [15.2, 2, 4.4], [19.6, 2.7, 0.6], [20.2, 1.3, 2.6]]) b.zylinder(r, r, h, 0, y, 0, s, 8);
        uhr(b, 1.3, 0, 17.4, 2);
        b.profil([[1.7, 0], [1.3, 1.2], [0, 3.2]], 0, 22.8, 0, schiefer, 12);
      }, { mass: 1.35 });
      b.bei(-22, -120, () => { b.zylinder(6, 6, 7, 0, 0, 0, tuerkis, 8); kuppel(b, 5.4, 0, 7, 0, 0.8, putz, schiefer, 0.8); minarett(b, 8, 0, 22, putz); });
      b.hangstadt("bunt", 220, [10, 22], { x: 120, z: -620, rx: 640, rz: 260, h: 130 });
      b.zeile("hell", -190, 260, -290, [22, 34]);
    },
  },
  Antalya: {
    bild: "Hadrianstor",
    grund: "platz",
    pflaster: [0.34, 0.3, 0.24],
    baum: "palme",
    baue(b) {
      const m = strahler(0.5, 0.44, 0.35);
      b.bei(34, -88, () => {
        b.bogenwand(27, 12, 6, 0, 0, 0, m, 3, 5.4, 9.4);
        for (let i = 0; i < 4; i++) for (const z of [4.4, -4.4]) {
          const x = -12.6 + i * 8.4;
          b.quader(1.9, 2.4, 1.9, x, 0, z, m);
          b.zylinder(0.72, 0.62, 7.6, x, 2.4, z, marmor, 14);
          b.profil([[0.65, 0], [1.1, 0.9], [1.3, 1.1]], x, 9.6, z, m, 12);
          b.quader(2.3, 2.5, 2.3, x, 10.8, z, m);
        }
        for (const [y, h, w] of [[12, 1.1, 28], [13.1, 0.7, 29.4], [13.8, 2.2, 27]]) b.quader(w, h, 7.6, 0, y, 0, m);
        for (const [x, h, r] of [[-20, 22, 6], [21, 25, 7]]) wehrturm(b, x, -1, r, h, strahler(0.42, 0.34, 0.24), { rund: false });
      }, { mass: 1.25, dreh: -0.12 });
      mauer(b, [-120, -120], [8, -92], 14, sandstein, { y0: 4 }); mauer(b, [68, -94], [170, -125], 14, sandstein, { y0: 4 });
      gipfel(b, [[-500, -2300, 1000, 620], [400, -2600, 1200, 820], [1300, -2300, 900, 560]], [0.2, 0.2, 0.22]);
      b.stadt("ziegeldach", 120, [9, 16], [[-3000, 3000, -190, 0]]);
      for (const x of [-34, -48, 92]) palme(b, x, 4, -84, 13);
    },
  },
  Konya: {
    bild: "Mevlana-Kloster mit türkiser Kuppel",
    grund: "platz",
    pflaster: [0.4, 0.35, 0.28],
    baum: null,
    baue(b) {
      b.bei(44, -150, () => {
        b.quader(44, 12, 30, 0, 0, 0, stein); for (const x of [-15, 0, 15]) kuppel(b, 6, x, 12, 4, 1.6, stein, schiefer, 0.7);
        b.zylinder(7.4, 7.4, 20, 8, 10, -8, tuerkis, 16);
        for (let i = 0; i < 16; i++) b.zylinder(1.6, 1.6, 20, 8 + Math.cos(i * 0.3927) * 7, 10, -8 + Math.sin(i * 0.3927) * 7, tuerkis, 8);
        b.zylinder(8.8, 8.8, 1.6, 8, 29, -8, strahler(0.04, 0.12, 0.3), 16); b.zylinder(8, 0.2, 13, 8, 30.6, -8, tuerkis, 16); b.kugel(0.8, 8, 44, -8, gold);
        minarett(b, -26, 8, 42, stein);
      }, { mass: 1.2 });
      b.bei(-40, -210, () => moschee(b, 40, 17, 14, stein, schiefer, [[-22, 14, 60], [22, 14, 60]], { neben: 6 }));
      b.stadt("hell", 150, [10, 26]); gipfel(b, [[-300, -2700, 1400, 300], [900, -2700, 1200, 360]], kahl);
    },
  },
  Trabzon: {
    bild: "Sumela-Kloster in der Felswand",
    grund: "land",
    boden: "saftig",
    baum: "nadel",
    berge: 0.7,
    baue(b) {
      b.berg(230, -560, 480, 230, 420, (r) => (r < 0.45 ? 1 - r * 0.3 : Math.max(0, 0.865 * (1 - ((r - 0.45) / 0.55) ** 0.55))), (y) => (Math.sin(y * 0.05) > 0.2 ? [0.19, 0.17, 0.14] : [0.05, 0.08, 0.035]));
      b.berg(-420, -700, 460, 300, 380, huegel, () => [0.03, 0.06, 0.025]);
      b.bei(150, -396, () => {
        for (let i = 0; i < 9; i++) { const h = 26 + ((i * 7) % 4) * 4; b.quader(13, h, 22, -52 + i * 12.6, -8, 0, { farbe: i % 3 === 1 ? [0.36, 0.28, 0.2] : [0.5, 0.46, 0.38], art: "fenster" }); b.dach(13.6, 4, 23, -52 + i * 12.6, h - 8, 0, dachrot, true); }
        kurve(b, (t) => [-62 + t * 128, 34 + 17 * Math.sin(t * 3.14), -2], 20, 7, matt(0.14, 0.12, 0.1), 7);
      }, { y: 170, mass: 1.15 });
    },
  },
  Nevşehir: {
    bild: "Feenkamine und Ballons in Kappadokien",
    grund: "land",
    boden: "wueste",
    baum: null,
    baue(b) {
      const tuff = (y: number): Farbe => (y > 20 ? [0.2, 0.15, 0.12] : y > 15 ? [0.42, 0.29, 0.2] : [0.46, 0.35, 0.25]);
      for (let i = 0; i < 46; i++) { const [x, z] = [-150 + b.zufall() * 330, -95 - b.zufall() * 190]; const m = 0.6 + b.zufall() * 0.9; if (Math.abs(x + z * 0.05) < 14 && z > -130) continue; b.bei(x, z, () => { b.profil([[8, 0], [6.4, 5], [4.6, 12], [3, 19]], 0, 0, 0, { farbe: tuff, art: "matt" }, 11); b.profil([[2.6, 0], [4.4, 1], [3.2, 4], [0, 8]], 0, 18.4, 0, matt(0.17, 0.125, 0.1), 9); if (i % 3 === 0) for (const y of [4, 9]) b.quader(1.4, 2.2, 0.6, 0, y, 6.6 - y * 0.16, dunkel); }, { mass: m }); }
      const f: [Farbe, Farbe][] = [[[0.5, 0.06, 0.04], [0.5, 0.42, 0.1]], [[0.06, 0.2, 0.45], [0.5, 0.48, 0.42]], [[0.5, 0.25, 0.04], [0.35, 0.05, 0.2]], [[0.08, 0.3, 0.16], [0.5, 0.4, 0.06]]];
      for (const [x, y, z, r, i] of [[42, 62, -170, 11, 0], [96, 88, -230, 12, 1], [-30, 84, -240, 12, 2], [150, 70, -330, 12, 3], [-90, 60, -300, 11, 1], [10, 120, -400, 13, 3], [70, 44, -330, 11, 2], [220, 120, -460, 13, 0], [-170, 110, -420, 13, 0]]) ballon(b, x, y, z, r, ...f[i]);
      b.berg(150, -900, 520, 260, 120, (r) => (r < 0.6 ? 1 : Math.max(0, 1 - ((r - 0.6) / 0.4) ** 0.6)), (y) => (Math.sin(y * 0.2) > 0 ? [0.44, 0.32, 0.23] : [0.36, 0.23, 0.17]));
    },
  },
  Tiflis: {
    bild: "Nariqala-Festung und Friedensbrücke",
    wasser: "braun",
    baum: "zypresse",
    baue(b) {
      b.berg(150, -760, 480, 210, 135, huegel, () => [0.1, 0.11, 0.05]);
      b.bei(150, -740, () => { mauer(b, [-130, 20], [120, 0], 20, strahler(0.36, 0.26, 0.17)); for (const x of [-130, -60, 10, 70, 120]) wehrturm(b, x, 10, 11, 32, strahler(0.36, 0.26, 0.17)); }, { y: 118 });
      b.bei(10, -760, () => { statue(b, 40, stahl, "arm"); }, { y: 104 });
      b.bei(90, -380, () => { const g = glas(0.16, 0.34, 0.36); b.flaeche(30, 8, (u, v) => { const x = (u - 0.5) * 150; return [x, 13 + 15 * Math.sin(u * Math.PI) * Math.sin(0.35 + v * 2.4), (0.5 - v) * 20]; }, g); for (let i = 0; i < 24; i++) kurve(b, (v) => { const u = (i + 0.5) / 24; return [(u - 0.5) * 150, 13.4 + 15 * Math.sin(u * Math.PI) * Math.sin(0.35 + v * 2.4), (0.5 - v) * 20]; }, 6, 0.4, stahl); b.quader(170, 2, 10, 0, 7, 0, stahl); }, { y: 0, mass: 1.1 });
      for (let i = 0; i < 26; i++) b.bei(-170 + i * 19, -452, () => { const h = 17 + (i % 4) * 3; b.quader(17, h, 14, 0, 0, 0, { farbe: ([[0.44, 0.24, 0.18], [0.3, 0.36, 0.4], [0.5, 0.42, 0.28], [0.34, 0.2, 0.26]] as Farbe[])[i % 4], art: "fenster" }); for (const y of [0.45, 0.8]) { b.quader(16, 0.5, 4, 0, h * y, 8, holz); b.quader(16, 2.4, 0.3, 0, h * y, 9.8, matt(0.3, 0.2, 0.12)); } b.dach(18, 4, 15, 0, h, 0, dachrot, true); });
      for (const [x, z] of [[230, -520], [40, -560]]) b.bei(x, z, () => { b.quader(20, 22, 30, 0, 0, 0, sandstein); b.dach(20, 6, 30, 0, 22, 0, dachrot); b.zylinder(6, 6, 14, 0, 26, 0, sandstein, 12); b.zylinder(6.8, 0.2, 15, 0, 40, 0, dachrot, 12); }, { mass: 1.2 });
      b.stadt("ziegelrot", 110, [12, 20], [[-3000, 3000, -480, 0]]);
    },
  },
  Eriwan: {
    bild: "Kloster Chor Virap vor dem Ararat",
    grund: "land",
    boden: "trocken",
    baum: "pinie",
    baue(b) {
      vulkan(b, 260, -3300, 1900, 1150, [0.17, 0.15, 0.15], [0.7, 0.72, 0.76], 0.52); vulkan(b, -1200, -3400, 1000, 620, [0.17, 0.15, 0.15], [0.7, 0.72, 0.76], 0.9);
      b.berg(70, -330, 170, 90, 24, huegel, () => [0.2, 0.17, 0.09]);
      b.bei(62, -310, () => { const s = strahler(0.4, 0.27, 0.17); mauer(b, [-42, 14], [44, 14], 10, s, { zinne: 1.2 }); b.quader(20, 15, 24, 4, 0, -8, s); b.dach(20, 6, 24, 4, 15, -8, s); b.quader(26, 13, 12, 4, 0, -8, s); b.zylinder(6, 6, 12, 4, 17, -8, s, 12); b.zylinder(6.8, 0.2, 12, 4, 29, -8, s, 12); b.quader(6, 14, 6, -26, 0, 2, s); b.zylinder(3, 0.2, 7, -26, 14, 2, s, 8); }, { y: 21, mass: 1.35 });
      for (let k = 0; k < 8; k++) for (let i = 0; i < 30; i++) b.bei(-70 + i * 6, -90 - k * 13, () => b.kugel(1.3, 0, 1, 0, matt(0.05, 0.1, 0.03)));
    },
  },
  Baku: {
    bild: "Flammentürme am Kaspischen Meer",
    wasser: "blau",
    boden: "steppe",
    baum: "palme",
    baue(b) {
      b.berg(170, -700, 520, 180, 60, huegel, () => [0.12, 0.13, 0.06]);
      const flamme = (x: number, h: number, r: number, dreh: number) => b.bei(x, -690, () => drehturm(b, h, 16, (v) => [r * (0.62 + 0.75 * Math.sin(v * 2.2 + 0.25)) * (1 - v ** 3) + 0.4, dreh + v * 0.5], glas(0.42, 0.17, 0.08), 0.6), { y: 52 });
      flamme(110, 190, 27, 0); flamme(185, 172, 25, 2); flamme(255, 150, 24, 4);
      b.bei(10, -470, () => { const s = strahler(0.42, 0.3, 0.18); b.zylinder(13, 12, 40, 0, 0, 0, s, 28); for (let i = 0; i < 12; i++) b.zylinder(13.3, 13.3, 0.6, 0, 2 + i * 3, 0, sandstein, 28); b.quader(8, 40, 14, 13, 0, 0, s); }, { mass: 1.15 }); // Jungfrauenturm
      b.zeile("sand", -220, 340, -452, [16, 28]); b.stadt("sand", 150, [14, 36], [[-3000, 3000, -480, 0]]);
    },
  },
  "Tel Aviv": {
    bild: "Strand von Jaffa und Hochhäuser",
    grund: "meer",
    boden: "strand",
    wasser: "blau",
    baum: "palme",
    baue(b) {
      insel(b, 220, -640, 700, 190, 4, [0.3, 0.26, 0.19]); b.berg(-30, -500, 130, 70, 24, huegel, () => [0.2, 0.18, 0.1]);
      b.bei(-30, -480, () => { for (let i = 0; i < 26; i++) b.haus("sand", -60 + (i % 13) * 10, (i % 2) * -12, 9 + b.zufall() * 7, 0, -5 + Math.floor(i / 13) * 7); b.quader(8, 34, 8, 4, 0, -16, sandstein); b.quader(5, 9, 5, 4, 34, -16, sandstein); b.pyramide(6, 8, 6, 4, 43, -16, schiefer); minarett(b, 42, -6, 36, putz); }, { y: 20 });
      b.bei(190, -610, () => { b.zylinder(20, 20, 187, 0, 0, 0, glasblau, 32); b.fuege(b.scheibe([[-22, 0], [18, 0], [0, 32]], 169).rotateX(-1.5708).translate(56, 84, 10), glasblau); b.quader(34, 154, 34, 112, 0, 0, glasblau); }, { y: 4 }); // Azrieli: Kreis, Dreieck, Quadrat
      for (let i = 0; i < 17; i++) b.bei(130 + i * 25, -500, () => { const h = 26 + ((i * 13) % 40); b.quader(20, h, 16, 0, 0, 0, fenster(0.5, 0.49, 0.46)); for (let y = 6; y < h; y += 7) b.quader(21, 1, 19, 0, y, 1, putz); }, { y: 4 });
      for (let i = 0; i < 13; i++) b.bei(-18 + i * 4.4, -13 - (i % 3) * 3, () => { b.balken([0, -2, 0], [0, 2, 0], 0.05, stahl); b.zylinder(1.4, 0.05, 0.5, 0, 1.9, 0, matt(...([[0.5, 0.08, 0.06], [0.5, 0.48, 0.42], [0.06, 0.25, 0.45]] as Farbe[])[i % 3]), 8); }, { y: 2.6 });
    },
  },
  Jerusalem: {
    bild: "Felsendom über der Altstadtmauer",
    grund: "land",
    boden: "trocken",
    baum: "zypresse",
    baue(b) {
      const k = strahler(0.5, 0.4, 0.26); b.berg(60, -400, 420, 200, 34, huegel, () => [0.22, 0.2, 0.12]); mauer(b, [-190, -285], [260, -285], 13, k, { y0: 14, dick: 8, zinne: 3 }); for (const x of [-190, -70, 60, 170, 260]) b.bei(x, -285, () => wehrturm(b, 0, 0, 8, 18, k, { rund: false }), { y: 14 });
      b.bei(84, -345, () => { b.zylinder(28, 28, 13, 0, 0, 0, strahler(0.08, 0.2, 0.36), 8); b.zylinder(28.6, 28.6, 5, 0, 0, 0, marmor, 8); b.zylinder(28.6, 28.6, 1.4, 0, 13, 0, putz, 8); b.zylinder(13, 13, 9, 0, 14, 0, strahler(0.08, 0.24, 0.38), 32); b.profil(Array.from({ length: 11 }, (_, i): [number, number] => [13.4 * Math.cos(i * 0.157), 17 * Math.sin(i * 0.157)]), 0, 23, 0, gold, 36); b.zylinder(0.3, 0.1, 4, 0, 40, 0, gold, 8); }, { y: 36, mass: 1.35 });
      for (let i = 0; i < 80; i++) { const [x, z] = [-180 + b.zufall() * 430, -330 - b.zufall() * 160]; if (Math.hypot(x - 84, z + 345) < 48) continue; b.haus("sand", x, z, 9 + b.zufall() * 8, 0, 34); if (i % 5 === 0) b.bei(x, z, () => kuppel(b, 4, 0, 0, 0, 1, k, k), { y: 48 }); } for (const [x, z] of [[-30, -340], [190, -360]]) b.bei(x, z, () => minarett(b, 0, 0, 38, k), { y: 34 });
    },
  },
  Bethlehem: {
    bild: "Geburtskirche mit Glockenturm",
    grund: "platz",
    pflaster: [0.42, 0.36, 0.26],
    baum: "pinie",
    baue(b) {
      const k = strahler(0.48, 0.38, 0.25); b.bei(40, -115, () => { b.quader(36, 16, 40, 0, 0, -16, k); b.quader(15, 22, 34, 0, 0, -18, k); b.dach(16, 5, 34, 0, 22, -18, schiefer); b.quader(1.9, 2.6, 0.4, -4, 0, 4.2, dunkel); for (const [x, h] of [[-19, 15], [20, 20]]) b.balken([x, 0, 5], [x, h, 1], 3, k); b.quader(26, 20, 22, 31, 0, -8, { ...k, art: "fenster" }); b.quader(8, 34, 8, 27, 0, -14, k); b.bogenwand(8, 7, 8, 27, 34, -14, k, 2, 2.4, 5); b.pyramide(8, 9, 8, 27, 41, -14, k); b.quader(0.4, 4, 0.4, 27, 50, -14, gold); b.quader(2, 0.4, 0.4, 27, 52, -14, gold); platte(b, Array.from({ length: 10 }, (_, i): [number, number] => { const [w, r] = [i * 0.6283 + 1.571, i % 2 ? 1 : 2.4]; return [Math.cos(w) * r, Math.sin(w) * r]; }), 0.3, 0, 30.5, 0, licht(2.4, 1.9, 0.8)); }, { mass: 1.3, dreh: -0.12 });
      b.bei(-34, -130, () => { b.quader(20, 12, 20, 0, 0, 0, k); minarett(b, -4, 4, 38, k); }); b.hangstadt("sand", 130, [8, 16], { x: 160, z: -470, rx: 420, rz: 220, h: 70, farbe: [0.28, 0.24, 0.15] }); b.zeile("sand", -200, -40, -190, [9, 15]);
    },
  },
  Beirut: {
    bild: "Taubenfelsen von Raouché",
    grund: "meer",
    boden: "trocken",
    wasser: "blau",
    baum: "zypresse",
    baue(b) {
      const f = (y: number): Farbe => (y > 54 ? [0.1, 0.13, 0.05] : Math.sin(y * 0.6) > 0.5 ? [0.36, 0.28, 0.18] : [0.44, 0.36, 0.25]);
      b.bei(100, -330, () => { b.bogenwand(78, 60, 34, 0, -4, 0, { farbe: f, art: "strahler" }, 1, 28, 34); for (const [x, z, r] of [[-39, 0, 17], [39, 0, 17], [-20, 4, 15], [22, -4, 16]]) b.profil([[r, -4], [r * 0.8, 6], [r * 1.05, 20], [r * 0.9, 42], [r * 0.7, 56], [0, 59]], x, 0, z, { farbe: f, art: "strahler" }, 9); }, { y: 0, mass: 1.05 });
      b.bei(182, -350, () => b.profil([[13, -3], [9, 8], [11, 22], [8, 44], [3, 54], [0, 56]], 0, 0, 0, { farbe: f, art: "strahler" }, 9), { y: 0 });
      insel(b, -190, -560, 330, 120, 34, [0.12, 0.13, 0.06], [0.4, 0.33, 0.23]); b.viertel("hell", 60, [26, 70], [-400, -20, -620, -520], 33); gipfel(b, [[-200, -3000, 1400, 560], [900, -3200, 1300, 640]], [0.2, 0.19, 0.17], 480); boot(b, 30, -190, "fischer", [0.5, 0.1, 0.06], 1.2); boot(b, 60, -250, "fischer", [0.1, 0.3, 0.45], 1.2);
    },
  },
  Damaskus: {
    bild: "Umayyaden-Moschee",
    grund: "platz",
    pflaster: [0.48, 0.46, 0.4],
    baum: "palme",
    baue(b) {
      const k = strahler(0.44, 0.38, 0.28); b.bei(42, -170, () => { for (const s of [-1, 1]) { b.quader(52, 19, 34, s * 40, 0, 0, k); b.bogenwand(52, 14, 1, s * 40, 0, 17.6, k, 8, 4.4, 8); b.dach(52, 7, 34, s * 40, 19, 0, schiefer, true); } b.quader(30, 32, 44, 0, 0, 0, k); b.dach(31, 9, 45, 0, 32, 0, schiefer); b.quader(16, 22, 1, 0, 0, 22.4, strahler(0.36, 0.3, 0.06)); b.bogenwand(16, 14, 1.4, 0, 0, 22.8, k, 3, 3.6, 10); kuppel(b, 11, 0, 38, -4, 7, k, schiefer, 0.9); for (const [x, z, h] of [[-70, -8, 60], [70, -8, 66], [18, -30, 72]]) { b.quader(8, h * 0.65, 8, x, 0, z, k); b.zylinder(3, 2.6, h * 0.25, x, h * 0.65, z, k, 8); b.zylinder(4, 4, 1.2, x, h * 0.65, z, k, 8); b.zylinder(2.8, 0.1, h * 0.12, x, h * 0.9, z, schiefer, 8); } });
      b.bei(6, -110, () => { for (let i = 0; i < 8; i++) b.zylinder(0.4, 0.35, 5, Math.cos(i * 0.785) * 4, 0, Math.sin(i * 0.785) * 4, marmor, 8); b.zylinder(5, 5, 4.4, 0, 5, 0, strahler(0.2, 0.3, 0.12), 8); kuppel(b, 4.8, 0, 9.4, 0, 0.2, k, schiefer, 0.8); }); b.stadt("sand", 160, [8, 16]); b.berg(-300, -1900, 1600, 420, 400, (r) => Math.max(0, 1 - r) ** 0.8, () => kahl);
    },
  },
  Amman: {
    bild: "Römisches Theater und Herkulestempel",
    grund: "land",
    boden: "trocken",
    baum: null,
    baue(b) {
      const k = strahler(0.46, 0.36, 0.23); b.bei(40, -175, () => { for (let i = 0; i < 17; i++) b.flaeche(24, 1, (u, v) => { const w = u * Math.PI; const r = 18 + i * 2.4 + v * 2.4; return [Math.cos(w) * r, i * 1.9 + 1.9, -Math.sin(w) * r + 10]; }, k); for (let i = 0; i < 17; i++) b.flaeche(24, 1, (u, v) => { const w = u * Math.PI; const r = 18 + i * 2.4; return [Math.cos(w) * r, i * 1.9 + v * 1.9, -Math.sin(w) * r + 10]; }, strahler(0.33, 0.25, 0.16)); for (const q of [-1, 1]) platte(b, [[q * 18, 0], [q * 59, 0], [q * 59, 33.5], [q * 18, 2]], 2, 0, 0, 11, k); saeulen(b, 7, -32, 32, 0, 16, 9, 0.8, k); b.quader(68, 1.4, 2.6, 0, 9, 16, k); }, { mass: 1.05 });
      b.hangstadt("sand", 210, [10, 19], { x: 190, z: -520, rx: 440, rz: 240, h: 92, farbe: [0.32, 0.26, 0.17] }); b.berg(-230, -430, 260, 150, 66, huegel, () => [0.32, 0.26, 0.17]); b.bei(-190, -410, () => { for (const x of [-9, 0]) b.zylinder(2.2, 1.9, 26, x, 0, 0, k, 16); b.quader(15, 4, 5, -4.5, 26, 0, k); b.zylinder(2.2, 2, 11, 12, 0, 0, k, 16); }, { y: 63, mass: 1.35 }); b.bei(-60, -900, () => { b.balken([0, 0, 0], [0, 126, 0], 0.9, stahl); platte(b, [[0, 96], [40, 98], [40, 124], [0, 124]], 0.4, 0, 0, 0, strahler(0.1, 0.2, 0.12)); }, { y: 40 });
    },
  },
  Petra: {
    bild: "Schatzhaus in der Felsenstadt",
    grund: "land",
    boden: "roterde",
    baum: null,
    baue(b) {
      const wand = (y: number): Farbe => { const s = Math.sin(y * 0.55) + Math.sin(y * 0.23); return s > 0.8 ? [0.46, 0.22, 0.13] : s < -0.8 ? [0.3, 0.11, 0.07] : [0.4, 0.165, 0.095]; }; const f = strahler(0.5, 0.24, 0.14);
      b.bei(34, -110, () => { b.quader(34, 46, 3, 0, 0, -2, f); saeulen(b, 6, -13, 13, 0, 4.4, 17, 1.25, f); b.quader(31, 2.4, 7, 0, 17, 2, f); platte(b, [[-11, 0], [11, 0], [0, 5]], 5, 0, 19.4, 3, f); for (const s of [-1, 1]) { for (const x of [7.4, 13]) b.zylinder(1, 0.9, 11, s * x, 24, 3, f, 14); b.quader(8, 2, 5, s * 10.4, 35, 2, f); platte(b, [[-4.4, 0], [4.4, 0], [s * 4.4, 5]], 4, s * 10.4, 37, 2, f); } b.zylinder(4, 4, 11, 0, 24, 2, f, 18); b.zylinder(4.8, 0.6, 5.6, 0, 35, 2, f, 18); b.profil([[0.6, 0], [1.6, 1.4], [1.2, 2.6], [0.6, 3.2], [0, 3.4]], 0, 40.4, 2, f, 12); b.quader(5, 12, 1, 0, 0, 0.4, dunkel); }, { mass: 1.05 });
      for (const [x, z, r, h] of [[34, -152, 42, 118], [-34, -128, 34, 128], [98, -124, 34, 122], [-84, -100, 40, 104], [146, -92, 40, 108], [-130, -60, 42, 96], [190, -50, 46, 100]]) b.berg(x, z, r, r * 0.9, h, (t) => Math.max(0, 1 - t ** 7) ** 0.7, (y) => wand(y));
      for (const [x, z] of [[14, -70], [19, -73]]) b.bei(x, z, () => { const kamel = matt(0.34, 0.22, 0.12); b.kugel(1.1, 0, 2.3, 0, kamel, 0.75); b.kugel(0.7, 0, 3.1, 0, kamel, 0.9); for (const [px, pz] of [[-0.7, 0.3], [-0.7, -0.3], [0.7, 0.3], [0.7, -0.3]]) b.zylinder(0.13, 0.13, 1.9, px, 0, pz, kamel, 6); kurve(b, (t) => [1 + t * 1.2, 2.3 + t * t * 1.7, 0], 5, 0.18, kamel); b.kugel(0.3, 2.5, 4, 0, kamel, 0.7); });
    },
  },
  Bagdad: {
    bild: "Denkmal der Märtyrer, die geteilte Kuppel",
    grund: "platz",
    pflaster: [0.36, 0.33, 0.28],
    baum: "palme",
    baue(b) {
      const k = strahler(0.04, 0.26, 0.34); b.bei(46, -165, () => { for (const [s, x, z] of [[1, 5, 6], [-1, -5, -6]]) b.teil(x, 0, z, () => { b.flaeche(24, 24, (u, v) => { const w = u * Math.PI * (s > 0 ? 1 : -1) + (s > 0 ? -1.57 : -1.57); const r = v < 0.16 ? 21 + v * 25 : 25 * Math.max(0, Math.cos(((v - 0.16) / 0.84) * 1.5708)) ** 0.62; return [Math.cos(w) * r, v * 46, Math.sin(w) * r]; }, k); b.flaeche(1, 24, (u, v) => { const r = v < 0.16 ? 21 + v * 25 : 25 * Math.max(0, Math.cos(((v - 0.16) / 0.84) * 1.5708)) ** 0.62; return [0, v * 46, (u - 0.5) * 2 * r * (s > 0 ? -1 : 1)]; }, strahler(0.5, 0.44, 0.33)); }); b.zylinder(56, 56, 1.4, 0, 0, 0, marmor, 48); b.balken([0, 1, 0], [0, 15, 0], 0.4, stahl); }, { dreh: 1.05 });
      for (let i = 0; i < 9; i++) palme(b, -110 + i * 14, 4, -200 - (i % 3) * 15, 15); b.stadt("sand", 150, [9, 22]); b.bei(-90, -430, () => funkturm(b, 200, 8, { y: 0.62, r: 17, form: "scheibe" }));
    },
  },
  Teheran: {
    bild: "Azadi-Turm vor dem Elburs",
    grund: "platz",
    pflaster: [0.34, 0.33, 0.32],
    baum: null,
    berge: 0.45,
    baue(b) {
      b.bei(42, -145, () => { const m = strahler(0.5, 0.47, 0.4); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.flaeche(10, 16, (u, v) => { const breit = 26 - 15.5 * Math.sin(Math.min(1, v * 1.5) * 1.5708); const x = sx * (breit - u * (breit - 8.4 * Math.min(1, v * 2)) * (v < 0.55 ? 0.55 : 1)); return [sz > 0 ? x : -x, v * 45, sz * (15 - 7.5 * Math.min(1, v * 1.4) ** 0.7)]; }, m); b.quader(20, 17, 15, 0, 29, 0, m); for (let i = 0; i < 5; i++) { b.quader(0.7, 14, 0.5, -6 + i * 3, 31, 7.8, dunkel); b.quader(0.7, 14, 0.5, -6 + i * 3, 31, -7.8, dunkel); } for (const s of [-1, 1]) b.flaeche(12, 8, (u, v) => { const w = u * Math.PI; return [Math.cos(w) * 11 * (1 + v * 0.15), 5 + Math.max(0, Math.sin(w)) ** 0.7 * 22, s * (1 + v * 8)]; }, strahler(0.1, 0.3, 0.36)); b.quader(22, 3, 17, 0, 45, 0, m); for (let i = 0; i < 6; i++) b.quader(2.4, 2, 17, -9.5 + i * 3.8, 48, 0, m); }, { mass: 1.1 });
      gipfel(b, [[-900, -2800, 1100, 800], [200, -3000, 1300, 1050], [1300, -2800, 1000, 850]], [0.21, 0.19, 0.18], 500); b.bei(-70, -520, () => funkturm(b, 300, 10, { y: 0.72, r: 22, form: "kelch" })); b.stadt("hell", 160, [16, 40]);
    },
  },
  Isfahan: {
    bild: "Imam-Moschee am Naqsch-e Dschahan",
    grund: "land",
    boden: "saftig",
    baum: null,
    baue(b) {
      const z = strahler(0.42, 0.3, 0.17); const blau = strahler(0.04, 0.2, 0.38); b.bei(42, -200, () => { b.quader(26, 32, 9, 0, 0, 10, blau); b.bogenwand(20, 28, 2, 0, 0, 15.4, tuerkis, 1, 14, 24); b.quader(14, 22, 0.6, 0, 0, 14.6, dunkel); for (const x of [-12, 12]) minarett(b, x, 10, 52, tuerkis); b.quader(46, 20, 40, 16, 0, -26, blau); b.profil([[15, 0], [17.4, 5], [17, 11], [12, 20], [5, 27], [0, 31]], 16, 28, -26, tuerkis, 40); b.zylinder(15, 15, 9, 16, 20, -26, blau, 36); for (const x of [0, 32]) minarett(b, x, -10, 56, tuerkis); });
      for (const s of [-1, 1]) for (let i = 0; i < 13; i++) b.bei(42 + s * (72 + i * 2.6), -190 + i * 13, () => { b.bogenwand(13, 8, 5, 0, 0, 0, z, 1, 6, 6.6); b.bogenwand(13, 7, 4, 0, 8, -0.6, z, 1, 5, 5.6); }, { dreh: s * -1.38 }); b.zeile("lehm", -40, 18, -212, [12, 15]); b.quader(34, 0.3, 74, 42, 4.1, -128, glasblau); for (let i = 0; i < 7; i++) b.bei(42, -98 - i * 10, () => b.zylinder(0.15, 0.6, 5, 0, 0, 0, licht(0.4, 0.45, 0.5), 6)); b.stadt("lehm", 90, [7, 12], [[-3000, 3000, -240, 0]]); gipfel(b, [[-500, -2300, 700, 330], [500, -2500, 900, 420]], kahl);
    },
  },
  Riad: {
    bild: "Kingdom Centre in der Wüste",
    grund: "land",
    boden: "wueste",
    baum: "palme",
    baue(b) {
      b.bei(62, -330, () => { const u: [number, number][] = [[-21, 0], [21, 0], [22, 110], [19, 170]]; const bogen = Array.from({ length: 15 }, (_, i): [number, number] => { const w = (i / 14) * Math.PI; return [Math.cos(w) * 14.5, 163 - Math.sin(w) * 48]; }); b.fuege(b.scheibe([...u, ...bogen, [-19, 170], [-22, 110]], 18), glas(0.2, 0.26, 0.3)); b.quader(38, 3, 9, 0, 165, 0, stahl); b.quader(80, 14, 50, 0, 0, 0, sandstein); });
      b.bei(-60, -430, () => { b.pyramide(40, 150, 40, 0, 0, 0, glas(0.2, 0.18, 0.15), 0.32); for (const x of [-1, 1]) for (const z of [-1, 1]) b.balken([x * 20, 0, z * 20], [x * 4, 190, z * 4], 1.8, stahl); b.kugel(9, 0, 163, 0, licht(0.8, 0.6, 0.25)); }); // Faisaliah
      b.stadt("sand", 200, [8, 20]); b.stadt("hochhaus", 12, [60, 150], [[-3000, 3000, -480, 0], [20, 130, -3000, 0]]); b.berg(500, -2300, 1700, 420, 190, (r) => (r < 0.7 ? 1 : Math.max(0, 1 - ((r - 0.7) / 0.3) ** 0.7)), () => [0.38, 0.27, 0.17]);
    },
  },
  Mekka: {
    bild: "Uhrturm Abradsch al-Bait über der Großen Moschee",
    grund: "platz",
    pflaster: [0.46, 0.45, 0.42],
    baum: null,
    baue(b) {
      const f: Farbe = [0.44, 0.38, 0.28]; b.bei(80, -430, () => { for (const [x, h] of [[-70, 96], [-46, 116], [46, 116], [70, 96]]) { b.quader(26, h, 34, x, 0, 0, { farbe: f, art: "fenster" }); b.pyramide(26, 12, 26, x, h, 0, sandstein, 0.3); } b.quader(150, 44, 50, 0, 0, 0, { farbe: f, art: "fenster" }); b.quader(44, 186, 42, 0, 0, 0, { farbe: f, art: "fenster" }); b.quader(48, 44, 46, 0, 186, 0, sandstein); for (let d = 0; d < 4; d++) b.teil(0, 0, 0, () => uhr(b, 19, 0, 208, 23.4), d * 1.5708); b.pyramide(46, 24, 44, 0, 230, 0, strahler(0.1, 0.28, 0.2), 0.4); b.zylinder(8, 0.5, 46, 0, 252, 0, gold, 12); b.kugel(3, 0, 300, 0, gold); });
      b.bei(20, -170, () => { b.bogenwand(190, 13, 10, 0, 0, 0, putz, 24, 5.4, 9.6); b.bogenwand(190, 11, 8, 0, 13, -1, putz, 24, 5.2, 8.4); b.quader(192, 1.4, 12, 0, 24, 0, marmor); for (const x of [-90, -58, 26, 58, 92]) { b.quader(6, 34, 6, x, 0, 0, putz); minarett(b, x, 0, 74, putz); } b.quader(26, 34, 14, 42, 0, 1, putz); b.quader(12, 24, 0.6, 42, 0, 8.2, dunkel); for (let i = 0; i < 11; i++) kuppel(b, 4, -84 + i * 17, 25, -2, 0.6, putz, putz); }); b.berg(-300, -1300, 700, 300, 280, (r) => Math.max(0, 1 - r) ** 0.8, () => [0.19, 0.15, 0.12]); b.berg(520, -1200, 600, 300, 240, (r) => Math.max(0, 1 - r) ** 0.8, () => [0.19, 0.15, 0.12]); b.stadt("hell", 80, [20, 50], [[-3000, 3000, -480, 0]]);
    },
  },
  Dschidda: {
    bild: "König-Fahd-Fontäne und schwimmende Moschee",
    grund: "meer",
    boden: "strand",
    wasser: "tuerkis",
    baum: "palme",
    baue(b) {
      b.bei(150, -640, () => { const w = licht(0.5, 0.54, 0.6); for (let i = 0; i < 9; i++) { const a = i * 0.698; kurve(b, (t) => [Math.cos(a) * t * t * 18 + t * t * 22, 260 * Math.sin(t * 1.7), Math.sin(a) * t * t * 18], 12, 2.4 + (i % 3), w); } b.profil([[7, 0], [9, 5], [5, 13], [0, 14]], 0, 0, 0, sandstein, 16); }, { y: 0 });
      insel(b, 40, -380, 74, 34, 3, [0.4, 0.36, 0.28]); b.bei(40, -380, () => { for (let i = 0; i < 12; i++) b.zylinder(0.8, 0.8, 8, -27 + i * 5, -5, 16, putz, 8); moschee(b, 44, 13, 11, weiss, tuerkis, [[26, 8, 58]], { neben: 4 }); }, { y: 4 }); insel(b, 260, -900, 900, 160, 4, [0.4, 0.33, 0.22]); b.viertel("sand", 60, [16, 50], [-420, 900, -960, -800], 4, 1.4); b.viertel("hochhaus", 9, [90, 220], [200, 800, -960, -860], 4);
    },
  },
  Sanaa: {
    bild: "Turmhäuser aus Lehm mit weißen Mustern",
    grund: "land",
    boden: "roterde",
    baum: null,
    baue(b) {
      const wand: Farbe = [0.32, 0.18, 0.1]; const zier = strahler(0.5, 0.48, 0.43); const turm = (x: number, z: number, w: number, h: number) => b.bei(x, z, () => { b.quader(w, h, w, 0, 0, 0, strahler(...wand)); b.quader(w * 1.01, h * 0.22, w * 1.01, 0, 0, 0, dunkelstein); for (let y = h * 0.27; y < h - 3; y += 6.4) { b.quader(w * 1.03, 0.5, w * 1.03, 0, y, 0, zier); for (let i = 0; i < 3; i++) for (const d of [0, 1]) b.teil(0, y, 0, () => { const px = (i - 1) * w * 0.3; b.quader(1.9, 3, 0.4, px, 1.2, w * 0.5, zier); b.quader(1.2, 2.3, 0.6, px, 1.5, w * 0.5, matt(0.05, 0.05, 0.06)); b.fuege(b.scheibe([[-0.95, 0], [0.95, 0], [0.6, 1], [0, 1.3], [-0.6, 1]], 0.4).translate(px, 4.2, w * 0.5), i === 1 ? licht(0.5, 0.25, 0.12) : zier); }, d * 1.5708); } for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.quader(w * 0.09, 1.6, w * 0.09, (i - 2.5) * w * 0.18, h, s * w * 0.46, zier); }, { dreh: (b.zufall() - 0.5) * 0.3 });
      for (const [x, z, w, h] of [[22, -108, 14, 34], [42, -118, 16, 44], [63, -110, 14, 38], [84, -122, 17, 47], [-16, -128, 15, 36], [-38, -118, 14, 31], [6, -150, 15, 46], [30, -160, 16, 52], [105, -140, 15, 38], [-62, -140, 16, 40], [58, -165, 15, 50]]) turm(x, z, w, h); b.stadt("lehm", 150, [14, 34], [[-3000, 3000, -200, 0]]); b.bei(-8, -190, () => minarett(b, 0, 0, 64, putz)); gipfel(b, [[-700, -2100, 800, 560], [400, -2300, 1000, 680], [1300, -2000, 700, 500]], [0.25, 0.17, 0.12]);
    },
  },
  Maskat: {
    bild: "Große Sultan-Qabus-Moschee",
    grund: "platz",
    pflaster: [0.5, 0.45, 0.36],
    baum: "palme",
    baue(b) {
      const s = strahler(0.48, 0.41, 0.31); b.bei(44, -190, () => { b.quader(60, 22, 52, 0, 0, 0, s); b.bogenwand(60, 20, 2, 0, 0, 27, s, 7, 5.4, 14); b.quader(28, 9, 28, 0, 22, 0, s); b.zylinder(13, 13, 5, 0, 31, 0, s, 32); b.profil(Array.from({ length: 11 }, (_, i): [number, number] => [13.6 * Math.cos(i * 0.157) * (1 + 0.1 * Math.sin(i * 0.5)), 19 * Math.sin(i * 0.157)]), 0, 36, 0, gold, 32); b.zylinder(0.4, 0.1, 6, 0, 55, 0, gold, 8); b.quader(6.4, 66, 6.4, -44, 0, 24, s); b.quader(5, 14, 5, -44, 66, 24, s); kuppel(b, 2.4, -44, 80, 24, 2, s, gold); for (const [x, z] of [[44, 24], [44, -30], [-44, -30]]) { b.quader(4.6, 40, 4.6, x, 0, z, s); kuppel(b, 2.2, x, 40, z, 2, s, gold); } b.bogenwand(96, 9, 4, 0, 0, 40, s, 15, 4, 6.6); }); gipfel(b, [[-320, -1050, 420, 230], [80, -1200, 480, 300], [520, -1050, 420, 250], [900, -1300, 500, 320]], [0.2, 0.15, 0.12]); b.stadt("weiss", 110, [7, 14], [[-3000, 3000, -260, 0]]);
    },
  },
  "Abu Dhabi": {
    bild: "Scheich-Zayid-Moschee",
    wasser: "tuerkis",
    boden: "strand",
    baum: "palme",
    baue(b) {
      const w = strahler(0.5, 0.5, 0.5); b.bei(120, -500, () => { b.quader(230, 7, 110, 0, -3, 0, marmor); b.bogenwand(210, 15, 8, 0, 4, 46, w, 27, 5, 11); b.quader(120, 24, 60, 0, 4, -6, w); for (const [x, z, r, y] of [[0, -6, 19, 28], [-38, -6, 13, 28], [38, -6, 13, 28]]) kuppel(b, r, x, y, z, r * 0.5, w, w, 1.15); for (let i = 0; i < 17; i++) kuppel(b, 4.4, -96 + i * 12, 19, 46, 1.4, w, w, 1.1); for (let i = 0; i < 6; i++) kuppel(b, 7, -50 + i * 20, 28, 20, 2, w, w, 1.1); for (const [x, z] of [[-104, 46], [104, 46], [-104, -40], [104, -40]]) { b.quader(9, 40, 9, x, 4, z, w); b.zylinder(5, 4, 28, x, 44, z, w, 8); b.zylinder(3.4, 3, 18, x, 72, z, w, 16); b.kugel(3, x, 92, z, gold, 1.2); } }); b.stadt("sand", 50, [10, 24], [[-60, 300, -640, -400]]); b.bei(-250, -900, () => { for (const [x, h] of [[0, 260], [50, 300], [95, 230]]) b.teil(x, 0, 0, () => drehturm(b, h, 20, (v) => [22 * (1 - v * v * 0.35), 0], glasblau, 1)); });
    },
  },
  Doha: {
    bild: "Museum für Islamische Kunst und West Bay",
    grund: "meer",
    boden: "strand",
    wasser: "blau",
    baum: "palme",
    baue(b) {
      const s = strahler(0.5, 0.45, 0.36); insel(b, 60, -330, 92, 42, 3, [0.42, 0.36, 0.26]); b.bei(60, -330, () => { for (const [w, y, h, d] of [[62, 0, 14, 0], [48, 14, 9, 0.785], [36, 23, 8, 0], [25, 31, 8, 0.785], [15, 39, 9, 0]]) b.teil(0, y, 0, () => b.quader(w, h, w * 0.8, 0, 0, 0, s), d); b.quader(9, 3, 0.6, 0, 43, 6.2, dunkel); b.bogenwand(40, 9, 6, -46, 0, 8, s, 5, 5, 7); }, { y: 3 }); insel(b, 300, -1050, 620, 160, 4, [0.4, 0.34, 0.24]); const form: [number, number, number][] = [[60, 200, 0], [110, 260, 1], [150, 300, 2], [205, 230, 3], [250, 280, 0], [300, 238, 4], [350, 300, 1], [405, 220, 3], [450, 260, 2], [505, 190, 0]];
      for (const [x, h, art] of form) b.bei(x, -1000, () => { if (art === 0) b.pyramide(34, h, 34, 0, 0, 0, glasblau, 0.7); else if (art === 1) b.profil([[20, 0], [21, h * 0.5], [17, h * 0.8], [7, h * 0.93], [1, h]], 0, 0, 0, glas(0.3, 0.32, 0.33), 28); else if (art === 2) drehturm(b, h, 6, (v) => [22 - v * 8, v * 1.6], glasblau); else if (art === 3) { b.quader(36, h, 26, 0, 0, 0, glas(0.12, 0.2, 0.24)); b.pyramide(36, 26, 26, 0, h, 0, glas(0.12, 0.2, 0.24)); } else b.profil([[20, 0], [13, h * 0.5], [20, h]], 0, 0, 0, glas(0.2, 0.24, 0.28), 24); }, { y: 4 }); boot(b, -10, -190, "dau", [0.5, 0.46, 0.38], 1.9); boot(b, 130, -240, "dau", [0.5, 0.46, 0.38], 1.7);
    },
  },
  Manama: {
    bild: "World Trade Center mit Windrädern",
    wasser: "tuerkis",
    boden: "strand",
    baum: "palme",
    baue(b) {
      b.bei(140, -500, () => { for (const s of [-1, 1]) b.flaeche(14, 24, (u, v) => { const w = u * 6.283; const r = 1 - v ** 1.5 * 0.86; return [s * 44 + Math.cos(w) * 15 * r + s * v * 8, v * 240 * (1 - 0.06 * Math.sin(w)), -Math.sin(w) * 34 * r]; }, glas(0.14, 0.24, 0.3)); for (const y of [62, 104, 146]) { b.quader(74, 2.6, 5, 0, y, 0, weiss); b.kugel(2.4, 0, y + 1, 5, weiss); for (let i = 0; i < 3; i++) { const w = i * 2.094 + y; b.balken([0, y + 1, 6], [Math.cos(w) * 15, y + 1 + Math.sin(w) * 15, 6], 0.8, weiss, 6); } } b.quader(150, 18, 60, 0, 0, -10, sandstein); });
      for (const x of [-60, -14]) b.bei(x, -620, () => { b.quader(34, 190, 30, 0, 0, 0, glasblau); b.pyramide(34, 24, 30, 0, 190, 0, glasblau, 0.1); }); b.stadt("hochhaus", 26, [40, 130], [[50, 240, -640, -400]]); b.stadt("sand", 90, [9, 20], [[60, 230, -600, -400]]); for (const [x, z] of [[20, -190], [-60, -270], [150, -300]]) boot(b, x, z, "dau", [0.5, 0.48, 0.42], 1.5);
    },
  },
  "Kuwait-Stadt": {
    bild: "Kuwait Towers am Golf",
    grund: "meer",
    boden: "strand",
    wasser: "blau",
    baum: "palme",
    baue(b) {
      insel(b, 160, -500, 260, 60, 3, [0.4, 0.33, 0.22]); const kugel = (r: number, y: number) => { b.kugel(r, 0, y, 0, strahler(0.05, 0.25, 0.33)); for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; b.zylinder(r * Math.cos(a) * 1.015, r * Math.cos(a) * 1.015, 0.7, 0, y + r * Math.sin(a), 0, strahler(0.3, 0.4, 0.42), 32); } }; b.bei(130, -490, () => { b.profil([[9, 0], [6, 50], [4, 110], [1.6, 160], [0.2, 187]], 0, 0, 0, weiss, 20); kugel(16, 78); kugel(10, 122); }, { y: 3 }); b.bei(178, -520, () => { b.profil([[8, 0], [5, 60], [2, 120], [0.2, 147]], 0, 0, 0, weiss, 20); kugel(15, 86); }, { y: 3 }); b.bei(214, -480, () => b.profil([[4, 0], [2.6, 60], [0.2, 113]], 0, 0, 0, weiss, 16), { y: 3 });
      insel(b, -420, -900, 500, 160, 3, [0.4, 0.33, 0.22]); b.viertel("sand", 40, [14, 40], [-800, -60, -960, -820], 3, 1.3); b.bei(-260, -950, () => { drehturm(b, 300, 20, (v) => [26 * (1 - v * 0.55), v * 1.2], glas(0.2, 0.22, 0.24), 0.6); }, { y: 3 }); boot(b, 10, -230, "dau", [0.5, 0.47, 0.4], 1.8);
    },
  },
  Kabul: {
    bild: "Bala-Hissar-Festung unter dem Hindukusch",
    grund: "land",
    boden: "steppe",
    baum: null,
    baue(b) {
      gipfel(b, [[-900, -2900, 1000, 760], [0, -3100, 1300, 980], [1100, -2900, 1100, 840]], [0.2, 0.17, 0.15], 460); b.hangstadt("lehm", 210, [6, 10], { x: 150, z: -480, rx: 420, rz: 230, h: 120, farbe: [0.29, 0.22, 0.14] }); b.hangstadt("lehm", 100, [6, 10], { x: -330, z: -560, rx: 300, rz: 220, h: 90, farbe: [0.29, 0.22, 0.14] }); kurveMauer(b); b.bei(38, -200, () => { b.quader(22, 12, 22, 0, 0, 0, lehm); kuppel(b, 9, 0, 12, 0, 6, lehm, strahler(0.06, 0.24, 0.42), 1); for (const x of [-15, 15]) minarett(b, x, 8, 38, lehm); }, { mass: 1.15 }); for (let i = 0; i < 5; i++) b.bei(-40 + i * 34, 0 - 235, () => b.quader(20, 9, 13, 0, 0, 0, fenster(0.36, 0.28, 0.19))); for (const [x, y, z, f] of [[60, 74, -190, 0], [10, 92, -230, 1], [-34, 66, -200, 2], [104, 96, -260, 1]]) b.teil(x, y, z, () => { platte(b, [[0, -2.4], [2, 0], [0, 2.4], [-2, 0]], 0.1, 0, 0, 0, matt(...([[0.5, 0.08, 0.05], [0.5, 0.38, 0.05], [0.05, 0.25, 0.45]] as Farbe[])[f])); kurve(b, (t) => [-t * 5, -2.4 - t * 6, 0], 5, 0.1, matt(0.4, 0.1, 0.1), 3); }, 0.4); // Drachen über der Stadt
    },
  },
  Astana: {
    bild: "Bajterek-Turm",
    grund: "platz",
    pflaster: [0.3, 0.3, 0.31],
    baum: "nadel",
    baue(b) {
      b.bei(40, -200, () => { b.zylinder(5, 4, 66, 0, 0, 0, weiss, 16); for (let i = 0; i < 22; i++) { const w = i * 0.2856; kurve(b, (t) => { const r = 5.4 + 20 * Math.max(0, t - 0.55) ** 1.5 * 2.6 + 9 * (1 - t) ** 3; return [Math.cos(w) * r, t * 92, Math.sin(w) * r]; }, 12, 0.55, weiss); } b.kugel(11, 0, 82, 0, glas(0.5, 0.36, 0.05)); for (const y of [16, 34, 52]) b.zylinder(6.4, 6.4, 0.6, 0, y, 0, weiss, 24); }); for (const s of [-1, 1]) b.bei(38 + s * 74, -330, () => { b.zylinder(14, 9, 60, 0, 0, 0, glas(0.45, 0.32, 0.06), 24); b.zylinder(9, 8, 6, 0, 60, 0, stahl, 24); }); // Goldene Türme
      b.bei(40, -480, () => { palast(b, 110, 26, 40, [0.5, 0.5, 0.48], null, { mitte: 0.24, saeulenzahl: 8 }); kuppel(b, 15, 0, 32, 0, 9, weiss, strahler(0.05, 0.25, 0.42), 1); b.zylinder(0.8, 0.1, 22, 0, 54, 0, gold, 8); }); b.bei(-130, -520, () => { b.zylinder(70, 8, 90, 0, 0, 0, glas(0.36, 0.38, 0.4), 32); b.balken([0, 80, 0], [16, 150, 0], 2, weiss, 8); }); b.stadt("hochhaus", 36, [50, 170], [[-220, 170, -620, 0]]);
    },
  },
  Almaty: {
    bild: "Himmelfahrtskathedrale vor dem Tian Shan",
    grund: "land",
    baum: "nadel",
    boden: "saftig",
    baue(b) {
      gipfel(b, [[-1000, -2500, 1000, 860], [0, -2700, 1200, 1150], [1000, -2500, 1000, 930], [420, -2300, 700, 760]], [0.17, 0.18, 0.2], 420); const gelb = strahler(0.5, 0.36, 0.13); b.bei(42, -150, () => { b.quader(24, 17, 44, 0, 0, 0, gelb); b.quader(38, 15, 18, 0, 0, -4, gelb); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.quader(0.5, 9, 2.4, s * 12.1, 4, -18 + i * 7, weiss); for (const y of [6, 15]) b.quader(24.8, 0.8, 44.8, 0, y, 0, weiss); const dach = { farbe: (y: number): Farbe => (Math.floor(y * 0.7) % 2 ? [0.06, 0.28, 0.2] : [0.5, 0.47, 0.38]), art: "strahler" as const }; for (const [x, z, r, y] of [[0, -4, 6, 17], [-14, -4, 3.4, 15], [14, -4, 3.4, 15], [-9, 12, 3, 17], [9, 12, 3, 17]]) { b.zylinder(r, r, r * 1.3, x, y, z, gelb, 8); b.profil([[r * 1.1, 0], [r * 0.9, r * 0.8], [r * 0.4, r * 1.7], [0, r * 2.2]], x, y + r * 1.3, z, dach, 8); b.kugel(r * 0.22, x, y + r * 3.6, z, gold); } b.quader(9, 32, 9, 0, 0, 23, gelb); for (const y of [9, 19]) b.quader(3, 6, 9.6, 0, y, 23, dunkel); b.quader(4, 6, 9.6, 0, 0, 23, holz); b.zylinder(5.4, 0.3, 15, 0, 32, 23, dach, 8); b.kugel(1, 0, 48, 23, gold); }, { mass: 1.2, dreh: -0.3 }); b.stadt("hell", 130, [12, 30], [[-3000, 3000, -230, 0]]); b.bei(-120, -900, () => funkturm(b, 370, 10, { y: 0.7, r: 15, form: "kelch" }), { y: 100 }); b.berg(-120, -900, 330, 200, 110, huegel, () => [0.05, 0.09, 0.035]);
    },
  },
  Taschkent: {
    bild: "Hazrati-Imam-Komplex",
    grund: "platz",
    pflaster: [0.4, 0.31, 0.2],
    baum: "laub",
    baue(b) {
      const z = strahler(0.44, 0.31, 0.18); b.bei(40, -165, () => { b.quader(76, 14, 34, 0, 0, 0, z); b.bogenwand(76, 12, 5, 0, 0, 19, z, 13, 4.2, 8.6); b.quader(24, 24, 8, 0, 0, 18, z); b.bogenwand(20, 22, 1, 0, 0, 22.4, tuerkis, 1, 13, 18); b.quader(13, 16, 0.5, 0, 0, 22.2, dunkel); for (const x of [-22, 22]) kuppel(b, 9.4, x, 14, 0, 6, tuerkis, tuerkis, 1.05); for (const x of [-46, 46]) { b.zylinder(4.4, 2.6, 54, x, 0, 20, z, 24); for (const y of [12, 26, 40]) b.zylinder(4, 3.6, 1.6, x, y, 20, tuerkis, 24); b.zylinder(3.6, 3.6, 3, x, 53, 20, z, 16); kuppel(b, 2.2, x, 56, 20, 0.4, z, tuerkis); } }); b.stadt("hell", 130, [12, 34]); b.bei(-90, -520, () => { funkturm(b, 260, 6, { y: 0.4, r: 12, form: "scheibe" }, stahl); for (let i = 0; i < 3; i++) b.balken([Math.cos(i * 2.094) * 40, 0, Math.sin(i * 2.094) * 40], [0, 95, 0], 2.4, stahl); }); gipfel(b, [[700, -3300, 1500, 560], [-900, -3300, 1300, 460]], [0.18, 0.18, 0.19], 330);
    },
  },
  Samarkand: {
    bild: "Drei Medresen am Registan",
    grund: "platz",
    pflaster: [0.48, 0.4, 0.28],
    baum: null,
    baue(b) {
      const z = strahler(0.44, 0.32, 0.18); const blau = strahler(0.05, 0.18, 0.4); const medrese = (kuppeln: number, d: number) => { b.quader(50, 15, 26, 0, 0, 0, z); b.bogenwand(50, 14, 2, 0, 0, 14, blau, 9, 4, 9); b.quader(25, 29, 9, 0, 0, 12, blau); b.bogenwand(22, 27, 1.4, 0, 0, 17, tuerkis, 1, 14, 22); b.quader(14, 20, 0.6, 0, 0, 16.7, strahler(0.3, 0.2, 0.1)); b.quader(26, 1.6, 10, 0, 28, 12, z); for (const x of [-28, 28]) { b.zylinder(3.4, 2.4, 33, x, 0, 13, z, 18); for (const y of [6, 14, 22]) b.zylinder(3.3 - y * 0.03, 3.2 - y * 0.03, 4, x, y, 13, blau, 18); b.zylinder(2.4, 4, 3, x, 33, 13, tuerkis, 18); } for (const x of kuppeln === 1 ? [-18] : [-17, 17]) { b.zylinder(6, 6, 6, x, 15, -2, blau, 24); b.profil([[6.4, 0], [7.2, 2.4], [6.4, 6], [3.4, 10], [0, 12.4]], x, 21, -2, d ? tuerkis : gold, 28); } }; b.bei(42, -215, () => medrese(1, 0)); b.bei(-32, -160, () => medrese(1, 1), { dreh: 1.35 }); b.bei(118, -160, () => medrese(2, 1), { dreh: -1.35 }); b.stadt("lehm", 90, [7, 12], [[-3000, 3000, -250, 0]]); gipfel(b, [[-500, -3000, 1200, 360], [700, -3000, 1300, 420]], kahl);
    },
  },
  Aschgabat: {
    bild: "Unabhängigkeitsdenkmal in der weißen Marmorstadt",
    grund: "platz",
    pflaster: [0.5, 0.5, 0.49],
    baum: "nadel",
    baue(b) {
      b.bei(42, -200, () => { b.zylinder(26, 26, 3, 0, 0, 0, marmor, 40); for (let i = 0; i < 8; i++) { const w = i * 0.785; b.teil(Math.cos(w) * 20, 3, Math.sin(w) * 20, () => { b.quader(3, 2, 3, 0, 0, 0, marmor); b.teil(0, 2, 0, () => statue(b, 6, gold)); }); } b.zylinder(17, 12, 9, 0, 3, 0, marmor, 5); b.zylinder(5.4, 3.6, 78, 0, 12, 0, weiss, 16); for (const y of [24, 44, 64]) b.zylinder(5.6, 5.6, 1.2, 0, y, 0, gold, 16); b.zylinder(6.4, 5, 5, 0, 88, 0, gold, 16); b.zylinder(1.6, 0.1, 22, 0, 93, 0, gold, 10); }); for (const [x, z, w] of [[-60, -270, 80], [140, -280, 90]]) b.bei(x, z, () => { palast(b, w, 26, 26, [0.5, 0.5, 0.49], null, { mitte: 0.3, saeulenzahl: 8 }); kuppel(b, 9, 0, 32, 0, 5, weiss, gold); }); for (let i = 0; i < 16; i++) b.bei(-260 + i * 40, -400, () => { b.quader(28, 48, 20, 0, 0, 0, fenster(0.5, 0.5, 0.49)); b.pyramide(30, 6, 22, 0, 48, 0, strahler(0.06, 0.3, 0.2), 0.7); }); b.bei(-34, -110, () => { for (let i = 0; i < 5; i++) b.zylinder(9 - i * 1.7, 9 - i * 1.7, 0.7, 0, i * 0.7, 0, marmor, 24); b.zylinder(0.15, 0.7, 11, 0, 3, 0, licht(0.45, 0.5, 0.55), 8); }); b.berg(300, -2200, 2300, 420, 380, (r) => Math.max(0, 1 - r) ** 0.7, () => [0.27, 0.21, 0.15]);
    },
  },
  Bischkek: {
    bild: "Manas-Denkmal am Ala-Too-Platz",
    grund: "platz",
    pflaster: [0.27, 0.26, 0.26],
    baum: "birke",
    baue(b) {
      gipfel(b, [[-1200, -3000, 1100, 780], [-200, -3200, 1200, 980], [800, -3000, 1100, 840], [1800, -3100, 1000, 760]], [0.18, 0.18, 0.2], 380); b.bei(24, -92, () => { b.quader(9, 9, 6, 0, 0, 0, strahler(0.33, 0.17, 0.13)); b.teil(0, 9, 0, () => reiter(b, 11, strahler(0.13, 0.15, 0.12)), 0.35); }, { mass: 1.2 }); b.bei(52, -190, () => { b.quader(74, 20, 44, 0, 4, 0, weiss); for (let i = 0; i < 13; i++) for (const s of [-1, 1]) b.quader(1.6, 20, 4, -36 + i * 6, 4, s * 23, weiss); b.quader(80, 4, 52, 0, 24, 0, weiss); b.quader(76, 4, 46, 0, 0, 0, dunkelstein); b.quader(66, 14, 45, 0, 6, 0, glasblau); }); b.bei(-22, -120, () => { b.balken([0, 0, 0], [0, 44, 0], 0.4, stahl); platte(b, [[0, 33], [13, 34], [13, 42], [0, 42]], 0.1, 0, 0, 0, rot); b.fuege(b.scheibe(Array.from({ length: 16 }, (_, i): [number, number] => [Math.cos(i * 0.3927) * 2, Math.sin(i * 0.3927) * 2]), 0.3).translate(6.5, 38, 0), gold); }); b.stadt("hell", 130, [12, 28]);
    },
  },
  Duschanbe: {
    bild: "Somoni-Denkmal mit goldenem Bogen",
    grund: "platz",
    pflaster: [0.36, 0.28, 0.25],
    baum: "laub",
    baue(b) {
      gipfel(b, [[-900, -2500, 1000, 640], [200, -2700, 1200, 800], [1200, -2500, 900, 620]], [0.24, 0.2, 0.17], 460); b.bei(36, -120, () => { for (let i = 0; i < 6; i++) b.quader(40 - i * 4, 0.8, 22 - i * 2, 0, i * 0.8, 0, marmor); b.teil(0, 4.8, 0, () => { b.flaeche(24, 6, (u, v) => { const w = u * Math.PI; const r = 9.5 + v * 4.5; return [Math.cos(w) * r, 9 + Math.sin(w) * r * 1.5, 0]; }, strahler(0.5, 0.36, 0.1)); for (const x of [-11.7, 11.7]) b.quader(4.5, 9, 3, x, 0, 0, strahler(0.5, 0.36, 0.1)); b.quader(6, 4, 5, 0, 0, 2, strahler(0.3, 0.16, 0.12)); b.teil(0, 4, 2, () => statue(b, 13, strahler(0.17, 0.14, 0.1), "arm")); b.profil([[2, 0], [1.6, 2], [0, 3]], 0, 30.6, 0, gold, 8); }); }, { mass: 1.3 }); b.bei(-60, -330, () => { b.balken([0, 0, 0], [0, 165, 0], 1, stahl); platte(b, [[0, 135], [44, 137], [44, 162], [0, 162]], 0.3, 0, 0, 0, rot); }); b.bei(100, -260, () => { palast(b, 90, 24, 28, [0.5, 0.48, 0.43], null, { saeulenzahl: 8 }); kuppel(b, 10, 0, 30, 0, 5, weiss, gold); }); b.stadt("ziegeldach", 130, [10, 24]);
    },
  },
};

/** Alte Stadtmauer von Kabul, die den Berg hinaufläuft. */
function kurveMauer(b: Parameters<typeof mauer>[0]) {
  const hoehe = (x: number) => 4 + 120 * huegel(Math.hypot((x - 150) / 420, 0.12));
  for (let i = 0; i < 9; i++) {
    const [x0, x1] = [-170 + i * 36, -134 + i * 36];
    b.bei(0, 0, () => mauer(b, [x0, -452], [x1, -452], 13, lehm, { y0: hoehe(x0) - 3, y1: hoehe(x1) - 3 }), { y: 0 });
  }
  b.bei(150, -470, () => { for (const x of [-34, 0, 34]) wehrturm(b, x, 0, 10, 26, lehm); mauer(b, [-34, 0], [34, 0], 18, lehm); }, { y: 116 });
}
