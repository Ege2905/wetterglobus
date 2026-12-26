import {
  beton, dachrot, dunkelstein, fenster, glas, glasblau, gold, haengebruecke, kirche, kupfer, kuppel, licht, marmor, matt, putz, rot,
  saeulen, sandstein, schiefer, stahl, stein, strahler, ziegel, type Bau, type Farbe, type Stoff,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";
import { kachelFuer } from "./material.ts";

const gruen: Farbe = [0.045, 0.085, 0.025];
const huegel = (r: number) => (Math.cos(Math.min(1, r) * Math.PI) + 1) / 2;
const rote = (): Stoff => strahler(0.5, 0.13, 0.05);

/** Zwiebelturm der Basilius-Kathedrale. */
function zwiebel(b: Bau, x: number, z: number, schaft: number, r: number, farbe: Stoff) {
  b.zylinder(r * 0.95, r * 0.8, schaft, x, 0, z, ziegel, 8);
  b.zylinder(r * 1.05, r * 1.05, 1.4, x, schaft - 1, z, putz, 8);
  b.profil([[r * 0.7, 0], [r * 1.15, r * 0.5], [r * 1.25, r], [r * 1.05, r * 1.6], [r * 0.5, r * 2.3], [r * 0.12, r * 2.9], [0, r * 3.5]], x, schaft, z, farbe, 20);
  for (const s of [0, 1]) b.quader(s ? 0.25 : r * 0.5, s ? r * 0.9 : 0.25, 0.25, x, schaft + r * (s ? 3.4 : 3.9), z, gold);
}

/** Minarett mit Balkonen. */
function minarett(b: Bau, x: number, z: number, h: number, s: Stoff) {
  b.zylinder(2.6, 1.9, h * 0.78, x, 0, z, s, 14);
  for (const y of [0.42, 0.6, 0.77]) b.zylinder(2.4, 3.3, 1.8, x, h * y, z, s, 14);
  b.zylinder(1.9, 0.1, h * 0.22, x, h * 0.78, z, schiefer, 14);
}

/** Asiatisches Dach mit hochgezogenen Ecken. */
function pagodendach(b: Bau, breit: number, h: number, tief: number, y: number, s: Stoff) {
  for (const [dreh, w, t] of [[0, breit, tief], [Math.PI / 2, tief, breit], [Math.PI, breit, tief], [-Math.PI / 2, tief, breit]] as const)
    b.teil(0, y, 0, () => b.flaeche(14, 6, (u, v) => {
      const q = u * 2 - 1;
      const eng = 1 - v * 0.72;
      return [(q * w * eng) / 2, h * v ** 1.5 + (1 - v) ** 2 * Math.abs(q) ** 4 * h * 0.35, (t * (1 - v * 0.95)) / 2];
    }, s), dreh);
}

/** Gebogene Schale des Opernhauses. */
function schale(b: Bau, l: number, h: number, breit: number, s: Stoff) {
  b.flaeche(20, 20, (u, v) => {
    const a = (v - 0.5) * Math.PI;
    const grat = [l * u, h * Math.sin((u * Math.PI) / 2)];
    return [grat[0] * (1 - 0.35 * Math.abs(Math.sin(a))), grat[1] * Math.cos(a) ** 0.85, breit * u ** 0.6 * Math.sin(a)];
  }, s);
}

function eiffelturm(b: Bau, h: number, s: Stoff, unten: number) {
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

export const welt: Record<string, Bauplan> = {
  London: {
    bild: "Big Ben, Parlament und London Eye",
    baue(b) {
      const gelb = strahler(0.42, 0.32, 0.17);
      b.bei(70, -462, () => { // Elizabeth Tower
        b.quader(12, 62, 12, 0, 0, 0, gelb);
        for (const x of [-4.4, -1.5, 1.5, 4.4]) for (const d of [0, 1, 2, 3]) b.teil(0, 0, 0, () => b.quader(0.7, 50, 0.6, x, 5, 6.1, sandstein), (d * Math.PI) / 2);
        b.quader(13.6, 13, 13.6, 0, 55, 0, gelb);
        for (let d = 0; d < 4; d++) b.teil(0, 61.5, 0, () => {
          b.fuege(zifferblatt(b, 4.3, 0.3, 6.95), gold);
          b.fuege(zifferblatt(b, 3.8, 0.35, 7.05), licht(1.5, 1.35, 1.0));
          b.balken([0, 0, 7.35], [0.3, 3, 7.35], 0.16, matt(0.01, 0.01, 0.01), 4);
          b.balken([0, 0, 7.35], [-1.9, 0.7, 7.35], 0.2, matt(0.01, 0.01, 0.01), 4);
        }, (d * Math.PI) / 2);
        b.pyramide(14, 9, 14, 0, 68, 0, schiefer, 0.6);
        b.quader(8, 5, 8, 0, 77, 0, licht(0.9, 0.65, 0.25));
        b.pyramide(9.4, 14, 9.4, 0, 82, 0, schiefer);
        b.balken([0, 95, 0], [0, 99, 0], 0.3, gold);
      }, { mass: 1.45 });
      b.bei(190, -485, () => { // Westminster-Palast
        b.quader(190, 22, 30, 0, 0, 0, fenster(0.4, 0.3, 0.16));
        for (let i = 0; i < 25; i++) { b.quader(1.6, 26, 1.6, -94 + i * 7.8, 0, 15, gelb); b.pyramide(1.8, 5, 1.8, -94 + i * 7.8, 26, 15, gelb); }
        b.dach(190, 8, 24, 0, 22, 0, schiefer, true);
        b.quader(20, 80, 20, 92, 0, -12, gelb); // Victoria Tower
        for (const x of [82, 102]) for (const z of [-22, -2]) { b.quader(4, 90, 4, x, 0, z, gelb); b.pyramide(4.4, 9, 4.4, x, 90, z, schiefer); }
        b.zylinder(9, 7, 50, 0, 20, -10, gelb, 8); b.zylinder(7, 0.2, 26, 0, 70, -10, gelb, 8);
      }, { mass: 1.25 });
      b.bei(-105, -560, () => { // London Eye
        const p = (w: number, r: number, z = 0): [number, number, number] => [Math.cos(w) * r, 70 + Math.sin(w) * r, z];
        const n = 32;
        for (let i = 0; i < n; i++) {
          const [w0, w1] = [i, i + 1].map((k) => (k / n) * Math.PI * 2);
          for (const z of [-2.5, 2.5]) b.balken(p(w0, 60, z), p(w1, 60, z), 0.7, putz, 5);
          b.balken(p(w0, 56), p(w1, 56), 0.5, putz, 5);
          b.balken(p(w0, 60, 2.5), p(w0, 56), 0.3, putz, 4);
          b.balken(p(w0, 57), [0, 70, i % 2 ? 4 : -4], 0.12, stahl, 3);
          b.kugel(2.3, ...p(w0, 64), licht(0.25, 0.4, 0.75), 0.8);
        }
        b.zylinder(2.6, 2.6, 5, 0, 67.5, 0, putz);
        for (const s of [-24, 24]) b.balken([s, 0, 18], [0, 70, 4], 1.5, putz);
      });
      for (let i = -4; i < 5; i++) b.bei(-30 + i * 38, -340, () => b.bogenwand(38, 11, 12, 0, -4, 0, strahler(0.15, 0.2, 0.16), 1, 31, 9.5), { y: 0 });
      b.stadt("altstadt", 230, [14, 24], [[45, 325, -540, -400], [-180, -30, -620, -400]]);
      b.stadt("hochhaus", 14, [70, 170], [[-3000, 3000, -850, 0], [40, 320, -3000, 0]]);
      b.bei(-20, -1050, () => { b.pyramide(75, 310, 75, 0, 0, 0, glasblau, 0.03); }); // The Shard
    },
  },
  Paris: {
    bild: "Eiffelturm",
    baue(b) {
      b.bei(140, -620, () => eiffelturm(b, 330, strahler(0.3, 0.19, 0.1), 61), { dreh: 0.35 });
      b.berg(-200, -1500, 420, 260, 85, huegel, () => [0.2, 0.18, 0.14]);
      b.bei(-200, -1480, () => { kuppel(b, 9, 0, 22, 0, 12, marmor, marmor, 1.7); b.quader(34, 24, 40, 0, 0, 0, marmor); for (const x of [-13, 13]) kuppel(b, 4.5, x, 22, 12, 6, marmor, marmor, 1.7); }, { y: 80, mass: 1.6 }); // Sacré-Cœur
      b.stadt("hell", 330, [18, 26], [[40, 240, -740, -400]]);
    },
  },
  Rom: {
    bild: "Kolosseum und Petersdom",
    baue(b) {
      b.bei(150, -510, () => {
        const n = 40;
        for (let e = 0; e < 4; e++) for (let i = 0; i < n; i++) {
          const w = ((i + 0.5) / n) * Math.PI * 2;
          // Der äußere Ring ist zur Hälfte eingestürzt.
          const verfallen = Math.sin(w - 0.4) < -0.1;
          if (verfallen && e > 1) continue;
          const [rx, rz] = verfallen ? [80, 65] : [94, 78];
          const breite = (Math.PI * 2 * ((rx + rz) / 2)) / n + 1.4;
          b.teil(Math.cos(w) * rx, e * 12, Math.sin(w) * rz, () => {
            if (e < 3) b.bogenwand(breite, 12, 6, 0, 0, 0, sandstein, 1, breite * 0.52, 9);
            else { b.quader(breite, 13, 5, 0, 0, 0, sandstein); b.quader(1.6, 2.4, 0.4, 0, 5, 2.6, matt(0.03, 0.02, 0.02)); }
          }, Math.atan2(Math.cos(w) * rz, Math.sin(w) * rx));
        }
        for (let i = 0; i < 5; i++) b.zylinder(74 - i * 9, 74 - i * 9, 26 - i * 5, 0, 0, 0, stein, 40);
      });
      b.bei(-60, -900, () => { kuppel(b, 23, 0, 48, 0, 28, putz, strahler(0.26, 0.3, 0.33), 1.25); b.quader(115, 46, 80, 0, 0, 0, sandstein); saeulen(b, 8, -28, 28, 0, 43, 36, 2, marmor); });
      b.stadt("altstadt", 280, [12, 20], [[40, 260, -620, -400], [-130, 10, -960, -700]]);
    },
  },
  Barcelona: {
    bild: "Sagrada Família",
    baum: "palme",
    baue(b) {
      b.bei(140, -560, () => {
        const zapfen = (x: number, z: number, h: number, r: number) => {
          b.profil([[r, 0], [r * 0.96, h * 0.4], [r * 0.78, h * 0.65], [r * 0.4, h * 0.88], [r * 0.16, h * 0.95], [0, h]], x, 0, z, sandstein, 14);
          for (let k = 0; k < 7; k++) b.quader(r * 0.35, h * 0.045, r * 2.02, x, h * (0.35 + k * 0.065), z, matt(0.05, 0.035, 0.025));
          b.kugel(r * 0.3, x, h, z, gold);
        };
        for (const [x, h] of [[-21, 98], [-8, 112], [8, 112], [21, 98]]) { zapfen(x, 22, h, 5.6); zapfen(x, -34, h, 5.6); }
        for (const x of [-16, 16]) for (const z of [-16, 4]) zapfen(x, z, 135, 8);
        zapfen(0, -6, 172, 12);
        b.quader(3, 14, 3, 0, 168, -6, putz); b.quader(11, 3, 3, 0, 174, -6, putz);
        b.quader(56, 44, 90, 0, 0, -8, sandstein);
        for (const x of [-15, 0, 15]) b.bogenwand(14, x ? 28 : 42, 4, x, 0, 38, sandstein, 1, 8, x ? 18 : 28);
      }, { dreh: 0.35, mass: 1.1 });
      b.stadt("hell", 330, [16, 24], [[60, 220, -700, -400]]);
    },
  },
  Lissabon: {
    bild: "Ponte 25 de Abril und Torre de Belém",
    baue(b) {
      b.bei(70, -520, () => haengebruecke(b, 420, 125, 46, strahler(0.5, 0.1, 0.05)), { y: 0, dreh: 0.12 });
      b.bei(125, -438, () => {
        b.quader(30, 11, 18, -4, -3, 4, marmor); b.quader(13, 34, 13, 5, 0, -2, marmor); b.quader(10, 8, 10, 5, 34, -2, marmor);
        for (const x of [-1, 11]) for (const z of [-8, 4]) kuppel(b, 1.6, x, 33, z, 3, marmor, marmor);
      }, { mass: 1.4, dreh: 0.3 });
      b.stadt("hell", 260, [10, 20], [[95, 155, -520, -400]]);
    },
  },
  Amsterdam: {
    bild: "Grachtenhäuser und Windmühle",
    baue(b) {
      const wand: Farbe[] = [[0.27, 0.09, 0.055], [0.12, 0.1, 0.09], [0.36, 0.26, 0.16], [0.2, 0.07, 0.05], [0.4, 0.36, 0.3]];
      let x = -230;
      for (let i = 0; x < 330; i++) {
        const [breit, h] = [9 + b.zufall() * 5, 20 + b.zufall() * 9];
        const f = wand[Math.floor(b.zufall() * wand.length)];
        if (x < 170 || x > 235) b.bei(x, -455 - Math.abs(x - 40) * 0.09, () => {
          b.quader(breit, h + 5, 18, 0, -5, 0, { farbe: f, art: "fenster" });
          const giebel: [number, number][] = i % 3 ? [[-0.5, 0], [0.5, 0], [0.5, 0.12], [0.33, 0.12], [0.33, 0.26], [0.18, 0.26], [0.18, 0.42], [-0.18, 0.42], [-0.18, 0.26], [-0.33, 0.26], [-0.33, 0.12], [-0.5, 0.12]] : [[-0.5, 0], [0.5, 0], [0.36, 0.2], [0.2, 0.32], [0.15, 0.55], [-0.15, 0.55], [-0.2, 0.32], [-0.36, 0.2]];
          b.fuege(b.scheibe(giebel.map(([gx, gy]) => [gx * breit, gy * breit]), 1.5).translate(0, h, 8.5), { farbe: f, art: "strahler" });
          b.dach(breit, breit * 0.5, 17, 0, h, 0, i % 2 ? dachrot : schiefer);
          b.quader(1.3, 3, 0.3, 0, 0, 9.1, matt(0.05, 0.12, 0.07));
        }, { mass: 1.25 });
        x += breit * 1.25;
      }
      b.bei(202, -458, () => {
        b.zylinder(9.5, 5.6, 26, 0, 0, 0, matt(0.16, 0.11, 0.065), 8); b.zylinder(13, 13, 1.2, 0, 9, 0, putz, 8);
        b.profil([[5.8, 0], [5.4, 3], [3, 5.5], [0, 6]], 0, 26, 0, matt(0.1, 0.07, 0.045), 12);
        for (let i = 0; i < 4; i++) {
          const w = 0.5 + (i * Math.PI) / 2;
          const [c, s] = [Math.cos(w), Math.sin(w)];
          b.balken([0, 28, 8], [c * 25, 28 + s * 25, 8], 0.45, putz);
          for (let k = 4; k < 25; k += 1.5) b.balken([c * k, 28 + s * k, 8], [c * k - s * 4.4, 28 + s * k + c * 4.4, 8], 0.14, putz, 3);
          b.balken([c * 4 - s * 4.4, 28 + s * 4 + c * 4.4, 8], [c * 25 - s * 4.4, 28 + s * 25 + c * 4.4, 8], 0.2, putz, 3);
        }
      }, { mass: 1.6, dreh: -0.3 });
      b.bei(60, -600, () => kirche(b, { turm: 87, tuerme: 1, breite: 13, schiff: [60, 27], helm: "haube", helmhoehe: 38, wand: ziegel, haube: kupfer }));
      b.stadt("altstadt", 200, [12, 20], [[-3000, 3000, -500, 0], [30, 90, -700, -500]]);
    },
  },
  Wien: {
    bild: "Stephansdom und Riesenrad",
    baue(b) {
      b.bei(65, -520, () => {
        kirche(b, { turm: 66, tuerme: 2, breite: 12, schiff: [100, 32], helm: "spitz", helmhoehe: 22, wand: stein, dach: matt(0.2, 0.18, 0.07) });
        b.quader(15, 62, 15, 24, 0, -48, stein); b.zylinder(9, 0.2, 74, 24, 62, -48, stein, 8);
        for (const s of [-1, 1]) for (const z of [-1, 1]) b.pyramide(4, 24, 4, 24 + s * 7, 60, -48 + z * 7, stein);
      }, { dreh: 0.35, mass: 1.2 });
      b.bei(240, -560, () => {
        const p = (w: number, r: number, z: number): [number, number, number] => [Math.cos(w) * r, 35 + Math.sin(w) * r, z];
        for (let i = 0; i < 30; i++) {
          const [w0, w1] = [i, i + 1].map((k) => (k / 30) * Math.PI * 2);
          for (const z of [-3, 3]) { b.balken(p(w0, 30, z), p(w1, 30, z), 0.5, stahl, 4); if (i % 2) b.balken(p(w0, 30, z), [0, 35, z], 0.15, stahl, 3); }
          if (i % 2) b.quader(4, 3.4, 5, p(w0, 31, 0)[0], p(w0, 31, 0)[1] - 1.7, 0, rot);
        }
        for (const s of [-15, 15]) for (const z of [-7, 7]) b.balken([s, 0, z], [0, 35, z * 0.6], 0.9, stahl);
      }, { mass: 1.6, dreh: -0.2 });
      b.stadt("hell", 320, [14, 22], [[20, 150, -700, -400], [180, 300, -640, -400]]);
    },
  },
  Zürich: {
    bild: "Grossmünster und Alpen",
    berge: 0.75,
    baue(b) {
      b.bei(130, -480, () => {
        for (const x of [-9, 9]) { b.quader(11, 46, 11, x, 0, 0, stein); b.profil([[6, 0], [6.3, 5], [6, 9], [3.4, 13], [2, 15], [2, 18], [0, 26]], x, 46, 0, stein, 8); }
        b.quader(28, 26, 55, 0, 0, -27, stein); b.dach(28, 12, 55, 0, 26, -27, dachrot);
      }, { mass: 1.35, dreh: 0.4 });
      b.bei(15, -490, () => kirche(b, { turm: 80, tuerme: 1, breite: 10, schiff: [45, 20], helm: "spitz", helmhoehe: 42, wand: putz, haube: kupfer, dach: dachrot }));
      b.stadt("altstadt", 340, [10, 18], [[85, 180, -580, -400], [-10, 45, -560, -400]]);
    },
  },
  Prag: {
    bild: "Karlsbrücke und Prager Burg",
    baue(b) {
      b.berg(120, -720, 420, 200, 62, huegel, (y) => (y > 40 ? [0.12, 0.11, 0.07] : gruen));
      b.bei(120, -690, () => {
        b.quader(230, 20, 22, 0, -4, 0, fenster(0.48, 0.42, 0.3)); b.dach(232, 9, 24, 0, 16, 0, dachrot, true);
        b.teil(10, 0, -45, () => { kirche(b, { turm: 82, tuerme: 2, breite: 9, schiff: [90, 34], helm: "spitz", helmhoehe: 30, wand: dunkelstein }); b.quader(13, 60, 13, 24, 0, -40, dunkelstein); b.profil([[7.5, 0], [7.5, 5], [3, 14], [2.5, 22], [0, 38]], 24, 60, -40, kupfer, 10); }, 0.5);
      }, { y: 56 });
      for (let i = 0; i < 13; i++) b.bei(-190 + i * 33, -335, () => { b.bogenwand(33, 13, 10, 0, -4, 0, dunkelstein, 1, 25, 11); b.quader(2.2, 5, 2, 16, 10, 4, dunkelstein); }, { y: 0 });
      b.bei(255, -345, () => { b.quader(12, 38, 11, 0, -4, 0, dunkelstein); b.pyramide(13, 18, 12, 0, 34, 0, schiefer, 0.15); }, { mass: 1.2 });
      b.stadt("altstadt", 330, [10, 17], [[-20, 260, -900, -600], [235, 275, -420, -300]]);
    },
  },
  Warschau: {
    bild: "Kulturpalast",
    baue(b) {
      const w = fenster(0.4, 0.33, 0.23);
      b.bei(130, -640, () => {
        b.quader(130, 34, 80, 0, 0, 0, w); for (const x of [-52, 52]) for (const z of [-30, 30]) { b.quader(22, 62, 22, x, 0, z, w); b.pyramide(16, 12, 16, x, 62, z, sandstein, 0.4); }
        b.quader(46, 130, 46, 0, 0, 0, w); b.quader(36, 32, 36, 0, 130, 0, w);
        for (const x of [-21, 21]) for (const z of [-21, 21]) b.pyramide(6, 14, 6, x, 130, z, sandstein);
        b.quader(22, 18, 22, 0, 162, 0, sandstein); b.zylinder(8, 6, 12, 0, 180, 0, sandstein); b.zylinder(3, 0.3, 45, 0, 192, 0, stahl, 8);
      });
      b.stadt("hell", 240, [16, 32], [[50, 210, -760, -400]]);
      b.stadt("hochhaus", 14, [90, 190], [[-3000, 3000, -640, 0], [40, 220, -3000, 0]]);
    },
  },
  Kopenhagen: {
    bild: "Nyhavn",
    baue(b) {
      const bunt: Farbe[] = [[0.55, 0.3, 0.04], [0.45, 0.08, 0.05], [0.1, 0.2, 0.34], [0.5, 0.46, 0.36], [0.5, 0.2, 0.05], [0.13, 0.27, 0.2]];
      let x = -230;
      for (let i = 0; x < 320; i++) {
        const [breit, h] = [11 + b.zufall() * 7, 15 + b.zufall() * 8];
        b.bei(x, -452 - Math.abs(x - 40) * 0.09, () => { b.quader(breit, h + 5, 15, 0, -5, 0, { farbe: bunt[i % bunt.length], art: "fenster" }); b.dach(breit, 7, 15, 0, h, 0, i % 3 ? dachrot : schiefer, i % 4 !== 0); }, { mass: 1.4 });
        x += breit * 1.4;
      }
      for (const [sx, sz] of [[-20, -330], [90, -318], [185, -335]]) b.bei(sx, sz, () => { // Alte Segelschiffe
        b.fuege(b.scheibe([[-15, 5], [-12, 0], [11, 0], [17, 6.5], [14, 4.4], [-13, 4]], 5), matt(0.12, 0.05, 0.03));
        for (const m of [-6, 5]) { b.balken([m, 3, 0], [m, 27, 0], 0.3, matt(0.25, 0.16, 0.08)); b.balken([m - 6, 11, 0], [m + 2, 11, 0], 0.18, matt(0.25, 0.16, 0.08)); b.balken([m, 27, 0], [m + 11, 5, 0], 0.07, schiefer, 3); b.balken([m, 27, 0], [m - 9, 5, 0], 0.07, schiefer, 3); }
      }, { y: 0, mass: 1.5 });
      b.bei(215, -600, () => { b.quader(16, 48, 16, 0, 0, 0, ziegel); b.profil([[8.5, 0], [8.5, 4], [5.5, 10], [5, 20], [3, 28], [1, 45], [0, 52]], 0, 48, 0, kupfer, 8); });
      b.stadt("altstadt", 180, [12, 20], [[-3000, 3000, -510, 0], [190, 240, -700, -500]]);
    },
  },
  Stockholm: {
    bild: "Stadshuset und Gamla Stan",
    baue(b) {
      b.bei(140, -460, () => {
        b.quader(16, 82, 16, 45, -3, 0, ziegel); b.quader(10, 12, 10, 45, 79, 0, kupfer); b.pyramide(11, 7, 11, 45, 91, 0, kupfer, 0.3); b.zylinder(2, 0.2, 8, 45, 98, 0, gold, 8);
        b.quader(88, 28, 45, 0, -3, -8, fenster(0.25, 0.085, 0.05)); b.dach(90, 9, 46, 0, 25, -8, kupfer, true);
        b.bogenwand(74, 9, 3, -6, 0, 16, ziegel, 9, 5.5, 7.5);
      }, { mass: 1.2 });
      for (const [x, z, h] of [[-20, -560, 90], [-85, -600, 96], [30, -640, 66]]) b.bei(x, z, () => kirche(b, { turm: h, tuerme: 1, breite: 11, schiff: [40, 19], helm: "spitz", helmhoehe: h * 0.5, wand: ziegel, haube: schiefer }));
      b.stadt("altstadt", 300, [13, 22], [[80, 210, -540, -400], [-110, 50, -700, -520]]);
    },
  },
  Athen: {
    bild: "Akropolis mit Parthenon",
    baue(b) {
      b.berg(120, -600, 190, 110, 78, (r) => (r < 0.62 ? 1 : Math.max(0, 1 - ((r - 0.62) / 0.38) ** 0.8)), (y) => (y > 18 ? [0.3, 0.25, 0.18] : [0.12, 0.12, 0.06]));
      b.bei(105, -590, () => {
        for (let i = 0; i < 3; i++) b.quader(72 - i, 0.7, 33 - i, 0, i * 0.7, 0, marmor);
        for (const z of [-14.5, 14.5]) saeulen(b, 17, -34, 34, 2.1, z, 10.4, 0.95, marmor);
        for (const x of [-34, 34]) for (let i = 1; i < 7; i++) b.zylinder(0.95, 0.8, 10.4, x, 2.1, -14.5 + i * 4.14, marmor, 12);
        b.quader(44, 9, 15, 0, 2.1, 0, marmor);
        for (const z of [-14.5, 14.5]) b.quader(70, 3.3, 2.4, 0, 12.5, z, marmor);
        for (const x of [-34, 34]) { b.quader(2.4, 3.3, 30, x, 12.5, 0, marmor); b.fuege(b.scheibe([[-15.5, 0], [15.5, 0], [0, 4]], 2.4).rotateY(Math.PI / 2).translate(x, 15.8, 0), marmor); }
      }, { y: 82, mass: 1.55, dreh: 0.42 });
      b.bei(205, -590, () => { saeulen(b, 6, -6, 6, 0, 4, 8, 0.6, marmor); b.quader(14, 9, 16, 0, 0, -6, marmor); b.dach(14, 3, 20, 0, 9, -4, marmor); }, { y: 78, mass: 1.5 });
      b.stadt("hell", 380, [9, 17], [[-60, 300, -700, -490]]);
    },
  },
  Istanbul: {
    bild: "Hagia Sophia und Blaue Moschee",
    baue(b) {
      const blei = strahler(0.27, 0.31, 0.35);
      const moschee = (x: number, z: number, wand: Stoff, m: number, minarette: [number, number][]) => b.bei(x, z, () => {
        b.quader(64, 22, 64, 0, 0, 0, wand); b.quader(46, 34, 46, 0, 0, 0, wand);
        kuppel(b, 16, 0, 34, 0, 6, wand, blei, 0.75);
        for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.kugel(14, sx * 17, 28, sz * 17, blei, 0.8);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { kuppel(b, 6, sx * 24, 20, sz * 24, 5, wand, blei, 0.8); }
        for (const [mx, mz] of minarette) minarett(b, mx, mz, 72, wand);
      }, { mass: m, dreh: 0.35 });
      moschee(50, -520, strahler(0.42, 0.19, 0.12), 1.15, [[-38, 38], [38, 38], [-38, -38], [38, -38]]);
      moschee(225, -600, stein, 1.25, [[-36, 36], [36, 36], [-36, -36], [36, -36], [-36, 80], [36, 80]]);
      b.stadt("altstadt", 300, [10, 18], [[-10, 110, -640, -400], [160, 300, -720, -420]]);
    },
  },
  Moskau: {
    bild: "Basilius-Kathedrale und Kreml",
    baue(b) {
      const [blau, gruenlich, gelb] = [strahler(0.08, 0.2, 0.42), strahler(0.08, 0.3, 0.16), strahler(0.6, 0.38, 0.08)];
      b.bei(90, -475, () => {
        b.quader(48, 9, 48, 0, 0, 0, putz);
        b.zylinder(6, 5, 38, 0, 0, 0, ziegel, 8); b.zylinder(5.4, 1.2, 18, 0, 38, 0, ziegel, 8); zwiebel(b, 0, 0, 57, 1.8, gold);
        const farben = [rote(), blau, gruenlich, gelb];
        for (let i = 0; i < 8; i++) { const w = (i / 8) * Math.PI * 2 + 0.2; const r = 17; zwiebel(b, Math.cos(w) * r, Math.sin(w) * r, i % 2 ? 22 : 30, i % 2 ? 3.4 : 4.6, farben[i % 4]); }
        b.zylinder(4, 3.6, 18, 26, 0, 12, putz, 8); b.zylinder(4, 0.2, 16, 26, 18, 12, gruenlich, 8);
      }, { mass: 2 });
      b.bei(255, -520, () => { // Erlöserturm und Mauer
        b.quader(17, 40, 17, 0, 0, 0, ziegel); b.quader(12, 14, 12, 0, 40, 0, ziegel); b.zylinder(7, 0.4, 20, 0, 54, 0, kupfer, 8);
        for (let d = 0; d < 4; d++) b.teil(0, 47, 0, () => b.fuege(zifferblatt(b, 3.6, 0.3, 6.2), gold), (d * Math.PI) / 2);
        b.kugel(1.4, 0, 75, 0, licht(4, 0.3, 0.2));
        b.quader(190, 15, 5, 95, 0, -4, ziegel); b.quader(100, 15, 5, -58, 0, -4, ziegel);
      }, { mass: 1.35 });
      b.bei(290, -700, () => { b.quader(20, 60, 20, 0, 0, 0, putz); kuppel(b, 8, 0, 60, 0, 8, putz, gold, 1.3); for (const x of [-32, -50]) { b.quader(18, 34, 18, x, 0, 0, putz); kuppel(b, 6, x, 34, 0, 6, putz, gold, 1.3); } });
      b.stadt("hell", 240, [16, 30], [[20, 340, -760, -400]]);
    },
  },
  "New York": { bild: "Times Square", strasse: "broadway", baue: timesSquare },
  Toronto: {
    bild: "CN Tower",
    baue(b) {
      b.bei(150, -920, () => {
        for (const w of [0, 1, 2]) b.teil(0, 0, 0, () => b.flaeche(1, 20, (u, v) => [(u - 0.5) * 6, v * 330, 3 + 26 * (1 - v) ** 2.4], beton), (w * Math.PI * 2) / 3);
        b.zylinder(12, 5.5, 335, 0, 0, 0, beton, 6);
        b.profil([[6, 0], [17, 6], [19, 10], [18, 15], [13, 20], [6, 26]], 0, 332, 0, stahl); b.zylinder(18.4, 18.4, 2.5, 0, 342, 0, licht(1.2, 0.3, 0.35));
        b.zylinder(5, 4, 90, 0, 355, 0, beton); b.zylinder(7, 7, 7, 0, 445, 0, stahl); b.zylinder(3, 0.4, 100, 0, 452, 0, putz, 8); b.kugel(2, 0, 552, 0, licht(6, 0.4, 0.2));
      });
      b.bei(255, -780, () => { b.zylinder(100, 100, 38, 0, 0, 0, beton, 40); b.kugel(100, 0, 36, 0, putz, 0.36); });
      b.stadt("hochhaus", 110, [45, 240], [[90, 370, -960, -400], [-3000, 3000, -500, 0]]);
      b.stadt("hell", 120, [12, 30], [[90, 370, -960, -400]]);
    },
  },
  "San Francisco": {
    bild: "Golden Gate Bridge",
    baue(b) {
      b.berg(420, -1000, 420, 420, 190, huegel, (y) => (y > 30 ? [0.16, 0.13, 0.06] : gruen));
      b.berg(-60, -1500, 760, 380, 230, huegel, () => [0.13, 0.115, 0.055]);
      b.bei(70, -470, () => haengebruecke(b, 390, 170, 52, strahler(0.55, 0.12, 0.045)), { y: 0, dreh: -0.22 });
    },
  },
  "Mexiko-Stadt": {
    bild: "Engel der Unabhängigkeit",
    berge: 0.4,
    baue(b) {
      b.bei(125, -450, () => {
        for (let i = 0; i < 4; i++) b.zylinder(14 - i * 2, 14 - i * 2, 1.4, 0, i * 1.4, 0, stein, 32);
        b.quader(8, 7, 8, 0, 5.6, 0, marmor); b.zylinder(1.9, 1.6, 24, 0, 12.6, 0, stein, 20); b.zylinder(1.7, 2.6, 2, 0, 36.6, 0, marmor);
        b.zylinder(0.9, 0.5, 4.6, 0, 38.6, 0, gold, 10); b.kugel(0.55, 0, 43.8, 0, gold); b.balken([0.4, 42.4, 0], [1.4, 45.4, 0], 0.22, gold);
        for (const s of [-1, 1]) b.flaeche(8, 8, (u, v) => [s * (0.4 + u * 4), 41.5 + u * 2.4 + (v - 0.5) * 2.6 * Math.sin((0.25 + u * 0.75) * Math.PI) - v * u, -0.6 - u * 0.7], gold);
      }, { mass: 2.7 });
      b.stadt("hell", 220, [12, 30], [[75, 175, -520, -400]]);
      b.stadt("hochhaus", 34, [60, 220], [[-3000, 3000, -560, 0], [90, 165, -3000, 0]]);
    },
  },
  "Rio de Janeiro": {
    bild: "Christusstatue und Zuckerhut",
    baum: "palme",
    baue(b) {
      const fels = (y: number): Farbe => (y > 90 ? [0.17, 0.14, 0.12] : gruen);
      b.berg(260, -900, 150, 170, 290, (r) => Math.max(0, 1 - r ** 2.6) ** 0.75, fels);
      b.berg(110, -1000, 160, 120, 110, huegel, () => gruen);
      b.berg(60, -1350, 430, 300, 420, (r) => Math.max(0, 1 - r) ** 1.5, (y) => (y > 340 ? [0.16, 0.14, 0.12] : gruen));
      b.berg(-330, -1700, 600, 380, 330, huegel, () => gruen);
      b.bei(60, -1350, () => {
        const s = strahler(0.72, 0.7, 0.64);
        b.quader(7, 8, 7, 0, 0, 0, stein); b.zylinder(3.4, 2.5, 21, 0, 8, 0, s, 12); b.quader(6.6, 5.6, 3.4, 0, 25, 0, s); b.kugel(1.9, 0, 34, 0, s, 1.25);
        b.quader(28, 2.6, 2.2, 0, 28, 0, s); for (const x of [-9, 9]) b.quader(8, 4, 1.8, x, 25.5, 0, s); b.kugel(1.6, 0, 31, 0, s);
      }, { y: 412, mass: 2.6 });
      b.stadt("hell", 260, [14, 34], [[-150, 420, -3000, -640]]);
    },
  },
  "Buenos Aires": {
    bild: "Obelisk",
    baue(b) {
      b.bei(115, -460, () => { b.quader(9, 4, 9, 0, 0, 0, putz); b.pyramide(6.8, 60, 6.8, 0, 4, 0, putz, 0.52); b.pyramide(3.55, 4, 3.55, 0, 64, 0, putz); }, { mass: 1.9 });
      b.stadt("hell", 330, [22, 50], [[60, 170, -640, -400]]);
      b.stadt("hochhaus", 16, [80, 150], [[-3000, 3000, -700, 0], [60, 170, -3000, 0]]);
    },
  },
  Kairo: {
    bild: "Pyramiden von Gizeh und Sphinx",
    sand: true,
    baum: "palme",
    baue(b) {
      const kalk = strahler(0.42, 0.31, 0.18);
      const pyramide = (x: number, z: number, breit: number, h: number) => b.bei(x, z, () => {
        const n = 44;
        for (let i = 0; i < n; i++) { const w = breit * (1 - i / n); b.quader(w, h / n + 0.2, w, 0, (i * h) / n, 0, kalk); }
      }, { dreh: 0.6 });
      pyramide(150, -860, 230, 146); pyramide(-90, -1150, 215, 143); pyramide(330, -1000, 104, 65);
      b.bei(40, -470, () => {
        b.quader(46, 8, 13, 0, 0, 0, kalk); for (const z of [-4.5, 4.5]) b.quader(26, 4, 3.6, -34, 0, z, kalk);
        b.quader(9, 9, 10, -19, 8, 0, kalk); b.kugel(5, -20, 20, 0, kalk, 1.15); b.pyramide(8, 9, 14, -18, 13.5, 0, kalk, 0.55);
      }, { mass: 1.5, dreh: 0.35 });
      b.stadt("sand", 60, [6, 14], [[-30, 3000, -3000, 0]]);
    },
  },
  Kapstadt: {
    bild: "Tafelberg",
    baue(b) {
      // Steile Wand mit flachem Rücken
      b.berg(120, -2100, 1150, 520, 560, (r) => (r < 0.72 ? 1 - r * 0.03 : Math.max(0, 1 - ((r - 0.72) / 0.28) ** 0.55 * 0.66 - Math.max(0, r - 0.72))), (y) => (y > 230 ? [0.2, 0.175, 0.15] : y > 120 ? [0.12, 0.12, 0.06] : gruen));
      b.berg(-700, -1650, 330, 300, 400, (r) => Math.max(0, 1 - r) ** 1.1, (y) => (y > 260 ? [0.2, 0.17, 0.14] : gruen));
      b.bei(210, -470, () => { b.quader(9, 20, 9, 0, 0, 0, strahler(0.5, 0.1, 0.06)); b.pyramide(9.6, 9, 9.6, 0, 20, 0, putz, 0.3); }, { mass: 1.5 }); // Uhrturm am Hafen
      b.stadt("hell", 300, [10, 26], [[185, 235, -540, -400]]);
      b.stadt("hochhaus", 20, [60, 130], [[-3000, 3000, -620, 0]]);
    },
  },
  Nairobi: {
    bild: "Kenyatta-Konferenzzentrum",
    baue(b) {
      b.bei(130, -560, () => {
        b.zylinder(18, 18, 96, 0, 0, 0, fenster(0.32, 0.2, 0.13), 32); b.zylinder(23, 23, 6, 0, 92, 0, beton, 32); b.zylinder(23, 14, 6, 0, 98, 0, stein, 32);
        b.zylinder(0.8, 0.8, 8, 0, 104, 0, stahl); b.zylinder(24, 3, 24, -44, 0, 12, matt(0.28, 0.16, 0.1), 16);
      }, { mass: 1.3 });
      b.stadt("hell", 200, [12, 34], [[60, 180, -660, -400]]);
      b.stadt("hochhaus", 26, [60, 180], [[-3000, 3000, -600, 0], [80, 180, -3000, 0]]);
    },
  },
  Dubai: {
    bild: "Burj Khalifa und Burj al Arab",
    sand: true,
    baum: "palme",
    baue(b) {
      const silber = glas(0.15, 0.19, 0.24);
      b.bei(120, -1330, () => {
        for (const w of [0, 1, 2]) b.teil(0, 0, 0, () => { for (let i = 0; i < 9; i++) b.zylinder(16, 16, 585 - i * 62 - w * 20, 0, 0, 10 + i * 7, silber, 20); }, (w * Math.PI * 2) / 3);
        b.zylinder(14, 11, 640, 0, 0, 0, silber, 20); b.zylinder(8, 5, 90, 0, 640, 0, stahl); b.zylinder(3, 0.4, 98, 0, 730, 0, stahl, 8); b.kugel(3, 0, 828, 0, licht(6, 0.5, 0.3));
      });
      b.bei(285, -600, () => { // Segel
        b.flaeche(16, 24, (u, v) => { const w = (u - 0.5) * 2; const br = 34 * Math.cos((v * Math.PI) / 2) ** 0.75 + 3; return [w * br, v * 200, 24 * (1 - w * w) * (1 - v * 0.7)]; }, putz);
        for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const p = (v: number): [number, number, number] => [s * (34 * Math.cos((v * Math.PI) / 2) ** 0.75 + 3), v * 205, 0]; b.balken(p(i / 16), p((i + 1) / 16), 1.6, putz); }
        b.balken([0, 0, -26], [0, 270, -4], 2.4, putz); b.zylinder(4, 13, 3, 0, 200, 22, putz); b.quader(62, 170, 10, 0, 0, -8, glasblau);
      }, { dreh: -0.3 });
      b.stadt("hochhaus", 80, [40, 170], [[20, 340, -1700, -400], [-3000, 3000, -620, 0]]);
      b.stadt("sand", 120, [6, 16], [[240, 330, -700, -400]]);
    },
  },
  Mumbai: {
    bild: "Gateway of India und Taj Mahal Palace",
    baum: "palme",
    baue(b) {
      const basalt = strahler(0.42, 0.29, 0.15);
      b.bei(90, -450, () => {
        b.bogenwand(16, 24, 12, 0, 0, 0, basalt, 1, 9, 19); for (const x of [-13, 13]) b.bogenwand(11, 17, 12, x, 0, 0, basalt, 1, 5, 11);
        b.quader(18, 3, 13, 0, 24, 0, basalt); for (const x of [-8.5, 8.5]) for (const z of [-5.5, 5.5]) { b.zylinder(1.5, 1.3, 27, x, 0, z, basalt, 8); kuppel(b, 1.7, x, 27, z, 2, basalt, basalt); }
      }, { mass: 2.1 });
      b.bei(215, -520, () => {
        const f = fenster(0.36, 0.3, 0.24); b.quader(110, 26, 24, 0, 0, 0, f); b.dach(112, 7, 24, 0, 26, 0, dachrot, true);
        kuppel(b, 9, 0, 26, 0, 12, sandstein, strahler(0.42, 0.13, 0.08), 1.25); for (const x of [-52, -26, 26, 52]) { b.zylinder(5, 5, 32, x, 0, 10, f, 12); kuppel(b, 4.6, x, 32, 10, 2, sandstein, strahler(0.42, 0.13, 0.08), 1.2); }
      }, { mass: 1.25 });
      b.stadt("hell", 240, [12, 30], [[40, 300, -620, -400]]);
      b.stadt("hochhaus", 34, [70, 220], [[-3000, 3000, -700, 0]]);
    },
  },
  Peking: {
    bild: "Himmelstempel",
    baue(b) {
      const blau = strahler(0.05, 0.12, 0.3);
      b.bei(130, -480, () => {
        for (let i = 0; i < 3; i++) { b.zylinder(45 - i * 8, 45 - i * 8, 2.6, 0, i * 2.6, 0, marmor, 48); for (let k = 0; k < 40; k++) b.teil(0, i * 2.6 + 2.6, 0, () => b.quader(0.6, 1.5, 0.6, 0, 0, 44.4 - i * 8, marmor), (k / 40) * Math.PI * 2); }
        [[15, 9, 20], [11.5, 6, 15.5], [8, 5, 12]].reduce((y, [r, h, dach], i) => {
          b.zylinder(r, r, h, 0, y, 0, strahler(0.4, 0.07, 0.04), 32); b.zylinder(r * 1.06, r * 1.12, 1.4, 0, y + h - 1.4, 0, strahler(0.08, 0.25, 0.28), 32);
          b.profil([[dach, 0], [dach * 0.8, 1.6], [dach * 0.6, i === 2 ? 5 : 3.4], ...(i === 2 ? ([[2, 9], [0.8, 10]] as [number, number][]) : [])], 0, y + h, 0, blau, 48);
          return y + h + 3;
        }, 7.8);
        b.kugel(1.7, 0, 45.5, 0, gold, 1.5);
      }, { mass: 1.9 });
      b.stadt("hell", 200, [8, 26], [[30, 230, -640, -400]]);
      b.stadt("hochhaus", 40, [70, 260], [[-3000, 3000, -800, 0], [60, 200, -3000, 0]]);
    },
  },
  Shanghai: {
    bild: "Oriental Pearl Tower und Shanghai Tower",
    baue(b) {
      const rosa = strahler(0.45, 0.12, 0.2);
      b.bei(75, -760, () => {
        for (const w of [0, 1, 2]) b.teil(0, 0, 0, () => { b.zylinder(4.5, 4.5, 260, 0, 0, 9, beton, 14); b.balken([0, 0, 46], [0, 92, 8], 3.4, beton); }, (w * Math.PI * 2) / 3);
        b.kugel(25, 0, 93, 0, rosa); b.kugel(22.5, 0, 272, 0, rosa); for (const y of [135, 160, 185, 210]) b.kugel(6, 0, y, 0, rosa);
        b.kugel(8, 0, 342, 0, rosa); b.zylinder(4, 3, 60, 0, 285, 0, beton); b.zylinder(2.5, 0.3, 120, 0, 348, 0, stahl, 8);
      });
      b.bei(270, -1330, () => b.flaeche(48, 60, (u, v) => { // verdreht sich nach oben
        const w = -u * Math.PI * 2;
        const r = (36 - 17 * v) * (1 + 0.13 * Math.cos(3 * w));
        const d = w + v * 2.1;
        return [Math.cos(d) * r, v * 632 - (v > 0.97 ? 14 * (1 + Math.cos(w)) * (v - 0.97) * 33 : 0), Math.sin(d) * r];
      }, glas(0.13, 0.17, 0.21)));
      b.bei(330, -1080, () => { b.quader(56, 400, 56, 0, 0, 0, glasblau); for (const x of [-21, 21]) b.quader(14, 92, 56, x, 400, 0, glasblau); b.quader(56, 12, 56, 0, 480, 0, glasblau); }); // Flaschenöffner
      b.bei(190, -1150, () => { for (let i = 0; i < 9; i++) b.pyramide(52 - i * 3, 44, 52 - i * 3, 0, i * 40, 0, glas(0.2, 0.2, 0.2), 1.1); b.pyramide(24, 60, 24, 0, 360, 0, stahl); });
      b.stadt("hochhaus", 110, [50, 190], [[20, 400, -1350, -400], [-3000, 3000, -500, 0]]);
      b.stadt("hell", 80, [12, 30], [[20, 340, -1050, -400]]);
    },
  },
  Tokio: {
    bild: "Shibuya-Kreuzung",
    strasse: "shibuya",
    baue: shibuya,
  },
  Seoul: {
    bild: "N Seoul Tower und Palast Gyeongbokgung",
    baue(b) {
      b.berg(200, -1050, 520, 330, 240, huegel, () => gruen);
      b.bei(200, -1050, () => { b.zylinder(6, 4.5, 110, 0, 0, 0, beton); b.profil([[5, 0], [14, 6], [14, 22], [10, 28], [4, 30]], 0, 98, 0, stahl); b.zylinder(14.3, 14.3, 4, 0, 108, 0, licht(0.4, 0.9, 1.3)); b.zylinder(3, 0.4, 100, 0, 128, 0, putz, 8); }, { y: 232 });
      b.bei(95, -465, () => {
        for (let i = 0; i < 2; i++) b.quader(52 - i * 6, 2.4, 38 - i * 6, 0, i * 2.4, 0, marmor);
        saeulen(b, 6, -15, 15, 4.8, 10.5, 9, 0.7, rot); b.quader(31, 9, 20, 0, 4.8, 0, strahler(0.3, 0.06, 0.04)); pagodendach(b, 42, 8, 31, 13.4, schiefer);
        b.quader(22, 6, 13, 0, 18, 0, strahler(0.1, 0.25, 0.2)); pagodendach(b, 32, 10, 23, 23, schiefer);
      }, { mass: 1.8 });
      b.stadt("hell", 200, [12, 34], [[30, 160, -580, -400]]);
      b.stadt("hochhaus", 45, [60, 200], [[-3000, 3000, -640, 0], [110, 290, -3000, 0]]);
    },
  },
  Singapur: {
    bild: "Marina Bay Sands",
    baum: "palme",
    baue(b) {
      b.bei(150, -560, () => {
        for (const x of [-95, 0, 95]) for (const s of [-1, 1]) b.fuege(b.scheibe([[s * 4, 0], [s * 24, 0], [s * 11, 95], [s * 8, 190], [0, 190], [0, 95]], 42).rotateY(Math.PI / 2 + x * 0.0016).translate(x, 0, 0), glas(0.16, 0.2, 0.23));
        // Das „Schiff“ auf dem Dach
        b.flaeche(40, 12, (u, v) => { const q = u * 2 - 1; const br = 19 * (1 - Math.abs(q) ** 3); const a = v * Math.PI; return [q * 172 + 12, 203 - Math.sin(a) * 10, -Math.cos(a) * br - q * q * 12]; }, putz);
        b.quader(300, 1.4, 26, 8, 202, -4, beton); for (let i = 0; i < 18; i++) b.kugel(4, -130 + i * 16, 206, -4, matt(0.05, 0.13, 0.03));
      }, { dreh: -0.15, mass: 0.95 });
      b.bei(-20, -470, () => { for (let i = 0; i < 9; i++) b.teil(0, 0, 0, () => b.flaeche(8, 14, (u, v) => { const w = (u - 0.5) * 1.1 * Math.sin(v * Math.PI * 0.94 + 0.1); return [w * 16, 3 + 34 * v ** 1.4, 10 + 23 * v]; }, putz), (i / 10) * Math.PI * 2); b.zylinder(14, 11, 4, 0, 0, 0, beton); }, { mass: 1.1 }); // ArtScience Museum
      b.stadt("hochhaus", 80, [70, 260], [[0, 340, -3000, 0], [-3000, 3000, -560, 0]]);
      b.stadt("hell", 60, [10, 24], [[-60, 340, -640, -400]]);
    },
  },
  Bangkok: {
    bild: "Wat Arun",
    baum: "palme",
    baue(b) {
      const prang = (x: number, z: number, h: number, r: number) => {
        for (let i = 0; i < 7; i++) b.quader(r * (2 - i * 0.16), h * 0.06, r * (2 - i * 0.16), x, i * h * 0.06, z, i % 2 ? marmor : putz);
        b.profil([[r * 0.62, 0], [r * 0.5, h * 0.1], [r * 0.42, h * 0.22], [r * 0.4, h * 0.36], [r * 0.32, h * 0.46], [r * 0.14, h * 0.52], [0, h * 0.54]], x, h * 0.42, z, marmor, 12);
        b.zylinder(r * 0.05, 0.1, h * 0.1, x, h * 0.95, z, gold, 6);
      };
      b.bei(130, -470, () => { prang(0, 0, 70, 22); for (const x of [-27, 27]) for (const z of [-27, 27]) prang(x, z, 34, 9); b.quader(80, 4, 80, 0, -2, 0, marmor); }, { mass: 1.7, dreh: 0.4 });
      b.bei(10, -470, () => { b.quader(24, 11, 34, 0, 0, 0, putz); b.dach(30, 10, 40, 0, 10, 0, strahler(0.5, 0.17, 0.04)); b.dach(22, 12, 30, 0, 13, 0, strahler(0.5, 0.17, 0.04)); saeulen(b, 6, -11, 11, 0, 20, 10, 0.7, putz); }, { mass: 1.3 });
      b.stadt("hell", 180, [8, 24], [[-30, 220, -600, -400]]);
      b.stadt("hochhaus", 55, [70, 270], [[-3000, 3000, -720, 0], [60, 200, -3000, 0]]);
    },
  },
  "Kuala Lumpur": {
    bild: "Petronas Towers",
    baum: "palme",
    baue(b) {
      const g = glas(0.2, 0.23, 0.25);
      for (const x of [105, 205]) b.bei(x, -900, () => {
        [[23, 0, 270], [20.5, 270, 55], [17.5, 325, 30], [13.5, 355, 18], [8, 373, 12]].forEach(([r, y, h]) => { b.zylinder(r, r, h, 0, y, 0, g, 16); b.quader(r * 1.7, h, r * 1.7, 0, y, 0, g); b.zylinder(r * 1.05, r * 1.05, 1.5, 0, y + h - 1, 0, stahl, 16); });
        b.zylinder(6, 0.8, 34, 0, 385, 0, stahl, 12); b.zylinder(0.9, 0.2, 34, 0, 418, 0, stahl, 8); b.kugel(2.6, 0, 422, 0, stahl);
        b.teil(x < 150 ? -34 : 34, 0, -14, () => b.zylinder(14, 14, 175, 0, 0, 0, g, 16));
      });
      b.bei(155, -900, () => { b.quader(60, 9, 6, 0, 170, 0, stahl); for (const s of [-1, 1]) b.balken([s * 26, 118, 0], [0, 170, 0], 1.4, stahl); }); // Himmelsbrücke
      b.bei(300, -1100, () => { b.zylinder(8, 6, 320, 0, 0, 0, beton); b.profil([[6, 0], [22, 14], [22, 24], [8, 32]], 0, 315, 0, stahl); b.zylinder(3, 0.4, 75, 0, 346, 0, putz, 8); });
      b.stadt("hochhaus", 70, [40, 160], [[40, 350, -3000, 0], [-3000, 3000, -560, 0]]);
      b.stadt("hell", 130, [10, 26], [[80, 240, -960, -640]]);
    },
  },
  Sydney: {
    bild: "Opernhaus und Harbour Bridge",
    baue(b) {
      const weiss = strahler(0.72, 0.7, 0.65);
      b.bei(155, -430, () => {
        b.quader(185, 14, 85, 0, -5, 0, strahler(0.33, 0.24, 0.19));
        for (const [z, m] of [[16, 1], [-22, 0.86]]) {
          for (const [x, l, h, br, dreh] of [[-62, 62, 56, 21, 0], [-26, 58, 48, 20, 0], [6, 50, 36, 17, 0], [72, 38, 30, 16, Math.PI]] as const) b.teil(x * m, 9, z, () => schale(b, l * m, h * m, br * m, weiss), dreh);
        }
      }, { dreh: 0.3, y: 3 });
      b.bei(-70, -640, () => {
        const oben = (t: number) => 30 + 104 * Math.sin(t * Math.PI) ** 0.9;
        const unten = (t: number) => 8 + 108 * Math.sin(t * Math.PI);
        const n = 26;
        for (const z of [-15, 15]) for (let i = 0; i < n; i++) {
          const [a, c] = [i / n, (i + 1) / n];
          const x = (t: number) => (t - 0.5) * 440;
          b.balken([x(a), oben(a), z], [x(c), oben(c), z], 1.7, stahl, 4); b.balken([x(a), unten(a), z], [x(c), unten(c), z], 1.9, stahl, 4);
          b.balken([x(c), oben(c), z], [x(c), Math.min(unten(c), 52), z], 0.6, stahl, 4); b.balken([x(a), unten(a), z], [x(c), oben(c), z], 0.7, stahl, 4);
        }
        b.quader(760, 4, 38, 0, 50, 0, stahl); for (const x of [-228, 228]) for (const z of [-22, 22]) b.quader(17, 89, 12, x, -5, z, sandstein);
      }, { y: 0, dreh: 0.18 });
      b.stadt("hochhaus", 70, [50, 210], [[-3000, 90, -3000, 0], [-3000, 3000, -620, 0]]);
      b.stadt("hell", 120, [8, 22], [[50, 260, -540, -300]]);
    },
  },
};

/** Runde Scheibe an der Vorderseite eines Turms. */
function zifferblatt(b: Bau, r: number, tief: number, z: number) {
  const kreis = Array.from({ length: 32 }, (_, i): [number, number] => [Math.cos((i / 32) * Math.PI * 2) * r, Math.sin((i / 32) * Math.PI * 2) * r]);
  return b.scheibe(kreis, tief).translate(0, 0, z);
}

type Tafelmasse = [breit: number, h: number, x: number, y: number, z: number, dreh: number];
/** Leuchtende Werbetafel mit Rahmen. */
function werbetafel(b: Bau, ...[breit, h, x, y, z, dreh]: Tafelmasse) {
  b.teil(x, y, z, () => {
    b.quader(breit + 0.8, h + 0.8, 0.5, 0, -0.4, -0.4, matt(0.02, 0.02, 0.022));
    // Im Farbwert steht, welche Stelle der gemalten Werbebilder hier hingehört.
    const k = kachelFuer(breit / h, b.zufall());
    const g = b.scheibe([[-breit / 2, 0], [breit / 2, 0], [breit / 2, h], [-breit / 2, h]], 0.2);
    b.fuege(g, { farbe: (gy, gx) => [k.x + (gx / breit + 0.5) * k.b, k.y + (gy / h) * k.h, 0], art: "reklame" });
  }, dreh);
}

/** Shibuya in Tokio: Kreuzung vor dem Haus mit der Videowand, links davon die Gasse zum runden Kaufhaus. */
function shibuya(b: Bau) {
  const z = b.zufall;
  const waende: Farbe[] = [[0.3, 0.29, 0.28], [0.12, 0.125, 0.14], [0.24, 0.21, 0.18], [0.36, 0.35, 0.34], [0.09, 0.1, 0.12]];
  const laden = (breit: number, x: number, lz: number, dreh: number) => b.teil(x, 0, lz, () => {
    for (let s = -breit / 2 + 1.6; s < breit / 2 - 1; s += 3.2) {
      const hell = 0.35 + z() * 0.5;
      b.quader(2.9, 3.1, 0.3, s, 0.25, 0, z() < 0.7 ? licht(hell, hell * 0.86, hell * 0.66) : licht(hell * 0.7, hell * 0.9, hell));
    }
    b.quader(breit, 0.3, 1.5, 0, 3.7, 0.6, matt(0.04, 0.04, 0.045));
  }, dreh);
  /** Haus mit der Front bei `front`. `seite` sagt, auf welcher Seite eine Straße liegt: -1 links, 1 rechts, 0 keine. */
  const haus = (x: number, front: number, breit: number, tief: number, h: number, seite: number) => {
    const farbe = waende[Math.floor(z() * waende.length)];
    b.quader(breit, h, tief, x, 0, front - tief / 2, { farbe, art: z() < 0.3 ? "glas" : "fenster" });
    b.quader(breit * 0.5, 3.5, tief * 0.5, x, h, front - tief / 2, matt(0.09, 0.09, 0.1));
    if (z() < 0.7) werbetafel(b, Math.min(breit - 4, 14), 5 + z() * 3, x, h + 0.8, front - 1.5, 0); // Schild auf dem Dach
    const wand = (lang: number, wx: number, wz: number, dreh: number) => {
      laden(lang, wx, wz, dreh);
      for (let y = 5; y < h - 6;) {
        const th = 3.4 + z() * 5.5;
        const teilung = z() < 0.45 ? 2 : 1;
        for (let k = 0; k < teilung; k++) {
          const q = ((k + 0.5) / teilung - 0.5) * (lang - 1);
          if (z() < 0.85) werbetafel(b, (lang - 2.5) / teilung - 0.6, Math.min(th, h - y - 1), wx + Math.cos(dreh) * q, y, wz - Math.sin(dreh) * q, dreh);
        }
        y += th + 1.3;
      }
    };
    wand(breit, x, front + 0.3, 0);
    if (seite) {
      const kante = x + (seite * breit) / 2;
      wand(tief, kante + seite * 0.3, front - tief / 2, (seite * Math.PI) / 2);
      // Schmale Schilder, die in die Straße ragen
      for (let s = 2; s < tief; s += 7) werbetafel(b, 1.9, 7 + z() * 5, kante + seite * 1.7, 5.5 + z() * 6, front - s, 0);
    }
  };

  // Das gläserne Haus mit der Videowand
  b.bei(18, -60, () => {
    b.quader(27, 38, 26, 0, 0, -13, glas(0.12, 0.14, 0.17));
    laden(26, 0, 0.3, 0);
    b.quader(23.4, 19.4, 0.7, 0, 9.3, 0.4, matt(0.015, 0.015, 0.018));
    b.fuege(b.scheibe([[-11.2, 0], [11.2, 0], [11.2, 18], [-11.2, 18]], 0.2).translate(0, 10, 0.9), { farbe: (y, x) => [x / 22.4 + 0.5, (y - 10) / 18, 0.2], art: "film" });
    werbetafel(b, 23, 5.2, 0, 30.4, 0.6, 0);
    werbetafel(b, 23, 3, 0, 5, 0.6, 0);
    werbetafel(b, 3, 12, -15.2, 14, 0.2, 0);
    b.quader(20, 6, 18, 0, 38, -13, glas(0.1, 0.12, 0.15));
  }, { y: 0 });

  // Rundes Kaufhaus am Ende der Gasse
  b.bei(-9, -172, () => {
    b.zylinder(13, 13, 62, 0, 0, 0, strahler(0.42, 0.43, 0.46), 40);
    for (const y of [16, 30, 44]) b.zylinder(13.15, 13.15, 0.7, 0, y, 0, matt(0.08, 0.08, 0.09), 40);
    b.zylinder(13.3, 13.3, 2.2, 0, 58, 0, licht(1.7, 0.25, 0.5), 40);
    b.quader(44, 40, 24, -30, 0, -8, fenster(0.36, 0.36, 0.37));
    werbetafel(b, 6.5, 26, 0, 22, 13.6, 0);
  }, { y: 0 });

  // Häuser an der Gasse, dann links und rechts der Kreuzung
  for (let i = 0, g = -88; g > -165; i++, g -= 19) haus(17 - i * 1.5, g, 22, 18, 24 + z() * 22, -1);
  for (let i = 0, g = -59; g > -150; i++, g -= 20) haus(-26 - i * 1.2, g, 23, 19, 25 + z() * 16, 1);
  haus(-52, -52, 26, 26, 44, 0);
  haus(-80, -40, 28, 30, 36, 0);
  for (let i = 0, g = -50; g > -140; i++, g -= 22) haus(58 + i * 2, g, 27, 21, 28 + z() * 24, -1);
  haus(86, -38, 27, 24, 40, 0);
  haus(-54, 10, 32, 38, 34, 1);
  haus(56, 14, 32, 42, 42, -1);
  // Hochhäuser dahinter
  for (let i = 0; i < 26; i++) {
    const [x, tz, h] = [(z() - 0.5) * 520, -230 - z() * 260, 70 + z() * 110];
    b.quader(24 + z() * 18, h, 24 + z() * 12, x, 0, tz, { farbe: waende[Math.floor(z() * waende.length)], art: z() < 0.5 ? "glas" : "fenster" });
    b.kugel(0.9, x, h + 1, tz, licht(5, 0.3, 0.2));
  }

  // Gehwege, Ampeln und Laternen
  const platte = matt(0.17, 0.165, 0.16);
  b.quader(69, 0.05, 8, -3, 0, -57, platte);
  b.quader(17, 0.05, 110, -6, 0, -115, platte);
  for (const s of [-1, 1]) b.quader(8, 0.05, 60, s * 37, 0, 8, platte);
  const pfosten = matt(0.12, 0.125, 0.13);
  for (const [x, pz, gruenlicht] of [[-14.5, -53.6, true], [6, -53.6, true], [30.5, -53.6, false], [14, -5, false], [-19, -6, false]] as const) {
    b.balken([x, 0, pz], [x, 5.6, pz], 0.09, pfosten);
    b.balken([x, 5.4, pz], [x + 2.6, 5.6, pz], 0.06, pfosten);
    b.quader(1.5, 0.5, 0.25, x + 2.6, 5.35, pz, pfosten);
    b.kugel(0.16, x + 3.05, 5.6, pz + 0.14, licht(4, 0.15, 0.1));
    b.quader(0.42, 0.85, 0.25, x, 2.6, pz + 0.16, pfosten);
    b.quader(0.28, 0.3, 0.05, x, gruenlicht ? 2.7 : 3.05, pz + 0.31, gruenlicht ? licht(0.2, 3, 1.5) : licht(3, 0.2, 0.1));
  }
  // Wartende Autos in der Straße rechts
  ([[36, -64, true], [40, -66, false], [36.2, -71, false], [40.2, -73, true], [36, -79, false]] as const).forEach(([x, az, taxi]) => auto(b, x, az, taxi ? matt(0.03, 0.05, 0.12) : matt(0.4, 0.4, 0.41), taxi, true));
}

/** Auto aus wenigen Flächen, entlang der z-Achse. Man sieht entweder die Scheinwerfer oder die Rücklichter. */
function auto(b: Bau, x: number, z: number, lack: Stoff, taxi: boolean, vorne: boolean) {
  b.bei(x, z, () => {
    b.fuege(b.scheibe([[-2.4, 0.4], [2.4, 0.4], [2.45, 0.85], [1.5, 0.98], [0.85, 1.5], [-1.1, 1.52], [-1.9, 1.02], [-2.4, 0.95]], 1.8).rotateY(Math.PI / 2), lack);
    b.fuege(b.scheibe([[1.25, 1.02], [0.78, 1.42], [-1.02, 1.44], [-1.65, 1.04]], 1.84).rotateY(Math.PI / 2), matt(0.012, 0.014, 0.018));
    for (const wx of [-0.86, 0.86]) for (const wz of [-1.5, 1.5]) b.fuege(b.scheibe(Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * 6.283) * 0.34, 0.34 + Math.sin((i / 14) * 6.283) * 0.34]), 0.24).rotateY(Math.PI / 2).translate(wx, 0, wz), matt(0.012, 0.012, 0.013));
    for (const wx of [-0.65, 0.65]) b.quader(0.36, 0.16, 0.06, wx, 0.72, 2.42, vorne ? licht(5, 4.6, 3.6) : licht(2.6, 0.12, 0.06));
    if (taxi) b.quader(0.7, 0.2, 0.3, 0, 1.52, 0, licht(2, 1.7, 0.9));
  }, { y: 0 });
}

