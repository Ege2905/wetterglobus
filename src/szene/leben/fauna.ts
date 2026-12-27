import * as THREE from "three";
import type { Gemeinsam } from "../material.ts";
import { Schwarm, type Farbe } from "./form.ts";
import type { Lebenslicht } from "./licht.ts";
import { geheZu } from "./menschen.ts";
import type { Lage } from "./raster.ts";
import type { Schattenbild } from "./schatten.ts";
import { tierbewegung, tierform, tierstoff, type Tierart } from "./tiere.ts";

export type Tier = {
  art: Tierart; x: number; y: number; z: number; dreh: number; tempo: number; groesse: number;
  schritt: number; schwung: number;
  /** 0 am Boden, 1 schlägt mit den Flügeln, 2 segelt. */
  flug: number; boden: number;
  ton: Farbe;
  tu: (t: Tier, dt: number) => void;
};
/** Schrittlänge in Metern, bestimmt wie schnell sich die Beine bewegen. */
const schrittlaenge: Partial<Record<Tierart, number>> = { hund: 0.7, katze: 0.35, pferd: 1.9, esel: 1.3, kuh: 1.5, ochse: 1.5, kamel: 2.1, ziege: 0.8, schaf: 0.8, lama: 1.2, zebra: 1.6, giraffe: 3.2, elefant: 2.6, rentier: 1.2, antilope: 1.1, huhn: 0.25, taube: 0.14, kaenguru: 2 };
const bunteTiere: Partial<Record<Tierart, Farbe[]>> = {
  hund: [[1, 1, 1], [0.15, 0.15, 0.16], [1.7, 2, 3], [0.6, 0.5, 0.4]],
  katze: [[1, 1, 1], [0.1, 0.12, 0.2], [1.6, 2.4, 4]],
  pferd: [[1, 1, 1], [0.35, 0.4, 0.5], [2.6, 4, 7], [1.5, 1.6, 1.6]],
  kuh: [[1, 1, 1], [0.7, 0.4, 0.25], [1.1, 1.05, 0.95]],
  ziege: [[1, 1, 1], [1.4, 1.5, 1.7], [0.3, 0.25, 0.2]],
  lama: [[1, 1, 1], [1.2, 1.3, 1.5], [0.4, 0.3, 0.25]],
};

export class Fauna {
  readonly objekt = new THREE.Group();
  readonly liste: Tier[] = [];
  private gruppen: { schwarm: Schwarm<"aOrt" | "aGang" | "aTon">; netz: THREE.Mesh; schatten: THREE.Object3D; tiere: Tier[] }[] = [];
  private stoff: THREE.ShaderMaterial;
  private schatten: Schattenbild;
  private schattenstoffe: THREE.ShaderMaterial[];
  private zufall: () => number;

  constructor(gemeinsam: Gemeinsam, licht: Lebenslicht, schatten: Schattenbild, zufall: () => number) {
    this.stoff = tierstoff(gemeinsam, licht);
    this.schatten = schatten;
    this.zufall = zufall;
    const stoff = schatten.stoff(tierbewegung, "p = position; vec3 n = normal; stelle(p, n); if (aGang.z > 0.5 && aOrt.y > 30.0) return; unten = aGang.z > 0.5 ? 4.1 : aOrt.y;");
    this.schattenstoffe = [stoff(false), stoff(true)];
  }

  dazu(art: Tierart, x: number, y: number, z: number, werte: Partial<Tier> = {}): Tier {
    const { zufall } = this;
    const toene = bunteTiere[art];
    const hell = 0.85 + zufall() * 0.3;
    const t: Tier = { art, x, y, z, dreh: zufall() * 6.28, tempo: 0, groesse: 0.88 + zufall() * 0.24, schritt: zufall() * 6.28, schwung: 0, flug: 0, boden: y, ton: (toene ? toene[Math.floor(zufall() * toene.length)] : [1, 1, 1]).map((c) => c * hell) as Farbe, tu: () => {}, ...werte };
    this.liste.push(t);
    return t;
  }

  leere() {
    for (const g of this.gruppen) {
      this.objekt.remove(g.netz);
      this.schatten.weg(g.schatten);
      g.schwarm.form.dispose();
    }
    this.gruppen = [];
    this.liste.length = 0;
  }

  fertig() {
    const nachArt = new Map<Tierart, Tier[]>();
    for (const t of this.liste) nachArt.set(t.art, [...(nachArt.get(t.art) ?? []), t]);
    for (const [art, tiere] of nachArt) {
      const schwarm = new Schwarm(tierform(art), tiere.length, { aOrt: { zahlen: 4, beweglich: true }, aGang: { zahlen: 4, beweglich: true }, aTon: { zahlen: 3 } });
      tiere.forEach((t, i) => schwarm.werte.aTon.set(t.ton, i * 3));
      const netz = new THREE.Mesh(schwarm.form, this.stoff);
      netz.frustumCulled = false;
      this.objekt.add(netz);
      this.gruppen.push({ schwarm, netz, schatten: this.schatten.dazu(schwarm.form, this.schattenstoffe), tiere });
    }
  }

