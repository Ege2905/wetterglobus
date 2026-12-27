import { describe, expect, it } from "vitest";
import { ringpunkt } from "./logo.ts";
import { BUCHSTABEN } from "./logowort.ts";

const hoehe = (winkel: number) => Math.hypot(...([0, 1] as const).map((i) => ringpunkt(winkel, 0.5)[i] - ringpunkt(winkel, -0.5)[i]));

describe("Logo", () => {
  it("besteht aus fünf Buchstaben, nur das B hat zwei Löcher", () => {
    expect(BUCHSTABEN.map((ringe) => ringe.length)).toEqual([1, 1, 3, 1, 1]);
    for (const zahl of BUCHSTABEN.flat(2)) expect(Number.isFinite(zahl)).toBe(true);
  });

  it("zeigt die Schrift vorne größer als hinten", () => {
    expect(hoehe(0)).toBeGreaterThan(1.5 * hoehe(Math.PI));
  });

  it("bleibt bei jeder Drehung im Ausschnitt", () => {
    for (let w = 0; w < 6.3; w += 0.05)
      for (const v of [-0.5, 0.5]) {
        const [x, y] = ringpunkt(w, v);
        expect(Math.abs(x)).toBeLessThan(1.75);
        expect(y).toBeGreaterThan(-1.06);
        expect(y).toBeLessThan(1.28);
      }
  });
});
