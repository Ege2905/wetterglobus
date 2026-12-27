import type { BufferGeometry } from "three";
import { stoffe } from "./fahrzeuge.ts";
import { Form, type Farbe } from "./form.ts";

export type Bootsart =
  | "segel" | "katamaran" | "ausflug" | "dampfer" | "faehre" | "fischer" | "motorboot" | "gondel" | "dschunke" | "dhau" | "langboot" | "kanu" | "ruder" | "frachter" | "jetski" | "tretboot" | "stehpaddel" | "surfbrett" | "wassertaxi" | "schlepper" | "floss" | "eisscholle";
/** `leute` sind Plätze an Bord: x, Höhe des Decks, z und ob jemand sitzt. */
export type Boot = { form: BufferGeometry; lang: number; tempo: number; leute: [number, number, number, boolean][] };

const { matt, lack, lack2, fenster, metall, lampe, tuch, gischt } = stoffe;
const holz: Farbe = [0.2, 0.11, 0.05];

/** Bootsrumpf entlang z, Bug bei +z. `hoch` ist die Bordwand, `bug` und `heck` heben die Enden an. */
function rumpf(f: Form, L: number, B: number, hoch: number, bug = 0.3, heck = 0.1, spitz = 0.7) {
  const n = 10;
  f.schlauch(Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const breite = Math.max(0.03, t < 0.5 ? 0.62 + 0.76 * t : (1 - ((t - 0.5) * 2) ** (1 / Math.max(0.2, 1 - spitz * 0.55))));
    const oben = hoch + bug * Math.max(0, t - 0.55) ** 2 * 4.9 + heck * Math.max(0, 0.35 - t) ** 2 * 8;
    return { m: [0, (oben - 0.35) / 2, (t - 0.5) * L] as [number, number, number], a: (B / 2) * Math.min(1, breite), b: (oben + 0.35) / 2, eckig: 0.45 };
  }), 14, false);
}

/** Schaumspur hinter dem Boot. */
function spur(f: Form, L: number, B: number, lang: number) {
  f.mit({ stoff: gischt, gelenk: 0, stueck: 0 });
  for (let i = 0; i < 6; i++) {
    const [t0, t1] = [i / 6, (i + 1) / 6];
    f.farbe = [0.5 + 0.38 * t1, 0, 0];
    const [z0, z1] = [-L * 0.4 - t0 * lang, -L * 0.4 - t1 * lang];
    const [b0, b1] = [B * (0.45 + t0 * 1.5), B * (0.45 + t1 * 1.5)];
    f.flaeche([-b0, 0.06, z0], [b0, 0.06, z0], [b1, 0.05, z1], [-b1, 0.05, z1]);
  }
  f.farbe = [0.5, 0, 0];
  for (const s of [-1, 1]) f.flaeche([0, 0.07, L * 0.5], [s * B * 0.55, 0.07, L * 0.1], [s * B * 0.85, 0.06, -L * 0.3], [s * B * 0.5, 0.06, -L * 0.3], [s * B * 0.35, 0.07, L * 0.15]);
}

function segel(f: Form, punkte: [number, number][], bauch: number, farbe: Farbe | null) {
  // Ein Netz aus Streifen, in der Mitte vom Wind gewölbt.
  f.mit({ stoff: farbe ? tuch : lack2, farbe: farbe ?? [1, 1, 1], gelenk: 0, stueck: 0 });
  const [a, b, c, d = c] = punkte;
  const p = (u: number, v: number): [number, number, number] => {
    const l = [a[0] + (d[0] - a[0]) * v, a[1] + (d[1] - a[1]) * v], r = [b[0] + (c[0] - b[0]) * v, b[1] + (c[1] - b[1]) * v];
    return [Math.sin(u * Math.PI) * Math.sin(Math.min(1, v + 0.12) * 2.6) * bauch, l[1] + (r[1] - l[1]) * u, l[0] + (r[0] - l[0]) * u];
  };
  for (let i = 0; i < 5; i++) for (let k = 0; k < 7; k++) f.flaeche(p(i / 5, k / 7), p((i + 1) / 5, k / 7), p((i + 1) / 5, (k + 1) / 7), p(i / 5, (k + 1) / 7));
}

