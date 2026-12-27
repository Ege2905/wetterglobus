import * as THREE from "three";
import { himmel } from "../glsl.ts";
import { beleuchtung, type Gemeinsam } from "../material.ts";
import { Form, type Farbe, type Ring } from "./form.ts";
import { laternen, type Lebenslicht } from "./licht.ts";

export type Tierart =
  | "hund" | "katze" | "pferd" | "esel" | "kuh" | "ochse" | "kamel" | "ziege" | "schaf" | "lama" | "zebra" | "giraffe" | "elefant" | "rentier" | "antilope" | "affe" | "huhn" | "pfau"
  | "kaenguru" | "pinguin" | "robbe" | "taube" | "moewe" | "milan" | "papagei" | "ibis";

/** Muster: 0 einfarbig, 1 Streifen, 2 Netz wie bei der Giraffe, 3 große Flecken, 4 Wolle. */
type Bau = {
  schulter: number; lang: number; dick: number; bein: number; hals: number; steil: number; kopf: [number, number]; farbe: Farbe;
  muster?: number; beine?: Farbe; ohren?: number; schwanz?: number; mähne?: Farbe; hoecker?: number; hoerner?: "kurz" | "lang" | "geweih"; bauch?: number;
};

/** Gelenke: 1 bis 4 Beine, 5 Kopf und Hals, 6 Schwanz, 7 und 8 Flügel. Die dritte Zahl je Ecke ist die Höhe des Drehpunkts. */
function vierbeiner(f: Form, t: Bau) {
  const { schulter: h, lang: L, dick: d, bein, hals, steil, kopf: [kg, kl], muster = 0, bauch = 1 } = t;
  const mitte = h - d * 0.85;
  const r = (z: number, y: number, a: number, b: number): Ring => ({ m: [0, y, z], a, b });
  const fell = () => f.mit({ stoff: muster, farbe: t.farbe, gelenk: 0, stueck: 0 });
  fell().schlauch([r(-L / 2, mitte + d * 0.2, d * 0.35, d * 0.4), r(-L * 0.42, mitte + d * 0.08, d * 0.78, d * 0.86), r(-L * 0.15, mitte - d * 0.08 * bauch, d * 0.86 * bauch, d * 0.96), r(L * 0.15, mitte - d * 0.05, d * 0.82, d * 0.98), r(L * 0.38, mitte + d * 0.05, d * 0.74, d * 0.98), r(L / 2, mitte + d * 0.22, d * 0.45, d * 0.6)], 12, false);
  if (t.hoecker) f.kugel([d * 0.5, t.hoecker, L * 0.2], 0, h + t.hoecker * 0.1, -L * 0.03, 9);
  const huefte = mitte;
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([s, v], i) => {
    const [x, z] = [s * d * 0.5, v * L * 0.36];
    f.mit({ stoff: muster, farbe: t.farbe, gelenk: i + 1, stueck: huefte }).stab([x, huefte, z], [x, huefte * 0.5, z - v * 0.0 - (v < 0 ? -0.03 : 0.0) * h], bein * 1.55, bein * 0.9, 7);
    f.mit({ farbe: t.beine ?? t.farbe }).stab([x, huefte * 0.52, z + (v < 0 ? 0.03 * h : 0)], [x, 0.04, z], bein * 0.92, bein * 0.62, 6).mit({ stoff: 0, farbe: [0.03, 0.026, 0.022] }).stab([x, 0.05, z + 0.01], [x, 0, z + 0.02], bein * 0.85, bein * 1.05, 6, true);
  });
  // Hals und Kopf
  const [c, s] = [Math.cos(steil), Math.sin(steil)];
  const an = [mitte + d * 0.35, L * 0.42];
  const ende = [an[0] + s * hals, an[1] + c * hals];
  f.mit({ stoff: muster, farbe: t.farbe, gelenk: 5, stueck: an[0] });
  const punkte = [0, 0.5, 1].map((k): Ring => ({ m: [0, an[0] + (ende[0] - an[0]) * k, an[1] + (ende[1] - an[1]) * k], a: d * 0.48 * (1 - k) + kg * 0.72 * k, b: d * 0.62 * (1 - k) + kg * 0.8 * k }));
  f.schlauch(punkte, 9, steil > 0.8);
  f.schlauch([r(ende[1] - kg * 0.8, ende[0] + kg * 0.2, kg * 0.6, kg * 0.7), r(ende[1] + kg * 0.2, ende[0] + kg * 0.18, kg * 0.85, kg * 0.95), r(ende[1] + kl * 0.55, ende[0] - kg * 0.15, kg * 0.6, kg * 0.62), r(ende[1] + kl, ende[0] - kg * 0.4, kg * 0.45, kg * 0.42)], 9, false);
  f.mit({ stoff: 0, farbe: [0.012, 0.01, 0.01] });
  for (const q of [-1, 1]) f.kugel(kg * 0.13, q * kg * 0.78, ende[0] + kg * 0.45, ende[1] + kg * 0.35, 5);
  f.kugel([kg * 0.3, kg * 0.22, kg * 0.15], 0, ende[0] - kg * 0.25, ende[1] + kl, 5);
  f.mit({ farbe: t.farbe });
  const o = t.ohren ?? kg * 0.7;
  for (const q of [-1, 1]) f.kugel([o * 0.3, o, o * 0.22], q * kg * 0.65, ende[0] + kg * 0.95 + o * 0.5, ende[1] - kg * 0.15, 6);
  if (t.mähne) f.mit({ farbe: t.mähne }).schlauch([0, 0.5, 1].map((k): Ring => ({ m: [0, an[0] + d * 0.35 + (ende[0] + kg - an[0] - d * 0.35) * k, an[1] - d * 0.35 + (ende[1] - kg * 0.4 - an[1] + d * 0.35) * k], a: 0.03, b: kg * 0.75 })), 6, true);
  if (t.hoerner) {
    f.mit({ farbe: t.hoerner === "geweih" ? [0.2, 0.14, 0.09] : [0.3, 0.26, 0.2] });
    for (const q of [-1, 1]) {
      const [x, y, z] = [q * kg * 0.5, ende[0] + kg * 0.9, ende[1] - kg * 0.1];
      if (t.hoerner === "kurz") f.stab([x, y, z], [x * 1.5, y + kg * 1.1, z - kg * 0.5], kg * 0.14, 0.004, 5);
      if (t.hoerner === "lang") f.stab([x, y, z], [q * kg * 2.4, y + kg * 1.2, z], kg * 0.2, kg * 0.12, 6).stab([q * kg * 2.4, y + kg * 1.2, z], [q * kg * 2.6, y + kg * 3, z + kg * 0.3], kg * 0.12, 0.006, 6);
      if (t.hoerner === "geweih") {
        f.stab([x, y, z], [q * kg * 2.2, y + kg * 2, z - kg * 1.4], 0.02, 0.016, 5).stab([q * kg * 2.2, y + kg * 2, z - kg * 1.4], [q * kg * 2.6, y + kg * 4.4, z], 0.016, 0.008, 5);
        for (const k of [0.3, 0.6, 0.9]) f.stab([q * kg * (2.2 + k * 0.4), y + kg * (2 + k * 2.4), z - kg * 1.4 * (1 - k)], [q * kg * (2.3 + k), y + kg * (2.8 + k * 2.8), z + kg * (0.8 - k)], 0.01, 0.005, 4);
      }
    }
  }
  const sw = t.schwanz ?? 0;
  if (sw) f.mit({ farbe: t.mähne ?? t.farbe, gelenk: 6, stueck: mitte + d * 0.4 }).stab([0, mitte + d * 0.4, -L / 2], [0, mitte + d * 0.4 - sw * 0.8, -L / 2 - sw * 0.5], 0.03 + d * 0.05, 0.03 + d * 0.08, 6);
}

