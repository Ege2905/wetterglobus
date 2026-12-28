import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { zufallsfolge } from "../material.ts";
import { seeabstand, standhoehe, type Grund } from "../talform.ts";

export type Farbe = [number, number, number];
/** Wie eine Fläche aussieht: matt, mit Fenstern, aus Glas, nachts angestrahlt, Leuchtreklame, selbst leuchtend, Videowand oder Werbung passend zum Wetter. */
const arten = { matt: 0, fenster: 1, glas: 2, strahler: 3, reklame: 4, licht: 5, film: 6, anzeige: 7 } as const;
export type Art = keyof typeof arten;
export type Stoff = { farbe: Farbe | ((y: number, x: number) => Farbe); art: Art };

const stoff = (art: Art) => (r: number, g: number, b: number): Stoff => ({ farbe: [r, g, b], art });
export const [matt, fenster, glas, strahler, licht] = (["matt", "fenster", "glas", "strahler", "licht"] as const).map(stoff);

// Häufige Baustoffe
export const sandstein = strahler(0.36, 0.28, 0.18);
export const stein = strahler(0.25, 0.23, 0.2);
export const dunkelstein = strahler(0.15, 0.135, 0.12);
export const ziegel = strahler(0.23, 0.105, 0.07);
export const putz = strahler(0.52, 0.5, 0.45);
export const marmor = strahler(0.62, 0.59, 0.52);
export const kupfer = strahler(0.13, 0.29, 0.23);
export const gold = strahler(0.62, 0.38, 0.07);
export const stahl = strahler(0.2, 0.21, 0.23);
export const beton = strahler(0.36, 0.35, 0.33);
export const rot = strahler(0.48, 0.06, 0.03);
export const dachrot = matt(0.25, 0.075, 0.04);
export const schiefer = matt(0.07, 0.075, 0.085);
export const glasblau = glas(0.05, 0.075, 0.1);

type Punkt = [number, number, number];
/** Punkt auf einem Berg: `u` läuft um ihn herum (0 bis 0.5 ist vorne), `v` von der Spitze bis zum Fuß. */
export type Hang = (u: number, v: number) => Punkt;
/** Hellste Farbe einer Wand. */
const HELL = 0.5;
type Dach = { form: "sattel" | "zelt" | "flach"; farben: Farbe[]; hoch?: number };
/** Wände und Dächer der Häuserarten. `mass` macht Häuser schmaler oder breiter. */
const stadtarten = {
  altstadt: { waende: [[0.4, 0.33, 0.22], [0.34, 0.2, 0.13], [0.42, 0.38, 0.31], [0.24, 0.2, 0.17]], dach: { form: "sattel", farben: [[0.25, 0.075, 0.04], [0.25, 0.075, 0.04], [0.07, 0.075, 0.085]] } },
  hell: { waende: [[0.5, 0.47, 0.42], [0.46, 0.4, 0.31], [0.4, 0.39, 0.38]] },
  sand: { waende: [[0.4, 0.31, 0.2], [0.44, 0.36, 0.26], [0.33, 0.25, 0.17]] },
  hochhaus: { waende: [[0.07, 0.09, 0.115], [0.2, 0.2, 0.2], [0.11, 0.12, 0.13], [0.26, 0.23, 0.19]] },
  weiss: { waende: [[0.72, 0.71, 0.68], [0.66, 0.66, 0.65], [0.7, 0.67, 0.6]], mass: 0.75 },
  bunt: { waende: [[0.62, 0.28, 0.06], [0.12, 0.32, 0.42], [0.55, 0.12, 0.14], [0.66, 0.5, 0.12], [0.2, 0.42, 0.24], [0.5, 0.26, 0.42]], mass: 0.7 },
  buntdach: { waende: [[0.62, 0.36, 0.14], [0.2, 0.36, 0.42], [0.6, 0.24, 0.2], [0.64, 0.56, 0.34]], dach: { form: "sattel", farben: [[0.3, 0.1, 0.05], [0.24, 0.09, 0.05]], hoch: 0.7 }, mass: 0.8 },
  holz: { waende: [[0.3, 0.05, 0.035], [0.5, 0.35, 0.09], [0.08, 0.17, 0.25], [0.55, 0.54, 0.5], [0.11, 0.2, 0.13]], dach: { form: "sattel", farben: [[0.05, 0.05, 0.055], [0.12, 0.1, 0.1]], hoch: 1.3 }, mass: 0.65 },
  lehm: { waende: [[0.3, 0.17, 0.09], [0.35, 0.21, 0.12], [0.27, 0.15, 0.08]], mass: 0.7 },
  ziegelrot: { waende: [[0.27, 0.11, 0.07], [0.32, 0.14, 0.085], [0.22, 0.095, 0.065]], mass: 0.7 },
  blech: { waende: [[0.4, 0.33, 0.24], [0.24, 0.32, 0.33], [0.42, 0.26, 0.16], [0.36, 0.36, 0.34]], dach: { form: "zelt", farben: [[0.24, 0.085, 0.05], [0.2, 0.2, 0.21], [0.12, 0.2, 0.26], [0.28, 0.15, 0.08]], hoch: 0.6 }, mass: 0.7 },
  tropen: { waende: [[0.6, 0.55, 0.44], [0.62, 0.42, 0.3], [0.44, 0.54, 0.5], [0.62, 0.52, 0.24]], dach: { form: "zelt", farben: [[0.34, 0.09, 0.05], [0.3, 0.08, 0.045], [0.1, 0.17, 0.13]], hoch: 1 }, mass: 0.8 },
  asia: { waende: [[0.58, 0.56, 0.5], [0.2, 0.12, 0.08], [0.45, 0.42, 0.36]], dach: { form: "sattel", farben: [[0.045, 0.048, 0.055], [0.075, 0.075, 0.08]], hoch: 1.1 }, mass: 0.85 },
  ziegeldach: { waende: [[0.62, 0.58, 0.48], [0.58, 0.47, 0.32], [0.54, 0.5, 0.42]], dach: { form: "zelt", farben: [[0.36, 0.14, 0.07], [0.31, 0.12, 0.06]], hoch: 0.7 }, mass: 0.85 },
} satisfies Record<string, { waende: Farbe[]; dach?: Dach; mass?: number }>;
export type Stadtart = keyof typeof stadtarten;

