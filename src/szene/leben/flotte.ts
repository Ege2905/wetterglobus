import * as THREE from "three";
import { boot, type Bootsart } from "./boote.ts";
import type { Farbe, Schwarm } from "./form.ts";
import { haltungen, type Mensch, type Menschen } from "./menschen.ts";
import type { Raster } from "./raster.ts";
import type { Trachtname } from "./trachten.ts";
import { dingschwarm } from "./verkehr.ts";

type Schiff = { art: Bootsart; s: number; x0: number; x1: number; z: number; r: number; tempo: number; hin: number; los: number; fest: number | null; leute: { mensch: Mensch; platz: [number, number, number, boolean] }[]; lack: Farbe; lack2: Farbe };

const lacke: Partial<Record<Bootsart, [Farbe, Farbe][]>> = {
  gondel: [[[0.012, 0.012, 0.014], [0.3, 0.02, 0.02]]],
  segel: [[[0.55, 0.55, 0.54], [0.6, 0.6, 0.58]], [[0.03, 0.06, 0.16], [0.6, 0.6, 0.58]], [[0.55, 0.55, 0.54], [0.5, 0.12, 0.05]]],
  dschunke: [[[0.2, 0.09, 0.04], [0.42, 0.07, 0.03]]],
  frachter: [[[0.03, 0.05, 0.1], [0.5, 0.2, 0.03]], [[0.3, 0.03, 0.02], [0.05, 0.1, 0.2]]],
  schlepper: [[[0.4, 0.04, 0.02], [0.04, 0.04, 0.05]], [[0.03, 0.12, 0.26], [0.5, 0.3, 0.03]]],
  surfbrett: [[[0.56, 0.54, 0.46], [1, 1, 1]], [[0.1, 0.4, 0.46], [1, 1, 1]], [[0.55, 0.36, 0.05], [1, 1, 1]]],
  stehpaddel: [[[0.5, 0.45, 0.32], [1, 1, 1]], [[0.1, 0.36, 0.4], [1, 1, 1]]],
};
const knall: Farbe[] = [[0.44, 0.04, 0.03], [0.03, 0.22, 0.4], [0.5, 0.3, 0.03], [0.04, 0.3, 0.2], [0.02, 0.05, 0.14], [0.5, 0.2, 0.04]];
const farbig: Bootsart[] = ["fischer", "ruder", "kanu", "tretboot", "jetski", "langboot"];

/** Boote ziehen auf dem Wasser hin und her oder liegen vor Anker. */
export class Flotte {
  readonly objekt = new THREE.Group();
  private gruppen: { schwarm: Schwarm<"aOrt" | "aStand" | "aLack" | "aLack2">; schiffe: Schiff[] }[] = [];
  private schiffe: Schiff[] = [];
  private stoff: THREE.ShaderMaterial;
  private zufall: () => number;
  private zeit = 0;

  constructor(stoff: THREE.ShaderMaterial, zufall: () => number) {
    this.stoff = stoff;
    this.zufall = zufall;
  }

  leere() {
    for (const g of this.gruppen) g.schwarm.form.dispose();
    this.objekt.clear();
    this.gruppen = [];
    this.schiffe = [];
  }

  /** Sucht freies Wasser und setzt ein Boot dort ein. `fest` legt es vor Anker. */
  dazu(art: Bootsart, wasser: Raster, [z0, z1]: [number, number], menschen: Menschen, tracht: Trachtname, fest = false) {
    const { zufall } = this;
    const { lang, tempo, leute } = boot(art);
    const rand = lang * 0.5 + 3;
    for (let i = 0; i < 40; i++) {
      const z = z0 + zufall() * (z1 - z0);
      // Mittig im Bild anfangen, dann nach beiden Seiten so weit das Wasser reicht.
      const weite = Math.abs(z - 12) * 0.75;
      const mitte = (zufall() * 1.7 - 1) * weite;
      const r = fest ? 0 : Math.min(18, 3 + lang * 0.55);
      const frei = (x: number) => wasser.frei(x, z, rand) && (fest || wasser.frei(x, z - 2 * r, rand));
      if (!frei(mitte) || this.schiffe.some((s) => Math.abs(s.z - z) < (fest && s.fest !== null ? 4 : rand + 6) && (!fest || s.fest === null || Math.abs(s.s - mitte) < rand * 2))) continue;
      let [x0, x1] = [mitte, mitte];
      if (!fest) {
        const grenze = weite + 60;
        while (x0 > -grenze && frei(x0 - 5)) x0 -= 5;
        while (x1 < grenze && frei(x1 + 5)) x1 += 5;
        if (x1 - x0 < lang * 1.5) continue;
      }
      const wahl = lacke[art];
      const [lack, lack2]: [Farbe, Farbe] = wahl ? wahl[Math.floor(zufall() * wahl.length)] : farbig.includes(art) ? [knall[Math.floor(zufall() * knall.length)], knall[Math.floor(zufall() * knall.length)]] : [[0.54, 0.54, 0.52], knall[Math.floor(zufall() * knall.length)]];
      const schiff: Schiff = { art, s: fest ? mitte : zufall() * 2 * (x1 - x0 + Math.PI * r), x0, x1, z, r, tempo: tempo * (0.8 + zufall() * 0.4), hin: 1, los: zufall(), fest: fest ? zufall() * 6.28 : null, leute: [], lack, lack2 };
      const viele = z > -190 ? leute.length : Math.min(4, leute.length);
      for (const platz of leute.slice(0, viele)) {
        if (fest && zufall() < 0.7) continue;
        const steuert = art === "kanu" || art === "ruder" || art === "tretboot";
        const m = menschen.dazu(tracht, 0, 0, 0, { haltung: art === "surfbrett" ? haltungen.surft : art === "stehpaddel" ? haltungen.gelaender : platz[3] ? (steuert ? haltungen.paddelt : haltungen.bank) : haltungen.steht, gestik: 0.25, los: zufall() * 0.3, hoch: 9, schirm: !steuert, anlass: ["surfbrett", "stehpaddel", "jetski"].includes(art) ? "strand" : undefined });
        if (m) schiff.leute.push({ mensch: m, platz });
      }
      this.schiffe.push(schiff);
      return;
    }
  }