function vogel(f: Form, spann: number, leib: number, ton: Farbe, spitze: Farbe, schnabel: Farbe, beine = 0.04) {
  f.mit({ stoff: 0, gelenk: 0, farbe: ton }).schlauch([{ m: [0, beine + leib * 0.3, -leib * 0.5], a: leib * 0.05, b: leib * 0.03 }, { m: [0, beine + leib * 0.28, -leib * 0.1], a: leib * 0.17, b: leib * 0.17 }, { m: [0, beine + leib * 0.34, leib * 0.22], a: leib * 0.15, b: leib * 0.16 }, { m: [0, beine + leib * 0.48, leib * 0.4], a: leib * 0.08, b: leib * 0.09 }], 8, false);
  f.mit({ gelenk: 5, stueck: beine + leib * 0.45 }).kugel(leib * 0.12, 0, beine + leib * 0.55, leib * 0.45, 7).mit({ farbe: schnabel }).stab([0, beine + leib * 0.54, leib * 0.53], [0, beine + leib * 0.5, leib * 0.7], leib * 0.035, 0.002, 4);
  f.mit({ farbe: schnabel, gelenk: 0 }).stab([0.02, beine + leib * 0.2, 0], [0.02, 0, 0.01], 0.006, 0.006, 3).stab([-0.02, beine + leib * 0.2, 0], [-0.02, 0, 0.01], 0.006, 0.006, 3);
  for (const s of [1, -1]) {
    const y = beine + leib * 0.38;
    f.mit({ gelenk: s > 0 ? 7 : 8, stueck: y, farbe: ton }).flaeche([s * leib * 0.1, y, leib * 0.2], [s * spann * 0.24, y + 0.01, leib * 0.26], [s * spann * 0.24, y, -leib * 0.16], [s * leib * 0.1, y, -leib * 0.22]);
    f.mit({ farbe: spitze }).flaeche([s * spann * 0.24, y + 0.01, leib * 0.26], [s * spann * 0.5, y, -leib * 0.02], [s * spann * 0.4, y, -leib * 0.18], [s * spann * 0.24, y, -leib * 0.16]);
  }
  f.mit({ gelenk: 0, farbe: spitze }).flaeche([-leib * 0.05, beine + leib * 0.3, -leib * 0.4], [leib * 0.05, beine + leib * 0.3, -leib * 0.4], [leib * 0.14, beine + leib * 0.3, -leib * 0.8], [-leib * 0.14, beine + leib * 0.3, -leib * 0.8]);
}

