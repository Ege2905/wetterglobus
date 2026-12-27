import * as THREE from "three";
import { expect, it } from "vitest";
import { wetterorte } from "../../daten/orte.ts";
import { neuesGemeinsam } from "../material.ts";
import { neuerBoden } from "../tal.ts";
import { baueForm, bauplaene } from "../wahrzeichen/index.ts";
import { fahrzeug, type Fahrzeugart } from "./fahrzeuge.ts";
import { Leben } from "./index.ts";
import { Lage, Raster } from "./raster.ts";
import { HALB, type Spur } from "./verkehr.ts";

export const TEILE = 4;
const trocken = { regen: 0, flocken: 0, gewitter: 0, kaelte: 0, wind: 4 };

const breiten = new Map<Fahrzeugart, number>();
/** Breite eines Fahrzeugs in Metern. */
function breite(art: Fahrzeugart): number {
  if (!breiten.has(art)) {
    const { form } = fahrzeug(art);
    form.computeBoundingBox();
    breiten.set(art, form.boundingBox!.max.x - form.boundingBox!.min.x);
  }
  return breiten.get(art)!;
}

/** Alles Feste zwischen Stoßstange und Dach, das irgendwo auf der Bahn einer Spur steht: Gebäude, Autos im Bauplan, Laternen, Bänke. */
export function hindernisse(spuren: Spur[], formen: { form: THREE.BufferGeometry; lage: Lage; boden: number }[]): string[] {
  if (!spuren.length) return [];
  const mitten = spuren.map((s) => s.z);
  const karte = new Raster(-HALB, HALB, Math.min(...mitten) - 3, Math.max(...mitten) + 3, 0.25);
  for (const { form, lage, boden } of formen) karte.sperreForm(form, lage, boden, 0.4, 1.8);
  return spuren.flatMap(({ z, wagen }) => {
    const [links, rechts] = [Math.min(...wagen.map((w) => w.seite - breite(w.art) / 2)), Math.max(...wagen.map((w) => w.seite + breite(w.art) / 2))];
    const treffer: number[] = [];
    for (let x = -HALB + 0.125; x < HALB; x += 0.25) for (let q = z + links; q <= z + rechts; q += 0.125) if (!karte.frei(x, q)) { treffer.push(Math.round(x)); break; }
    return treffer.length ? [`Spur ${z.toFixed(1)}: ${[...new Set(treffer)].join(", ")}`] : [];
  });
}

/** Paare von Fahrzeugen, die sich gerade überlappen, egal auf welcher Spur und ob sie stehen oder fahren. */
export function zusammenstoesse(spuren: Spur[]): string[] {
  const alle = spuren.flatMap(({ z, hin, wagen }) => wagen.map((w) => ({ art: w.art, x: hin * w.s, z: z + w.seite, lang: w.lang, breit: breite(w.art) })));
  const paare: string[] = [];
  alle.forEach((a, i) => {
    for (let k = i + 1; k < alle.length; k++) {
      const b = alle[k];
      if (Math.abs(a.x - b.x) < (a.lang + b.lang) / 2 && Math.abs(a.z - b.z) < (a.breit + b.breit) / 2) paare.push(`${a.art} in ${b.art} bei ${a.x.toFixed(1)}, ${a.z.toFixed(1)}`);
    }
  });
  return paare;
}

/** Baut jede vierte Stadt ohne Bildschirm auf, lässt sie laufen und sieht nach, ob alles stimmt. */
export function pruefeStaedte(teil: number) {
  const leben = new Leben(neuesGemeinsam(new THREE.Texture()), neuerBoden(), new THREE.Texture(), new THREE.Matrix4(), false);
  it.each(wetterorte.filter((_, i) => i % TEILE === teil).map((o) => [o.name, o.land]))("%s lebt", (name, land) => {
    const plan = bauplaene[name];
    const form = baueForm(plan);
    leben.setze({ name, land, grund: plan.grund ?? "see", boden: plan.boden ?? "wiese", baum: plan.baum, strasse: plan.strasse, form });
    const { leute, verkehr, lage, basis, ausstattung } = leben.stand;
    const { spuren } = verkehr;
    expect(leute.length).toBeGreaterThan(20);
    // Auf keiner Fahrbahn steht etwas im Weg. Die Ausstattung rechnet schon in Straßenkoordinaten.
    expect(hindernisse(spuren, [{ form, lage, boden: basis }, ...ausstattung.map((f) => ({ form: f, lage: new Lage(), boden: 0 }))]), "Hindernisse auf der Fahrbahn").toEqual([]);

    const pruefeVerkehr = () => {
      for (const { wagen } of spuren) for (const w of wagen) if (!Number.isFinite(w.s) || w.v < 0) throw new Error(`Fahrzeug außer Kontrolle: ${w.art}`);
      const stoss = zusammenstoesse(spuren);
      if (stoss.length) throw new Error(`Fahrzeuge stecken ineinander: ${stoss.join("; ")}`);
    };
    const anfang = leute.map((m) => [m.x, m.z]);
    for (let i = 0; i < 240; i++) {
      leben.bewege(0.05, trocken, 0, { x: 0, z: 12 });
      pruefeVerkehr();
    }
    for (const m of leute) expect(Number.isFinite(m.x + m.y + m.z + m.dreh + m.schritt)).toBe(true);
    // Es bewegt sich wirklich jemand.
    expect(leute.filter((m, i) => Math.hypot(m.x - anfang[i][0], m.z - anfang[i][1]) > 2).length).toBeGreaterThan(5);
    // Danach nur noch der Verkehr, bis jede Ampel zweimal durch alle Phasen ist.
    if (spuren.length) for (let t = 0; t < verkehr.ampel.ganz * 2; t += 0.05) {
      verkehr.bewege(0.05, lage, basis);
      pruefeVerkehr();
    }
  });
}