/** Baukasten: setzt einfache Körper zu Gebäuden zusammen. Maße in Metern, `y` ist immer die Unterkante. */
export class Bau {
  private teile: THREE.BufferGeometry[] = [];
  private lage = new THREE.Matrix4();
  readonly zufall: () => number;
  readonly grund: Grund;

  constructor(grund: Grund = "see", saat = 4711) {
    this.grund = grund;
    this.zufall = zufallsfolge(saat);
  }

  /** Alles in `tu` steht relativ zu diesem Platz. */
  bei(x: number, z: number, tu: () => void, { dreh = 0, mass = 1, y = standhoehe(x, z, this.grund) } = {}) {
    const vorher = this.lage.clone();
    this.lage
      .multiply(new THREE.Matrix4().makeTranslation(x, y, z))
      .multiply(new THREE.Matrix4().makeRotationY(dreh))
      .multiply(new THREE.Matrix4().makeScale(mass, mass, mass));
    tu();
    this.lage = vorher;
  }

  /** Wie `bei`, aber innerhalb eines Gebäudes. */
  teil(x: number, y: number, z: number, tu: () => void, dreh = 0, mass = 1) {
    this.bei(x, z, tu, { y, dreh, mass });
  }

  fuege(form: THREE.BufferGeometry, { farbe, art }: Stoff) {
    const g = form.index ? form.toNonIndexed() : form;
    g.deleteAttribute("uv");
    const ort = g.getAttribute("position");
    const [farben, sorte] = [new Float32Array(ort.count * 3), new Float32Array(ort.count).fill(arten[art])];
    // Reines Weiß würde in der Sonne überstrahlen. Leuchtendes darf heller sein.
    const grenze = art === "matt" || art === "fenster" || art === "strahler" ? HELL : Infinity;
    for (let i = 0; i < ort.count; i++) {
      const f = typeof farbe === "function" ? farbe(ort.getY(i), ort.getX(i)) : farbe;
      const mal = Math.min(1, grenze / Math.max(...f));
      farben.set(f.map((w) => w * mal), i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(farben, 3));
    g.setAttribute("aArt", new THREE.BufferAttribute(sorte, 1));
    g.applyMatrix4(this.lage);
    this.teile.push(g);
  }

  quader(b: number, h: number, t: number, x: number, y: number, z: number, s: Stoff) {
    this.fuege(new THREE.BoxGeometry(b, h, t).translate(x, y + h / 2, z), s);
  }

  zylinder(unten: number, oben: number, h: number, x: number, y: number, z: number, s: Stoff, ecken = 24) {
    this.fuege(new THREE.CylinderGeometry(oben, unten, h, ecken).translate(x, y + h / 2, z), s);
  }

  /** Drehkörper aus Paaren von Radius und Höhe. */
  profil(punkte: [number, number][], x: number, y: number, z: number, s: Stoff, ecken = 32) {
    this.fuege(new THREE.LatheGeometry(punkte.map(([r, h]) => new THREE.Vector2(r, h)), ecken).translate(x, y, z), s);
  }

  kugel(r: number, x: number, y: number, z: number, s: Stoff, hoch = 1) {
    this.fuege(new THREE.SphereGeometry(r, 32, 20).scale(1, hoch, 1).translate(x, y, z), s);
  }

  /** Grobe Kugel für Büsche. Sie braucht nur ein Fünfzehntel der Ecken von `kugel`. */
  klumpen(r: number, x: number, y: number, z: number, s: Stoff, hoch = 1) {
    this.fuege(new THREE.IcosahedronGeometry(r, 1).scale(1, hoch, 1).translate(x, y, z), s);
  }

  /** Vierseitiges Dach oder Pyramide. `rest` ist der Anteil der Breite, der oben übrig bleibt. */
  pyramide(b: number, h: number, t: number, x: number, y: number, z: number, s: Stoff, rest = 0) {
    const g = new THREE.CylinderGeometry(Math.SQRT1_2 * rest, Math.SQRT1_2, h, 4).toNonIndexed().rotateY(Math.PI / 4).scale(b, 1, t);
    g.computeVertexNormals(); // Ohne gemeinsame Ecken werden die Kanten hart.
    this.fuege(g.translate(x, y + h / 2, z), s);
  }

  /** Satteldach, der First läuft nach hinten. Mit `quer` läuft er von links nach rechts. */
  dach(b: number, h: number, t: number, x: number, y: number, z: number, s: Stoff, quer = false) {
    const [breit, tief] = quer ? [t, b] : [b, t];
    const g = this.scheibe([[-breit / 2, 0], [breit / 2, 0], [0, h]], tief);
    this.fuege((quer ? g.rotateY(Math.PI / 2) : g).translate(x, y, z), s);
  }

  /** Umriss mit Löchern, nach hinten verlängert und in der Tiefe mittig. */
  scheibe(umriss: [number, number][], tiefe: number, loecher: THREE.Path[] = []): THREE.BufferGeometry {
    const form = new THREE.Shape(umriss.map(([x, y]) => new THREE.Vector2(x, y)));
    form.holes.push(...loecher);
    return new THREE.ExtrudeGeometry(form, { depth: tiefe, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -tiefe / 2);
  }

  /** Wand mit einer Reihe von Bögen. */
  bogenwand(b: number, h: number, t: number, x: number, y: number, z: number, s: Stoff, anzahl: number, bogenbreite: number, bogenhoehe: number) {
    const loecher = Array.from({ length: anzahl }, (_, i) => {
      const [mx, r] = [((i + 0.5) / anzahl - 0.5) * b, bogenbreite / 2];
      const steigt = Math.min(r, bogenhoehe * 0.85); // Breite Brückenbögen sind flacher als ein Halbkreis.
      const pfad = new THREE.Path();
      pfad.moveTo(mx - r, 0.02).lineTo(mx - r, bogenhoehe - steigt);
      pfad.absellipse(mx, bogenhoehe - steigt, r, steigt, Math.PI, 0, true);
      pfad.lineTo(mx + r, 0.02);
      return pfad;
    });
    this.fuege(this.scheibe([[-b / 2, 0], [b / 2, 0], [b / 2, h], [-b / 2, h]], t, loecher).translate(x, y, z), s);
  }

  /** Runder Stab von a nach b. */
  balken(a: Punkt, b: Punkt, dicke: number, s: Stoff, ecken = 6) {
    const [va, vb] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
    const lang = va.distanceTo(vb);
    const g = new THREE.CylinderGeometry(dicke, dicke, lang, ecken);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()));
    this.fuege(g.translate(...va.add(vb).multiplyScalar(0.5).toArray()), s);
  }