const bauer: Record<Tierart, (f: Form) => void> = {
  hund: (f) => vierbeiner(f, { schulter: 0.56, lang: 0.68, dick: 0.14, bein: 0.026, hals: 0.2, steil: 0.9, kopf: [0.085, 0.17], farbe: [0.3, 0.18, 0.08], ohren: 0.06, schwanz: 0.3 }),
  katze: (f) => vierbeiner(f, { schulter: 0.26, lang: 0.38, dick: 0.075, bein: 0.014, hals: 0.09, steil: 0.7, kopf: [0.048, 0.055], farbe: [0.26, 0.15, 0.07], ohren: 0.03, schwanz: 0.26 }),
  pferd: (f) => vierbeiner(f, { schulter: 1.55, lang: 1.75, dick: 0.34, bein: 0.055, hals: 0.85, steil: 0.95, kopf: [0.13, 0.46], farbe: [0.16, 0.075, 0.035], beine: [0.05, 0.03, 0.02], ohren: 0.08, schwanz: 0.8, mähne: [0.02, 0.016, 0.014] }),
  esel: (f) => vierbeiner(f, { schulter: 1.12, lang: 1.25, dick: 0.25, bein: 0.04, hals: 0.5, steil: 0.75, kopf: [0.11, 0.34], farbe: [0.2, 0.18, 0.16], ohren: 0.16, schwanz: 0.5, mähne: [0.05, 0.045, 0.04] }),
  kuh: (f) => vierbeiner(f, { schulter: 1.4, lang: 1.9, dick: 0.42, bein: 0.06, hals: 0.5, steil: 0.25, kopf: [0.15, 0.4], farbe: [0.42, 0.4, 0.36], muster: 3, ohren: 0.1, schwanz: 0.8, hoerner: "kurz", bauch: 1.1 }),
  ochse: (f) => vierbeiner(f, { schulter: 1.45, lang: 1.9, dick: 0.42, bein: 0.062, hals: 0.5, steil: 0.3, kopf: [0.15, 0.4], farbe: [0.44, 0.38, 0.29], ohren: 0.12, schwanz: 0.8, hoecker: 0.18, hoerner: "lang", bauch: 1.05 }),
  kamel: (f) => vierbeiner(f, { schulter: 1.85, lang: 1.75, dick: 0.42, bein: 0.062, hals: 1.05, steil: 0.75, kopf: [0.14, 0.36], farbe: [0.36, 0.24, 0.13], ohren: 0.05, schwanz: 0.5, hoecker: 0.5 }),
  ziege: (f) => vierbeiner(f, { schulter: 0.72, lang: 0.85, dick: 0.19, bein: 0.026, hals: 0.3, steil: 0.8, kopf: [0.075, 0.18], farbe: [0.36, 0.3, 0.22], muster: 3, ohren: 0.07, schwanz: 0.1, hoerner: "kurz" }),
  schaf: (f) => vierbeiner(f, { schulter: 0.78, lang: 0.95, dick: 0.27, bein: 0.03, hals: 0.22, steil: 0.6, kopf: [0.085, 0.18], farbe: [0.5, 0.47, 0.4], muster: 4, beine: [0.05, 0.045, 0.04], ohren: 0.06, schwanz: 0.12 }),
  lama: (f) => vierbeiner(f, { schulter: 1.15, lang: 1.1, dick: 0.28, bein: 0.042, hals: 0.72, steil: 1.35, kopf: [0.09, 0.2], farbe: [0.46, 0.38, 0.28], muster: 4, ohren: 0.09, schwanz: 0.2 }),
  zebra: (f) => vierbeiner(f, { schulter: 1.35, lang: 1.55, dick: 0.33, bein: 0.05, hals: 0.65, steil: 0.85, kopf: [0.12, 0.38], farbe: [0.52, 0.51, 0.48], muster: 1, ohren: 0.1, schwanz: 0.5, mähne: [0.03, 0.03, 0.03] }),
  giraffe: (f) => vierbeiner(f, { schulter: 3.0, lang: 1.9, dick: 0.5, bein: 0.085, hals: 2.3, steil: 1.2, kopf: [0.17, 0.5], farbe: [0.46, 0.33, 0.17], muster: 2, beine: [0.44, 0.36, 0.24], ohren: 0.13, schwanz: 0.9, hoerner: "kurz" }),
  elefant: (f) => {
    const t: Bau = { schulter: 2.7, lang: 2.7, dick: 0.95, bein: 0.2, hals: 0.5, steil: 0.35, kopf: [0.46, 0.4], farbe: [0.16, 0.145, 0.135], ohren: 0.01, schwanz: 1.0, bauch: 1.05 };
    vierbeiner(f, t);
    f.mit({ stoff: 0, farbe: t.farbe, gelenk: 5, stueck: 2.2 });
    f.stab([0, 1.95, 2.1], [0, 1.1, 2.45], 0.2, 0.12, 8).stab([0, 1.12, 2.44], [0, 0.4, 2.32], 0.12, 0.07, 8);
    for (const s of [-1, 1]) f.kugel([0.07, 0.62, 0.48], s * 0.62, 2.05, 1.32, 9).mit({ farbe: [0.55, 0.5, 0.4] }).stab([s * 0.2, 1.8, 2.05], [s * 0.26, 1.35, 2.6], 0.055, 0.015, 6).mit({ farbe: t.farbe });
  },
  rentier: (f) => vierbeiner(f, { schulter: 1.1, lang: 1.3, dick: 0.27, bein: 0.036, hals: 0.45, steil: 0.6, kopf: [0.1, 0.27], farbe: [0.24, 0.19, 0.15], ohren: 0.08, schwanz: 0.12, hoerner: "geweih" }),
  antilope: (f) => vierbeiner(f, { schulter: 0.95, lang: 1.05, dick: 0.2, bein: 0.024, hals: 0.42, steil: 1.0, kopf: [0.075, 0.2], farbe: [0.4, 0.22, 0.1], beine: [0.44, 0.34, 0.22], ohren: 0.1, schwanz: 0.18, hoerner: "kurz" }),
  affe: (f) => vierbeiner(f, { schulter: 0.42, lang: 0.42, dick: 0.11, bein: 0.026, hals: 0.12, steil: 0.7, kopf: [0.07, 0.07], farbe: [0.24, 0.19, 0.13], ohren: 0.03, schwanz: 0.4 }),
  huhn: (f) => { vogel(f, 0.3, 0.36, [0.36, 0.13, 0.045], [0.04, 0.05, 0.045], [0.5, 0.3, 0.05], 0.12); f.mit({ gelenk: 5, stueck: 0.28, farbe: [0.5, 0.02, 0.02] }).kugel([0.012, 0.04, 0.04], 0, 0.38, 0.17, 5); },
  pfau: (f) => {
    vogel(f, 0.4, 0.6, [0.01, 0.08, 0.3], [0.03, 0.12, 0.08], [0.3, 0.3, 0.3], 0.3);
    f.mit({ gelenk: 6, stueck: 0.45 });
    for (let i = 0; i < 17; i++) { const w = -1.45 + i * 0.181; f.mit({ farbe: [0.02, 0.16, 0.09] }).stab([0, 0.48, -0.25], [Math.sin(w) * 1.15, 0.5 + Math.cos(w) * 1.15, -0.45], 0.012, 0.03, 4).mit({ farbe: [0.02, 0.1, 0.4] }).kugel([0.07, 0.07, 0.01], Math.sin(w) * 1.12, 0.5 + Math.cos(w) * 1.12, -0.43, 6); }
  },
  kaenguru(f) {
    const farbe: Farbe = [0.3, 0.17, 0.09];
    f.mit({ stoff: 0, farbe }).schlauch([{ m: [0, 0.42, -0.2], a: 0.17, b: 0.17 }, { m: [0, 0.68, -0.08], a: 0.2, b: 0.2 }, { m: [0, 0.98, 0.04], a: 0.13, b: 0.13 }, { m: [0, 1.2, 0.1], a: 0.07, b: 0.07 }], 10);
    f.stab([0, 0.45, -0.28], [0, 0.06, -1.1], 0.1, 0.03, 7);
    for (const [i, s] of [[1, 1], [2, -1]]) f.mit({ gelenk: i, stueck: 0.5 }).stab([s * 0.14, 0.55, -0.05], [s * 0.17, 0.28, 0.12], 0.1, 0.06, 7).stab([s * 0.17, 0.3, 0.12], [s * 0.17, 0.06, -0.12], 0.05, 0.035, 6).quader(0.07, 0.05, 0.36, s * 0.17, 0.03, 0.02).mit({ gelenk: 0 }).stab([s * 0.12, 1.02, 0.1], [s * 0.1, 0.8, 0.27], 0.03, 0.02, 5);
    f.mit({ gelenk: 5, stueck: 1.2 }).kugel([0.075, 0.085, 0.13], 0, 1.3, 0.17, 8);
    for (const s of [-1, 1]) f.kugel([0.025, 0.1, 0.03], s * 0.05, 1.44, 0.1, 6);
  },
  pinguin(f) {
    f.mit({ stoff: 0, farbe: [0.016, 0.018, 0.024] }).schlauch([{ m: [0, 0.03, 0], a: 0.11, b: 0.1 }, { m: [0, 0.2, 0], a: 0.13, b: 0.12 }, { m: [0, 0.42, 0], a: 0.09, b: 0.085 }, { m: [0, 0.5, 0.01], a: 0.06, b: 0.06 }], 10).kugel([0.055, 0.06, 0.065], 0, 0.55, 0.02, 8);
    f.mit({ farbe: [0.52, 0.52, 0.5] }).kugel([0.1, 0.19, 0.06], 0, 0.23, 0.075, 8).mit({ farbe: [0.02, 0.02, 0.02] }).stab([0, 0.55, 0.07], [0, 0.54, 0.14], 0.012, 0.003, 4);
    for (const s of [-1, 1]) f.quader(0.02, 0.24, 0.08, s * 0.14, 0.27, 0, [0, 0, s * 0.2]);
  },
  robbe(f) {
    f.mit({ stoff: 0, farbe: [0.11, 0.08, 0.06] }).schlauch([{ m: [0, 0.08, -0.95], a: 0.12, b: 0.05 }, { m: [0, 0.16, -0.6], a: 0.17, b: 0.15 }, { m: [0, 0.27, 0], a: 0.3, b: 0.27 }, { m: [0, 0.4, 0.5], a: 0.23, b: 0.25 }, { m: [0, 0.62, 0.75], a: 0.13, b: 0.14 }], 10, false).mit({ gelenk: 5, stueck: 0.6 }).kugel([0.12, 0.12, 0.17], 0, 0.72, 0.86, 8).mit({ gelenk: 0 });
    for (const s of [-1, 1]) f.kugel([0.2, 0.03, 0.09], s * 0.36, 0.05, 0.4, 6);
  },
  taube: (f) => vogel(f, 0.62, 0.32, [0.17, 0.18, 0.21], [0.07, 0.075, 0.09], [0.35, 0.12, 0.08], 0.05),
  moewe: (f) => vogel(f, 1.25, 0.48, [0.58, 0.59, 0.6], [0.26, 0.27, 0.29], [0.6, 0.35, 0.03], 0.1),
  milan: (f) => vogel(f, 1.7, 0.6, [0.09, 0.055, 0.035], [0.05, 0.03, 0.02], [0.3, 0.25, 0.05], 0.08),
  papagei: (f) => vogel(f, 0.9, 0.62, [0.5, 0.02, 0.02], [0.02, 0.1, 0.45], [0.05, 0.05, 0.05], 0.05),
  ibis: (f) => vogel(f, 1.2, 0.55, [0.58, 0.57, 0.54], [0.05, 0.05, 0.05], [0.05, 0.05, 0.05], 0.34),
};

