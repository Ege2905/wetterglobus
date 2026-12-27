/** Los Angeles und San Francisco. Beide leben von ihren Hügeln, deshalb gibt es hier Helfer, die Hänge bepflanzen und bebauen. */
import { beton, glas, glasblau, gold, haengebruecke, kuppel, licht, matt, putz, stahl, strahler, type Bau, type Farbe, type Hang, type Stoff } from "./bau.ts";
import type { Bauplan } from "./index.ts";
import { funkturm, holz, huegel, insel, kreis, kurve, leuchtturm, pagodendach, platte, schrift, tannen, type Punkt } from "./teile.ts";

const weiss = strahler(0.5, 0.49, 0.46);
const kupferdach = strahler(0.12, 0.29, 0.22);
const dunkel = matt(0.045, 0.045, 0.05);
const ziegeldach = matt(0.34, 0.12, 0.06);
const buschtoene: Farbe[] = [[0.045, 0.075, 0.025], [0.07, 0.095, 0.03], [0.035, 0.06, 0.028], [0.1, 0.105, 0.04]];

const nirgends: (p: Punkt) => boolean = () => false;

/** Eine zufällige Stelle auf der Seite des Hangs, die man sieht. */
const stelle = (b: Bau, hang: Hang, unten = 0.95, oben = 0.1): Punkt => hang(0.03 + b.zufall() * 0.44, oben + (unten - oben) * Math.sqrt(b.zufall()));

/** Büsche und kleine Bäume am Hang. `frei` hält Stellen offen, zum Beispiel vor einem Schriftzug. */
function bewuchs(b: Bau, hang: Hang, anzahl: number, r: number, frei = nirgends) {
  for (let i = 0; i < anzahl; i++) {
    const p = stelle(b, hang, 0.99);
    if (!frei(p)) b.klumpen(r * (0.5 + b.zufall()), p[0], p[1], p[2], matt(...buschtoene[i % 4]), 0.75);
  }
}

/** Häuser am Hang. Jedes steckt ein Stück im Boden, damit es auch auf der Talseite aufsitzt. */
function villen(b: Bau, hang: Hang, anzahl: number, farben: Farbe[], [unten, oben]: [number, number], { mass = 1, pool = false, frei = nirgends } = {}) {
  for (let i = 0; i < anzahl; i++) {
    const [x, y, z] = stelle(b, hang, unten, oben);
    if (frei([x, y, z])) continue;
    b.teil(x, y, z, () => {
      const [w, h] = [11 + b.zufall() * 9, 5 + b.zufall() * 5];
      b.quader(w, h + 8, 10, 0, -8, 0, { farbe: farben[i % farben.length], art: "fenster" });
      if (i % 3) b.pyramide(w + 1.6, 2.6, 11.6, 0, h, 0, ziegeldach, 0.4);
      else b.quader(w + 1.4, 0.6, 11.4, 0, h, 0, putz);
      if (pool && i % 4 === 0) b.quader(9, 5, 5, w * 0.9, -4.4, 4, licht(0.05, 0.36, 0.42));
    }, (b.zufall() - 0.5) * 0.7, mass);
  }
}

/** Hohe, schlanke Palme, wie sie in Los Angeles an der Straße steht. */
function schlankpalme(b: Bau, x: number, z: number, h: number) {
  b.bei(x, z, () => {
    const neig = (b.zufall() - 0.5) * 1.6;
    b.balken([0, 0, 0], [neig, h, 0], 0.26, matt(0.17, 0.13, 0.09), 6);
    b.zylinder(0.3, 0.75, 2.6, neig, h - 2.5, 0, matt(0.17, 0.12, 0.06), 7); // Alte, trockene Blätter hängen unter der Krone.
    for (let i = 0; i < 22; i++) {
      const w = i * 2.4;
      const hoch = 0.5 + (i % 5) * 0.62;
      b.flaeche(4, 1, (u, v) => {
        const q = (v - 0.5) * 0.95 * Math.sin(u * 2.7 + 0.35);
        return [neig + Math.cos(w) * 3.3 * u - Math.sin(w) * q, h + hoch * Math.sin(u * 2.4) - 1.9 * u * u, Math.sin(w) * 3.3 * u + Math.cos(w) * q];
      }, matt(0.055, 0.11, 0.03));
    }
  });
}

