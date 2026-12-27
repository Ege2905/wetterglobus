import { Form, type Farbe, type Punkt, type Ring } from "./form.ts";
import { CylinderGeometry, type BufferGeometry } from "three";

/** Stoffe für Fahrzeuge, Boote und Dinge. `lack` und `lack2` bekommen ihre Farbe je Exemplar. */
export const stoffe = { matt: 0, lack: 1, lack2: 2, glas: 3, front: 4, rueck: 5, fenster: 6, metall: 7, lampe: 8, gummi: 9, neon: 10, tuch: 11, gischt: 12, blatt: 13 } as const;
const { matt, lack, lack2, glas, front, rueck, fenster, metall, gummi, neon } = stoffe;
const schwarz: Farbe = [0.014, 0.014, 0.016];
const grau: Farbe = [0.2, 0.2, 0.21];

export type Fahrzeugart =
  | "klein" | "limousine" | "suv" | "van" | "transporter" | "pickup" | "oldtimer" | "gelaende" | "taxi" | "altestaxi" | "londontaxi"
  | "bus" | "doppeldecker" | "minibus" | "jeepney" | "lkw" | "tram" | "altetram" | "roller" | "motorrad" | "fahrrad" | "lastenrad" | "tuktuk" | "rikscha" | "kutsche" | "karren";

/** Wo jemand auf dem Fahrzeug sitzt. `beine` und `arme` sind Winkel wie in `figur.ts`. */
export type Sitz = { x: number; y: number; z: number; beine: [number, number, number]; arme: [number, number, number, number]; tritt?: boolean };
export type Fahrzeug = { form: BufferGeometry; lang: number; sitze: Sitz[]; tier?: { art: "pferd" | "esel" | "ochse"; z: number } };

function rad(f: Form, x: number, z: number, r = 0.33, breit = 0.22, speichen = 5) {
  const s = Math.sign(x);
  f.mit({ stoff: gummi, farbe: schwarz }).rad(r, breit, x - (s * breit) / 2, r, z, 18);
  f.mit({ stoff: metall, farbe: [0.42, 0.43, 0.45] }).rad(r * 0.62, 0.02, x + s * 0.004, r, z, 14);
  f.mit({ stoff: matt, farbe: schwarz });
  for (let i = 0; i < speichen; i++) {
    const w = (i / speichen) * Math.PI * 2;
    f.quader(0.02, r * 0.3, r * 0.17, x + s * 0.012, r + Math.cos(w) * r * 0.38, z + Math.sin(w) * r * 0.38, [w, 0, 0]);
  }
}

type Karosse = {
  lang: number; breit: number;
  /** Unterteil von hinten nach vorn: Lage 0 bis 1, Höhe der Oberkante. */
  ruecken: [number, number][];
  /** Oberer Aufbau: Unterkante und Oberkante, je Anfang und Ende als Anteil der Länge. */
  dach: { unten: [number, number]; oben: [number, number]; y0: number; y1: number; saeulen: number[] };
  rad?: number; achsen?: [number, number]; boden?: number; zweifarbig?: boolean; dachstoff?: number; zu?: boolean; rund?: number; chrom?: boolean;
};