const fertig = new Map<Tierart, THREE.BufferGeometry>();
export function tierform(art: Tierart): THREE.BufferGeometry {
  let form = fertig.get(art);
  if (!form) {
    const f = new Form();
    bauer[art](f);
    fertig.set(art, (form = f.fertig()));
  }
  return form;
}

/** `aGang` ist Schritt, Ausschlag, Flügel (0 angelegt, 1 fliegt, 2 segelt) und Größe. */
export const tierbewegung = /* glsl */ `
attribute vec3 aFarbe, aTeil;
attribute vec4 aOrt, aGang;
uniform float uFallzeit;
void drehe(inout vec2 p, vec2 um, float w) {
  p -= um;
  p = vec2(p.x * cos(w) + p.y * sin(w), p.y * cos(w) - p.x * sin(w)) + um;
}
void stelle(inout vec3 p, inout vec3 n) {
  int gelenk = int(aTeil.y + 0.5);
  float h = aTeil.z, A = aGang.y, ph = aGang.x;
  float t = uFallzeit + aOrt.x * 3.1 + aOrt.w;
  if (gelenk >= 1 && gelenk <= 4) {
    float versatz = gelenk == 1 ? 0.0 : gelenk == 2 ? 3.14 : gelenk == 3 ? 3.9 : 0.75;
    float w = A * 0.45 * sin(ph + versatz);
    drehe(p.yz, vec2(h, (gelenk <= 2 ? 1.0 : -1.0) * abs(p.z)), w);
    p.y += A * 0.06 * h * max(0.0, cos(ph + versatz)) * smoothstep(h * 0.6, 0.0, position.y);
  }
  if (gelenk == 5) {
    // Stehende Tiere fressen ab und zu vom Boden oder schauen sich um.
    float ruhe = 1.0 - min(A, 1.0);
    float frisst = smoothstep(0.1, 0.6, sin(t * 0.35)) * ruhe * step(aGang.z, 0.5);
    float pickt = h < 0.5 ? frisst * (0.8 + 0.5 * sin(t * 9.0)) : frisst * 0.85;
    drehe(p.yz, vec2(h, 0.0 + position.z * 0.0), -pickt * 0.9 - A * 0.05 * sin(ph * 2.0));
    p.x += (p.z) * 0.18 * sin(t * 0.7) * ruhe;
  }
  if (gelenk == 6) p.x += (h - p.y) * 0.45 * sin(t * 2.2);
  if (gelenk >= 7) {
    float s = gelenk == 7 ? 1.0 : -1.0;
    if (aGang.z < 0.5) { p.z -= abs(p.x) * 0.9; p.x *= 0.22; p.y -= 0.02; }
    else {
      float schlag = aGang.z < 1.5 ? sin(uFallzeit * (h < 0.3 ? 15.0 : 8.0) + ph) * 0.75 + 0.12 : 0.14 + 0.05 * sin(uFallzeit * 0.9 + ph);
      float w = schlag * (0.6 + 0.8 * smoothstep(0.0, 0.5, abs(p.x)));
      p.xy = vec2(p.x * cos(w), p.y + abs(p.x) * sin(w));
    }
  }
  p *= aGang.w;
  float c = cos(aOrt.w), s = sin(aOrt.w);
  p.xz = vec2(p.x * c + p.z * s, p.z * c - p.x * s);
  n.xz = vec2(n.x * c + n.z * s, n.z * c - n.x * s);
  p += aOrt.xyz;
}
`;