  /** Gebogene Fläche: `fn` bekommt zwei Zahlen von 0 bis 1 und gibt den Punkt zurück. */
  flaeche(nu: number, nv: number, fn: (u: number, v: number) => Punkt, s: Stoff) {
    const g = new THREE.PlaneGeometry(1, 1, nu, nv);
    const [ort, uv] = [g.getAttribute("position"), g.getAttribute("uv")];
    for (let i = 0; i < ort.count; i++) ort.setXYZ(i, ...fn(uv.getX(i), uv.getY(i)));
    g.computeVertexNormals();
    this.fuege(g, s);
  }

  /** Berg mit rundem Grundriss. `form` gibt die Höhe von der Mitte (0) bis zum Rand (1). */
  berg(x: number, z: number, rx: number, rz: number, h: number, form: (r: number) => number, farbe: (y: number) => Farbe): Hang {
    const hang: Hang = (u, v) => {
      const w = u * Math.PI * 2;
      const rau = 1 + 0.1 * Math.sin(w * 3 + 1) + 0.07 * Math.sin(w * 7 + v * 5) + 0.035 * Math.sin(w * 17 + v * 11);
      const r = v * rau;
      return [x - Math.cos(w) * r * rx, h * form(v) * (1 + 0.05 * Math.sin(w * 9 + v * 14) * v), z + Math.sin(w) * r * rz];
    };
    this.flaeche(72, 30, hang, { farbe, art: "matt" });
    return hang;
  }

