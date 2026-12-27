import { describe, expect, it } from "vitest";
import { leseWarnungen, pruefeKarte, pruefeWerte } from "./pruefung.ts";

describe("Prüfung fremder Daten", () => {
  it("lässt echtes Wetter und Lücken durch", () => {
    expect(pruefeWerte("temperatur", [-89.2, 56.7, null], "Test")).toEqual([-89.2, 56.7, null]);
  });

  it.each([999, Infinity, NaN, "12", "<img src=x onerror=alert(1)>", undefined, {}])("weist %s als Temperatur zurück", (wert) => {
    expect(() => pruefeWerte("temperatur", [10, wert], "Test")).toThrow("Unmöglicher Wert");
  });

  it("kürzt endlose Warnungen und ersetzt falsche Typen", () => {
    const boese = { headline_de: "x".repeat(1e6), description_de: { toString: "nein" }, event_code: "1", onset: "gestern", expires: "2026-12-28T12:00:00Z" };
    const [warnung, ...rest] = leseWarnungen({ alerts: Array(1000).fill(boese) }, 1000);
    expect(rest).toHaveLength(49);
    expect(warnung).toEqual({ titel: "x".repeat(300), text: "", ereignis: "", code: 0, von: 1000, bis: Date.UTC(2026, 11, 28, 12) / 1000 });
    expect(() => leseWarnungen({ fehler: true }, 1000)).toThrow("Format");
  });

  it("übernimmt die englische Warnung nur, wenn sie vollständig ist", () => {
    const lies = (alarm: object) => leseWarnungen({ alerts: [{ headline_de: "Frost", description_de: "Es friert.", ...alarm }] }, 1000)[0].englisch;
    expect(lies({ headline_en: "FROST", description_en: "There is frost." })).toEqual({ titel: "FROST", text: "There is frost." });
    expect(lies({ headline_en: "FROST", description_en: null })).toBeUndefined();
  });

  it("weist kaputte Weltkarten zurück", () => {
    const karte = (aendere: (werte: Float32Array) => void, breite = 720) => {
      const werte = new Float32Array(breite * 361).map((_, i) => 250 + (i % 50));
      aendere(werte);
      return { breite, hoehe: 361, werte };
    };
    const name = "TMP:2 m above ground";
    expect(() => pruefeKarte(name, karte(() => undefined))).not.toThrow();
    expect(() => pruefeKarte(name, karte(() => undefined, 10))).toThrow("Größe");
    expect(() => pruefeKarte(name, karte((w) => (w[5] = 9999)))).toThrow("Unmöglicher Wert");
    expect(() => pruefeKarte(name, karte((w) => (w[5] = NaN)))).toThrow("Unmöglicher Wert");
    expect(() => pruefeKarte(name, karte((w) => w.fill(280)))).toThrow("überall gleich");
  });
});
