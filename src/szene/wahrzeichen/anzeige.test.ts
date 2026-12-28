import { describe, expect, it } from "vitest";
import { lagen } from "../../daten/lage.ts";
import { vorlagen } from "../wetterlage.ts";
import { ausschnitt, motivFuer } from "./anzeige.ts";

describe("Werbung am Times Square", () => {
  it("passt zu jeder Wetterlage", () => {
    expect(Object.fromEntries(lagen.map(({ id }) => [id, motivFuer(vorlagen[id], 30)]))).toEqual({
      klar: "sonne", wolkig: "trocken", bedeckt: "trocken", nebel: "trocken", regen: "regen", gewitter: "regen", schnee: "kalt", eis: "kalt",
    });
  });

  it("wirbt nachts und bei Kälte nicht für Sonnenbrillen", () => {
    expect(motivFuer(vorlagen.klar, -20)).toBe("trocken");
    expect(motivFuer({ ...vorlagen.klar, kaelte: 1 }, 30)).toBe("kalt");
  });

  it("legt die beiden Bilder nebeneinander, ohne Überlappung", () => {
    const [turm, fahne] = [ausschnitt("turm"), ausschnitt("fahne")];
    expect(turm.x + turm.b).toBeLessThan(fahne.x);
    expect(fahne.x + fahne.b).toBeLessThanOrEqual(1);
    // Die Tafeln haben dieselbe Form wie ihr Bild, sonst wäre die Schrift verzerrt.
    expect(turm.b).toBeCloseTo(15.5 / 26.5, 2);
    expect(fahne.b).toBeCloseTo(7 / 18, 2);
  });
});