  /** Ein Haus der gewählten Art. Ohne `y` steht es auf dem Boden. */
  haus(artname: Stadtart, x: number, z: number, h: number, dreh = 0, y?: number, mass = 1) {
    const { zufall } = this;
    const art: { waende: Farbe[]; dach?: Dach; mass?: number } = stadtarten[artname];
    const m = (art.mass ?? 1) * mass;
    const [b, t] = [(10 + zufall() * 16) * m, (10 + zufall() * 14) * m];
    const farbe = art.waende[Math.floor(zufall() * art.waende.length)];
    this.bei(x, z, () => {
      if (artname === "hochhaus" && h > 45) return this.turmhaus(b + h * 0.09, h, t + h * 0.09, farbe);
      this.quader(b, h + 8, t, 0, -8, 0, { farbe, art: "fenster" });
      if (!art.dach) return;
      const { form, farben, hoch = 1 } = art.dach;
      const ziegel: Stoff = { farbe: farben[Math.floor(zufall() * farben.length)], art: "matt" };
      if (form === "zelt") this.pyramide(b + 1.2, (2 + b * 0.25) * hoch, t + 1.2, 0, h, 0, ziegel, 0.12);
      else this.dach(b + 0.8, (3 + b * 0.27) * hoch, t + 0.8, 0, h, 0, ziegel, zufall() < 0.5);
    }, { dreh, ...(y === undefined ? {} : { y }) });
  }

  /** Hochhaus in einer von sechs Bauarten. */
  private turmhaus(b: number, h: number, t: number, farbe: Farbe) {
    const { zufall } = this;
    const s: Stoff = { farbe, art: zufall() < 0.6 ? "glas" : "fenster" };
    const dunkel = matt(0.1, 0.1, 0.11);
    const los = Math.floor(zufall() * 6);
    if (los === 0) {
      this.zylinder(b * 0.55, b * 0.55, h + 8, 0, -8, 0, s, 24);
      this.zylinder(b * 0.3, b * 0.3, 5, 0, h, 0, dunkel, 16);
    } else if (los === 1) {
      for (const [m, bis] of [[1, 0.6], [0.76, 0.86], [0.5, 1]]) this.quader(b * m, h * bis + 8, t * m, 0, -8, 0, s);
    } else if (los === 2) {
      this.quader(b, h * 0.92 + 8, t, 0, -8, 0, s);
      this.pyramide(b, h * 0.13, t, 0, h * 0.92, 0, s, 0.15);
    } else if (los === 3) {
      this.pyramide(b * 1.15, h + 8, t * 1.15, 0, -8, 0, s, 0.68);
      this.zylinder(0.9, 0.2, h * 0.16, 0, h, 0, stahl, 6);
    } else {
      this.quader(b, h + 8, t, 0, -8, 0, s);
      this.quader(b * 0.5, 5, t * 0.5, 0, h, 0, dunkel);
      if (los === 4) this.quader(b * 0.6, h * 0.8, t * 0.5, b * 0.6, 0, 0, s);
    }
  }