function karosse(f: Form, k: Karosse) {
  const { lang: L, breit: B, dach: d, rad: r = 0.33, achsen: [a0, a1] = [0.19, 0.815], boden = 0.2, rund = 0.72 } = k;
  const z = (t: number) => (t - 0.5) * L;
  const ringe: Ring[] = k.ruecken.map(([t, y]) => {
    const ende = Math.min(1, Math.min(t, 1 - t) / 0.09);
    const unten = boden + 0.12 * (1 - ende);
    return { m: [0, (y + unten) / 2, z(t)], a: (B / 2) * (0.88 + 0.12 * ende ** 0.6), b: (y - unten) / 2, eckig: rund };
  });
  f.mit({ stoff: lack, farbe: [1, 1, 1] }).schlauch(ringe, 20, false);
  // Kabine: Glas, darüber das Dach, dazwischen Säulen
  const ring = (y: number, [t0, t1]: [number, number], a: number): Ring => ({ m: [0, y, z((t0 + t1) / 2)], a, b: ((t1 - t0) * L) / 2, eckig: 0.84 });
  const mitte = (t: number): [number, number] => [d.unten[0] + (d.oben[0] - d.unten[0]) * t, d.unten[1] + (d.oben[1] - d.unten[1]) * t];
  const h = d.y1 - d.y0;
  const [u, o] = [B / 2 - 0.07, B / 2 - 0.07 - h * 0.28];
  f.mit({ stoff: k.zu ? lack : glas, farbe: k.zu ? [1, 1, 1] : [0.012, 0.015, 0.018] }).schlauch([ring(d.y0 - 0.06, d.unten, u), ring(d.y0 + h * 0.86, mitte(0.86), u + (o - u) * 0.86)], 28, true, false);
  f.mit({ stoff: k.dachstoff ?? (k.zweifarbig ? lack2 : lack), farbe: [1, 1, 1] }).schlauch([ring(d.y0 + h * 0.84, mitte(0.84), u + (o - u) * 0.8), ring(d.y0 + h * 0.95, mitte(0.95), u + (o - u) * 0.95), ring(d.y1, [d.oben[0] + 0.03, d.oben[1] - 0.03], o - 0.1)], 28);
  if (!k.zu)
    for (const s of [-1, 1]) {
      for (const t of d.saeulen) {
        const [t0, t1] = [d.unten[0] + (d.unten[1] - d.unten[0]) * t, d.oben[0] + (d.oben[1] - d.oben[0]) * t];
        f.stab([s * (u - (t < 0.02 || t > 0.98 ? 0.1 : 0)), d.y0 - 0.03, z(t0)], [s * (o + 0.035 - (t < 0.02 || t > 0.98 ? 0.09 : 0)), d.y0 + h * 0.9, z(t1)], 0.04, 0.035, 5);
      }
      // Türfugen, Griffe, Spiegel
      f.mit({ stoff: matt, farbe: schwarz });
      for (const t of [d.unten[0] + 0.1, 0.5, d.unten[1] - 0.09]) f.quader(0.012, 0.5, 0.012, s * (B / 2 - 0.004), boden + 0.42, z(t));
      f.mit({ stoff: lack, farbe: [1, 1, 1] }).quader(0.16, 0.11, 0.08, s * (B / 2 + 0.04), d.y0 + 0.06, z(d.unten[1] - 0.075));
    }
  for (const a of [a0, a1])
    for (const s of [-1, 1]) {
      f.mit({ stoff: matt, farbe: [0.006, 0.006, 0.007] }).rad(r + 0.055, 0.05, s * (B / 2 - 0.018), r + 0.01, z(a), 18);
      rad(f, s * (B / 2 + 0.012), z(a), r);
    }
  const [hinten, vorn] = [k.ruecken[0][1], k.ruecken[k.ruecken.length - 1][1]];
  for (const s of [-1, 1]) {
    f.mit({ stoff: front, farbe: [1, 0.95, 0.85] }).kugel([0.17, 0.075, 0.09], s * (B / 2 - 0.27), vorn - 0.09, L / 2 - 0.05, 8);
    f.mit({ stoff: rueck, farbe: [1, 0.03, 0.02] }).quader(0.3, 0.12, 0.08, s * (B / 2 - 0.25), hinten - 0.12, -L / 2 + 0.02);
  }
  f.mit({ stoff: k.chrom ? metall : matt, farbe: k.chrom ? [0.6, 0.6, 0.62] : schwarz });
  f.quader(B * 0.5, 0.14, 0.05, 0, vorn - 0.14, L / 2 - 0.01);
  f.quader(B * 0.92, 0.12, 0.1, 0, boden + 0.13, L / 2 - 0.05).quader(B * 0.92, 0.12, 0.1, 0, boden + 0.13, -L / 2 + 0.05);
  f.mit({ stoff: matt, farbe: [0.5, 0.5, 0.48] }).quader(0.46, 0.11, 0.02, 0, boden + 0.24, L / 2 + 0.02).quader(0.46, 0.11, 0.02, 0, boden + 0.34, -L / 2 - 0.01);
}

/** Kasten mit Fensterband für Busse und Bahnen. */
function wagen(f: Form, z0: number, L: number, B: number, y0: number, y1: number, baender: [number, number][], teilung: number, stirn = true) {
  const ringe = (y: number, einzug = 0): Ring => ({ m: [0, y, z0], a: B / 2 - einzug, b: L / 2 - einzug, eckig: 0.93 });
  f.mit({ stoff: lack, farbe: [1, 1, 1] }).schlauch([ringe(y0, 0.05), ringe(y0 + 0.08), ringe(y1 - 0.3)], 28, true, true);
  f.mit({ stoff: lack2 }).schlauch([ringe(y1 - 0.32, -0.004), ringe(y1 - 0.12, -0.004), ringe(y1, 0.14)], 28);
  for (const [b0, b1] of baender) {
    const [h, y] = [b1 - b0, (b0 + b1) / 2];
    const n = Math.max(1, Math.round((L - 0.7) / teilung));
    const schritt = (L - 0.7) / n;
    f.mit({ stoff: fenster, farbe: [0.02, 0.024, 0.03] });
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) f.quader(0.03, h, schritt - 0.12, s * (B / 2 + 0.002), y, z0 - L / 2 + 0.35 + schritt * (i + 0.5));
    if (stirn) for (const s of [-1, 1]) f.quader(B - 0.34, h * 1.12, 0.03, 0, y - h * 0.05, z0 + s * (L / 2 + 0.002));
  }
}

function lichter(f: Form, B: number, y: number, z1: number, z0: number) {
  for (const s of [-1, 1]) {
    f.mit({ stoff: front, farbe: [1, 0.95, 0.85] }).quader(0.3, 0.18, 0.06, s * (B / 2 - 0.36), y, z1 + 0.02);
    f.mit({ stoff: rueck, farbe: [1, 0.03, 0.02] }).quader(0.18, 0.3, 0.06, s * (B / 2 - 0.24), y, z0 - 0.02);
  }
}