  bewege(dt: number, lage: Lage) {
    for (const { schwarm, tiere } of this.gruppen) {
      const { aOrt, aGang } = schwarm.werte;
      tiere.forEach((t, i) => {
        if (dt > 0) t.tu(t, dt);
        const soll = t.flug || t.tempo < 0.04 ? 0 : 1;
        t.schwung += (soll - t.schwung) * Math.min(1, dt * 5);
        t.schritt = (t.schritt + (dt * t.tempo * 6.2832) / ((schrittlaenge[t.art] ?? 1) * t.groesse)) % 6.2832;
        const [x, z] = lage.welt(t.x, t.z);
        aOrt.set([x, t.y, z, t.dreh + lage.dreh], i * 4);
        aGang.set([t.schritt, t.schwung, t.flug, t.groesse], i * 4);
      });
      schwarm.sende(tiere.length);
    }
  }
}

/** Vogel zieht Kreise und segelt zwischendurch. */
export function kreise(mx: number, mz: number, hoehe: number, r: number, tempo: number, w: number, hin: number, segeln: number): Tier["tu"] {
  let zeit = w * 7;
  return (t, dt) => {
    zeit += dt;
    w += (hin * tempo * dt) / r;
    const rr = r * (1 + 0.25 * Math.sin(zeit * 0.13 + mx));
    t.x = mx + Math.cos(w) * rr * 1.5;
    t.z = mz + Math.sin(w) * rr * 0.8;
    t.y = hoehe + Math.sin(zeit * 0.31) * hoehe * 0.12;
    t.dreh = Math.atan2(-Math.sin(w) * hin * 1.5, Math.cos(w) * hin * 0.8);
    t.flug = Math.sin(zeit * 0.5) > 1 - 2 * segeln ? 2 : 1;
  };
}

/** Tauben picken am Boden und fliegen ab und zu gemeinsam eine Runde. `takt` teilen sich alle Vögel eines Schwarms. */
export function flattere(x: number, z: number, boden: number, takt: { zeit: number }, los: number): Tier["tu"] {
  const [r, w0] = [7 + los * 7, los * 1.4];
  let [w, bisSchritt] = [los * 6.28, los * 3];
  return (t, dt) => {
    const p = (takt.zeit % 46) - 34 - los * 0.8; // 12 Sekunden Flug
    if (p > 0 && p < 11) {
      const auf = Math.min(1, p / 2.2, (11 - p) / 2.6);
      const weich = auf * auf * (3 - 2 * auf);
      const a = w0 + p * 1.15;
      const [zx, zz] = [x + (Math.cos(a) - Math.cos(w0)) * r * 1.6, z + (Math.sin(a) - Math.sin(w0)) * r * 0.8];
      const [nx, nz] = [x + (zx - x) * weich, z + (zz - z) * weich];
      if (Math.hypot(nx - t.x, nz - t.z) > 0.001) t.dreh = Math.atan2(nx - t.x, nz - t.z);
      [t.x, t.z, t.y, t.flug, t.tempo] = [nx, nz, boden + weich * (4.5 + los * 3), 1, 0];
      return;
    }
    t.flug = 0;
    t.y = boden;
    bisSchritt -= dt;
    if (bisSchritt < 0) {
      bisSchritt = 1.5 + los * 4;
      w += 2.1 + los;
      t.dreh = w;
      t.tempo = t.tempo > 0 ? 0 : 0.25;
    }
    const naechstes = [t.x + Math.sin(t.dreh) * t.tempo * dt, t.z + Math.cos(t.dreh) * t.tempo * dt];
    if (Math.hypot(naechstes[0] - x, naechstes[1] - z) < 1.6) [t.x, t.z] = naechstes;
  };
}

/** Tiere ziehen langsam umher und bleiben oft stehen. Eine Herde bleibt um `mitte` zusammen. */
export function grase(frei: (x: number, z: number) => boolean, hoehe: (x: number, z: number) => number, mitte: { x: number; z: number }, weit: number, tempo: number, zufall: () => number): Tier["tu"] {
  let ziel: [number, number] | null = null;
  let wartet = zufall() * 8;
  return (t, dt) => {
    t.y += (hoehe(t.x, t.z) - t.y) * Math.min(1, dt * 6);
    if (wartet > 0) {
      wartet -= dt;
      t.tempo *= Math.max(0, 1 - dt * 5);
      return;
    }
    if (!ziel) {
      const [x, z] = [mitte.x + (zufall() - 0.5) * 2 * weit, mitte.z + (zufall() - 0.5) * weit];
      if (frei((x + t.x) / 2, (z + t.z) / 2) && frei(x, z)) ziel = [x, z];
      else wartet = 0.5;
      return;
    }
    if (geheZu(t, ziel[0], ziel[1], tempo, dt)) {
      ziel = null;
      wartet = 3 + zufall() * 12;
    }
  };
}

/** Läuft einem Menschen oder einem Wagen hinterher. */
export const begleite = (wer: { x: number; y: number; z: number; dreh: number; tempo: number }, seite: number, zurueck: number, starr = false): Tier["tu"] => (t, dt) => {
  const [c, s] = [Math.cos(wer.dreh), Math.sin(wer.dreh)];
  const k = starr ? 1 : Math.min(1, dt * 4);
  t.x += (wer.x + seite * c - zurueck * s - t.x) * k;
  t.z += (wer.z - seite * s - zurueck * c - t.z) * k;
  t.y = wer.y;
  t.dreh = wer.dreh;
  t.tempo = wer.tempo;
};
