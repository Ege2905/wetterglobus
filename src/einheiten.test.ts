import { expect, it } from "vitest";
import { rechner, waehleEinheiten } from "./einheiten.ts";

it("erkennt die USA nur an Sprache und Zeitzone zusammen", () => {
  expect(waehleEinheiten(null, "en-US", "America/Chicago")).toBe("us");
  expect(waehleEinheiten(null, "en-US", "Pacific/Honolulu")).toBe("us");
  expect(waehleEinheiten(null, "en-US", "Europe/Berlin")).toBe("metrisch");
  expect(waehleEinheiten(null, "en-CA", "America/Toronto")).toBe("metrisch");
  expect(waehleEinheiten(null, "de-DE", "America/New_York")).toBe("metrisch");
});

it("nimmt zuerst die eigene Wahl", () => {
  expect(waehleEinheiten("metrisch", "en-US", "America/Chicago")).toBe("metrisch");
  expect(waehleEinheiten("us", "de-DE", "Europe/Berlin")).toBe("us");
  expect(waehleEinheiten("quatsch", "de-DE", "Europe/Berlin")).toBe("metrisch");
});

it("rechnet in US-Einheiten um", () => {
  const us = rechner("us");
  expect([-40, 0, 100].map(us.gradText)).toEqual(["−40°", "32°", "212°"]);
  expect(us.gradText(-17.9)).toBe("0°");
  expect(us.gradGenau(20)).toBe("68 °F");
  expect(us.tempo(10)).toBe("22 mph");
  expect(us.regen(25.4)).toBe("1,00 in");
  expect(us.regen(0.1)).toBe("unter 0,01 in");
  expect(us.strecke(100)).toBe("62 Meilen");
});

it("lässt metrische Werte, wie sie sind", () => {
  const m = rechner("metrisch");
  expect([m.gradText(-0.3), m.gradGenau(4), m.tempo(10), m.regen(0.1), m.strecke(12)]).toEqual(["0°", "4 °C", "36 km/h", "0,1 mm", "12 km"]);
});