  /** Häuser rund um das Wahrzeichen. In den freien Rechtecken [x0, x1, z0, z1] steht nichts. */
  stadt(art: Stadtart, anzahl: number, [niedrig, hoch]: [number, number], frei: [number, number, number, number][] = []) {
    const { zufall, grund } = this;
    const nah = grund === "land" || grund === "platz";
    for (let i = 0, versuch = 0; i < anzahl && versuch < anzahl * 12; versuch++) {
      const z = nah ? -170 - zufall() ** 1.4 * 900 : -330 - zufall() ** 1.4 * 900;
      const x = (zufall() - 0.5) * -z * 2.5;
      if (!nah && seeabstand(x, z) < 1.07) continue;
      // An Land steht das Wahrzeichen näher. Der Blick darauf bleibt frei.
      if (nah && z > -330 && Math.abs(x + z * 0.27) < 62) continue;
      if (frei.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue;
      i++;
      this.haus(art, x, z, niedrig + (hoch - niedrig) * zufall() ** (art === "hochhaus" ? 2.2 : 1.2), (zufall() - 0.5) * 0.5);
    }
  }

  /** Häuser in einem Rechteck [x0, x1, z0, z1], zum Beispiel auf einer Insel oder an einer Straße. */
  viertel(art: Stadtart, anzahl: number, [niedrig, hoch]: [number, number], [x0, x1, z0, z1]: [number, number, number, number], y?: number, mass = 1) {
    const { zufall } = this;
    for (let i = 0; i < anzahl; i++) this.haus(art, x0 + (x1 - x0) * zufall(), z0 + (z1 - z0) * zufall(), niedrig + (hoch - niedrig) * zufall(), (zufall() - 0.5) * 0.4, y, mass);
  }

  /** Häuserzeile Wand an Wand von x0 bis x1. */
  zeile(art: Stadtart, x0: number, x1: number, z: number, [niedrig, hoch]: [number, number], tief = 14) {
    const { zufall } = this;
    const { waende, dach }: { waende: Farbe[]; dach?: Dach } = stadtarten[art];
    for (let x = x0, i = 0; x < x1; i++) {
      const [b, h] = [8 + zufall() * 7, niedrig + zufall() * (hoch - niedrig)];
      this.bei(x + b / 2, z, () => {
        this.quader(b, h + 4, tief, 0, -4, 0, { farbe: waende[i % waende.length], art: "fenster" });
        if (dach) this.dach(b, b * 0.45 * (dach.hoch ?? 1), tief, 0, h, 0, { farbe: dach.farben[i % dach.farben.length], art: "matt" }, i % 3 !== 0);
        else this.quader(b + 0.4, 0.6, tief + 0.6, 0, h - 0.6, 0, matt(0.4, 0.38, 0.34));
      });
      x += b;
    }
  }

  /** Hügel, an dem Häuser hochklettern. */
  hangstadt(art: Stadtart, anzahl: number, [niedrig, hoch]: [number, number], hang: { x: number; z: number; rx: number; rz: number; h: number; farbe?: Farbe; mass?: number }) {
    const { zufall } = this;
    const { x, z, rx, rz, h, farbe = [0.06, 0.09, 0.035], mass } = hang;
    const form = (r: number) => (Math.cos(Math.min(1, r) * Math.PI) + 1) / 2;
    this.berg(x, z, rx, rz, h, form, () => farbe);
    for (let i = 0; i < anzahl; i++) {
      const [w, r] = [zufall() * Math.PI, 0.12 + zufall() ** 0.7 * 0.8];
      this.haus(art, x + Math.cos(w) * r * rx, z + Math.sin(w) * r * rz, niedrig + (hoch - niedrig) * zufall(), (zufall() - 0.5) * 0.6, h * form(r * 1.04) - 2, mass);
    }
  }

  /** Alles zu einer einzigen Form verbunden, das zeichnet die Grafikkarte am schnellsten. */
  fertig(): THREE.BufferGeometry {
    const form = mergeGeometries(this.teile);
    for (const teil of this.teile) teil.dispose();
    return form;
  }
}

// ---- Bauteile, die mehrere Städte benutzen ----

type Kirche = {
  turm: number;
  tuerme: 1 | 2;
  breite: number;
  schiff: [lang: number, hoch: number];
  helm: "spitz" | "haube" | "flach";
  helmhoehe: number;
  wand: Stoff;
  haube?: Stoff;
  dach?: Stoff;
};

/** Kirche mit den Türmen vorne. `turm` ist die ganze Höhe mit Helm. */
export function kirche(b: Bau, k: Kirche) {
  const { turm, breite: t, wand, helmhoehe, dach = schiefer } = k;
  const haube = k.haube ?? dach;
  const schaft = turm - helmhoehe;
  const mitten = k.tuerme === 2 ? [-t * 0.95, t * 0.95] : [0];
  for (const x of mitten) {
    b.quader(t, schaft, t, x, 0, 0, wand);
    // Hohe, dunkle Fenster und Streben gliedern die Wand.
    for (const y of [0.35, 0.68]) for (const s of [-0.2, 0.2]) b.quader(t * 0.17, schaft * 0.2, 0.6, x + s * t, schaft * y, t / 2, matt(0.03, 0.03, 0.035));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.quader(t * 0.16, schaft, t * 0.16, x + (sx * t) / 2, 0, (sz * t) / 2, wand);
      if (k.helm === "spitz") b.pyramide(t * 0.2, helmhoehe * 0.28, t * 0.2, x + (sx * t) / 2, schaft, (sz * t) / 2, wand);
    }
    if (k.helm === "spitz") b.zylinder(t * 0.52, 0.2, helmhoehe, x, schaft, 0, haube, 8);
    else if (k.helm === "haube") {
      const [r, h] = [t * 0.52, helmhoehe];
      b.profil([[r * 0.92, 0], [r * 1.04, h * 0.2], [r * 0.98, h * 0.42], [r * 0.62, h * 0.64], [r * 0.24, h * 0.74], [r * 0.24, h * 0.84], [0, h]], x, schaft, 0, haube, 16);
    }
  }
  const [lang, hoch] = k.schiff;
  const breit = k.tuerme === 2 ? t * 2.1 : t * 1.9;
  if (k.tuerme === 2) b.quader(t, schaft * 0.62, t * 0.8, 0, 0, 0, wand);
  b.quader(breit, hoch, lang, 0, 0, -lang / 2, wand);
  b.dach(breit, breit * 0.55, lang, 0, hoch, -lang / 2, dach);
}