function kabine(f: Form, B: number, L: number, y: number, h: number, z: number, farbe: Farbe = [0.5, 0.5, 0.49]) {
  f.mit({ stoff: matt, farbe }).quader(B, h, L, 0, y + h / 2, z).quader(B + 0.3, 0.1, L + 0.5, 0, y + h, z);
  const n = Math.max(1, Math.round(L / 1.6));
  f.mit({ stoff: fenster, farbe: [0.02, 0.024, 0.03] });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) f.quader(0.04, h * 0.45, (L / n) * 0.72, s * B * 0.503, y + h * 0.6, z - L / 2 + (L / n) * (i + 0.5));
  for (const s of [-1, 1]) f.quader(B * 0.85, h * 0.42, 0.04, 0, y + h * 0.62, z + s * (L / 2 + 0.01));
}

const reihe = (n: number, x: number, y: number, z0: number, z1: number, sitzt = false) => Array.from({ length: n }, (_, i): [number, number, number, boolean] => [i % 2 ? x : -x, y, z0 + ((z1 - z0) * (i + 0.5)) / n, sitzt]);
const weiss = () => ({ stoff: lack, farbe: [1, 1, 1] as Farbe });

const bauer: Record<Bootsart, (f: Form) => Omit<Boot, "form">> = {
  segel(f) {
    f.mit(weiss());
    rumpf(f, 8.5, 2.6, 0.95, 0.25);
    f.mit({ stoff: matt, farbe: [0.3, 0.2, 0.1] }).quader(1.8, 0.06, 6, 0, 0.92, -0.6).mit({ farbe: [0.5, 0.5, 0.48] }).quader(1.3, 0.45, 2.4, 0, 1.15, 0.3);
    f.mit({ stoff: metall, farbe: [0.5, 0.5, 0.52] }).stab([0, 0.9, 0.7], [0, 12, 0.7], 0.06, 0.04).stab([0, 1.9, 0.7], [0, 1.8, -3.2], 0.05);
    segel(f, [[0.55, 2.1], [-3.1, 2.0], [0.4, 11.6], [0.5, 11.7]], 0.55, null);
    segel(f, [[4.1, 1.3], [0.9, 1.7], [0.8, 10.2], [0.85, 10.3]], 0.5, null);
    spur(f, 8.5, 2.6, 6);
    return { lang: 8.5, tempo: 1.7, leute: [[0.5, 0.95, -2.6, true], [-0.5, 0.95, -2.9, true]] };
  },
  katamaran(f) {
    for (const s of [-1, 1]) f.bei(s * 2.2, 0, 0, () => { f.mit(weiss()); rumpf(f, 11, 1.1, 1.2, 0.2); });
    f.mit({ stoff: matt, farbe: [0.5, 0.5, 0.49] }).quader(4.6, 0.2, 7, 0, 1.2, -1);
    kabine(f, 3.6, 3.4, 1.3, 1.5, -0.6);
    f.mit({ stoff: metall, farbe: [0.5, 0.5, 0.52] }).stab([0, 1, 1.4], [0, 15, 1.4], 0.08, 0.05);
    segel(f, [[1.2, 3.6], [-3.8, 3.4], [0.6, 14.4], [1.2, 14.5]], 0.7, null);
    spur(f, 11, 4.6, 8);
    return { lang: 11, tempo: 2.4, leute: [[1.4, 1.3, 2.2, true], [-1.2, 1.3, 2.6, true], [0.6, 1.3, -3.4, false], [-1, 1.3, -3.3, true]] };
  },
  ausflug(f) {
    f.mit(weiss());
    rumpf(f, 30, 6, 1.5, 0.5, 0, 0.85);
    kabine(f, 5, 19, 1.4, 2.1, -1.5);
    f.mit({ stoff: matt, farbe: [0.34, 0.28, 0.2] }).quader(5.2, 0.08, 19, 0, 3.6, -1.5);
    f.mit({ stoff: metall, farbe: [0.5, 0.5, 0.52] });
    for (const s of [-1, 1]) { f.stab([s * 2.5, 4.6, -11], [s * 2.5, 4.6, 8], 0.03); for (let i = 0; i < 11; i++) f.stab([s * 2.5, 3.6, -11 + i * 1.9], [s * 2.5, 4.6, -11 + i * 1.9], 0.025, 0.025, 4); }
    f.mit({ stoff: lack2, farbe: [1, 1, 1] }).quader(4.4, 0.1, 6, 0, 6.0, -5.5);
    f.mit({ stoff: lampe, farbe: [1, 0.75, 0.4] });
    for (let i = 0; i < 14; i++) for (const s of [-1, 1]) f.kugel(0.08, s * 2.62, 3.5, -10.6 + i * 1.4, 5);
    spur(f, 30, 6, 16);
    return { lang: 30, tempo: 3, leute: [...reihe(12, 1.6, 3.6, -10, 7, true), ...reihe(8, 2.1, 3.6, -9, 7)] };
  },
  dampfer(f) {
    f.mit({ stoff: matt, farbe: [0.5, 0.5, 0.48] });
    rumpf(f, 34, 8, 1.5, 0.3, 0, 0.8);
    for (const y of [1.5, 4, 6.5]) { kabine(f, 7 - y * 0.25, 25 - y, y, 2.3, -1); f.mit({ stoff: matt, farbe: [0.34, 0.04, 0.03] }).quader(7.8 - y * 0.2, 0.14, 27 - y, 0, y + 2.4, -1); }
    f.mit({ stoff: matt, farbe: [0.02, 0.02, 0.02] });
    for (const s of [-1, 1]) f.stab([s * 1.8, 8, 7], [s * 1.8, 16, 7], 0.5, 0.45, 10).stab([s * 1.8, 15.6, 7], [s * 1.8, 16.6, 7], 0.5, 0.8, 10);
    f.mit({ stoff: matt, farbe: [0.5, 0.05, 0.03] });
    for (let i = 0; i < 10; i++) { const w = i * 0.314; f.stab([0, 2.6 + Math.cos(w) * 2.9, -19 + Math.sin(w) * 2.9], [0, 2.6 - Math.cos(w) * 2.9, -19 - Math.sin(w) * 2.9], 0.07); }
    for (const x of [-3, 3]) f.reifen(2.9, 0.12, x, 2.6, -19, 24);
    for (let i = 0; i < 12; i++) f.quader(6, 0.5, 0.08, 0, 2.6 + Math.cos(i * 0.524) * 2.8, -19 + Math.sin(i * 0.524) * 2.8, [i * 0.524, 0, 0]);
    f.mit({ stoff: lampe, farbe: [1, 0.75, 0.4] });
    for (const y of [3.7, 6.2, 8.7]) for (let i = 0; i < 16; i++) for (const s of [-1, 1]) f.kugel(0.1, s * 3.8, y, -13 + i * 1.6, 5);
    spur(f, 40, 8, 18);
    return { lang: 40, tempo: 2.4, leute: [...reihe(10, 3.3, 4, -11, 10), ...reihe(8, 3, 6.5, -10, 8)] };
  },
  faehre(f) {
    f.mit(weiss());
    rumpf(f, 38, 9.5, 2.6, 0.5, 0, 0.75);
    kabine(f, 8.6, 30, 2.5, 2.6, -1);
    kabine(f, 7.4, 22, 5.2, 2.3, -1);
    kabine(f, 5, 4, 7.6, 2, 5);
    f.mit({ stoff: lack2, farbe: [1, 1, 1] }).stab([0, 7.6, -5], [0, 11.6, -5.6], 1.3, 1.1, 12, true);
    spur(f, 38, 9.5, 26);
    return { lang: 38, tempo: 4.5, leute: [...reihe(12, 3.9, 5.2, -13, 11), ...reihe(8, 3.2, 7.6, -11, 2)] };
  },
  fischer(f) {
    f.mit(weiss());
    rumpf(f, 9.5, 3, 1.15, 0.7, 0.15);
    kabine(f, 1.7, 1.9, 1.0, 1.9, 0.9, [0.5, 0.49, 0.46]);
    f.mit({ stoff: matt, farbe: holz }).stab([0, 1, -0.6], [0, 5.2, -0.8], 0.06).stab([0, 2, -0.8], [0, 4.4, -4], 0.045).mit({ farbe: [0.05, 0.16, 0.2] }).quader(1.6, 0.5, 1.6, 0, 1.2, -2.6);
    f.mit({ farbe: [0.55, 0.16, 0.03] }).kugel(0.25, 0.9, 1.35, -1.7, 6).kugel(0.25, -0.8, 1.35, -3.4, 6);
    spur(f, 9.5, 3, 7);
    return { lang: 9.5, tempo: 2.4, leute: [[0.8, 1.0, -1.2, false], [-0.7, 1.0, -3.6, false]] };
  },
  motorboot(f) {
    f.mit(weiss());
    rumpf(f, 6.5, 2.3, 0.85, 0.3, 0, 0.9);
    f.mit({ stoff: lack2, farbe: [1, 1, 1] }).quader(2.32, 0.12, 4.4, 0, 0.62, -0.9).mit({ stoff: matt, farbe: [0.42, 0.38, 0.32] }).quader(1.5, 0.3, 0.6, 0, 1.0, -1.8);
    f.mit({ stoff: stoffe.glas, farbe: [0.02, 0.03, 0.04] }).quader(1.6, 0.5, 0.05, 0, 1.3, 0.5, [-0.6, 0, 0]);
    spur(f, 6.5, 2.3, 16);
    return { lang: 6.5, tempo: 8.5, leute: [[0.35, 0.72, -0.4, false], [-0.4, 0.7, -1.7, true]] };
  },
  gondel(f) {
    f.mit({ stoff: lack, farbe: [1, 1, 1] });
    rumpf(f, 10.5, 1.4, 0.62, 1.5, 1.1, 0.9);
    f.mit({ stoff: metall, farbe: [0.5, 0.5, 0.52] }).quader(0.05, 1.3, 0.35, 0, 1.9, 5.25).quader(0.05, 0.1, 0.6, 0, 1.75, 5.5).quader(0.05, 0.1, 0.6, 0, 1.5, 5.5);
    f.mit({ stoff: matt, farbe: [0.4, 0.02, 0.03] }).quader(0.95, 0.5, 0.2, 0, 0.9, -1.2).quader(0.95, 0.16, 0.6, 0, 0.66, -0.8).mit({ farbe: holz }).stab([0.4, 2.0, -3.3], [1.5, -0.2, -2.2], 0.03);
    return { lang: 10.5, tempo: 0.9, leute: [[0.25, 0.3, -0.75, true], [-0.25, 0.3, -0.75, true], [0, 0.95, -3.7, false]] };
  },
  dschunke(f) {
    f.mit({ stoff: matt, farbe: [0.2, 0.09, 0.04] });
    rumpf(f, 18, 5, 1.8, 0.8, 1.7, 0.5);
    kabine(f, 3.4, 4.5, 1.9, 1.9, -4.5, [0.24, 0.11, 0.05]);
    for (const [z, h, b] of [[4, 9, 4.2], [-0.8, 12, 5.6]]) {
      f.mit({ stoff: matt, farbe: holz }).stab([0, 1.4, z], [0, h + 2.6, z], 0.12);
      segel(f, [[z + b * 0.3, 2.6], [z - b * 0.7, 2.9], [z - b * 0.5, h + 2.4], [z + b * 0.35, h + 1.2]], 0.5, null);
      f.mit({ stoff: matt, farbe: [0.13, 0.07, 0.04] });
      for (let i = 1; i < 6; i++) f.stab([0.12, 2.6 + (h - 1.2) * (i / 6), z + b * 0.33], [0.12, 2.9 + (h - 0.3) * (i / 6), z - b * 0.66], 0.05, 0.05, 4);
    }
    spur(f, 18, 5, 8);
    return { lang: 18, tempo: 1.8, leute: [[1.3, 1.6, 1.4, false], [-1.2, 1.6, 2.4, false], [0.6, 1.6, -1.8, true]] };
  },
  dhau(f) {
    f.mit({ stoff: matt, farbe: [0.24, 0.13, 0.06] });
    rumpf(f, 15, 4.2, 1.5, 1.4, 0.7, 0.75);
    f.mit({ stoff: matt, farbe: holz }).stab([0, 1, 1.4], [0, 9, 2.4], 0.12).stab([0, 2.6, 6.8], [0, 13, -4.2], 0.09);
    segel(f, [[6.6, 2.7], [-4.6, 2.6], [-4.0, 12.7], [-3.9, 12.8]], 0.9, null);
    f.mit({ stoff: matt, farbe: [0.42, 0.34, 0.22] }).quader(3, 0.08, 4, 0, 3.6, -4.5);
    for (const s of [-1, 1]) for (const z of [-6.4, -2.6]) f.mit({ farbe: holz }).stab([s * 1.4, 1.4, z], [s * 1.4, 3.6, z], 0.05);
    spur(f, 15, 4.2, 8);
    return { lang: 15, tempo: 2, leute: [[0.9, 1.4, -3.5, false], [-0.9, 1.4, -5, true], [0.5, 1.4, 3.4, true]] };
  },
  langboot(f) {
    f.mit({ stoff: matt, farbe: [0.26, 0.13, 0.05] });
    rumpf(f, 12, 1.6, 0.7, 1.9, 0.1, 0.6);
    f.mit({ stoff: lack, farbe: [1, 1, 1] }).quader(1.7, 0.1, 6, 0, 2.2, -0.6).quader(1.5, 0.16, 6.6, 0, 0.72, -0.5);
    for (const s of [-1, 1]) for (const z of [-3.4, -0.6, 2.2]) f.mit({ stoff: matt, farbe: holz }).stab([s * 0.7, 0.6, z], [s * 0.75, 2.2, z], 0.03);
    for (const [i, c] of ([[0.6, 0.05, 0.1], [0.62, 0.45, 0.05], [0.05, 0.3, 0.5]] as Farbe[]).entries()) f.mit({ stoff: tuch, farbe: c, stueck: 0 }).quader(0.5 - i * 0.1, 0.5, 0.12, 0, 2.1 - i * 0.22, 5.55 - i * 0.05);
    f.mit({ stoff: metall, farbe: [0.3, 0.3, 0.3] }).stab([0, 1.0, -5.4], [0.3, 0.1, -9], 0.04).quader(0.4, 0.4, 0.7, 0, 1.1, -5.4);
    spur(f, 14, 1.7, 14);
    return { lang: 12, tempo: 5.5, leute: [[0, 0.7, -4.7, false], ...reihe(6, 0.35, 0.42, -3, 2.6, true)] };
  },
  kanu(f) {
    f.mit(weiss());
    rumpf(f, 6.4, 0.8, 0.4, 0.5, 0.5, 0.6);
    f.mit({ stoff: matt, farbe: holz }).stab([2.1, 0.1, -2], [2.1, 0.1, 2], 0.09).stab([0, 0.45, -1.1], [2.1, 0.12, -1.1], 0.03).stab([0, 0.45, 1.1], [2.1, 0.12, 1.1], 0.03);
    f.stab([0.6, -0.2, -1.4], [-0.2, 1.4, -1.0], 0.02).stab([-0.7, -0.2, 0.9], [0.2, 1.4, 1.2], 0.02);
    return { lang: 6.4, tempo: 1.7, leute: [[0, 0.02, -1.4, true], [0, 0.02, 1, true]] };
  },
  ruder(f) {
    f.mit(weiss());
    rumpf(f, 4.6, 1.5, 0.52, 0.3, 0.1);
    f.mit({ stoff: matt, farbe: holz }).quader(1.3, 0.05, 0.3, 0, 0.42, -1.2).quader(1.3, 0.05, 0.3, 0, 0.42, 0.4).stab([0.5, 0.75, 0], [2.2, 0.0, -0.4], 0.025).stab([-0.5, 0.75, 0], [-2.2, 0.0, -0.4], 0.025);
    return { lang: 4.6, tempo: 0.9, leute: [[0, 0.02, 0.3, true], [0, 0.02, -1.3, true]] };
  },
  frachter(f) {
    f.mit(weiss());
    rumpf(f, 150, 24, 9, 4, 0, 0.45);
    const farben: Farbe[] = [[0.42, 0.06, 0.03], [0.03, 0.16, 0.34], [0.46, 0.28, 0.04], [0.06, 0.24, 0.14], [0.4, 0.4, 0.39], [0.34, 0.14, 0.05]];
    f.mit({ stoff: matt });
    for (let z = 0; z < 8; z++) for (let x = 0; x < 6; x++) for (let y = 0, h = 2 + ((z * 7 + x * 5) % 4); y < h; y++) f.mit({ farbe: farben[(z * 5 + x * 3 + y * 7) % 6] }).quader(3.4, 2.5, 12, -9.4 + x * 3.7, 10.2 + y * 2.6, 52 - z * 13);
    kabine(f, 21, 9, 8, 20, -60);
    f.mit({ stoff: lack2, farbe: [1, 1, 1] }).quader(6, 9, 6, 0, 30, -68);
    spur(f, 150, 24, 60);
    return { lang: 150, tempo: 3.5, leute: [] };
  },
  jetski(f) {
    f.mit(weiss());
    rumpf(f, 3, 1.05, 0.5, 0.3, 0, 0.9);
    f.mit({ stoff: matt, farbe: [0.02, 0.02, 0.022] }).quader(0.4, 0.28, 1.3, 0, 0.66, -0.6).stab([-0.4, 1.05, 0.35], [0.4, 1.05, 0.35], 0.03).stab([0, 0.5, 0.6], [0, 1.05, 0.35], 0.06);
    spur(f, 3, 1.4, 15);
    return { lang: 3, tempo: 11, leute: [[0, 0.32, -0.45, true]] };
  },
  tretboot(f) {
    for (const s of [-1, 1]) f.bei(s * 0.6, 0, 0, () => { f.mit(weiss()); rumpf(f, 3, 0.5, 0.45, 0.1); });
    f.mit({ stoff: lack2, farbe: [1, 1, 1] }).quader(1.5, 0.1, 1.6, 0, 0.5, -0.2).quader(1.3, 0.5, 0.12, 0, 0.8, -0.8);
    return { lang: 3, tempo: 0.7, leute: [[0.34, 0.1, -0.5, true], [-0.34, 0.1, -0.5, true]] };
  },
  stehpaddel(f) {
    f.mit(weiss()).kugel([0.4, 0.07, 1.7], 0, 0.05, 0, 12).mit({ stoff: matt, farbe: holz }).stab([0.42, -0.2, 0.3], [0.2, 1.75, 0.35], 0.018);
    return { lang: 3.4, tempo: 0.8, leute: [[0, 0.1, 0, false]] };
  },
  surfbrett(f) {
    f.mit(weiss()).kugel([0.32, 0.06, 1.1], 0, 0.06, 0, 12);
    spur(f, 1.6, 0.7, 7);
    return { lang: 2.2, tempo: 4, leute: [[0, 0.1, -0.1, false]] };
  },
  wassertaxi(f) {
    f.mit(weiss());
    rumpf(f, 14, 3.4, 1.05, 0.4, 0, 0.8);
    f.mit({ stoff: lack2, farbe: [1, 1, 1] }).quader(3.44, 0.2, 10, 0, 0.8, -1);
    kabine(f, 2.8, 8.5, 1, 1.5, -1.4);
    spur(f, 14, 3.4, 16);
    return { lang: 14, tempo: 5.5, leute: [[0.6, 1.0, 3.8, false], [-0.5, 1.0, -6.1, false]] };
  },
  schlepper(f) {
    f.mit(weiss());
    rumpf(f, 20, 7, 2.2, 1, 0, 0.6);
    kabine(f, 4.6, 6, 2.1, 2.4, 1.6);
    kabine(f, 3.4, 3, 4.7, 2.1, 2.2);
    f.mit({ stoff: lack2, farbe: [1, 1, 1] }).stab([0, 4.6, -1.5], [0, 8.2, -1.8], 0.7, 0.6, 12, true);
    f.mit({ stoff: stoffe.gummi, farbe: [0.015, 0.015, 0.016] });
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) f.reifen(0.5, 0.16, s * 3.45, 1.4, -7 + i * 2, 10);
    spur(f, 20, 7, 16);
    return { lang: 20, tempo: 3, leute: [[1.6, 2.1, -4, false]] };
  },
  floss(f) {
    f.mit({ stoff: matt, farbe: [0.34, 0.28, 0.13] });
    for (let i = 0; i < 9; i++) f.stab([-0.8 + i * 0.2, 0.08, -4], [-0.8 + i * 0.2, 0.08 + (i % 2) * 0.03, 4.2], 0.1, 0.08, 6, true);
    f.mit({ farbe: holz }).stab([0.9, -0.4, -2.6], [0.3, 3.2, -2.9], 0.03).mit({ farbe: [0.4, 0.3, 0.16] }).quader(0.6, 0.5, 0.6, 0, 0.4, 1.2);
    f.mit({ stoff: lampe, farbe: [1, 0.6, 0.2] }).kugel(0.16, 0.5, 1.4, 3.4, 7);
    return { lang: 8, tempo: 0.7, leute: [[0.1, 0.16, -2.8, false]] };
  },
  eisscholle(f) {
    f.mit({ stoff: matt, farbe: [0.6, 0.68, 0.74] }).schlauch([{ m: [0, -0.5, 0], a: 5, b: 4 }, { m: [0, 0.4, 0], a: 5.6, b: 4.4 }, { m: [0.2, 0.7, 0.1], a: 5.2, b: 4.1 }], 9);
    f.mit({ farbe: [0.62, 0.66, 0.7] }).schlauch([{ m: [-1.5, 0.6, 0.4], a: 2.4, b: 1.8 }, { m: [-1.2, 2, 0.6], a: 1.2, b: 0.9 }, { m: [-0.9, 2.8, 0.5], a: 0.2, b: 0.2 }], 7);
    return { lang: 11, tempo: 0.15, leute: [] };
  },
};

const fertig = new Map<Bootsart, Boot>();
export function boot(art: Bootsart): Boot {
  let ergebnis = fertig.get(art);
  if (!ergebnis) {
    const f = new Form();
    const rest = bauer[art](f);
    fertig.set(art, (ergebnis = { form: f.fertig(), ...rest }));
  }
  return ergebnis;
}
