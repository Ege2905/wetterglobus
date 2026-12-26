import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fuehreZusammen, leseSmard, leseWetter, zuTagen, type Reihe } from "./aufbereiten.ts";
import { anteil, erkenntnisse, korrelation, mittelJeStufe, mixVon, type Punkt } from "./auswertung.ts";
import { himmelsspalten, spalten, stromspalten, type Himmelsspalte, type Spalte, type Stromspalte } from "./quellen.ts";
import { neueTabelle, schneide, verbinde, type Tabelle } from "./tabelle.ts";
import { monateZwischen, monatsbeginn, STUNDE, tageImMonat, tagVon } from "./zeit.ts";

const sekunden = (text: string) => Date.parse(text) / 1000;
const stunden = (von: string, anzahl: number, fuelle: (spalte: Spalte, zeile: number) => number | null) =>
  neueTabelle(Array.from({ length: anzahl }, (_, i) => sekunden(von) + i * STUNDE), fuelle);

describe("Quellen lesen", () => {
  it("lässt fehlende und unmögliche Werte weg, behält aber die Null", () => {
    const reihe = leseSmard({ series: [[0, 5], [3_600_000, null], [7_200_000, 0], [10_800_000, -4], [14_400_000, 9e9]] });
    expect([...reihe]).toEqual([[0, 5], [7200, 0]]);
  });

  it("meldet ein geändertes Format, statt leere Daten zu speichern", () => {
    expect(() => leseSmard({ daten: [] })).toThrow("SMARD");
    expect(() => leseWetter({ error: true }, "wind", "windtempo")).toThrow("Open-Meteo");
  });

  it("mittelt alle Orte und verwirft Stunden, in denen einer fehlt", () => {
    const reihe = leseWetter(
      [{ hourly: { time: [0, 3600], wind: [4, 6] } }, { hourly: { time: [0, 3600], wind: [8, null] } }],
      "wind",
      "windtempo",
    );
    expect([...reihe]).toEqual([[0, 6]]);
  });
});

it("legt Strom und Wetter auf dieselbe Stunde", () => {
  const strom = Object.fromEntries(
    stromspalten.map((s) => [s, new Map([[0, 100], [STUNDE, 200]])]),
  ) as Record<Stromspalte, Reihe>;
  const wind: Reihe = new Map([[0, 4], [STUNDE, 6]]);
  const strahlung: Reihe = new Map([[0, 10], [STUNDE, 50]]);
  const himmel = Object.fromEntries(
    himmelsspalten.map((s) => [s, new Map([[0, 1], [STUNDE, 7]])]),
  ) as Record<Himmelsspalte, Reihe>;
  const t = fuehreZusammen(0, 2 * STUNDE, strom, wind, strahlung, himmel);
  expect(t.werte.gas).toEqual([100, 200]);
  expect(t.werte.windtempo).toEqual([5, null]);
  expect(t.werte.niederschlag).toEqual([7, null]);
  expect(t.werte.bewoelkung).toEqual([1, 7]);
  expect(t.werte.strahlung).toEqual([50, null]); // Das Mittel der ersten Stunde steht unter ihrem Ende.
});

describe("Tage", () => {
  it("kennt Tage mit 23 und 25 Stunden", () => {
    // 28. bis 30. März 2026, am 29. beginnt die Sommerzeit.
    const maerz = zuTagen(stunden("2026-03-27T23:00Z", 71, () => 1));
    expect(maerz.zeit.map((z, i) => ((maerz.zeit[i + 1] ?? sekunden("2026-03-30T22:00Z")) - z) / STUNDE)).toEqual([24, 23, 24]);
    // 24. und 25. Oktober 2026, am 25. endet sie.
    const oktober = zuTagen(stunden("2026-10-23T22:00Z", 49, () => 1));
    expect(oktober.zeit.map(tagVon)).toEqual(["2026-10-24", "2026-10-25"]);
  });

  it("lässt den Tageswert leer, wenn eine Stunde fehlt", () => {
    const t = zuTagen(stunden("2026-01-09T23:00Z", 48, (s, i) => (s === "sonne" && i === 30 ? null : 10)));
    expect(t.werte.sonne).toEqual([10, null]);
    expect(t.werte.gas).toEqual([10, 10]);
  });

  it("lässt angebrochene Tage am Rand weg", () => {
    expect(zuTagen(stunden("2026-01-10T05:00Z", 48, () => 1)).zeit.map(tagVon)).toEqual(["2026-01-11"]);
  });
});

