import * as THREE from "three";
import type { Gemeinsam } from "../material.ts";
import { Bau } from "./bau.ts";
import { deutschland } from "./deutschland.ts";
import { baustoff, reklameFuer } from "./material.ts";
import { welt } from "./welt.ts";

export type Strasse = "broadway" | "shibuya";

export type Bauplan = {
  /** Was zu sehen ist, für den Text auf der Seite. */
  bild: string;
  baue: (b: Bau) => void;
  /** Wie hoch die Berge am Horizont auch ohne Schnee sind, 0 bis 1. */
  berge?: number;
  sand?: boolean;
  /** Die Kamera steht auf einer Straße statt am Wasser. */
  strasse?: Strasse;
  baum?: "nadel" | "palme";
};

export const bauplaene: Record<string, Bauplan> = { ...deutschland, ...welt };

/** Baut die Gebäude eines Plans und verbindet sie zu einer Form. */
export function baueForm(plan: Bauplan): THREE.BufferGeometry {
  const bau = new Bau();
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

  constructor(gemeinsam: Gemeinsam) {
    this.objekt = new THREE.Mesh(new THREE.BufferGeometry(), baustoff(gemeinsam));
    this.objekt.frustumCulled = false;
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
