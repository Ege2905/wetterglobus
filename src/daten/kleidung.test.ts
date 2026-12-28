import { describe, expect, it } from "vitest";
import { szeneAus } from "../szene/wetterlage.ts";
import { kleidung, kleidungstext } from "./kleidung.ts";
import type { Vorhersage } from "./orte.ts";

type Werte = Vorhersage["werte"];
/** 24 gleiche Stunden, einzelne Reihen lassen sich ersetzen. */
const tag = (gefuehlt: number, mehr: Partial<Werte> = {}): Werte => {
  const reihe = (wert: number) => Array.from({ length: 24 }, () => wert);
  return {
    temperatur: reihe(gefuehlt), gefuehlt: reihe(gefuehlt), code: reihe(1), chance: reihe(0), niederschlag: reihe(0),
    schneehoehe: reihe(0), uv: reihe(0), wolken: reihe(0), wind: reihe(2), richtung: reihe(0), ...mehr,
  };
};
const ab = (stunde: number, vorher: number, danach: number) => Array.from({ length: 24 }, (_, i) => (i < stunde ? vorher : danach));
const teile = (werte: Werte, stunde = 0, glatt = false) => kleidung(werte, stunde, glatt).map((s) => s.teil);

describe("Für draußen", () => {
  it("richtet sich nach der gefühlten Temperatur", () => {
    expect([-20, -5, 0, 5, 10, 17, 25].map((grad) => teile(tag(grad))[0])).toEqual(["winter", "winter", "mantel", "mantel", "jacke", "uebergang", "tshirt"]);
  });

  it("nennt den Mantel genau dann, wenn im Bild alle einen tragen", () => {
    for (let grad = -10; grad <= 25; grad++) {
      const alle = szeneAus({ werte: tag(grad), warnungen: [] }, 0, 0).kaelte === 1;
      expect(["winter", "mantel"].includes(teile(tag(grad))[0]), `${grad}°`).toBe(alle);
    }
  });

  it("sagt, ab wann es regnet, aber nicht zu weit im Voraus", () => {
    expect(kleidung(tag(20, { code: ab(0, 1, 63) }), 0, false)[1]).toEqual({ teil: "schirm" });
    expect(kleidung(tag(20, { code: ab(5, 1, 63) }), 0, false)[1]).toEqual({ teil: "schirm", ab: 5 });
    expect(teile(tag(20, { code: ab(12, 1, 63) }))).toEqual(["tshirt"]);
  });

  it("denkt an Schnee, Glätte und Sonne", () => {
    expect(teile(tag(-2, { code: ab(0, 0, 73) }))).toEqual(["mantel", "fest"]);
    expect(teile(tag(-2), 0, true)).toEqual(["mantel", "rutschfest"]);
    expect(kleidung(tag(28, { uv: ab(3, 1, 6) }), 0, false)[1]).toEqual({ teil: "sonnencreme", ab: 3 });
  });

  it("schreibt alles in eine Zeile und schweigt ohne Werte", () => {
    const uhr = (stunde: number) => `${stunde}:00`;
    expect(kleidungstext([{ teil: "mantel" }, { teil: "schirm", ab: 15 }], uhr)).toMatch(/15:00/);
    expect(kleidungstext([], uhr)).toBe("");
    expect(kleidung(tag(0, { gefuehlt: [null], temperatur: [null] }), 0, false)).toEqual([]);
  });
});
