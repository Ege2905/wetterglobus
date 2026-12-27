import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Farbe = [number, number, number];
export type Punkt = [number, number, number];
/** Ein Querschnitt für `schlauch`: Mitte und halbe Breiten. `eckig` 0 ist eine Ellipse, 1 fast ein Rechteck. */
export type Ring = { m: Punkt; a: number; b: number; eckig?: number };

/**
 * Sammelt kleine Körper zu einer Form. Jede Ecke weiß, aus welchem Stoff sie ist, an welchem Gelenk sie hängt
 * und zu welchem Kleidungsstück sie gehört. Damit kann ein Shader alles färben, bewegen und ausblenden.
 */
export class Form {
  private orte: number[] = [];
  private normalen: number[] = [];
  private farben: number[] = [];
  private daten: number[] = [];
  private lage = new THREE.Matrix4();
  stoff = 0;
  gelenk = 0;
  /** 0 ist immer zu sehen, sonst die Nummer des Kleidungsstücks. */
  stueck = 0;
  farbe: Farbe = [0.5, 0.5, 0.5];

  /** Alles in `tu` steht relativ zu diesem Platz. */
  bei(x: number, y: number, z: number, tu: () => void, dreh = 0, mass = 1) {
    const vorher = this.lage.clone();
    this.lage.multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeRotationY(dreh)).multiply(new THREE.Matrix4().makeScale(mass, mass, mass));
    tu();
    this.lage = vorher;
  }

  mit(werte: Partial<Pick<Form, "stoff" | "gelenk" | "stueck" | "farbe">>) {
    Object.assign(this, werte);
    return this;
  }

  nimm(form: THREE.BufferGeometry) {
    const g = form.index ? form.toNonIndexed() : form;
    g.applyMatrix4(this.lage);
    const [ort, normale] = [g.getAttribute("position"), g.getAttribute("normal")];
    for (let i = 0; i < ort.count; i++) {
      this.orte.push(ort.getX(i), ort.getY(i), ort.getZ(i));
      this.normalen.push(normale.getX(i), normale.getY(i), normale.getZ(i));
      this.farben.push(...this.farbe);
      this.daten.push(this.stoff, this.gelenk, this.stueck);
    }
    return this;
  }

  /** Wie `nimm`, aber jede Ecke bekommt ihren eigenen Stoff. */
  sammle(form: THREE.BufferGeometry, was: (i: number) => { stoff: number; farbe: Farbe }) {
    const anfang = this.ecken;
    this.nimm(form);
    for (let i = anfang; i < this.ecken; i++) {
      const { stoff, farbe } = was(i - anfang);
      this.daten[i * 3] = stoff;
      for (let k = 0; k < 3; k++) this.farben[i * 3 + k] = farbe[k];
    }
  }

  quader(b: number, h: number, t: number, x: number, y: number, z: number, dreh: Punkt = [0, 0, 0]) {
    return this.nimm(new THREE.BoxGeometry(b, h, t).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...dreh))).translate(x, y, z));
  }

  kugel(r: Punkt | number, x: number, y: number, z: number, ecken = 10) {
    const [a, b, c] = typeof r === "number" ? [r, r, r] : r;
    const g = new THREE.SphereGeometry(1, ecken, Math.max(ecken < 4 ? 2 : 4, Math.round(ecken * 0.7)));
    return this.nimm(g.applyMatrix4(new THREE.Matrix4().makeScale(a, b, c)).translate(x, y, z));
  }

  /** Runder Stab von a nach b. */
  stab(a: Punkt, b: Punkt, dick: number, duenn = dick, ecken = 7, zu = false) {
    const [va, vb] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
    const g = new THREE.CylinderGeometry(duenn, dick, va.distanceTo(vb), ecken, 1, !zu);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()));
    return this.nimm(g.translate(...va.add(vb).multiplyScalar(0.5).toArray()));
  }

  /** Rad mit der Achse entlang x. */
  rad(r: number, breit: number, x: number, y: number, z: number, ecken = 16) {
    return this.nimm(new THREE.CylinderGeometry(r, r, breit, ecken).rotateZ(Math.PI / 2).translate(x, y, z));
  }

  reifen(r: number, dick: number, x: number, y: number, z: number, ecken = 18) {
    return this.nimm(new THREE.TorusGeometry(r, dick, 5, ecken).rotateY(Math.PI / 2).translate(x, y, z));
  }

  /** Drehkörper aus Paaren von Radius und Höhe. */
  profil(punkte: [number, number][], x: number, y: number, z: number, ecken = 12, tief = 1) {
    return this.nimm(new THREE.LatheGeometry(punkte.map(([r, h]) => new THREE.Vector2(r, h)), ecken).applyMatrix4(new THREE.Matrix4().makeScale(1, 1, tief)).translate(x, y, z));
  }

  /** Vieleck aus Punkten in beliebiger Lage, von beiden Seiten sichtbar. */
  flaeche(...p: Punkt[]) {
    const orte: number[] = [];
    for (let i = 1; i < p.length - 1; i++) orte.push(...p[0], ...p[i], ...p[i + 1]);
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
    g.computeVertexNormals();
    return this.nimm(g);
  }

  /** Seitenansicht (z, y), in der Breite ausgezogen. */
  scheibe(umriss: [number, number][], breit: number, x = 0) {
    const s = new THREE.Shape(umriss.map(([z, y]) => new THREE.Vector2(-z, y)));
    return this.nimm(new THREE.ExtrudeGeometry(s, { depth: breit, bevelEnabled: false }).translate(0, 0, -breit / 2).rotateY(Math.PI / 2).translate(x, 0, 0));
  }

  /** Verbindet Querschnitte zu einem weichen Körper. `waagerecht` legt die Ringe quer zur y-Achse, sonst quer zu z. */
  schlauch(ringe: Ring[], ecken = 12, waagerecht = true, zu = true) {
    const orte: number[] = [];
    const index: number[] = [];
    for (const { m, a, b, eckig = 0 } of ringe)
      for (let k = 0; k < ecken; k++) {
        const w = (k / ecken) * Math.PI * 2;
        const hoch = 1 - 0.62 * eckig;
        const [c, s] = [Math.cos(w), Math.sin(w)].map((v) => Math.sign(v) * Math.abs(v) ** hoch);
        if (waagerecht) orte.push(m[0] + c * a, m[1], m[2] + s * b);
        else orte.push(m[0] + c * a, m[1] + s * b, m[2]);
      }
    const n = ringe.length;
    for (let i = 0; i < n - 1; i++)
      for (let k = 0; k < ecken; k++) {
        const [p, q] = [i * ecken + k, i * ecken + ((k + 1) % ecken)];
        index.push(p, p + ecken, q, q, p + ecken, q + ecken);
      }
    if (zu)
      for (const [i, dreh] of [[0, 0], [n - 1, 1]]) {
        const mitte = orte.length / 3;
        orte.push(...ringe[i].m);
        for (let k = 0; k < ecken; k++) {
          const [p, q] = [i * ecken + k, i * ecken + ((k + 1) % ecken)];
          index.push(mitte, dreh ? q : p, dreh ? p : q);
        }
      }
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return this.nimm(g);
  }

  get ecken() {
    return this.orte.length / 3;
  }

  fertig(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.orte), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(this.normalen), 3));
    g.setAttribute("aFarbe", new THREE.BufferAttribute(new Float32Array(this.farben), 3));
    g.setAttribute("aTeil", new THREE.BufferAttribute(new Float32Array(this.daten), 3));
    // Gleiche Ecken nur einmal rechnen, das spart der Grafikkarte viel Arbeit.
    return mergeVertices(g);
  }
}

