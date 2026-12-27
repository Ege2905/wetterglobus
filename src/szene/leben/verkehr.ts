import * as THREE from "three";
import type { Gemeinsam } from "../material.ts";
import { dingbewegung } from "./dingstoff.ts";
import { fahrzeug, type Fahrzeugart } from "./fahrzeuge.ts";
import { Schwarm, type Farbe } from "./form.ts";
import type { Lebenslicht } from "./licht.ts";
import type { Mensch, Menschen } from "./menschen.ts";
import type { Lage } from "./raster.ts";
import type { Schattenbild } from "./schatten.ts";
import type { Trachtname } from "./trachten.ts";

type Schwarmart = Schwarm<"aOrt" | "aStand" | "aLack" | "aLack2">;
/** Ein Schwarm aus Dingen: Autos, Boote oder feste Ausstattung. */
export function dingschwarm(form: THREE.BufferGeometry, platz: number): Schwarmart {
  return new Schwarm(form, platz, { aOrt: { zahlen: 4, beweglich: true }, aStand: { zahlen: 4, beweglich: true }, aLack: { zahlen: 3 }, aLack2: { zahlen: 3 } });
}
export const dingschatten = (schatten: Schattenbild, boden = "aOrt.y") => {
  const stoff = schatten.stoff(dingbewegung, `p = position; vec3 n = normal; if (aTeil.x > 11.5 && aTeil.x < 12.5) return; stelle(p, n); unten = ${boden};`);
  return [stoff(false), stoff(true)];
};

export type Wagen = {
  art: Fahrzeugart; s: number; v: number; wunsch: number; lang: number; seite: number;
  lack: Farbe; lack2: Farbe; los: number; bremse: number; neigung: number;
  insassen: { mensch: Mensch; sitz: { x: number; y: number; z: number; tritt?: boolean } }[];
  tier?: { x: number; y: number; z: number; dreh: number; tempo: number };
};
/** Eine Fahrspur quer zur Straße bei `z`, in Richtung `hin` (1 oder −1). */
export type Spur = { z: number; hin: 1 | -1; tempo: number; wagen: Wagen[]; ampel: boolean };
export type Lackwahl = Partial<Record<Fahrzeugart, [Farbe, Farbe][]>>;

const autofarben: [Farbe, number][] = [
  [[0.5, 0.5, 0.5], 5], [[0.03, 0.032, 0.036], 5], [[0.17, 0.18, 0.19], 4], [[0.33, 0.34, 0.35], 4], [[0.03, 0.08, 0.22], 2.5], [[0.34, 0.02, 0.018], 2.5], [[0.05, 0.1, 0.07], 0.8], [[0.32, 0.25, 0.16], 0.8], [[0.4, 0.19, 0.02], 0.5], [[0.03, 0.17, 0.25], 0.8],
];
const knallfarben: Farbe[] = [[0.42, 0.02, 0.02], [0.03, 0.24, 0.36], [0.5, 0.27, 0.02], [0.05, 0.3, 0.14], [0.44, 0.07, 0.2], [0.5, 0.47, 0.4], [0.02, 0.04, 0.14]];
const bunte: Fahrzeugart[] = ["roller", "fahrrad", "lastenrad", "tuktuk", "rikscha", "oldtimer", "jeepney", "karren"];

/** So weit reicht jede Spur nach beiden Seiten. */
export const HALB = 135;
/** Was langsamer ist als der übrige Verkehr. */
const langsam: Partial<Record<Fahrzeugart, number>> = { fahrrad: 5.5, lastenrad: 5, rikscha: 4, kutsche: 3, karren: 2.4 };
export const AMPEL = { auto: 21, gelb: 23, zu: 25, fuss: 34, ganz: 37 };

