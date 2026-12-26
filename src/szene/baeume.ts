import * as THREE from "three";
import { zufallsfolge } from "./material.ts";

/** Bäume, die zur Gegend passen. Jede Form ist einen Meter hoch und wird beim Pflanzen vergrößert. */
export type Baumart = "nadel" | "palme" | "laub" | "herbst" | "birke" | "kirsche" | "pinie" | "zypresse" | "akazie" | "baobab" | "kaktus" | "bambus" | "dschungel";
type Farbe = [number, number, number];

/** Eine Palme: schlanker Stamm und ein Schopf aus gebogenen Wedeln. Höhe 1 wie bei der Fichte. */
function palme(): THREE.BufferGeometry {
  const orte: number[] = [];
  const farben: number[] = [];
  const eck = (p: number[], f: number[]) => {
    orte.push(...p);
    farben.push(...f);
  };
  const viereck = (a: number[], b: number[], c: number[], d: number[], f: number[]) => [a, b, c, a, c, d].forEach((p) => eck(p, f));
  const stamm = (t: number, w: number) => {
    const r = 0.017 * (1.25 - 0.5 * t);
    return [Math.cos(w) * r + 0.05 * t * t, t * 0.86, Math.sin(w) * r];
  };
  for (let i = 0; i < 8; i++)
    for (let k = 0; k < 7; k++) {
      const [w0, w1] = [k, k + 1].map((n) => (n / 7) * Math.PI * 2);
      viereck(stamm(i / 8, w0), stamm(i / 8, w1), stamm((i + 1) / 8, w1), stamm((i + 1) / 8, w0), i % 2 ? [0.12, 0.09, 0.06] : [0.09, 0.07, 0.045]);
    }
  for (let i = 0; i < 17; i++) {
    const w = i * 2.4;
    const steil = 0.16 - (i % 4) * 0.075;
    const [c, s] = [Math.cos(w), Math.sin(w)];
    const mitte = (t: number) => [0.05 + c * 0.33 * t, 0.86 + steil * Math.sin(t * 2.4) - 0.2 * t * t, s * 0.33 * t];
    for (let k = 0; k < 6; k++) {
      const [t0, t1] = [k / 6, (k + 1) / 6];
      const seite = (t: number, z: number) => {
        const [x, y, zz] = mitte(t);
        const b = 0.05 * Math.sin(Math.min(1, t * 1.15 + 0.06) * Math.PI) ** 0.6;
        return [x - s * b * z, y - b * 0.55 * Math.abs(z), zz + c * b * z];
      };
      for (const z of [-1, 1]) viereck(seite(t0, 0), seite(t1, 0), seite(t1, z), seite(t0, z), [0.045, 0.085, 0.022]);
    }
  }
  const form = new THREE.BufferGeometry();
  form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
  form.setAttribute("color", new THREE.BufferAttribute(new Float32Array(farben), 3));
  form.computeVertexNormals();
  return form;
}