export function tierstoff(gemeinsam: Gemeinsam, licht: Lebenslicht): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...gemeinsam, ...licht },
    vertexShader: /* glsl */ `
      ${tierbewegung}
      attribute vec3 aTon;
      varying vec3 vOrt, vNormale, vFarbe, vStelle;
      varying vec2 vArt;
      void main() {
        vec3 p = position, n = normal;
        stelle(p, n);
        vFarbe = aFarbe * aTon;
        vStelle = position;
        vArt = vec2(aTeil.x, aTon.x * 7.0);
        vOrt = p;
        vNormale = n;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vOrt, vNormale, vFarbe, vStelle;
      varying vec2 vArt;
      uniform float uNacht;
      ${himmel}
      ${beleuchtung}
      ${laternen}
      void main() {
        vec3 farbe = vFarbe;
        int muster = int(vArt.x + 0.5);
        vec2 q = vec2(vStelle.z, vStelle.y);
        if (muster == 1) farbe = mix(farbe, vec3(0.012), step(0.5, fract(vStelle.z * 5.2 + rauschen(q * 3.0) * 1.3 + vStelle.y * 1.2)));
        if (muster == 2) {
          vec2 z = floor(q * 4.2), f = fract(q * 4.2);
          float nah = 9.0, zweit = 9.0;
          for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
            vec2 o = vec2(x, y);
            float d = length(o + vec2(zufall(z + o), zufall(z + o + 7.0)) * 0.7 + 0.15 - f);
            if (d < nah) { zweit = nah; nah = d; } else zweit = min(zweit, d);
          }
          farbe = mix(farbe * 1.05, vec3(0.2, 0.085, 0.03), smoothstep(0.06, 0.14, zweit - nah));
        }
        if (muster == 3) farbe = mix(farbe, vec3(0.05, 0.03, 0.02), smoothstep(0.5, 0.54, rauschen(q * 2.4 + vArt.y * 9.0)));
        if (muster == 4) farbe *= 0.7 + 0.5 * rauschen(vStelle.zy * 16.0 + vStelle.x * 9.0);
        vec3 n = normalize(vNormale) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 licht = beleuchte(farbe, n, normalize(vOrt - cameraPosition), 0.0) + farbe * laternenlicht(vOrt) * uNacht * 0.7;
        gl_FragColor = vec4(licht, 1.0);
      }`,
  });
}