  fertig() {
    const nachArt = new Map<Bootsart, Schiff[]>();
    for (const s of this.schiffe) nachArt.set(s.art, [...(nachArt.get(s.art) ?? []), s]);
    for (const [art, schiffe] of nachArt) {
      const schwarm = dingschwarm(boot(art).form, schiffe.length);
      schiffe.forEach((s, i) => {
        schwarm.werte.aLack.set(s.lack, i * 3);
        schwarm.werte.aLack2.set(s.lack2, i * 3);
      });
      const netz = new THREE.Mesh(schwarm.form, this.stoff);
      netz.frustumCulled = false;
      this.objekt.add(netz);
      this.gruppen.push({ schwarm, schiffe });
    }
  }

  /** `wind` in m/s macht die Wellen höher. */
  bewege(dt: number, wind: number) {
    this.zeit += dt;
    const welle = 0.35 + Math.min(1.4, wind * 0.09);
    for (const { schwarm, schiffe } of this.gruppen) {
      const { aOrt, aStand } = schwarm.werte;
      schiffe.forEach((s, i) => {
        const { lang } = boot(s.art);
        const klein = Math.min(1, 9 / lang);
        const t = this.zeit + s.los * 50;
        let [x, z, dreh] = [s.s, s.z, s.fest ?? 0];
        if (s.fest === null) {
          // Hin, Halbkreis, zurück, Halbkreis
          const [gerade, bogen] = [s.x1 - s.x0, Math.PI * s.r];
          s.s = (s.s + dt * s.tempo) % (2 * (gerade + bogen));
          let w = s.s;
          if (w < gerade) [x, z, dreh] = [s.x0 + w, s.z, Math.PI / 2];
          else if ((w -= gerade) < bogen) {
            const a = w / s.r;
            [x, z, dreh] = [s.x1 + Math.sin(a) * s.r, s.z - s.r + Math.cos(a) * s.r, Math.PI / 2 + a];
          } else if ((w -= bogen) < gerade) [x, z, dreh] = [s.x1 - w, s.z - 2 * s.r, Math.PI * 1.5];
          else {
            const a = (w - gerade) / s.r;
            [x, z, dreh] = [s.x0 - Math.sin(a) * s.r, s.z - s.r - Math.cos(a) * s.r, Math.PI * 1.5 + a];
          }
        } else dreh += Math.sin(t * 0.11) * 0.12;
        const y = Math.sin(t * 1.1) * 0.09 * welle * klein;
        const [nick, roll] = [Math.sin(t * 0.9) * 0.035 * welle * klein, Math.sin(t * 0.7 + 1) * 0.055 * welle * klein];
        aOrt.set([x, y, z, dreh], i * 4);
        aStand.set([0, nick, roll, s.los], i * 4);
        const [c, sn] = [Math.cos(dreh), Math.sin(dreh)];
        for (const { mensch: m, platz: [px, py, pz, sitzt] } of s.leute) {
          m.x = x + px * c + pz * sn;
          m.z = z + pz * c - px * sn;
          m.y = y + py + pz * -nick + px * roll - (sitzt ? 0.92 * m.groesse - 0.5 : 0);
          m.dreh = dreh + (sitzt ? 0 : s.los > 0.5 ? 0.6 : -0.4);
        }
      });
      schwarm.sende(schiffe.length);
    }
  }
}
