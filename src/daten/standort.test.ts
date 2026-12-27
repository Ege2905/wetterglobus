import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wetterorte } from "./orte.ts";
import { entfernung, naechster, runde } from "./standort.ts";

const ort = (name: string) => wetterorte.find((o) => o.name === name)!;

describe("Mein Standort", () => {
  it("rundet, aber höchstens vier Kilometer daneben", () => {
    expect(runde({ breite: 50.7374, laenge: 7.0982 })).toEqual({ breite: 50.75, laenge: 7.1 });
    for (const [breite, laenge] of [[0.0249, 0.0249], [47.374, -8.524], [-33.876, 151.174]])
      expect(entfernung({ breite, laenge }, runde({ breite, laenge }))).toBeLessThan(4);
  });

  it("misst Entfernungen, auch über die Datumsgrenze", () => {
    expect(entfernung(ort("Berlin"), ort("München"))).toBeCloseTo(504, -1);
    expect(entfernung({ breite: 0, laenge: 179.5 }, { breite: 0, laenge: -179.5 })).toBeCloseTo(111, 0);
  });

  it("findet die nächste Stadt", () => {
    expect(naechster({ breite: 50.75, laenge: 7.1 }, wetterorte).name).toBe("Köln");
    expect(naechster({ breite: 54.8, laenge: 8.3 }, wetterorte).name).toBe("Westerland");
  });

  it("darf den Standort nur für die eigene Seite abfragen", () => {
    expect(readFileSync(new URL("../../vercel.json", import.meta.url), "utf8")).toContain("geolocation=(self)");
  });
});