/** Klappverdeck: ein Viertelkreis über dem Rücksitz. */
const verdeck = (r: number, breit: number, x: number, y: number, z: number) => new CylinderGeometry(r, r, breit, 14, 1, true, Math.PI * 0.95, Math.PI * 0.62).rotateZ(Math.PI / 2).translate(x, y, z);

const fahrer = (y: number, z: number): Sitz => ({ x: 0, y, z, beine: [1.25, 1.35, 0.12], arme: [0.95, 0.95, 0.3, 0.3] });
const mitfahrer = (y: number, z: number): Sitz => ({ x: 0, y, z, beine: [1.2, 1.5, 0.05], arme: [0.7, 0.7, 0.9, 0.9] });

function zweirad(f: Form, r: number, abstand: number, dick: number) {
  for (const z of [-abstand / 2, abstand / 2]) {
    f.mit({ stoff: gummi, farbe: schwarz }).reifen(r - dick, dick, 0, r, z);
    f.mit({ stoff: metall, farbe: grau }).rad(r * 0.16, 0.08, 0, r, z, 8);
    if (dick < 0.03) for (let i = 0; i < 5; i++) f.stab([0, r + Math.cos(i * 0.628) * r * 0.94, z + Math.sin(i * 0.628) * r * 0.94], [0, r - Math.cos(i * 0.628) * r * 0.94, z - Math.sin(i * 0.628) * r * 0.94], 0.004, 0.004, 3);
  }
}

/** Fahrradrahmen mit Lenker und Sattel. */
function rahmen(f: Form, r = 0.34, abstand = 1.05) {
  zweirad(f, r, abstand, 0.02);
  const [hinten, vorn] = [-abstand / 2, abstand / 2];
  f.mit({ stoff: lack, farbe: [1, 1, 1] });
  const tret: Punkt = [0, 0.29, -0.08], sattel: Punkt = [0, 0.84, -0.24], kopf: Punkt = [0, 0.82, vorn - 0.18];
  f.stab(tret, sattel, 0.018).stab(tret, kopf, 0.02).stab([0, 0.76, -0.21], kopf, 0.018).stab(tret, [0, r, hinten], 0.012).stab(sattel, [0, r, hinten], 0.01).stab(kopf, [0, r, vorn], 0.016);
  f.mit({ stoff: matt, farbe: schwarz }).quader(0.13, 0.05, 0.25, 0, 0.9, -0.26).stab([-0.27, 1.02, vorn - 0.28], [0.27, 1.02, vorn - 0.28], 0.014).stab(kopf, [0, 1.02, vorn - 0.24], 0.014);
  f.quader(0.03, 0.02, 0.17, 0.09, 0.2, 0.02).quader(0.03, 0.02, 0.17, -0.09, 0.38, -0.16);
  f.mit({ stoff: front, farbe: [1, 0.95, 0.85] }).quader(0.05, 0.05, 0.04, 0, 0.9, vorn - 0.1).mit({ stoff: rueck, farbe: [1, 0.03, 0.02] }).quader(0.05, 0.05, 0.02, 0, 0.78, hinten - 0.05);
}
const radler: Sitz = { x: 0, y: 0.93, z: -0.22, beine: [0.92, 1.05, 0.3], arme: [1.12, 1.12, 0.15, 0.15], tritt: true };

