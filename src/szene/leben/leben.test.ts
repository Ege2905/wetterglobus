import { describe, expect, it } from "vitest";
import { wetterorte } from "../../daten/orte.ts";
import { zufallsfolge } from "../material.ts";
import { bauplaene } from "../wahrzeichen/index.ts";
import { bekannt, ortsplan } from "./plan.ts";
import { Lage, Raster } from "./raster.ts";
import { trachten, wuerfle, type Trachtname } from "./trachten.ts";

describe("Ortspläne", () => {
  it("kennen jedes Land der Liste und nennen keine Stadt, die es nicht gibt", () => {
    expect([...new Set(wetterorte.map((o) => o.land))].filter((l) => !bekannt.laender.includes(l))).toEqual([]);
    expect(bekannt.staedte.filter((s) => !wetterorte.some((o) => o.name === s))).toEqual([]);
  });
  it("bleiben für dieselbe Stadt immer gleich", () => {
    for (const { name, land } of wetterorte.slice(0, 40)) {
      const { grund = "see", boden = "wiese", baum } = bauplaene[name];
      expect(ortsplan(name, land, { grund, boden, baum })).toEqual(ortsplan(name, land, { grund, boden, baum }));
    }
  });
});

describe("Trachten", () => {
  it.each(Object.keys(trachten) as Trachtname[])("%s hat für jede Person etwas zum Anziehen", (name) => {
    const zufall = zufallsfolge(3);
    for (const anlass of [undefined, "strand", "wandern", "sport"] as const) for (let i = 0; i < 300; i++) expect(() => wuerfle(name, zufall, anlass)).not.toThrow();
  });
});

describe("Raster", () => {
  it("sperrt Kästen und findet nur freie Wege", () => {
    const r = new Raster(-10, 10, -10, 10, 0.5);
    r.sperreKasten(-2, 2, -10, 5);
    expect(r.frei(0, 0)).toBe(false);
    expect(r.frei(5, 0, 0.5)).toBe(true);
    expect(r.weg(-5, 0, 5, 0)).toBe(false);
    expect(r.weg(-5, 8, 5, 8)).toBe(true);
    expect(r.frei(50, 0)).toBe(false);
  });
  it("sperrt, was man nicht erreichen kann", () => {
    const r = new Raster(-10, 10, -10, 10, 0.5);
    for (const [a, b, c, d] of [[-4, 4, -4, -3.5], [-4, 4, 3.5, 4], [-4, -3.5, -4, 4], [3.5, 4, -4, 4]]) r.sperreKasten(a, b, c, d);
    r.sperreUnerreichbares([[8, 8]]);
    expect(r.frei(0, 0)).toBe(false);
    expect(r.frei(-8, -8)).toBe(true);
  });
  it("rechnet zwischen Straße und Welt hin und zurück", () => {
    const lage = new Lage(3, -20, 0.4);
    const [x, z] = lage.innen(...lage.welt(7, -5));
    expect([x, z].map((w) => +w.toFixed(6))).toEqual([7, -5]);
  });
});