/** Eine Fichte aus gezackten Kegeln. Die Oberseiten bekommen im Winter Schnee. */
function fichte(ecken: number, etagen: number): THREE.BufferGeometry {
  const zufall = zufallsfolge(3);
  const orte: number[] = [];
  const farben: number[] = [];
  const punkt = (r: number, y: number, w: number, hell: number) => {
    orte.push(Math.cos(w) * r, y, Math.sin(w) * r);
    farben.push(0.022 * hell, 0.040 * hell, 0.020 * hell);
  };
  for (let e = 0; e < etagen; e++) {
    const unten = 0.10 + (e / etagen) * 0.82;
    const oben = Math.min(1, unten + 0.12 + 1.05 / etagen);
    const radius = 0.21 * (1 - e / etagen) ** 0.85 + 0.018;
    const dreh = zufall() * 6;
    for (let i = 0; i < ecken; i++) {
      const [w0, w1] = [i, i + 1].map((k) => dreh + (k / ecken) * Math.PI * 2);
      const mitte = (w0 + w1) / 2;
      const r = radius * (0.82 + zufall() * 0.36);
      punkt(0, oben, 0, 1.1);
      punkt(r, unten - 0.02, mitte, 1.5);
      punkt(radius * 0.52, unten + 0.03, w0, 0.6);
      punkt(0, oben, 0, 1.1);
      punkt(radius * 0.52, unten + 0.03, w1, 0.6);
      punkt(r, unten - 0.02, mitte, 1.5);
    }
  }
  const form = new THREE.BufferGeometry();
  form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
  form.setAttribute("color", new THREE.BufferAttribute(new Float32Array(farben), 3));
  form.computeVertexNormals();
  // Nach oben gedrehte Normalen: So fängt der Schnee an den Ästen das Licht.
  const n = form.getAttribute("normal");
  for (let i = 0; i < n.count; i++) {
    const v = new THREE.Vector3(orte[i * 3], 0.09, orte[i * 3 + 2]).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return form;
}

/** Sammelt Dreiecke mit Farbe. */
class Form {
  private orte: number[] = [];
  private farben: number[] = [];
  zufall = zufallsfolge(8);

  nimm(form: THREE.BufferGeometry, farbe: Farbe, schwankung = 0.3) {
    const g = form.index ? form.toNonIndexed() : form;
    const ort = g.getAttribute("position");
    for (let i = 0; i < ort.count; i += 3) {
      const hell = 1 + (this.zufall() - 0.5) * 2 * schwankung;
      for (let k = i; k < i + 3; k++) {
        this.orte.push(ort.getX(k), ort.getY(k), ort.getZ(k));
        this.farben.push(...farbe.map((f) => f * hell * (0.55 + 0.6 * ort.getY(k))));
      }
    }
  }

  stab(a: [number, number, number], b: [number, number, number], dick: number, duenn: number, farbe: Farbe, ecken = 6) {
    const [va, vb] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
    const g = new THREE.CylinderGeometry(duenn, dick, va.distanceTo(vb), ecken, 1, true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()));
    this.nimm(g.translate(...va.add(vb).multiplyScalar(0.5).toArray()), farbe, 0.12);
  }

  /** Büschel aus unregelmäßigen Kugeln. */
  laub(x: number, y: number, z: number, r: number, farbe: Farbe, fein: number, hoch = 0.8) {
    const g = new THREE.IcosahedronGeometry(r, fein);
    const ort = g.getAttribute("position");
    for (let i = 0; i < ort.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(ort, i);
      // Gleiche Ecken bekommen die gleiche Beule, sonst reißt die Kugel auf.
      const beule = 0.82 + 0.36 * Math.abs(Math.sin(v.x * 91 + v.y * 57 + v.z * 73) * 7.3 % 1);
      ort.setXYZ(i, v.x * beule, v.y * beule * hoch, v.z * beule);
    }
    this.nimm(g.translate(x, y, z), farbe);
  }

  fertig() {
    const form = new THREE.BufferGeometry();
    form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.orte), 3));
    form.setAttribute("color", new THREE.BufferAttribute(new Float32Array(this.farben), 3));
    form.computeVertexNormals();
    return form;
  }
}

const rinde: Farbe = [0.09, 0.065, 0.045];

/** Laubbaum mit runder Krone. */
function laubbaum(krone: Farbe, stamm: Farbe, fein: number, breit = 0.26, kahl = 0.28) {
  const f = new Form();
  f.stab([0, 0, 0], [0.01, 0.55, 0], 0.028, 0.014, stamm);
  const anzahl = fein ? 34 : 5;
  for (let i = 0; i < anzahl; i++) {
    const w = i * 2.4;
    const h = (i + 0.5) / anzahl;
    const r = Math.sin(h * 2.6 + 0.35) * breit * (fein ? 0.5 + 0.4 * ((i * 0.37) % 1) : 0.62);
    const mitte: [number, number, number] = [Math.cos(w) * r, kahl + 0.12 + h * (0.78 - kahl), Math.sin(w) * r];
    if (fein && i % 3 === 0) f.stab([0, 0.3, 0], mitte, 0.012, 0.004, stamm, 4);
    f.laub(...mitte, breit * (fein ? 0.24 + 0.14 * ((i * 0.61) % 1) : 0.7), krone, fein);
  }
  return f.fertig();
}

function akazie(fein: number) {
  const f = new Form();
  for (let i = 0; i < 5; i++) {
    const w = i * 2.5;
    const spitze: [number, number, number] = [Math.cos(w) * 0.26, 0.5 + (i % 2) * 0.05, Math.sin(w) * 0.26];
    f.stab([0, 0.2, 0], spitze, 0.014, 0.006, rinde, 4);
    f.laub(spitze[0], spitze[1] + 0.03, spitze[2], 0.21, [0.075, 0.1, 0.03], fein, 0.2);
  }
  f.stab([0.02, 0, 0], [0, 0.22, 0], 0.022, 0.015, rinde);
  return f.fertig();
}