/** Hier steht die Kamera mitten auf der Straße, zwischen Hochhäusern mit Leuchtreklame. */
function timesSquare(b: Bau) {
  const z = b.zufall;
  const tafel = (...masse: Tafelmasse) => werbetafel(b, ...masse);
  const waende: Farbe[] = [[0.26, 0.21, 0.16], [0.11, 0.12, 0.14], [0.3, 0.27, 0.23], [0.2, 0.1, 0.075], [0.07, 0.085, 0.11]];
  for (const seite of [-1, 1]) {
    let tz = 34;
    for (let i = 0; tz > -430; i++) {
      const breit = 20 + z() * 18;
      const h = 36 + z() * 95 + (i > 3 ? 30 : 0);
      const front = seite * (17 + Math.max(0, tz < -40 ? 0 : 1));
      const farbe = waende[Math.floor(z() * waende.length)];
      const mitte = tz - breit / 2;
      b.bei(front + seite * 16, mitte, () => {
        b.quader(32, h, breit - 0.6, 0, 0, 0, { farbe, art: z() < 0.35 ? "glas" : "fenster" });
        if (h > 70) b.quader(20, h * 0.3, breit * 0.65, seite * 3, h, 0, { farbe, art: "fenster" });
      }, { y: 0 });
      // Schaufenster unten, darüber mehrere Tafeln
      for (let s = 0; s + 3 < breit; s += 3.2) {
        const hell = 0.12 + z() * 0.38;
        const ton: [number, number, number] = z() < 0.88 ? [1, 0.76, 0.46] : z() < 0.5 ? [0.6, 0.85, 1] : [1, 0.35, 0.45];
        b.quader(0.4, 3.2 + z() * 0.5, 2.7, front - seite * 0.1, 0.5, tz - 2.2 - s, licht(ton[0] * hell, ton[1] * hell, ton[2] * hell));
      }
      b.quader(1.6, 0.35, breit - 1, front - seite * 0.7, 4.3, mitte, matt(0.03, 0.03, 0.035));
      if (tz > -260) {
        let y = 6;
        while (y < Math.min(h - 8, 52)) {
          const th = 6 + z() * 14;
          const teilbar = z() < 0.4;
          for (const k of teilbar ? [-0.25, 0.25] : [0]) tafel((breit - 3) * (teilbar ? 0.46 : 1), Math.min(th, h - y - 2), front - seite * 0.7, y, mitte + k * (breit - 2), -seite * (Math.PI / 2));
          y += th + 1.6;
        }
        if (i % 2) tafel(7, 15 + z() * 8, front - seite * 4, 9 + z() * 6, tz - 0.6, 0); // Fahnen quer zur Straße
      }
      tz -= breit;
    }
  }
  // One Times Square: schmaler Turm am Ende, ganz mit Bildschirmen bedeckt
  b.bei(1, -150, () => {
    b.quader(17, 96, 26, 0, 0, 0, fenster(0.3, 0.28, 0.25));
    [[13, 14], [28, 11], [40, 16], [57, 12], [70, 20]].forEach(([y, h]) => tafel(15.5, h, 0, y, 13.6, 0));
    tafel(16, 9, 0, 2, 13.7, 0);
    b.quader(12, 7, 14, 0, 96, 0, stahl); b.zylinder(0.6, 0.3, 26, 0, 103, 0, putz, 8); b.kugel(2.6, 0, 118, 0, licht(2.2, 2.4, 3));
  }, { y: 0 });
  for (const seite of [-1, 1]) {
    b.quader(5, 0.16, 470, seite * 14.6, 0, -195, matt(0.16, 0.155, 0.15)); // Gehwege
    for (let i = 0; i < 12; i++) {
      const lz = -10 - i * 26;
      b.balken([seite * 12.6, 0, lz], [seite * 12.6, 8.5, lz], 0.11, matt(0.05, 0.055, 0.05)); b.balken([seite * 12.6, 8.5, lz], [seite * 10.4, 8.9, lz], 0.08, matt(0.05, 0.055, 0.05));
      b.quader(0.9, 0.15, 0.35, seite * 10.4, 8.75, lz, licht(4, 3.4, 2.4));
    }
  }
  // Rote Stufen
  for (let i = 0; i < 11; i++) b.quader(9, 0.42, 0.8, 5.5, i * 0.42, -72 - i * 0.8, licht(0.9, 0.05, 0.04));
  // Gelbe Taxis und andere Autos
  const autos: [number, number, boolean][] = [[4.2, -13, true], [-4.6, -19, true], [-1, -31, false], [-7.8, -34, true], [4.4, -39, false], [-4.4, -52, true], [8.4, -27, true], [-8, -74, false], [-2, -83, true], [-5.6, -101, true]];
  for (const [x, az, taxi] of autos) auto(b, x, az, taxi ? matt(0.62, 0.36, 0.01) : matt(0.05, 0.055, 0.065), taxi, x < 0);
}
