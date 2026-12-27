import * as THREE from "three";
import { expect, it } from "vitest";
import { wetterorte } from "../../daten/orte.ts";
import { neuesGemeinsam } from "../material.ts";
import { neuerBoden } from "../tal.ts";
import { baueForm, bauplaene } from "../wahrzeichen/index.ts";
import { Leben } from "./index.ts";

export const TEILE = 4;
const trocken = { regen: 0, flocken: 0, gewitter: 0, kaelte: 0, wind: 4 };

/** Baut jede vierte Stadt ohne Bildschirm auf, lässt sie zwölf Sekunden laufen und sieht nach, ob alles stimmt. */
export function pruefeStaedte(teil: number) {
  const leben = new Leben(neuesGemeinsam(new THREE.Texture()), neuerBoden(), new THREE.Texture(), new THREE.Matrix4(), false);
  it.each(wetterorte.filter((_, i) => i % TEILE === teil).map((o) => [o.name, o.land]))("%s lebt", (name, land) => {
    const plan = bauplaene[name];
    leben.setze({ name, land, grund: plan.grund ?? "see", boden: plan.boden ?? "wiese", baum: plan.baum, strasse: plan.strasse, form: baueForm(plan) });
    const { leute, spuren } = leben.stand;
    expect(leute.length).toBeGreaterThan(20);
    const anfang = leute.map((m) => [m.x, m.z]);
    for (let i = 0; i < 240; i++) {
      leben.bewege(0.05, trocken, 0, { x: 0, z: 12 });
      for (const { wagen } of spuren) for (const w of wagen) if (!Number.isFinite(w.s) || w.v < 0) throw new Error(`Fahrzeug außer Kontrolle: ${w.art}`);
    }
    for (const m of leute) expect(Number.isFinite(m.x + m.y + m.z + m.dreh + m.schritt)).toBe(true);
    // Es bewegt sich wirklich jemand.
    expect(leute.filter((m, i) => Math.hypot(m.x - anfang[i][0], m.z - anfang[i][1]) > 2).length).toBeGreaterThan(5);
    // Fahrzeuge fahren nicht ineinander.
    for (const { wagen } of spuren)
      wagen.forEach((w, i) => {
        const vor = wagen[(i + 1) % wagen.length];
        if (vor === w) return;
        const luecke = (((vor.s - w.s) % 270) + 270) % 270 - (vor.lang + w.lang) / 2;
        expect(luecke, `${w.art} hinter ${vor.art}`).toBeGreaterThan(0);
      });
  });
}
