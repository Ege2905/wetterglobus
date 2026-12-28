import * as THREE from "three";
import type { Baumart } from "../baeume.ts";
import type { Gemeinsam } from "../material.ts";
import type { Grund } from "../talform.ts";
import type { Szenenwetter } from "../wetterlage.ts";
import { Anzeige, motivFuer } from "./anzeige.ts";
import { Bau, type Farbe } from "./bau.ts";
import { deutschland } from "./deutschland.ts";
import { baustoff, reklameFuer } from "./material.ts";
import { europa } from "./europa.ts";
import { vorderasien } from "./vorderasien.ts";
import { suedasien } from "./suedasien.ts";
import { ostasien } from "./ostasien.ts";
import { afrika } from "./afrika.ts";
import { kalifornien } from "./kalifornien.ts";
import { nordamerika } from "./nordamerika.ts";
import { suedamerika } from "./suedamerika.ts";
import { ozeanien } from "./ozeanien.ts";
import { welt } from "./welt.ts";

export type Strasse = "broadway" | "shibuya";

export type Bauplan = {
  /** Was zu sehen ist, für den Text auf der Seite. */
  bild: string;
  baue: (b: Bau) => void;
  /** Wie hoch die Berge am Horizont auch ohne Schnee sind, 0 bis 1. */
  berge?: number;
  /** Was vor der Kamera liegt. Ohne Angabe ein See. */
  grund?: Grund;
  boden?: Bodenart;
  wasser?: keyof typeof wasserfarben;
  /** Farbe der Steinplatten bei `grund: "platz"`. */
  pflaster?: Farbe;
  /** Die Kamera steht auf einer Straße statt am Wasser. */
  strasse?: Strasse;
  baum?: Baumart | null;
};

export type Bodenart = "wiese" | "trocken" | "savanne" | "steppe" | "saftig" | "wueste" | "roterde" | "lava" | "salz" | "strand" | "lavastrand" | "tundra";
/** `ton` färbt Sand, `wiese` färbt das Gras. */
export const bodenarten: Record<Bodenart, { sand?: boolean; strand?: boolean; ton?: Farbe; wiese?: Farbe }> = {
  wiese: {},
  saftig: { wiese: [0.75, 1.35, 0.8] },
  trocken: { wiese: [2.1, 1.45, 1.1] },
  savanne: { wiese: [3, 1.95, 1] },
  steppe: { wiese: [1.7, 1.35, 0.9] },
  tundra: { wiese: [1.5, 0.95, 0.9] },
  wueste: { sand: true, ton: [0.4, 0.3, 0.185] },
  roterde: { sand: true, ton: [0.33, 0.13, 0.055] },
  lava: { sand: true, ton: [0.075, 0.068, 0.066] },
  salz: { sand: true, ton: [0.78, 0.77, 0.74] },
  strand: { strand: true, ton: [0.62, 0.52, 0.37] },
  lavastrand: { strand: true, ton: [0.09, 0.083, 0.08] },
};
export const wasserfarben = {
  klar: [0.01, 0.026, 0.03],
  blau: [0.012, 0.05, 0.11],
  gruen: [0.025, 0.09, 0.06],
  tuerkis: [0.03, 0.27, 0.28],
  braun: [0.13, 0.085, 0.04],
} satisfies Record<string, Farbe>;

export const bauplaene: Record<string, Bauplan> = { ...deutschland, ...europa, ...vorderasien, ...suedasien, ...ostasien, ...afrika, ...nordamerika, ...kalifornien, ...suedamerika, ...ozeanien, ...welt };

/** Baut die Gebäude eines Plans und verbindet sie zu einer Form. */
export function baueForm(plan: Bauplan): THREE.BufferGeometry {
  // Jede Stadt würfelt ihre Häuser anders aus.
  const saat = plan.strasse ? 4711 : [...plan.bild].reduce((s, c) => (s * 31 + c.charCodeAt(0)) | 0, 7);
  const bau = new Bau(plan.grund, saat);
  plan.baue(bau);
  return bau.fertig();
}

/** Wie weit man vom Boden aus nach oben schauen muss, um alles zu sehen, in Bogenmaß. */
export function sichthoehe(form: THREE.BufferGeometry, augen: number): number {
  const ort = form.getAttribute("position");
  let hoechste = 0;
  for (let i = 0; i < ort.count; i++) {
    const [x, y, z] = [ort.getX(i), ort.getY(i), ort.getZ(i)];
    if (z < 0 && Math.abs(x) < -z) hoechste = Math.max(hoechste, Math.atan2(y - augen, Math.hypot(x, z)));
  }
  return hoechste;
}

/** Die Gebäude der gewählten Stadt. Es liegt immer nur eine Stadt im Speicher. */
export class Wahrzeichen {
  readonly objekt: THREE.Mesh;
  plan: Bauplan = bauplaene.Berlin;
  /** Höchster Punkt als Blickwinkel, in Bogenmaß. */
  sicht = 0;
  private anzeige: Anzeige | null = null;

  constructor(gemeinsam: Gemeinsam) {
    this.objekt = new THREE.Mesh(new THREE.BufferGeometry(), baustoff(gemeinsam));
    this.objekt.frustumCulled = false;
  }

  /** Am Times Square wechselt die Werbung mit dem Wetter. */
  werbe(wetter: Szenenwetter, sonnenhoehe: number, grad: string) {
    if (this.plan.strasse !== "broadway") return;
    this.anzeige ??= new Anzeige();
    this.anzeige.zeige(motivFuer(wetter, sonnenhoehe), grad);
    (this.objekt.material as THREE.ShaderMaterial).uniforms.uAnzeige.value = this.anzeige.bild;
  }

  setze(name: string, augen: number) {
    this.plan = bauplaene[name];
    this.objekt.geometry.dispose();
    this.objekt.geometry = baueForm(this.plan);
    const { uSchein, uReklame } = (this.objekt.material as THREE.ShaderMaterial).uniforms;
    uSchein.value = this.plan.strasse ? 1 : 0;
    if (this.plan.strasse) uReklame.value = reklameFuer(this.plan.strasse);
    this.sicht = this.plan.strasse ? 0 : sichthoehe(this.objekt.geometry, augen);
  }
}
