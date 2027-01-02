import { describe, expect, it } from "vitest";
import type { Vorhersage, Wetterort } from "./orte.ts";
import { baueUeberblick, besonderes, temperaturIn, waehleEreignisse } from "./ueberblick.ts";
import { STUNDE } from "./zeit.ts";

const mittag = Date.parse("2026-03-20T12:00:00Z") / 1000;
const ort = (name: string, breite: number, laenge: number) => ({ name, breite, laenge, land: "", zone: "UTC" }) as Wetterort;
const orte = [ort("Mittag", 0, 0), ort("Morgen", 0, -86), ort("Abend", 0, 90), ort("Nacht", 0, 180)];
const vorhersage = (beginn: number, code: number, temperatur: number, wind = 3) => {
  const reihe = (wert: number) => Array.from({ length: 170 }, () => wert);
  return { beginn, werte: { code: reihe(code), temperatur: reihe(temperatur), wind: reihe(wind) } } as unknown as Vorhersage;
};

describe("Überblick", () => {
  it("bringt alle Städte auf dieselbe erste Stunde und kürzt auf einen Tag", () => {
    const [frueh, spaet] = [vorhersage(mittag - STUNDE, 0, 1), vorhersage(mittag, 0, 1)];
    frueh.werte.temperatur = Array.from({ length: 170 }, (_, i) => i + 0.4);
    const { beginn, staedte } = baueUeberblick(orte.slice(0, 2), [frueh, spaet]);
    expect(beginn).toBe(mittag);
    expect(staedte.Mittag.temperatur.slice(0, 2)).toEqual([1.4, 2.4]);
    expect(staedte.Mittag.code).toHaveLength(24);
  });

  it("nennt für das Schild die Temperatur der laufenden Stunde, genau wie in der Stadt", () => {
    const stadt = vorhersage(mittag, 0, 0);
    stadt.werte.temperatur = Array.from({ length: 170 }, (_, i) => i - 48.4);
    const daten = baueUeberblick(orte.slice(0, 1), [stadt]);
    expect([0, 59, 60].map((minuten) => temperaturIn(daten, "Mittag", mittag + minuten * 60))).toEqual([-48.4, -48.4, -47.4]);
    // Ohne passenden Wert nimmt das Schild die Weltkarte.
    expect([temperaturIn(daten, "Mittag", mittag + 30 * STUNDE), temperaturIn(daten, "Mittag", mittag - 1), temperaturIn(daten, "Fehlt", mittag)]).toEqual([null, null, null]);
  });

  it("erkennt besonderes Wetter", () => {
    expect([95, 75, 71, 66, 82, 45, 3].map((code) => besonderes(code, 3))).toEqual(["gewitter", "starkschnee", "schnee", "eisregen", "starkregen", "nebel", null]);
    expect(besonderes(3, 20)).toBe("sturm");
  });

  it("wählt Wetter, Sonne und Temperatur in verschiedenen Städten", () => {
    const daten = baueUeberblick(orte, [vorhersage(mittag, 95, 20), vorhersage(mittag, 0, 10), vorhersage(mittag, 0, 12), vorhersage(mittag, 3, 30)]);
    const arten = [0, 1].map((minuten) => waehleEreignisse(daten, orte, mittag + minuten * 60));
    for (const ereignisse of arten) {
      expect(ereignisse.map((e) => e.art)).toEqual(["gewitter", expect.stringMatching(/gang$/), "kalt"]);
      expect(new Set(ereignisse.map((e) => e.ort.name)).size).toBe(3);
    }
    const sonne = arten[0][1];
    expect(sonne.art).toBe(sonne.ort.name === "Morgen" ? "aufgang" : "untergang");
  });

  it("zeigt bei bedecktem Himmel keinen Sonnenaufgang und ohne passende Stunde gar nichts", () => {
    const daten = baueUeberblick(orte, orte.map((_, i) => vorhersage(mittag, 3, i)));
    expect(waehleEreignisse(daten, orte, mittag).map((e) => e.art)).toEqual(["kalt"]);
    expect(waehleEreignisse(daten, orte, mittag + STUNDE).map((e) => e.art)).toEqual(["heiss"]);
    expect(waehleEreignisse(daten, orte, mittag + 30 * STUNDE)).toEqual([]);
    expect(waehleEreignisse(daten, orte, mittag - STUNDE)).toEqual([]);
  });
});
