import * as THREE from "three";
import type { Gemeinsam } from "../material.ts";
import { baueFigur, bewegung, menschenstoff } from "./figur.ts";
import { Schwarm } from "./form.ts";
import type { Lebenslicht } from "./licht.ts";
import type { Lage, Raster } from "./raster.ts";
import type { Schattenbild } from "./schatten.ts";
import { wuerfle, type Aussehen, type Trachtname } from "./trachten.ts";

type Vier = [number, number, number, number];
/** Haltung: Arme (oben links, oben rechts, Ellbogen links, rechts) und Beine (Schenkel, Knie, Neigung, Kopf). */
export type Haltung = { arme: Vier; beine: Vier; hueftfrei?: boolean };
export const haltungen = {
  steht: { arme: [0, 0, 0.1, 0.1], beine: [0, 0, 0, 0] },
  handy: { arme: [0, 0.55, 0.1, 1.55], beine: [0, 0, 0.03, 0.45] },
  foto: { arme: [1.25, 1.25, 0.95, 0.95], beine: [0, 0, -0.04, -0.12] },
  redet: { arme: [0.35, 0.3, 0.9, 1.1], beine: [0, 0, 0, 0] },
  verschraenkt: { arme: [0.45, 0.5, 1.7, 1.7], beine: [0, 0, -0.03, 0] },
  verkauft: { arme: [0.55, 0.6, 0.7, 0.6], beine: [0, 0, 0.1, 0.2] },
  gelaender: { arme: [0.85, 0.85, 0.7, 0.7], beine: [0.05, 0, 0.2, 0] },
  winkt: { arme: [0, 2.7, 0.1, 0.4], beine: [0, 0, 0, -0.1] },
  bank: { arme: [0.5, 0.5, 0.6, 0.6], beine: [1.45, 1.45, -0.06, 0], hueftfrei: true },
  boden: { arme: [-0.5, -0.5, 0.1, 0.1], beine: [1.15, 0.55, -0.35, 0], hueftfrei: true },
  schneidersitz: { arme: [0.4, 0.4, 0.9, 0.9], beine: [1.35, 2.3, 0.05, 0.1], hueftfrei: true },
  liegt: { arme: [0.15, 2.6, 0.1, 0.9], beine: [0.1, 0.25, -1.5, 0], hueftfrei: true },
  hockt: { arme: [0.9, 0.9, 0.5, 0.5], beine: [1.9, 2.5, 0.25, 0.1] },
  betet: { arme: [0.9, 0.9, 1.3, 1.3], beine: [0, 0, 0.12, 0.25] },
  angelt: { arme: [0.75, 0.75, 0.5, 0.5], beine: [0, 0, 0, 0] },
  paddelt: { arme: [1.0, 0.7, 0.5, 0.9], beine: [1.3, 1.1, 0.15, 0], hueftfrei: true },
  surft: { arme: [0.9, -0.7, 0.3, 0.2], beine: [0.5, 0.95, 0.2, 0] },
  spielt: { arme: [2.2, 2.4, 0.4, 0.3], beine: [0.15, 0.3, 0, -0.25] },
  trommelt: { arme: [0.7, 0.9, 1.0, 0.9], beine: [0.1, 0.2, 0.1, 0.2] },
  yoga: { arme: [2.9, 2.9, 0.2, 0.2], beine: [0, 0, 0, 0] },
} satisfies Record<string, Haltung>;
export type Haltungsname = keyof typeof haltungen;

export type Mensch = {
  x: number; y: number; z: number; dreh: number;
  /** Tempo in m/s, daraus ergeben sich Schritt und Schwung. */
  tempo: number;
  schritt: number; schwung: number;
  haltung: Haltung;
  groesse: number; los: number; gestik: number;
  schirm: boolean;
  /** Abstand der Füße zum Boden, für den Schatten. */
  hoch: number;
  aussehen: Aussehen;
  tu: (m: Mensch, dt: number) => void;
};

export type Rechteck = [x0: number, x1: number, z0: number, z1: number];
/** Alles, was Leute beim Gehen wissen müssen. */
export type Umfeld = {
  raster: Raster;
  hoehe: (x: number, z: number) => number;
  gebiete: { feld: Rechteck; gewicht: number; laengs?: boolean }[];
  zebra: { x: number; nah: number; fern: number } | null;
  /** Dürfen Fußgänger jetzt über die Straße, und wie viele Sekunden noch? */
  gruen: () => number;
  zufall: () => number;
};