const bauer: Record<Fahrzeugart, (f: Form) => Omit<Fahrzeug, "form">> = {
  klein(f) {
    karosse(f, { lang: 3.7, breit: 1.68, ruecken: [[0, 0.86], [0.05, 0.95], [0.3, 0.96], [0.66, 0.96], [0.84, 0.88], [0.97, 0.7], [1, 0.6]], dach: { unten: [0.02, 0.76], oben: [0.1, 0.55], y0: 0.94, y1: 1.5, saeulen: [0.01, 0.3, 0.62, 0.99] } });
    return { lang: 3.7, sitze: [] };
  },
  limousine(f) {
    karosse(f, { lang: 4.65, breit: 1.82, ruecken: [[0, 0.8], [0.03, 0.97], [0.16, 1.0], [0.4, 0.94], [0.68, 0.94], [0.86, 0.85], [0.97, 0.72], [1, 0.6]], dach: { unten: [0.12, 0.75], oben: [0.28, 0.57], y0: 0.93, y1: 1.44, saeulen: [0.02, 0.22, 0.56, 0.99] } });
    return { lang: 4.65, sitze: [] };
  },
  suv(f) {
    karosse(f, { lang: 4.6, breit: 1.92, rad: 0.38, boden: 0.28, ruecken: [[0, 0.98], [0.04, 1.1], [0.3, 1.12], [0.68, 1.12], [0.86, 1.04], [0.97, 0.92], [1, 0.76]], dach: { unten: [0.03, 0.77], oben: [0.1, 0.6], y0: 1.1, y1: 1.72, saeulen: [0.01, 0.28, 0.6, 0.99] } });
    f.mit({ stoff: metall, farbe: grau });
    for (const s of [-1, 1]) f.stab([s * 0.62, 1.76, -1.6], [s * 0.62, 1.76, 0.2], 0.022);
    return { lang: 4.6, sitze: [] };
  },
  van(f) {
    karosse(f, { lang: 4.9, breit: 1.94, rad: 0.35, ruecken: [[0, 0.94], [0.03, 1.04], [0.3, 1.05], [0.78, 1.05], [0.92, 0.95], [1, 0.72]], dach: { unten: [0.02, 0.88], oben: [0.05, 0.7], y0: 1.03, y1: 1.92, saeulen: [0.01, 0.34, 0.68, 0.99] } });
    return { lang: 4.9, sitze: [] };
  },
  transporter(f) {
    karosse(f, { lang: 5.6, breit: 2, rad: 0.36, zu: true, ruecken: [[0, 1.0], [0.03, 1.1], [0.76, 1.1], [0.92, 1.0], [1, 0.72]], dach: { unten: [0.01, 0.88], oben: [0.02, 0.76], y0: 1.05, y1: 2.45, saeulen: [] } });
    f.mit({ stoff: glas, farbe: [0.012, 0.015, 0.018] });
    for (const s of [-1, 1]) f.quader(0.03, 0.62, 0.8, s * 0.83, 1.55, 1.5, [0, 0, s * 0.27]);
    f.quader(1.5, 0.75, 0.04, 0, 1.55, 2.0, [-0.42, 0, 0]);
    return { lang: 5.6, sitze: [] };
  },
  pickup(f) {
    karosse(f, { lang: 5.3, breit: 1.95, rad: 0.4, boden: 0.32, ruecken: [[0, 1.06], [0.02, 1.1], [0.4, 1.1], [0.72, 1.12], [0.88, 1.06], [0.98, 0.94], [1, 0.8]], dach: { unten: [0.38, 0.76], oben: [0.42, 0.62], y0: 1.1, y1: 1.76, saeulen: [0.01, 0.45, 0.99] } });
    f.mit({ stoff: matt, farbe: [0.02, 0.02, 0.022] }).quader(1.6, 0.03, 1.8, 0, 1.12, -1.65);
    return { lang: 5.3, sitze: [] };
  },
  oldtimer(f) {
    karosse(f, { lang: 5.2, breit: 1.98, rad: 0.36, chrom: true, zweifarbig: true, ruecken: [[0, 0.9], [0.02, 1.12], [0.1, 1.06], [0.3, 0.96], [0.68, 0.96], [0.9, 0.96], [0.98, 0.92], [1, 0.72]], dach: { unten: [0.27, 0.7], oben: [0.34, 0.6], y0: 0.95, y1: 1.5, saeulen: [0.01, 0.5, 0.99] } });
    f.mit({ stoff: metall, farbe: [0.62, 0.62, 0.64] });
    for (const s of [-1, 1]) f.quader(0.02, 0.04, 4.4, s * 0.985, 0.72, 0).quader(0.04, 0.2, 0.7, s * 0.85, 1.12, -2.3, [0.2, 0, 0]);
    for (const s of [-1, 1]) f.stab([-0.95, 0.42, s * 2.62], [0.95, 0.42, s * 2.62], 0.07, 0.07, 7, true);
    return { lang: 5.2, sitze: [] };
  },
  gelaende(f) {
    karosse(f, { lang: 4.8, breit: 1.95, rad: 0.42, boden: 0.42, rund: 0.9, ruecken: [[0, 1.16], [0.02, 1.24], [0.6, 1.24], [0.74, 1.24], [0.97, 1.18], [1, 0.96]], dach: { unten: [0.02, 0.74], oben: [0.03, 0.68], y0: 1.24, y1: 2.0, saeulen: [0.01, 0.3, 0.62, 0.99] } });
    f.mit({ stoff: matt, farbe: grau }).quader(1.5, 0.05, 2.6, 0, 2.08, -0.6).mit({ farbe: [0.2, 0.15, 0.08] }).quader(1.1, 0.24, 0.9, 0.1, 2.2, -0.9);
    f.mit({ stoff: gummi, farbe: schwarz }).nimm(new CylinderGeometry(0.4, 0.4, 0.2, 18).rotateX(Math.PI / 2).translate(0, 1.0, -2.5));
    return { lang: 4.8, sitze: [] };
  },
  taxi(f) {
    karosse(f, { lang: 4.65, breit: 1.82, zweifarbig: true, ruecken: [[0, 0.8], [0.03, 0.97], [0.16, 1.0], [0.4, 0.94], [0.68, 0.94], [0.86, 0.85], [0.97, 0.72], [1, 0.6]], dach: { unten: [0.12, 0.75], oben: [0.28, 0.57], y0: 0.93, y1: 1.44, saeulen: [0.02, 0.22, 0.56, 0.99] } });
    f.mit({ stoff: neon, farbe: [1.3, 1.05, 0.5] }).quader(0.5, 0.15, 0.17, 0, 1.51, -0.1);
    return { lang: 4.65, sitze: [] };
  },
  altestaxi(f) {
    karosse(f, { lang: 4.3, breit: 1.68, zweifarbig: true, chrom: true, rund: 0.5, ruecken: [[0, 0.76], [0.04, 0.95], [0.18, 1.0], [0.4, 0.96], [0.68, 0.97], [0.88, 0.95], [0.97, 0.84], [1, 0.6]], dach: { unten: [0.14, 0.72], oben: [0.24, 0.62], y0: 0.95, y1: 1.58, saeulen: [0.02, 0.24, 0.6, 0.99] } });
    f.mit({ stoff: neon, farbe: [1.2, 1.0, 0.6] }).quader(0.4, 0.13, 0.14, 0, 1.65, 0);
    return { lang: 4.3, sitze: [] };
  },
  londontaxi(f) {
    karosse(f, { lang: 4.6, breit: 1.78, chrom: true, rund: 0.55, zweifarbig: true, ruecken: [[0, 0.82], [0.04, 1.02], [0.3, 1.06], [0.68, 1.06], [0.9, 1.02], [0.98, 0.9], [1, 0.62]], dach: { unten: [0.05, 0.72], oben: [0.1, 0.63], y0: 1.05, y1: 1.78, saeulen: [0.02, 0.26, 0.6, 0.99] } });
    f.mit({ stoff: neon, farbe: [1.5, 0.8, 0.2] }).quader(0.42, 0.13, 0.12, 0, 1.8, 0.45);
    return { lang: 4.6, sitze: [] };
  },
  bus(f) {
    wagen(f, 0, 12, 2.5, 0.32, 3.1, [[1.25, 2.4]], 1.5);
    f.mit({ stoff: neon, farbe: [1.4, 0.7, 0.12] }).quader(1.5, 0.24, 0.04, 0, 2.72, 6.0);
    f.mit({ stoff: matt, farbe: schwarz });
    for (const z of [4.6, 0.4, -3.2]) f.quader(0.03, 2.0, 1.2, 1.255, 1.4, z).quader(0.03, 2.0, 1.2, -1.255, 1.4, z);
    lichter(f, 2.5, 0.75, 6, -6);
    for (const z of [3.2, -3.6]) for (const s of [-1, 1]) rad(f, s * 1.262, z, 0.48, 0.3, 8);
    return { lang: 12, sitze: [] };
  },
  doppeldecker(f) {
    wagen(f, 0, 11, 2.5, 0.32, 4.4, [[1.15, 2.15], [2.95, 3.8]], 1.45);
    f.mit({ stoff: neon, farbe: [1.4, 1.2, 0.8] }).quader(1.5, 0.32, 0.04, 0, 2.56, 5.5);
    f.mit({ stoff: matt, farbe: schwarz }).quader(0.03, 1.9, 1.1, 1.255, 1.3, 4.5).quader(0.03, 1.9, 1.1, -1.255, 1.3, 4.5);
    lichter(f, 2.5, 0.75, 5.5, -5.5);
    for (const z of [2.9, -3.2]) for (const s of [-1, 1]) rad(f, s * 1.262, z, 0.48, 0.3, 8);
    return { lang: 11, sitze: [] };
  },
  minibus(f) {
    wagen(f, 0, 5.2, 1.9, 0.3, 2.25, [[1.1, 1.72]], 1.1);
    lichter(f, 1.9, 0.75, 2.6, -2.6);
    f.mit({ stoff: matt, farbe: [0.3, 0.24, 0.14] }).quader(1.2, 0.3, 1.3, 0.1, 2.42, -0.8).mit({ farbe: [0.12, 0.2, 0.3] }).quader(0.8, 0.36, 0.8, -0.2, 2.45, 0.6);
    for (const z of [1.6, -1.6]) for (const s of [-1, 1]) rad(f, s * 0.965, z, 0.34);
    return { lang: 5.2, sitze: [] };
  },
  jeepney(f) {
    wagen(f, -0.9, 4.6, 1.95, 0.45, 2.35, [[1.35, 1.95]], 0.75, false);
    f.mit({ stoff: lack2, farbe: [1, 1, 1] }).quader(1.98, 0.16, 4.5, 0, 0.95, -0.9);
    f.mit({ stoff: metall, farbe: [0.6, 0.6, 0.62] }).quader(1.4, 0.75, 1.5, 0, 0.88, 2.1).quader(1.5, 0.5, 0.05, 0, 0.8, 2.87);
    f.mit({ stoff: glas, farbe: [0.02, 0.024, 0.03] }).quader(1.7, 0.6, 0.04, 0, 1.7, 1.42);
    f.mit({ stoff: neon, farbe: [0.9, 0.5, 0.1] }).quader(1.6, 0.26, 0.05, 0, 2.2, 1.43);
    lichter(f, 1.7, 0.85, 2.88, -3.2);
    for (const z of [2.1, -2.0]) for (const s of [-1, 1]) rad(f, s * 0.97, z, 0.38);
    return { lang: 6, sitze: [] };
  },
  lkw(f) {
    f.mit({ stoff: lack, farbe: [1, 1, 1] }).schlauch([{ m: [0, 0.6, 3.0], a: 1.22, b: 1.0, eckig: 0.9 }, { m: [0, 1.7, 3.0], a: 1.22, b: 1.0, eckig: 0.9 }, { m: [0, 2.9, 2.85], a: 1.12, b: 0.82, eckig: 0.9 }], 24);
    f.mit({ stoff: lack2 }).quader(2.5, 2.5, 6, 0, 2.25, -1.1);
    f.mit({ stoff: matt, farbe: schwarz }).quader(1.1, 0.3, 7.6, 0, 0.75, -0.2);
    f.mit({ stoff: glas, farbe: [0.012, 0.015, 0.018] }).quader(2.1, 0.8, 0.04, 0, 2.1, 3.93, [-0.1, 0, 0]);
    for (const s of [-1, 1]) f.quader(0.03, 0.7, 0.9, s * 1.2, 2.1, 3.1);
    lichter(f, 2.4, 0.8, 4, -4.1);
    for (const z of [2.9, -2.1, -3.3]) for (const s of [-1, 1]) rad(f, s * 1.255, z, 0.5, 0.3, 8);
    return { lang: 8.2, sitze: [] };
  },
  tram(f) {
    for (const z of [-9.6, 0, 9.6]) wagen(f, z, 9.2, 2.5, 0.28, 3.35, [[1.2, 2.55]], 1.7, z !== 0);
    f.mit({ stoff: matt, farbe: schwarz });
    for (const z of [-4.8, 4.8]) f.quader(2.2, 2.7, 0.6, 0, 1.75, z);
    for (const z of [-9.6, 0, 9.6]) f.quader(2.3, 0.3, 7.6, 0, 0.2, z);
    f.stab([0, 3.4, -1.2], [0, 4.4, 0.2], 0.03).stab([0, 4.4, 0.2], [0, 5.3, -0.9], 0.03).stab([-0.8, 5.32, -0.9], [0.8, 5.32, -0.9], 0.03);
    f.mit({ stoff: neon, farbe: [1.4, 0.7, 0.12] }).quader(1.3, 0.24, 0.04, 0, 2.86, 14.23);
    lichter(f, 2.5, 0.85, 14.2, -14.2);
    return { lang: 28.4, sitze: [] };
  },
  altetram(f) {
    wagen(f, 0, 8.4, 2.3, 0.62, 3.3, [[1.55, 2.6]], 1.05);
    f.mit({ stoff: matt, farbe: schwarz }).quader(1.9, 0.4, 5, 0, 0.4, 0);
    f.mit({ stoff: matt, farbe: [0.26, 0.15, 0.07] }).quader(2.5, 0.08, 9, 0, 0.6, 0).quader(2.36, 0.08, 8.2, 0, 1.45, 0);
    f.mit({ stoff: metall, farbe: grau }).stab([0, 3.3, -0.5], [0, 5.3, -2.4], 0.03);
    f.mit({ stoff: front, farbe: [1, 0.95, 0.85] }).kugel(0.16, 0, 1.2, 4.22, 8).mit({ stoff: rueck, farbe: [1, 0.03, 0.02] }).quader(0.2, 0.16, 0.05, 0.7, 1.1, -4.22);
    for (const z of [1.4, -1.4]) for (const s of [-1, 1]) rad(f, s * 0.95, z, 0.38, 0.12, 0);
    return { lang: 9, sitze: [] };
  },
  roller(f) {
    zweirad(f, 0.27, 1.25, 0.06);
    f.mit({ stoff: lack, farbe: [1, 1, 1] }).schlauch([{ m: [0, 0.5, -0.86], a: 0.09, b: 0.08 }, { m: [0, 0.55, -0.6], a: 0.17, b: 0.2, eckig: 0.4 }, { m: [0, 0.52, -0.2], a: 0.17, b: 0.2, eckig: 0.4 }, { m: [0, 0.34, 0.02], a: 0.15, b: 0.06, eckig: 0.5 }], 10, false);
    f.quader(0.36, 0.7, 0.07, 0, 0.62, 0.4, [-0.28, 0, 0]).quader(0.3, 0.06, 0.5, 0, 0.3, 0.16).kugel([0.12, 0.07, 0.28], 0, 0.52, 0.64, 8);
    f.mit({ stoff: matt, farbe: schwarz }).schlauch([{ m: [0, 0.76, -0.72], a: 0.13, b: 0.05 }, { m: [0, 0.78, -0.3], a: 0.15, b: 0.06 }, { m: [0, 0.76, -0.02], a: 0.1, b: 0.04 }], 8, false).stab([-0.32, 1.02, 0.26], [0.32, 1.02, 0.26], 0.018).stab([0, 0.3, 0.6], [0, 1.0, 0.3], 0.03);
    f.mit({ stoff: front, farbe: [1, 0.95, 0.85] }).kugel(0.075, 0, 0.94, 0.38, 7).mit({ stoff: rueck, farbe: [1, 0.03, 0.02] }).quader(0.16, 0.08, 0.04, 0, 0.6, -0.92);
    return { lang: 1.9, sitze: [fahrer(0.8, -0.2), mitfahrer(0.84, -0.6)] };
  },
  motorrad(f) {
    zweirad(f, 0.31, 1.36, 0.065);
    f.mit({ stoff: lack, farbe: [1, 1, 1] }).schlauch([{ m: [0, 0.8, -0.12], a: 0.1, b: 0.09 }, { m: [0, 0.86, 0.12], a: 0.16, b: 0.13 }, { m: [0, 0.84, 0.38], a: 0.1, b: 0.09 }], 10, false).kugel([0.06, 0.05, 0.22], 0, 0.7, -0.72, 7);
    f.mit({ stoff: metall, farbe: grau }).quader(0.26, 0.34, 0.42, 0, 0.44, 0.02).stab([0.14, 0.34, 0], [0.16, 0.36, -0.85], 0.045).stab([0, 0.31, 0.68], [0, 1.0, 0.4], 0.035);
    f.mit({ stoff: matt, farbe: schwarz }).quader(0.24, 0.09, 0.75, 0, 0.8, -0.44).stab([-0.36, 1.04, 0.32], [0.36, 1.04, 0.32], 0.018);
    f.mit({ stoff: front, farbe: [1, 0.95, 0.85] }).kugel(0.085, 0, 0.88, 0.52, 8).mit({ stoff: rueck, farbe: [1, 0.03, 0.02] }).quader(0.14, 0.07, 0.04, 0, 0.74, -0.92);
    return { lang: 2.1, sitze: [fahrer(0.84, -0.2), mitfahrer(0.88, -0.62)] };
  },
  fahrrad(f) {
    rahmen(f);
    return { lang: 1.8, sitze: [radler] };
  },
  lastenrad(f) {
    rahmen(f);
    f.mit({ stoff: gummi, farbe: schwarz }).reifen(0.24, 0.022, 0, 0.26, 1.5);
    f.mit({ stoff: matt, farbe: [0.34, 0.22, 0.11] }).quader(0.62, 0.5, 0.9, 0, 0.56, 0.96).mit({ stoff: lack, farbe: [1, 1, 1] }).stab([0, 0.32, 0.4], [0, 0.3, 1.5], 0.025);
    return { lang: 2.5, sitze: [radler, { x: 0, y: 0.52, z: 0.92, beine: [1.5, 1.4, 0], arme: [0.4, 0.4, 0.6, 0.6] }] };
  },
  tuktuk(f) {
    f.mit({ stoff: lack, farbe: [1, 1, 1] }).schlauch([{ m: [0, 0.62, -1.3], a: 0.62, b: 0.34, eckig: 0.7 }, { m: [0, 0.6, -0.2], a: 0.64, b: 0.34, eckig: 0.7 }, { m: [0, 0.42, 0.1], a: 0.6, b: 0.14, eckig: 0.7 }, { m: [0, 0.42, 0.7], a: 0.5, b: 0.14, eckig: 0.7 }], 14, false).schlauch([{ m: [0, 0.4, 1.0], a: 0.42, b: 0.22, eckig: 0.4 }, { m: [0, 0.9, 1.02], a: 0.5, b: 0.12, eckig: 0.5 }, { m: [0, 1.15, 0.9], a: 0.54, b: 0.06, eckig: 0.5 }], 14);
    f.mit({ stoff: lack2 }).schlauch([{ m: [0, 1.72, -1.32], a: 0.62, b: 0.04 }, { m: [0, 1.8, -0.5], a: 0.68, b: 0.07, eckig: 0.4 }, { m: [0, 1.74, 0.85], a: 0.6, b: 0.04 }], 12, false);
    f.mit({ stoff: metall, farbe: grau });
    for (const s of [-1, 1]) f.stab([s * 0.52, 1.1, 0.9], [s * 0.58, 1.74, 0.72], 0.02).stab([s * 0.62, 0.9, -0.3], [s * 0.63, 1.76, -0.35], 0.02).stab([s * 0.6, 0.9, -1.28], [s * 0.6, 1.72, -1.28], 0.02);
    f.mit({ stoff: glas, farbe: [0.02, 0.024, 0.03] }).quader(0.98, 0.5, 0.03, 0, 1.44, 0.84, [-0.26, 0, 0]);
    f.mit({ stoff: matt, farbe: [0.12, 0.03, 0.03] }).quader(1.1, 0.12, 0.45, 0, 0.72, -0.75).quader(1.1, 0.5, 0.1, 0, 1.0, -1.05);
    f.mit({ stoff: front, farbe: [1, 0.95, 0.85] }).kugel(0.09, 0, 0.82, 1.18, 8);
    for (const s of [-1, 1]) f.mit({ stoff: rueck, farbe: [1, 0.03, 0.02] }).quader(0.14, 0.1, 0.04, s * 0.46, 0.7, -1.36);
    for (const s of [-1, 1]) rad(f, s * 0.68, -0.8, 0.22, 0.12, 4);
    f.mit({ stoff: gummi, farbe: schwarz }).rad(0.22, 0.12, 0, 0.22, 1.0, 14);
    return { lang: 2.7, sitze: [fahrer(0.74, 0.12), { ...mitfahrer(0.78, -0.72), x: 0.28 }, { ...mitfahrer(0.78, -0.72), x: -0.28 }] };
  },
  rikscha(f) {
    f.bei(0, 0, 0.9, () => rahmen(f));
    f.mit({ stoff: lack, farbe: [1, 1, 1] }).quader(0.95, 0.3, 0.6, 0, 0.62, -0.55).quader(0.95, 0.5, 0.08, 0, 0.98, -0.84, [-0.15, 0, 0]);
    f.mit({ stoff: lack2 }).nimm(verdeck(0.62, 1.0, 0, 1.12, -0.6));
    for (const s of [-1, 1]) f.mit({ stoff: gummi, farbe: schwarz }).reifen(0.36, 0.024, s * 0.56, 0.38, -0.6).mit({ stoff: metall, farbe: grau }).rad(0.06, 0.08, s * 0.56, 0.38, -0.6, 8);
    f.mit({ stoff: metall, farbe: grau }).stab([0, 0.36, -0.6], [0, 0.32, 0.6], 0.025).stab([-0.56, 0.38, -0.6], [0.56, 0.38, -0.6], 0.02);
    return { lang: 2.6, sitze: [{ ...radler, z: 0.68 }, { ...mitfahrer(0.8, -0.5), x: 0.22 }, { ...mitfahrer(0.8, -0.5), x: -0.22 }] };
  },
  kutsche(f) {
    f.mit({ stoff: lack, farbe: [1, 1, 1] }).schlauch([{ m: [0, 1.0, -2.0], a: 0.62, b: 0.34, eckig: 0.5 }, { m: [0, 0.86, -1.2], a: 0.68, b: 0.36, eckig: 0.5 }, { m: [0, 0.84, -0.5], a: 0.66, b: 0.32, eckig: 0.5 }, { m: [0, 1.05, 0.1], a: 0.56, b: 0.2, eckig: 0.5 }], 14, false).quader(0.95, 0.12, 0.45, 0, 1.42, 0.2).quader(0.9, 0.5, 0.06, 0, 1.2, 0.44);
    f.mit({ stoff: matt, farbe: [0.14, 0.02, 0.02] }).quader(1.05, 0.1, 0.5, 0, 1.12, -1.5).quader(1.05, 0.45, 0.1, 0, 1.35, -1.78);
    f.mit({ stoff: lack2, farbe: [1, 1, 1] }).nimm(verdeck(0.7, 1.1, 0, 1.35, -1.7));
    f.mit({ stoff: matt, farbe: schwarz });
    for (const [z, r] of [[-1.5, 0.52], [0.2, 0.4]]) for (const s of [-1, 1]) { f.reifen(r - 0.03, 0.03, s * 0.8, r, z, 20); for (let i = 0; i < 6; i++) f.stab([s * 0.8, r + Math.cos(i * 0.524) * r, z + Math.sin(i * 0.524) * r], [s * 0.8, r - Math.cos(i * 0.524) * r, z - Math.sin(i * 0.524) * r], 0.014, 0.014, 4); }
    for (const s of [-1, 1]) f.stab([s * 0.36, 0.7, 0.4], [s * 0.36, 1.05, 3.1], 0.03);
    f.mit({ stoff: front, farbe: [1, 0.8, 0.5] }).kugel(0.09, 0.66, 1.4, 0.3, 7).kugel(0.09, -0.66, 1.4, 0.3, 7);
    return { lang: 5.6, sitze: [{ x: 0, y: 1.5, z: 0.2, beine: [1.3, 1.2, 0], arme: [0.8, 0.8, 0.8, 0.8] }, { ...mitfahrer(1.2, -1.45), x: 0.28 }, { ...mitfahrer(1.2, -1.45), x: -0.28 }], tier: { art: "pferd", z: 2.4 } };
  },
  karren(f) {
    f.mit({ stoff: matt, farbe: [0.2, 0.13, 0.07] }).quader(1.3, 0.1, 2.0, 0, 0.72, -0.8);
    for (const s of [-1, 1]) f.quader(0.06, 0.35, 2.0, s * 0.64, 0.92, -0.8);
    f.mit({ stoff: gummi, farbe: schwarz });
    for (const s of [-1, 1]) f.reifen(0.34, 0.05, s * 0.76, 0.38, -0.8);
    f.mit({ stoff: matt, farbe: [0.2, 0.13, 0.07] });
    for (const s of [-1, 1]) f.stab([s * 0.4, 0.72, 0.2], [s * 0.38, 0.85, 2.3], 0.03);
    f.mit({ stoff: lack, farbe: [1, 1, 1] });
    for (let i = 0; i < 9; i++) f.kugel([0.26, 0.2, 0.3], ((i % 3) - 1) * 0.36, 0.98 + (i % 2) * 0.1, -1.4 + Math.floor(i / 3) * 0.5, 7);
    return { lang: 4.4, sitze: [{ x: 0.3, y: 0.86, z: 0.1, beine: [1.4, 1.2, 0], arme: [0.8, 0.8, 0.5, 0.5] }], tier: { art: "esel", z: 1.6 } };
  },
};

const fertig = new Map<Fahrzeugart, Fahrzeug>();
/** Baut ein Fahrzeug beim ersten Mal und merkt es sich. Es fährt nach +z, das Rad steht auf y = 0. */
export function fahrzeug(art: Fahrzeugart): Fahrzeug {
  let ergebnis = fertig.get(art);
  if (!ergebnis) {
    const f = new Form();
    const rest = bauer[art](f);
    fertig.set(art, (ergebnis = { form: f.fertig(), ...rest }));
  }
  return ergebnis;
}
