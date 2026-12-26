import type { BufferGeometry } from "three";
import { describe, expect, it } from "vitest";
import { wetterorte } from "../../daten/orte.ts";
import { bauplaene, baueForm } from "./index.ts";

const SPALTEN = 48;

/** Der Umriss, wie ihn die Kamera sieht: je Bildspalte der höchste Blickwinkel. */
function umriss(form: BufferGeometry): number[] {
  const ort = form.getAttribute("position");
  const hoechste = new Array<number>(SPALTEN).fill(0);
  for (let i = 0; i + 2 < ort.count; i += 3) {
    const ecken = [i, i + 1, i + 2];
    if (ecken.some((k) => ort.getZ(k) > -10)) continue;
    const spalten = ecken.map((k) => (0.5 - ort.getX(k) / ort.getZ(k) / 1.36) * SPALTEN);
    const hoehe = ecken.reduce((s, k) => s - (ort.getY(k) - 5.7) / ort.getZ(k) / 3, 0);
    const bis = Math.min(SPALTEN - 1, Math.round(Math.max(...spalten)));
    for (let s = Math.max(0, Math.round(Math.min(...spalten))); s <= bis; s++) hoechste[s] = Math.max(hoechste[s], hoehe);
  }
  return hoechste;
}

/** 0 heißt gleich, 1 heißt völlig verschieden. */
function abstand(a: number[], b: number[]): number {
  let [anders, alles] = [0, 0];
  a.forEach((w, i) => {
    anders += Math.abs(w - b[i]);
    alles += Math.max(w, b[i]);
  });
  return anders / alles;
}

describe("Wahrzeichen", () => {
  it("gibt es für jeden Ort genau einmal, jedes mit eigener Beschreibung", () => {
    expect(Object.keys(bauplaene).sort()).toEqual(wetterorte.map((o) => o.name).sort());
    const texte = Object.values(bauplaene).map((p) => p.bild);
    expect(texte.filter((t, i) => texte.indexOf(t) !== i)).toEqual([]);
  });

  it("lassen sich alle fehlerfrei bauen, bleiben klein genug und sehen verschieden aus", () => {
    const umrisse: [string, number[]][] = [];
    for (const [name, plan] of Object.entries(bauplaene)) {
      const form = baueForm(plan);
      expect(form.getAttribute("position").count, name).toBeLessThan(1_400_000);
      for (const art of ["position", "normal", "color"]) expect((form.getAttribute(art).array as Float32Array).every(Number.isFinite), `${name} ${art}`).toBe(true);
      const neu = umriss(form);
      for (const [anderer, alt] of umrisse) expect(abstand(neu, alt), `${name} sieht aus wie ${anderer}`).toBeGreaterThan(0.05);
      umrisse.push([name, neu]);
    }
  }, 120_000);
});