/** Leuchtschrift von oben nach unten auf einem dunklen Schild. */
function hochschild(b: Bau, text: string, h: number, x: number, y: number, z: number, rand: Stoff, farbe: Stoff) {
  const hoch = text.length * h * 1.3 + h * 0.6;
  b.quader(h * 1.5, hoch, 0.7, x, y, z, rand);
  b.quader(h * 1.3, hoch - h * 0.2, 0.8, x, y + h * 0.1, z, dunkel);
  [...text].forEach((c, i) => schrift(b, c, h, x + h * 0.15, y + hoch - (i + 1) * h * 1.3, z + 0.6, farbe, h * 0.08));
}

const neon: Stoff[] = [licht(1.6, 0.16, 0.5), licht(0.1, 0.95, 1.3), licht(1.5, 0.8, 0.1), licht(0.7, 0.25, 1.5), licht(1.5, 0.2, 0.08)];

/** Das Chinese Theatre: geschwungenes Kupferdach zwischen zwei Obelisken, davor rote Säulen. */
function chinesetheatre(b: Bau) {
  const wand = strahler(0.4, 0.3, 0.17);
  const saeule = strahler(0.44, 0.05, 0.03);
  for (const q of [-1, 1]) {
    b.quader(15, 12, 16, q * 17, 0, 0, wand);
    b.quader(16, 1, 17, q * 17, 12, 0, kupferdach);
    b.pyramide(4, 21, 4, q * 11, 0, 3, wand, 0.6);
    b.pyramide(3, 5, 3, q * 11, 21, 3, kupferdach);
    b.quader(8, 5, 0.4, q * 18, 3, 8.2, licht(0.9, 0.62, 0.25));
    b.quader(9, 0.8, 1, q * 18, 8.4, 8.4, saeule);
  }
  b.quader(19, 15, 10, 0, 0, -3, strahler(0.36, 0.055, 0.035));
  for (const x of [-4.6, 4.6]) { b.zylinder(1, 0.9, 15, x, 0, 4.4, saeule, 14); b.zylinder(1.5, 1.2, 1.2, x, 14.4, 4.4, gold, 14); }
  b.quader(7, 9, 0.5, 0, 0, 2.3, licht(0.8, 0.45, 0.14));
  b.fuege(b.scheibe(kreis(2.3), 0.6).translate(0, 12.2, 2.6), gold);
  b.teil(0, 15.4, 0, () => pagodendach(b, 27, 12, 17, 0, kupferdach));
  b.quader(22, 0.7, 13, 0, 15, 0, gold);
}

/** Capitol Records: runde Etagen mit weißen Blenden, wie gestapelte Schallplatten. */
function capitolrecords(b: Bau) {
  for (let i = 0; i < 13; i++) {
    b.zylinder(10, 10, 2.2, 0, i * 3.5, 0, glas(0.06, 0.07, 0.085), 32);
    b.zylinder(11.6, 11.9, 1.3, 0, i * 3.5 + 2.2, 0, weiss, 36);
  }
  b.zylinder(7, 6, 4, 0, 45.5, 0, weiss, 24);
  b.zylinder(0.7, 0.1, 26, 0, 49, 0, stahl, 8);
  b.kugel(0.7, 0, 75, 0, licht(5, 0.4, 0.2));
}

/** Riesiger Donut auf dem Dach eines Imbisses. */
function donut(b: Bau, r: number) {
  const ring = (dick: number, von: number, bis: number, s: Stoff) => b.flaeche(36, 12, (u, v) => {
    const [w, a] = [u * Math.PI * 2, von + (bis - von) * v];
    const q = r + Math.cos(a) * dick;
    return [Math.cos(w) * q, Math.sin(w) * q, Math.sin(a) * dick];
  }, s);
  ring(r * 0.42, 0, Math.PI * 2, matt(0.42, 0.22, 0.07));
  ring(r * 0.45, 0.35, Math.PI - 0.35, strahler(0.5, 0.16, 0.27));
  for (let i = 0; i < 34; i++) {
    const [w, q] = [i * 2.4, r * (0.78 + 0.44 * b.zufall())];
    b.quader(r * 0.13, r * 0.035, r * 0.035, Math.cos(w) * q, Math.sin(w) * q, r * 0.44, [licht(0.7, 0.65, 0.5), licht(0.1, 0.5, 0.7), licht(0.8, 0.6, 0.1)][i % 3]);
  }
}