/** Lässt Fahrzeuge in Spuren fahren. Sie halten Abstand und bremsen vor dem Zebrastreifen, wenn Fußgänger Grün haben. */
export class Verkehr {
  readonly objekt = new THREE.Group();
  spuren: Spur[] = [];
  zebra: number | null = null;
  /** So weit vor der Mitte des Überwegs halten die Autos. */
  halt = 4.4;
  ampel = AMPEL;
  zeit = 0;
  private schwaerme = new Map<Fahrzeugart, { schwarm: Schwarmart; netz: THREE.Mesh; schatten: THREE.Object3D; wagen: [Wagen, Spur][] }>();
  private stoff: THREE.ShaderMaterial;
  private schattenstoffe: THREE.ShaderMaterial[];
  private schatten: Schattenbild;
  private kegel: Schwarm<"aOrt">;
  private zufall: () => number;

  constructor(gemeinsam: Gemeinsam, licht: Lebenslicht, stoff: THREE.ShaderMaterial, schatten: Schattenbild, zufall: () => number) {
    this.stoff = stoff;
    this.schatten = schatten;
    this.zufall = zufall;
    this.schattenstoffe = dingschatten(schatten);
    // Lichtkegel der Scheinwerfer auf der Straße
    this.kegel = new Schwarm(new THREE.PlaneGeometry(6, 15).rotateX(-Math.PI / 2).translate(0, 0.05, 7.5), 160, { aOrt: { zahlen: 4, beweglich: true } });
    const licht2 = new THREE.Mesh(this.kegel.form, new THREE.ShaderMaterial({
      uniforms: { ...gemeinsam, uNass: licht.uNass },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec4 aOrt;
        varying vec2 vStelle;
        void main() {
          vStelle = position.xz;
          float c = cos(aOrt.w), s = sin(aOrt.w);
          vec3 p = vec3(position.x * c + position.z * s, position.y, position.z * c - position.x * s) + aOrt.xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vStelle;
        uniform float uNacht, uNass;
        void main() {
          float b = 0.7 + vStelle.y * 0.15;
          float l = exp(-pow((abs(vStelle.x) - 0.55) / b, 2.0) * 1.6) * smoothstep(0.0, 1.5, vStelle.y) * exp(-vStelle.y * 0.24);
          gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * l * uNacht * (0.16 - 0.07 * uNass), 1.0);
        }`,
    }));
    licht2.frustumCulled = false;
    licht2.renderOrder = 3;
    this.objekt.add(licht2);
  }

  leere() {
    for (const { netz, schatten, schwarm } of this.schwaerme.values()) {
      this.objekt.remove(netz);
      this.schatten.weg(schatten);
      schwarm.form.dispose();
    }
    this.schwaerme.clear();
    this.spuren = [];
    this.zebra = null;
    this.halt = 4.4;
    this.ampel = AMPEL;
    this.zeit = this.zufall() * AMPEL.ganz;
  }

  /** Füllt eine Spur. `dichte` 1 heißt rund alle 14 Meter ein Fahrzeug. */
  fuelle(spur: Omit<Spur, "wagen">, auswahl: [Fahrzeugart, number][], dichte: number, lacke: Lackwahl, menschen: Menschen, tracht: Trachtname, y: number) {
    const { zufall } = this;
    const wagen: Wagen[] = [];
    const summe = auswahl.reduce((s, [, g]) => s + g, 0);
    if (!summe) return;
    for (let s = -HALB + zufall() * 14; ; ) {
      let los = zufall() * summe;
      const art = (auswahl.find(([, g]) => (los -= g) < 0) ?? auswahl[0])[0];
      const { lang, sitze } = fahrzeug(art);
      const klein = lang < 3;
      s += lang / 2 + (klein ? 1.2 : 2.5) + (zufall() ** 1.5 * (klein ? 7 : 22)) / dichte;
      if (s + lang / 2 > HALB) break;
      const [lack, lack2] = this.lackiere(art, lacke);
      const w: Wagen = { art, s, v: spur.tempo * 0.7, wunsch: Math.min(spur.tempo, langsam[art] ?? 99) * (0.85 + zufall() * 0.3), lang, seite: klein ? (zufall() - 0.5) * 1.5 : (zufall() - 0.5) * 0.25, lack, lack2, los: zufall(), bremse: 0, neigung: 0, insassen: [] };
      sitze.forEach((sitz, i) => {
        if (i > 0 && zufall() < 0.55) return;
        const m = menschen.dazu(tracht, 0, y, 0, { haltung: { arme: sitz.arme, beine: [...sitz.beine, 0], hueftfrei: true }, schirm: false, los: zufall() * 0.3, gestik: i ? 0.2 : 0, hoch: 0, kind: i > 0 && art === "lastenrad" });
        if (m) {
          m.hoch = sitz.y - 0.92 * m.groesse;
          w.insassen.push({ mensch: m, sitz });
        }
      });
      if (fahrzeug(art).tier) w.tier = { x: 0, y, z: 0, dreh: 0, tempo: 0 };
      wagen.push(w);
      s += lang / 2;
    }
    this.spuren.push({ ...spur, wagen });
  }

  private lackiere(art: Fahrzeugart, lacke: Lackwahl): [Farbe, Farbe] {
    const { zufall } = this;
    const fest = lacke[art];
    if (fest) return fest[Math.floor(zufall() * fest.length)];
    const weiss: Farbe = [0.5, 0.5, 0.48];
    const knall = () => knallfarben[Math.floor(zufall() * knallfarben.length)];
    if (bunte.includes(art)) return [knall(), art === "oldtimer" ? (zufall() < 0.5 ? weiss : knall()) : knall()];
    if (art === "transporter" || art === "lkw" || art === "van") return zufall() < 0.6 ? [weiss, weiss] : [knall(), zufall() < 0.5 ? weiss : knall()];
    if (art === "kutsche") return [[0.02, 0.02, 0.022], [0.03, 0.03, 0.03]];
    let los = zufall() * autofarben.reduce((s, [, g]) => s + g, 0);
    const farbe = (autofarben.find(([, g]) => (los -= g) < 0) ?? autofarben[0])[0];
    return [farbe, farbe];
  }

  /** Lässt den Verkehr einspielen und legt für jede Fahrzeugart Platz auf der Grafikkarte an. */
  fertig() {
    // Ein Ampelumlauf vor dem ersten Bild: Danach ist dieselbe Phase dran, und wer Rot hat, steht schon an der Haltelinie.
    for (let t = 0; t < this.ampel.ganz; t += 0.05) this.fahre(0.05);
    const nachArt = new Map<Fahrzeugart, [Wagen, Spur][]>();
    for (const spur of this.spuren) for (const w of spur.wagen) nachArt.set(w.art, [...(nachArt.get(w.art) ?? []), [w, spur]]);
    for (const [art, wagen] of nachArt) {
      const schwarm = dingschwarm(fahrzeug(art).form, wagen.length);
      wagen.forEach(([w], i) => {
        schwarm.werte.aLack.set(w.lack, i * 3);
        schwarm.werte.aLack2.set(w.lack2, i * 3);
      });
      const netz = new THREE.Mesh(schwarm.form, this.stoff);
      netz.frustumCulled = false;
      this.objekt.add(netz);
      this.schwaerme.set(art, { schwarm, netz, schatten: this.schatten.dazu(schwarm.form, this.schattenstoffe), wagen });
    }
  }

  /** Sekunden, die Fußgänger noch Grün haben. */
  gruen(): number {
    const t = this.zeit % this.ampel.ganz;
    return t > this.ampel.zu && t < this.ampel.fuss ? this.ampel.ganz - t : 0;
  }

  /** Rechnet Tempo und Ort aller Fahrzeuge weiter, ohne etwas zu zeichnen. */
  private fahre(dt: number) {
    this.zeit += dt;
    const t = this.zeit % this.ampel.ganz;
    const rot = t > this.ampel.auto && t < this.ampel.ganz;
    for (const spur of this.spuren) {
      const { wagen, hin } = spur;
      const halt = this.zebra === null ? 0 : hin * this.zebra - this.halt;
      wagen.forEach((w, i) => {
        const vor = wagen[(i + 1) % wagen.length];
        // Die Spur ist ein Ring: Wer hinten steht, ist auch vorn der Nächste, egal wie weit es bis dahin ist.
        let luecke = vor === w ? 99 : ((vor.s - w.s + HALB * 2) % (HALB * 2)) - (vor.lang + w.lang) / 2;
        let dv = w.v - vor.v;
        if (rot && spur.ampel && this.zebra !== null) {
          const bis = halt - (w.s + w.lang / 2);
          // Wer nicht mehr bequem bremsen kann, fährt durch.
          if (bis > -0.5 && bis < luecke && w.v * w.v < 2 * 4.5 * (bis + 0.6)) [luecke, dv] = [bis + 1.6, w.v];
        }
        // Folgemodell: Jeder hält Abstand nach Tempo (Intelligent Driver Model).
        const [an, ab, min] = [1.7, 2.6, 1.8];
        const wunschluecke = min + Math.max(0, w.v * 1.1 + (w.v * dv) / (2 * Math.sqrt(an * ab)));
        const a = Math.max(-7, an * (1 - (w.v / w.wunsch) ** 4 - (wunschluecke / Math.max(0.3, luecke)) ** 2));
        const v = Math.max(0, w.v + a * dt);
        w.s += ((v + w.v) / 2) * dt;
        w.v = v;
        w.bremse += ((a < -0.5 || v < 0.15 ? 1 : 0) - w.bremse) * Math.min(1, dt * 9);
        w.neigung += (Math.max(-0.02, Math.min(0.02, -a * 0.006)) - w.neigung) * Math.min(1, dt * 5);
      });
      // Wer am Ende der Straße ankommt, fängt vorne wieder an. Die Reihenfolge bleibt im Kreis gleich.
      for (const w of wagen) if (w.s > HALB) w.s -= HALB * 2;
    }
  }

  bewege(dt: number, lage: Lage, y: number) {
    this.fahre(dt);
    let kegel = 0;
    for (const { schwarm, wagen } of this.schwaerme.values()) {
      const { aOrt, aStand } = schwarm.werte;
      wagen.forEach(([w, spur], i) => {
        const dreh = (spur.hin * Math.PI) / 2;
        const [lx, lz] = [spur.hin * w.s, spur.z + w.seite];
        const [x, z] = lage.welt(lx, lz);
        aOrt.set([x, y, z, dreh + lage.dreh], i * 4);
        aStand.set([w.bremse, w.neigung, 0, w.los], i * 4);
        for (const { mensch: m, sitz } of w.insassen) {
          m.x = lx + spur.hin * sitz.z;
          m.z = lz - spur.hin * sitz.x;
          m.y = y + sitz.y - 0.92 * m.groesse;
          m.dreh = dreh;
          // Wer Rad fährt, tritt in die Pedale. Alle anderen sitzen still.
          m.tempo = sitz.tritt && w.v > 0.4 ? Math.min(1.15, w.v * 0.25) : 0;
        }
        if (w.tier) Object.assign(w.tier, { x: lx + spur.hin * fahrzeug(w.art).tier!.z, y, z: lz, dreh, tempo: w.v });
        if (kegel < 160 && Math.abs(lx) < 120 && !["kutsche", "karren", "fahrrad", "lastenrad", "rikscha"].includes(w.art)) {
          const [kx, kz] = lage.welt(lx + spur.hin * w.lang * 0.5, lz);
          this.kegel.werte.aOrt.set([kx, y, kz, dreh + lage.dreh], kegel++ * 4);
        }
      });
      schwarm.sende(wagen.length);
    }
    this.kegel.sende(kegel);
  }
}