function pinie(fein: number) {
  const f = new Form();
  f.stab([0.03, 0, 0], [0, 0.75, 0], 0.024, 0.014, [0.15, 0.09, 0.06]);
  for (let i = 0; i < 6; i++) f.laub(Math.cos(i * 2.4) * 0.16, 0.8 + (i % 3) * 0.03, Math.sin(i * 2.4) * 0.16, 0.17, [0.03, 0.06, 0.022], fein, 0.42);
  return f.fertig();
}

function zypresse(ecken: number) {
  const f = new Form();
  const umriss = [[0.02, 0.02], [0.07, 0.1], [0.082, 0.3], [0.07, 0.6], [0.04, 0.85], [0, 1]].map(([r, h]) => new THREE.Vector2(r, h));
  f.nimm(new THREE.LatheGeometry(umriss, ecken), [0.02, 0.042, 0.018], 0.5);
  return f.fertig();
}

function baobab(fein: number) {
  const f = new Form();
  f.nimm(new THREE.LatheGeometry([[0.085, 0], [0.075, 0.15], [0.07, 0.45], [0.05, 0.72], [0, 0.76]].map(([r, h]) => new THREE.Vector2(r, h)), 12), [0.2, 0.13, 0.1], 0.12);
  for (let i = 0; i < 9; i++) {
    const w = i * 2.4;
    const p: [number, number, number] = [Math.cos(w) * (0.12 + (i % 3) * 0.05), 0.86 + (i % 2) * 0.06, Math.sin(w) * (0.12 + (i % 3) * 0.05)];
    f.stab([0, 0.7, 0], p, 0.02, 0.006, [0.2, 0.13, 0.1], 5);
    f.laub(...p, 0.07, [0.06, 0.09, 0.025], fein, 0.5);
  }
  return f.fertig();
}

/** Säulenkaktus. Er wird viel kleiner als ein Baum. */
function kaktus() {
  const f = new Form();
  const gruen: Farbe = [0.09, 0.13, 0.05];
  f.stab([0, 0, 0], [0, 0.42, 0], 0.022, 0.02, gruen, 9);
  f.laub(0, 0.42, 0, 0.021, gruen, 1, 1);
  for (const [s, y, h] of [[1, 0.17, 0.33], [-1, 0.23, 0.36]]) {
    f.stab([0, y, 0], [s * 0.07, y + 0.015, 0], 0.013, 0.013, gruen, 7);
    f.stab([s * 0.07, y, 0], [s * 0.07, h, 0], 0.014, 0.013, gruen, 7);
    f.laub(s * 0.07, h, 0, 0.014, gruen, 1, 1);
  }
  return f.fertig();
}

function bambus() {
  const f = new Form();
  for (let i = 0; i < 9; i++) {
    const w = i * 2.4;
    const [x, z] = [Math.cos(w) * 0.05 * (i % 3), Math.sin(w) * 0.05 * (i % 3)];
    const oben: [number, number, number] = [x * 2.6 + 0.03, 0.8 + (i % 4) * 0.06, z * 2.6];
    f.stab([x, 0, z], oben, 0.007, 0.004, [0.13, 0.18, 0.05], 5);
    f.laub(oben[0], oben[1] - 0.06, oben[2], 0.09, [0.08, 0.13, 0.03], 0, 1.3);
  }
  return f.fertig();
}

const bauer: Record<Baumart, (fein: number) => THREE.BufferGeometry> = {
  nadel: (n) => (n ? fichte(26, 19) : fichte(9, 7)),
  palme: () => palme(),
  laub: (n) => laubbaum([0.05, 0.082, 0.025], rinde, n),
  herbst: (n) => laubbaum([0.24, 0.085, 0.02], rinde, n),
  birke: (n) => laubbaum([0.12, 0.13, 0.035], [0.42, 0.41, 0.38], n, 0.2, 0.34),
  kirsche: (n) => laubbaum([0.5, 0.26, 0.31], [0.07, 0.045, 0.04], n, 0.32, 0.2),
  dschungel: (n) => laubbaum([0.028, 0.07, 0.018], rinde, n, 0.3, 0.4),
  pinie,
  zypresse: (n) => zypresse(n ? 18 : 9),
  akazie,
  baobab,
  kaktus: () => kaktus(),
  bambus: () => bambus(),
};

const fertig = new Map<Baumart, { nah: THREE.BufferGeometry; fern: THREE.BufferGeometry }>();
/** Baut eine Baumart beim ersten Mal und merkt sie sich. `nah` ist feiner als `fern`. */
export function baumformen(art: Baumart) {
  let formen = fertig.get(art);
  if (!formen) fertig.set(art, (formen = { nah: bauer[art](1), fern: bauer[art](0) }));
  return formen;
}