/** Säulenreihe von x0 bis x1. */
export function saeulen(b: Bau, anzahl: number, x0: number, x1: number, y: number, z: number, h: number, r: number, s: Stoff) {
  for (let i = 0; i < anzahl; i++) b.zylinder(r, r * 0.85, h, x0 + ((x1 - x0) * i) / Math.max(1, anzahl - 1), y, z, s, 12);
}

/** Kuppel mit Laterne auf einem runden Unterbau. */
export function kuppel(b: Bau, r: number, x: number, y: number, z: number, trommel: number, wand: Stoff, dach: Stoff, hoch = 1) {
  b.zylinder(r, r, trommel, x, y, z, wand, 32);
  const bogen = Array.from({ length: 13 }, (_, i): [number, number] => [r * 1.02 * Math.cos((i / 12) * Math.PI * 0.47), r * hoch * Math.sin((i / 12) * Math.PI * 0.47)]);
  b.profil(bogen, x, y + trommel, z, dach);
  b.zylinder(r * 0.14, r * 0.14, r * 0.3, x, y + trommel + r * hoch * 0.97, z, wand, 12);
  b.zylinder(r * 0.15, 0.05, r * 0.35, x, y + trommel + r * hoch * 0.97 + r * 0.3, z, dach, 12);
}

/** Hängebrücke entlang der x-Achse, in der Mitte bei 0. */
export function haengebruecke(b: Bau, spann: number, turm: number, bahn: number, s: Stoff, seil: Stoff = s) {
  const [h, seite] = [spann / 2, spann * 0.42];
  b.quader(spann + 2 * seite + 200, bahn * 0.07, 20, 0, bahn, 0, s);
  for (const x of [-h, h]) {
    for (const z of [-9, 9]) b.quader(8, turm, 5, x, -8, z, s);
    for (const y of [0.45, 0.62, 0.8, 0.96]) b.quader(7, turm * 0.045, 18, x, turm * y - 8, 0, s);
  }
  for (const z of [-9, 9]) {
    const y = (x: number) => (Math.abs(x) <= h ? bahn + 4 + (turm - 12 - bahn) * (x / h) ** 2 : turm - 8 - (turm - 8 - bahn) * ((Math.abs(x) - h) / seite));
    const n = 48;
    for (let i = 0; i < n; i++) {
      const [x0, x1] = [i, i + 1].map((k) => -h - seite + (k / n) * (spann + 2 * seite));
      b.balken([x0, y(x0), z], [x1, y(x1), z], 0.9, seil);
      b.balken([x1, bahn, z], [x1, y(x1), z], 0.22, seil, 4);
    }
  }
}