/** Verknüpft eine Form mit Werten je Exemplar. */
export class Schwarm<N extends string> {
  readonly form = new THREE.InstancedBufferGeometry();
  readonly werte = {} as Record<N, Float32Array>;
  readonly platz: number;
  private beweglich: THREE.InstancedBufferAttribute[] = [];
  private selten: THREE.InstancedBufferAttribute[] = [];

  constructor(vorlage: THREE.BufferGeometry, platz: number, felder: Record<N, { zahlen: number; beweglich?: boolean; selten?: boolean }>) {
    this.platz = platz;
    for (const name of Object.keys(vorlage.attributes)) this.form.setAttribute(name, vorlage.getAttribute(name));
    this.form.setIndex(vorlage.index);
    for (const name of Object.keys(felder) as N[]) {
      const { zahlen, beweglich, selten } = felder[name];
      const attribut = new THREE.InstancedBufferAttribute((this.werte[name] = new Float32Array(platz * zahlen)), zahlen);
      if (selten) this.selten.push(attribut);
      if (beweglich) this.beweglich.push(attribut.setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute);
      this.form.setAttribute(name, attribut);
    }
    this.form.instanceCount = 0;
  }

  /** Schickt die bewegten Werte an die Grafikkarte, mit `alles` auch die, die sich selten ändern. */
  sende(anzahl: number, alles = false) {
    this.form.instanceCount = anzahl;
    for (const a of alles ? [...this.beweglich, ...this.selten] : this.beweglich) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, anzahl * a.itemSize);
      a.needsUpdate = true;
    }
  }
}