/** Viktorianisches Haus mit Erker, Giebel und Treppe. */
function paintedlady(b: Bau, farbe: Farbe, zier: Stoff) {
  const wand: Stoff = { farbe, art: "fenster" };
  b.quader(7.4, 11, 12, 0, 0, 0, wand);
  b.dach(8.2, 5, 12.6, 0, 11, 0, matt(0.1, 0.095, 0.1));
  platte(b, [[-3.9, 0], [3.9, 0], [0, 4.8]], 0.5, 0, 11, 6.3, zier);
  platte(b, [[-3, 0.4], [3, 0.4], [0, 3.9]], 0.5, 0, 11, 6.5, strahler(...farbe));
  b.zylinder(2, 2, 8.4, -1.6, 1.4, 6, wand, 6);
  for (const y of [1.2, 5.4, 9.6]) b.zylinder(2.3, 2.3, 0.5, -1.6, y, 6, zier, 6);
  b.quader(7.9, 0.5, 12.5, 0, 10.8, 0, zier);
  b.quader(1.7, 3.2, 0.4, 2.2, 1.6, 6.1, holz);
  for (let i = 0; i < 4; i++) b.quader(2.2, 0.42, 0.7, 2.2, i * 0.42, 8.6 - i * 0.7, putz);
}

export const kalifornien: Record<string, Bauplan> = {
  "Los Angeles": {
    bild: "Hollywood-Schriftzug, Griffith-Observatorium und Chinese Theatre",
    grund: "platz", pflaster: [0.33, 0.28, 0.25], baum: "palme",
    baue(b) {
      // ---- Hügel mit Schriftzug, Buschwerk, Villen und Straße ----
      const erde = (y: number): Farbe => (Math.sin(y * 0.1) > 0.4 ? [0.2, 0.16, 0.08] : [0.12, 0.125, 0.05]);
      const steil = (r: number) => Math.max(0, 1 - r) ** 0.75;
      const mitte = b.berg(40, -820, 760, 260, 250, steil, erde);
      const links = b.berg(-520, -900, 520, 260, 170, huegel, erde);
      const rechts = b.berg(620, -900, 560, 260, 200, huegel, erde);
      const amSchild = ([x, y]: Punkt) => x > -130 && x < 215 && y > 84 && y < 165;
      bewuchs(b, mitte, 1100, 7.5, amSchild);
      bewuchs(b, mitte, 900, 3.5, amSchild);
      for (const h of [links, rechts]) bewuchs(b, h, 260, 9);
      b.bei(78, -640, () => schrift(b, "HOLLYWOOD", 27, 0, 0, 0, weiss, 4), { y: 118 });
      b.bei(40, -826, () => funkturm(b, 78, 2, { y: 0.4, r: 1, form: "keiner" }, stahl), { y: 246 });
      const hell: Farbe[] = [[0.5, 0.47, 0.42], [0.46, 0.36, 0.26], [0.49, 0.42, 0.33], [0.42, 0.3, 0.22]];
      villen(b, mitte, 95, hell, [0.96, 0.72], { pool: true, frei: amSchild });
      for (const h of [links, rechts]) villen(b, h, 30, hell, [0.75, 0.4], { pool: true });
      // Der Mulholland Drive windet sich um den Hang.
      kurve(b, (t) => { const [x, y, z] = mitte(0.06 + t * 0.38, 0.8 + 0.05 * Math.sin(t * 19)); return [x, y + 0.4, z + 1]; }, 90, 1.5, matt(0.3, 0.27, 0.23), 5);

      // ---- Griffith-Observatorium auf seinem Vorsprung ----
      b.berg(-82, -600, 120, 74, 92, (r) => Math.max(0, 1 - r ** 2.4), erde);
      b.bei(-82, -596, () => {
        b.quader(70, 13, 30, 0, 0, 0, weiss);
        for (const x of [-34, 34]) { b.zylinder(9, 9, 13, x, 0, 6, weiss, 24); kuppel(b, 8.6, x, 13, 6, 0.6, weiss, kupferdach, 0.95); }
        b.zylinder(13, 13, 20, 0, 0, 0, weiss, 28);
        kuppel(b, 12.6, 0, 20, 0, 1, weiss, kupferdach, 0.95);
      }, { y: 90 });

      // ---- Downtown ----
      b.bei(398, -640, () => {
        b.zylinder(17, 17, 118, 0, 0, 0, glas(0.2, 0.2, 0.19), 28); b.zylinder(14, 14, 145, 0, 0, 0, glas(0.2, 0.2, 0.19), 28);
        b.zylinder(14.6, 14.6, 7, 0, 143, 0, licht(0.75, 0.7, 0.6), 28);
      });
      b.bei(462, -680, () => { b.quader(27, 160, 27, 0, 0, 0, glasblau); b.pyramide(27, 18, 27, 0, 160, 0, glasblau, 0.2); b.zylinder(0.9, 0.2, 30, 0, 176, 0, stahl, 8); });
      b.viertel("hochhaus", 22, [48, 125], [345, 600, -720, -590]);
      b.viertel("hell", 26, [12, 32], [330, 620, -590, -540]);

      // ---- Hollywood Boulevard ----
      b.bei(20, -168, () => chinesetheatre(b), { mass: 1.15 });
      b.bei(86, -190, () => capitolrecords(b));
      const wandtoene: Farbe[] = [[0.5, 0.36, 0.25], [0.46, 0.2, 0.16], [0.2, 0.38, 0.4], [0.5, 0.42, 0.18], [0.44, 0.24, 0.32], [0.5, 0.47, 0.4]];
      const markisen: Farbe[] = [[0.46, 0.06, 0.05], [0.04, 0.26, 0.32], [0.48, 0.32, 0.04], [0.1, 0.28, 0.12]];
      for (const q of [-1, 1]) for (let i = 0; i < 9; i++) {
        const [x, z] = [14 + q * (43 + i * 1.2) + i * 1.4, -58 - i * 16];
        const h = 8 + ((i * 5 + (q > 0 ? 2 : 0)) % 4) * 3;
        b.bei(x, z, () => {
          b.quader(15.4, h, 14, 0, 0, 0, { farbe: wandtoene[(i * 2 + (q > 0 ? 3 : 0)) % 6], art: "fenster" });
          b.quader(16, 0.8, 14.6, 0, h, 0, putz);
          b.quader(13, 2.7, 0.3, 0, 0.4, 7.1, licht(0.75, 0.55, 0.28));
          b.quader(15, 0.5, 3, 0, 3.6, 8.2, strahler(...markisen[(i + (q > 0 ? 1 : 0)) % 4]));
          b.quader(11, 0.35, 0.3, 0, 5, 7.3, neon[(i * 2 + (q > 0 ? 1 : 0)) % 5]);
        }, { dreh: -q * 1.4 });
        // Plakatwände auf jedem dritten Dach, zur Straße gedreht
        if (i % 3 === 1 && (q < 0 || i > 1)) b.bei(x, z, () => {
          const [a, c] = [strahler(...markisen[(i + 2) % 4]), strahler(...wandtoene[(i + 3) % 6])];
          for (const dx of [-4, 4]) b.quader(0.4, 4, 0.4, dx, h, 0, stahl);
          b.quader(13, 6.4, 0.5, 0, h + 2.6, 0, a);
          b.fuege(b.scheibe(kreis(2.2), 0.2).translate(-3, h + 5.8, 0.4), licht(0.9, 0.7, 0.2));
          b.quader(5.4, 1, 0.2, 3, h + 6.6, 0.4, c); b.quader(5.4, 1, 0.2, 3, h + 4.6, 0.4, weiss);
        }, { dreh: -q * 0.5 });
      }
      for (const [x, z, h] of [[-18.4, -70, 9], [42.6, -54, 8]]) b.bei(x, z, () => b.zylinder(0.3, 0.3, h, 0, 0, 0, stahl, 8));
      hochschild(b, "HOTEL", 2, -18.4, 12.5, -70, neon[4], licht(1.2, 1.1, 0.8));
      hochschild(b, "SHOW", 2.9, 51, 13, -104, neon[1], licht(1.5, 0.35, 0.6));
      hochschild(b, "DINER", 1.5, 42.6, 11.5, -54, neon[2], licht(0.2, 1, 1.2));
      b.bei(66, -90, () => donut(b, 5), { y: 26, dreh: -0.45 });
      b.bei(66, -91, () => b.quader(1.6, 9, 1.6, 0, 0, 0, stahl), { y: 12 });
      for (const q of [-1, 1]) for (let i = 0; i < 10; i++) schlankpalme(b, 14 + q * (30 + i * 1.1) + i * 1.4, -47 - i * 15, 19 + ((i * 7) % 5) * 1.6);
      // Luftschiff über der Stadt
      b.teil(-52, 232, -760, () => {
        const huelle: [number, number][] = [[0, -34], [6, -31], [11, -20], [13, -4], [12, 10], [8, 24], [3, 32], [0, 34]];
        b.teil(0, 0, 0, () => b.flaeche(28, 24, (u, v) => {
          const t = v * (huelle.length - 1); const k = Math.min(huelle.length - 2, Math.floor(t));
          const [r, x] = [0, 1].map((n) => huelle[k][n] + (huelle[k + 1][n] - huelle[k][n]) * (t - k));
          return [x, Math.cos(u * 6.2832) * r, Math.sin(u * 6.2832) * r];
        }, { farbe: (y) => (y > -3 && y < 1.5 ? [0.05, 0.12, 0.36] : [0.5, 0.5, 0.49]), art: "strahler" }));
        b.quader(11, 3, 4, -4, -15.6, 0, dunkel);
        for (const [y, z] of [[11, 0], [-11, 0], [0, 11], [0, -11]]) b.quader(9, y ? 9 : 0.6, z ? 9 : 0.6, 27, y * 0.75 - (y ? 4.5 : 0), z * 0.75, strahler(0.05, 0.12, 0.36));
      }, 0.25);
    },
  },
  "San Francisco": {
    bild: "Golden Gate Bridge, Alcatraz und Transamerica Pyramid",
    baum: "zypresse", boden: "saftig", wasser: "blau",
    baue(b) {
      // ---- Grüne Hügel links, die Stadt auf ihren Hügeln rechts ----
      const gras = (y: number): Farbe => (Math.sin(y * 0.09) > 0.2 ? [0.13, 0.135, 0.05] : [0.075, 0.11, 0.035]);
      const land = b.berg(-150, -1250, 560, 340, 175, huegel, gras);
      bewuchs(b, land, 420, 12);
      const pastell: Farbe[] = [[0.5, 0.47, 0.42], [0.5, 0.36, 0.3], [0.32, 0.42, 0.46], [0.5, 0.44, 0.26], [0.36, 0.44, 0.34], [0.46, 0.34, 0.42], [0.48, 0.48, 0.47]];
      const stadt = b.berg(300, -840, 340, 250, 74, huegel, gras);
      const hinten = b.berg(620, -1050, 380, 300, 130, huegel, gras);
      for (const [hang, n] of [[stadt, 330], [hinten, 170]] as const) { villen(b, hang, n, pastell, [0.97, 0.05], { mass: 1.25 }); bewuchs(b, hang, 150, 6); }

      // ---- Hochhäuser ----
      b.bei(208, -900, () => {
        const hell = strahler(0.47, 0.46, 0.43);
        b.pyramide(46, 236, 46, 0, 0, 0, { farbe: [0.47, 0.46, 0.43], art: "fenster" }, 0.08);
        for (const x of [-1, 1]) b.fuege(b.scheibe([[0, 96], [x * 9, 96], [0, 214]], 9).translate(x * 12, 0, 0), hell);
        b.pyramide(4.2, 46, 4.2, 0, 234, 0, stahl);
        b.kugel(1.6, 0, 281, 0, licht(4, 3.6, 2.6));
      }, { y: 20, mass: 0.92 });
      b.bei(338, -960, () => {
        b.profil([[25, 0], [25, 120], [23, 190], [18, 238], [12, 262], [0, 264]], 0, 0, 0, glasblau, 28);
        b.zylinder(17, 12.6, 22, 0, 240, 0, licht(0.5, 0.55, 0.7), 28);
      }, { y: 20, mass: 0.92 });
      b.viertel("hochhaus", 26, [60, 150], [165, 440, -1010, -900], 30);
      // Coit Tower auf dem Telegraph Hill
      b.bei(118, -760, () => { b.zylinder(7, 6.2, 44, 0, 0, 0, putz, 20); b.bogenwand(11, 9, 11, 0, 44, 0, putz, 3, 2.4, 7); b.zylinder(5.6, 5.6, 4, 0, 53, 0, putz, 20); }, { y: 46 });

      // ---- Painted Ladies am Ufer ----
      const damen: Farbe[] = [[0.5, 0.42, 0.24], [0.28, 0.4, 0.46], [0.5, 0.31, 0.28], [0.3, 0.42, 0.3], [0.48, 0.46, 0.42], [0.4, 0.3, 0.45], [0.5, 0.36, 0.16], [0.24, 0.36, 0.44]];
      damen.forEach((f, i) => b.bei(84 + i * 19, -462, () => paintedlady(b, f, weiss), { mass: 2.3 }));
      tannen(b, 34, [-250, 60, -500, -458], 3, 20);
      for (let i = 0; i < 70; i++) b.klumpen(5 + b.zufall() * 5, -260 + b.zufall() * 560, 5, -452 - b.zufall() * 30, matt(...buschtoene[i % 4]), 0.8);

      b.bei(70, -470, () => haengebruecke(b, 390, 170, 52, strahler(0.55, 0.12, 0.045)), { y: 0, dreh: -0.22 });

      // ---- Alcatraz ----
      const fels = insel(b, 30, -300, 58, 26, 13, [0.09, 0.115, 0.04], [0.27, 0.23, 0.17]);
      bewuchs(b, fels, 60, 2.6);
      b.bei(30, -302, () => {
        const wand: Stoff = { farbe: [0.47, 0.42, 0.33], art: "fenster" };
        b.quader(46, 11, 13, -2, -1, 0, wand); b.quader(47, 0.9, 14, -2, 10, 0, putz);
        for (let i = 0; i < 6; i++) b.quader(3, 1.6, 9, -20 + i * 7, 10.8, 0, glas(0.1, 0.12, 0.13));
        b.quader(13, 7, 10, 33, -4, 4, wand);
        b.teil(-32, -1, 3, () => leuchtturm(b, 27, 2.4, [putz, putz, putz]));
        for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) b.balken([42 + x, -6, z], [42 + x * 0.7, 10, z * 0.7], 0.3, stahl, 4);
        b.zylinder(3.4, 3.4, 5, 42, 10, 0, putz, 16); b.zylinder(3.6, 0.2, 2.2, 42, 15, 0, strahler(0.42, 0.1, 0.06), 16);
      }, { y: 13 });

      // ---- Pier mit bunten Läden ----
      const planke = matt(0.24, 0.17, 0.11);
      b.bei(82, -104, () => {
        b.quader(46, 0.8, 24, 0, 3.4, 0, planke);
        for (let i = 0; i < 8; i++) for (const z of [-10, 0, 11]) b.zylinder(0.45, 0.45, 5.4, -21 + i * 6, -2, z, holz, 7);
        const laeden: Farbe[] = [[0.14, 0.34, 0.42], [0.5, 0.36, 0.1], [0.46, 0.14, 0.1], [0.4, 0.42, 0.38], [0.16, 0.34, 0.24]];
        laeden.forEach((f, i) => {
          const [x, h] = [-18 + i * 9, 6 + (i % 3) * 1.3];
          b.quader(8.4, h, 10, x, 4.2, -5, { farbe: f, art: "fenster" });
          b.dach(9, 3, 10.6, x, 4.2 + h, -5, matt(0.13, 0.12, 0.12));
          b.quader(7, 2.4, 0.3, x, 4.5, 0.1, licht(0.75, 0.52, 0.25));
          b.quader(8.2, 0.4, 2.4, x, 7.3, 1.1, strahler(...laeden[(i + 2) % 5]));
          b.balken([x - 4, 4, 11], [x - 4, 13, 11], 0.09, stahl, 5);
          platte(b, [[0, 0], [2.6, 0.9], [0, 1.8]], 0.06, x - 4, 11, 11, strahler(...laeden[(i + 1) % 5]));
        });
        b.quader(15, 3.6, 0.5, -15, 13.4, 1, strahler(0.04, 0.12, 0.3));
        schrift(b, "PIER", 2.3, -14.6, 14.1, 1.5, licht(1.2, 1.1, 0.85), 0.22);
      }, { y: 0, dreh: -0.3 });
      b.bei(140, -200, () => b.quader(40, 3, 8, 0, 0, 0, beton), { y: 0 });
    },
  },
};