it("findet alle Monate eines Zeitraums", () => {
  expect(monateZwischen(sekunden("2025-11-30T23:00Z"), sekunden("2026-01-31T23:00Z"))).toEqual(["2025-11", "2025-12", "2026-01"]);
  expect(monateZwischen(monatsbeginn("2026-01"), monatsbeginn("2026-02"))).toEqual(["2026-01"]);
  expect([tageImMonat("2026-02"), tageImMonat("2028-02"), tageImMonat("2026-12")]).toEqual([28, 29, 31]);
});

it("schneidet Zeiträume aus und verbindet sie wieder", () => {
  const t = stunden("2026-01-01T00:00Z", 10, (_, i) => i);
  expect(schneide(t, t.zeit[2], t.zeit[5]).werte.gas).toEqual([2, 3, 4]);
  expect(verbinde([schneide(t, 0, t.zeit[4]), schneide(t, t.zeit[4], Infinity)])).toEqual(t);
  expect(schneide(t, Infinity, Infinity).zeit).toEqual([]);
});

describe("Auswertung", () => {
  it("rechnet den Mix in Gigawatt um", () => {
    const mix = mixVon(stunden("2026-01-01T00:00Z", 1, () => 1000), 0)!;
    expect(mix.leistung.wind).toBe(2);
    expect(mix.erzeugt).toBe(11);
    expect(anteil(mix, "wind", "sonne")).toBeCloseTo(3 / 11);
    expect(mixVon(stunden("2026-01-01T00:00Z", 1, (s) => (s === "gas" ? null : 1)), 0)).toBeNull();
  });

  it("berechnet die Korrelation", () => {
    const punkte = (paare: [number, number][]): Punkt[] => paare.map(([x, y], zeile) => ({ x, y, zeile }));
    expect(korrelation(punkte([[1, 2], [2, 4], [3, 6]]))).toBeCloseTo(1);
    expect(korrelation(punkte([[1, 6], [2, 4], [3, 2]]))).toBeCloseTo(-1);
    expect(korrelation(punkte([[1, 1], [2, 3], [3, 2], [4, 4]]))).toBeCloseTo(0.8);
    expect(korrelation(punkte([[1, 5], [2, 5]]))).toBeNull();
  });

  it("mittelt je Stufe und lässt dünn besetzte Stufen weg", () => {
    const punkte = [[0.2, 1], [0.4, 3], [1.5, 9]].map(([x, y], zeile) => ({ x, y, zeile }));
    const stufen = mittelJeStufe(punkte, 1, 2);
    expect(stufen).toHaveLength(1);
    expect(stufen[0].x).toBeCloseTo(0.3);
    expect(stufen[0].y).toBe(2);
  });

  it("findet die Flaute und den Gegensatz von Wind und Windstille", () => {
    // 90 Tage: Der Wind nimmt jeden Tag zu, das Gas im selben Maß ab.
    const zeit = Array.from({ length: 90 }, (_, i) => sekunden("2025-12-31T23:00Z") + i * 24 * STUNDE);
    const tage = neueTabelle(zeit, (s, i) =>
      s === "windLand" || s === "windtempo" ? i / 10 + 1 : s === "gas" ? 20 - i / 10 : s === "verbrauch" ? 25 : 0,
    );
    const e = erkenntnisse(tage)!;
    expect(e.flaute.zeit).toBe(zeit[0]);
    expect(e.wind.windigsterTag).toBe(zeit[89]);
    expect(e.wind.windstill).toBeGreaterThan(e.wind.windig);
    expect(e.jahr.monate).toBe(3);
  });
});

// Diese Prüfung läuft auch vor jeder Veröffentlichung neuer Daten.
describe("Gespeicherte Dateien", () => {
  const ordner = new URL("../../public/daten/", import.meta.url);
  const lies = (name: string) => JSON.parse(readFileSync(new URL(name, ordner), "utf8")) as Tabelle;
  const monate = readdirSync(ordner).filter((name) => /^\d{4}-\d{2}\.json$/.test(name)).sort();

  it("sind lückenlos nummeriert und haben gleich lange Spalten", () => {
    const zeit = monate.flatMap((name) => {
      const t = lies(name);
      expect(t.zeit[0]).toBe(monatsbeginn(name.slice(0, 7)));
      for (const spalte of spalten) expect(t.werte[spalte].length).toBe(t.zeit.length);
      return t.zeit;
    });
    expect(zeit.every((z, i) => i === 0 || z - zeit[i - 1] === STUNDE)).toBe(true);
  });

  it("haben passende Tageswerte und genug vollständige Tage", () => {
    const { zeit, werte } = lies("tage.json");
    const frisch = zuTagen(verbinde(monate.map(lies)));
    expect({ zeit, werte }).toEqual(frisch);
    const vollstaendig = zeit.filter((_, i) => mixVon({ zeit, werte }, i) !== null).length;
    expect(vollstaendig / zeit.length).toBeGreaterThan(0.95);
  });
});