const kuerzer = (w: number) => ((w + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
/** Dreht und bewegt jemanden auf ein Ziel zu. Liefert true, wenn es erreicht ist. */
export function geheZu(m: Pick<Mensch, "x" | "z" | "dreh" | "tempo">, x: number, z: number, tempo: number, dt: number): boolean {
  const [dx, dz] = [x - m.x, z - m.z];
  const weit = Math.hypot(dx, dz);
  if (weit < 0.35) return true;
  const rest = kuerzer(Math.atan2(dx, dz) - m.dreh);
  m.dreh += Math.max(-3.2 * dt, Math.min(3.2 * dt, rest));
  m.tempo += (tempo * Math.max(0.12, Math.cos(rest)) - m.tempo) * Math.min(1, dt * 4);
  // Wer sich noch dreht, läuft langsam trotzdem Richtung Ziel, sonst kreist man darum.
  const s = Math.min(weit, m.tempo * dt);
  const gerade = Math.abs(rest) < 0.5 ? 1 : 0.4;
  m.x += (Math.sin(m.dreh) * (1 - gerade) + (dx / weit) * gerade) * s;
  m.z += (Math.cos(m.dreh) * (1 - gerade) + (dz / weit) * gerade) * s;
  return false;
}

/** Läuft von Ort zu Ort, bleibt manchmal stehen, geht bei Grün über den Zebrastreifen. */
export function streune(u: Umfeld, gebiet: number, tempo: number, pausen: number): Mensch["tu"] {
  const { raster, zufall } = u;
  let ziel: [number, number] | null = null;
  let wartet = 0;
  let quert: { stufe: number; x: number } | null = null;
  const suche = (m: Mensch) => {
    const { feld: [x0, x1, z0, z1], laengs } = u.gebiete[gebiet];
    for (let i = 0; i < 14; i++) {
      const x = x0 + zufall() * (x1 - x0);
      const z = laengs && zufall() < 0.8 ? Math.max(z0, Math.min(z1, m.z + (zufall() - 0.5) * 3)) : z0 + zufall() * (z1 - z0);
      if (laengs && Math.abs(x - m.x) < 14) continue;
      if (raster.frei(x, z, 0.5) && raster.weg(m.x, m.z, x, z, 0.35)) return (ziel = [x, z]);
    }
    return (ziel = null);
  };
  return (m, dt) => {
    if (wartet > 0) {
      wartet -= dt;
      m.tempo *= Math.max(0, 1 - dt * 6);
      return;
    }
    if (quert && u.zebra) {
      const { nah, fern } = u.zebra;
      const hin = gebiet === 0;
      const [start, ende] = hin ? [nah + 0.9, fern - 1.2] : [fern - 0.9, nah + 1.2];
      if (quert.stufe === 0 && geheZu(m, quert.x, start, tempo, dt)) quert.stufe = 1;
      if (quert.stufe === 1) {
        m.tempo *= Math.max(0, 1 - dt * 6);
        m.dreh += kuerzer((hin ? Math.PI : 0) - m.dreh) * Math.min(1, dt * 3);
        if (u.gruen() * tempo > Math.abs(nah - fern) * 0.9) quert.stufe = 2;
      }
      if (quert.stufe === 2 && geheZu(m, quert.x, ende, tempo * 1.1, dt)) {
        gebiet = hin ? 1 : 0;
        quert = ziel = null;
      }
      return;
    }
    if (!ziel && !suche(m)) {
      wartet = 1 + zufall() * 2;
      return;
    }
    if (geheZu(m, ziel![0], ziel![1], tempo, dt)) {
      ziel = null;
      const z = u.zebra;
      if (z && gebiet < 2 && zufall() < 0.4) {
        const x = z.x + (zufall() - 0.5) * 3.2;
        if (raster.weg(m.x, m.z, x, gebiet === 0 ? z.nah + 0.9 : z.fern - 0.9, 0.3)) quert = { stufe: 0, x };
      } else if (zufall() < pausen) wartet = 2 + zufall() * 9;
    }
  };
}

/** Geht neben oder hinter jemandem her. */
export const folge = (wer: { x: number; y: number; z: number; dreh: number; tempo: number }, seite: number, zurueck: number): Mensch["tu"] => (m, dt) => {
  const [c, s] = [Math.cos(wer.dreh), Math.sin(wer.dreh)];
  const [x, z] = [wer.x + seite * c - zurueck * s, wer.z - seite * s - zurueck * c];
  const k = Math.min(1, dt * 5);
  m.x += (x - m.x) * k;
  m.z += (z - m.z) * k;
  m.dreh += kuerzer(wer.dreh - m.dreh) * k;
  m.tempo = wer.tempo;
};
export const bleibe = () => {};

/** Verwaltet alle Personen. Nahe werden fein gezeichnet, ferne grob. */
export class Menschen {
  readonly objekt = new THREE.Group();
  readonly liste: Mensch[] = [];
  private stufen: { schwarm: Schwarm<"aOrt" | "aGang" | "aArme" | "aBeine" | "aWesen" | "aKleid" | "aOben" | "aUnten" | "aZier" | "aHaut" | "aHaar">; wer: Mensch[] }[];
  private bisWechsel = 0;
  private zufall: () => number;
  readonly platz: number;
  /** Anteil der Leute, die gerade draußen sind. */
  anteil = 1;
  /** Höhe des Bodens. Wer geht, folgt ihr. */
  hoehe: ((x: number, z: number) => number) | null = null;

  constructor(gemeinsam: Gemeinsam, licht: Lebenslicht, schatten: Schattenbild, zufall: () => number, handy: boolean) {
    this.zufall = zufall;
    this.platz = handy ? 200 : 560;
    const stoff = menschenstoff(gemeinsam, licht);
    const schattenstoff = schatten.stoff(bewegung, /* glsl */ `
      p = position;
      vec3 n = normal;
      float maske;
      if (!stelle(p, n, maske)) return;
      unten = aOrt.y - aWesen.w;`);
    const beide = [schattenstoff(false), schattenstoff(true)];
    this.stufen = [baueFigur(10), baueFigur(6), baueFigur(4)].map((form) => {
      const fest = (zahlen: number) => ({ zahlen, selten: true });
      const schwarm = new Schwarm(form, this.platz, { aOrt: { zahlen: 4, beweglich: true }, aGang: { zahlen: 4, beweglich: true }, aArme: fest(4), aBeine: fest(4), aWesen: fest(4), aKleid: fest(2), aOben: fest(3), aUnten: fest(3), aZier: fest(3), aHaut: fest(3), aHaar: fest(3) });
      const netz = new THREE.Mesh(schwarm.form, stoff);
      netz.frustumCulled = false;
      this.objekt.add(netz);
      schatten.dazu(schwarm.form, beide);
      return { schwarm, wer: [] };
    });
  }

  leere() {
    this.liste.length = 0;
    this.bisWechsel = 0;
  }

  dazu(tracht: Trachtname, x: number, y: number, z: number, werte: Partial<Mensch> & { anlass?: "strand" | "wandern" | "sport"; kind?: boolean } = {}): Mensch | null {
    if (this.liste.length >= this.platz) return null;
    const { zufall } = this;
    const { anlass, kind, ...rest } = werte;
    const aussehen = wuerfle(tracht, zufall, anlass);
    const m: Mensch = {
      x, y, z, dreh: zufall() * 6.28, tempo: 0, schritt: zufall() * 6.28, schwung: 0, haltung: haltungen.steht,
      groesse: kind ? 0.56 + zufall() * 0.2 : (aussehen.frau ? 0.95 : 1.01) + (zufall() - 0.5) * 0.1,
      los: zufall(), gestik: 0.15, schirm: true, hoch: 0, aussehen, tu: bleibe, ...rest,
    };
    this.liste.push(m);
    return m;
  }

  bewege(dt: number, lage: Lage, auge: { x: number; z: number }) {
    for (const m of this.liste) {
      if (dt > 0) m.tu(m, dt);
      if (m.tu !== bleibe && this.hoehe) m.y += (this.hoehe(m.x, m.z) - m.y) * Math.min(1, dt * 9);
      const soll = m.tempo < 0.05 ? 0 : Math.min(1.9, 0.5 + 0.5 * (m.tempo / m.groesse / 1.3));
      m.schwung += (soll - m.schwung) * Math.min(1, dt * 6);
      if (m.schwung > 0.02) m.schritt = (m.schritt + (dt * m.tempo * 4) / (Math.max(0.5, soll) * m.groesse)) % 6.2832;
    }
    this.bisWechsel -= dt;
    const neu = this.bisWechsel <= 0;
    if (neu) {
      this.bisWechsel = 0.3;
      for (const s of this.stufen) s.wer.length = 0;
      for (const m of this.liste) {
        const [x, z] = lage.welt(m.x, m.z);
        const weit = Math.hypot(x - auge.x, z - auge.z);
        if (m.los <= this.anteil) this.stufen[weit < 24 ? 0 : weit < 46 ? 1 : 2].wer.push(m);
      }
      for (const { schwarm: { werte: w }, wer } of this.stufen)
        wer.forEach((m, i) => {
          const { aussehen: a, haltung: h } = m;
          w.aArme.set(h.arme, i * 4);
          w.aBeine.set(h.beine, i * 4);
          w.aWesen.set([m.groesse, m.los, m.gestik, m.hoch], i * 4);
          w.aKleid.set([a.warm, a.kalt], i * 2);
          w.aOben.set(a.oben, i * 3);
          w.aUnten.set(a.unten, i * 3);
          w.aZier.set(a.zier, i * 3);
          w.aHaut.set(a.haut, i * 3);
          w.aHaar.set(a.haar, i * 3);
        });
    }
    for (const { schwarm, wer } of this.stufen) {
      const { aOrt, aGang } = schwarm.werte;
      for (let i = 0; i < wer.length; i++) {
        const m = wer[i];
        const [x, z] = lage.welt(m.x, m.z);
        aOrt[i * 4] = x;
        aOrt[i * 4 + 1] = m.y;
        aOrt[i * 4 + 2] = z;
        aOrt[i * 4 + 3] = m.dreh + lage.dreh;
        aGang[i * 4] = m.schritt;
        aGang[i * 4 + 1] = m.schwung;
        aGang[i * 4 + 2] = m.haltung.hueftfrei ? 1 : 0;
        aGang[i * 4 + 3] = m.schirm ? 1 : 0;
      }
      schwarm.sende(wer.length, neu);
    }
  }
}
