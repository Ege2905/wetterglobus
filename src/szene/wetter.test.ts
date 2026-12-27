import { existsSync, readFileSync } from "node:fs";
import type { Topology } from "topojson-specification";
import { describe, expect, it } from "vitest";
import { leseGrib } from "../daten/grib.ts";
import { istGlatt, lagen, lageVon } from "../daten/lage.ts";
import { ortsdatei, vorhersagefelder, weltdatei, wetterorte, type Ortswetter, type Vorhersage, type Vorhersagefeld, type Warnung, type Weltverzeichnis } from "../daten/orte.ts";
import { leseVorhersagen, vorhersageAdresse } from "../daten/vorhersage.ts";
import { aufKugel, sonnenpunkt } from "./globus.ts";
import { symbol } from "../daten/lage.ts";
import { ganz } from "../format.ts";
import { sucheStaedte } from "../stadtsuche.ts";
import { sonnenstand } from "./rechnen.ts";
import { seeabstand, SEE, talhoehe } from "./talform.ts";
import { bauplaene } from "./wahrzeichen/index.ts";
import { enthaelt, findeGebiet, rasterIn, teileLand } from "./gebiete.ts";
import { findeLand, himmelsrichtung, istInnen, leseLaender, liegtIn, lies, passendeZeit } from "./weltkarte.ts";
import { szeneAus, vorlagen, wolkenbild } from "./wetterlage.ts";

const datei = (name: string) => JSON.parse(readFileSync(new URL(`../../public/wetter/${name}`, import.meta.url), "utf8")) as unknown;
const zeit = (text: string) => Date.parse(text) / 1000;

/** Ein Ort mit nur einer Stunde. Was nicht angegeben ist, ist 0. */
function ort(werte: Partial<Record<Vorhersagefeld, number>>, warnungen: Warnung[] = []): Pick<Ortswetter, "werte" | "warnungen"> {
  const felder = Object.keys(vorhersagefelder) as Vorhersagefeld[];
  return { werte: Object.fromEntries(felder.map((f) => [f, [werte[f] ?? 0]])) as Ortswetter["werte"], warnungen };
}
const warnung = (ereignis: string, von = 100, bis = 200): Warnung => ({ titel: "", text: "", ereignis, code: 0, von, bis });

describe("Wetterlage", () => {
  it.each([
    [0, "klar"], [2, "wolkig"], [3, "bedeckt"], [45, "nebel"], [61, "regen"], [81, "regen"], [95, "gewitter"], [73, "schnee"], [86, "schnee"], [66, "eis"],
  ])("Code %i ist %s", (code, lage) => {
    expect(lageVon(ort({ code }), 0, 0)).toBe(lage);
  });

  it("zeigt Eis nur, solange die Warnung gilt", () => {
    const glatt = ort({ code: 0 }, [warnung("GLÄTTE")]);
    expect([99, 100, 199, 200].map((z) => lageVon(glatt, z, 0))).toEqual(["klar", "eis", "eis", "klar"]);
  });

  it("hält Frost allein nicht für Glätte", () => {
    expect(["GLATTEIS", "FROST", "WINDBÖEN"].map((e) => istGlatt(warnung(e)))).toEqual([true, false, false]);
  });

  it("zeigt Schnee, wenn er liegt, auch ohne Schneefall", () => {
    const szene = szeneAus(ort({ code: 0, schneehoehe: 0.1 }), 0, 0);
    expect(szene.schneedecke).toBe(1);
    expect(szene.berge).toBe(1);
    expect(szene.flocken).toBe(0);
  });

  it("macht starken Regen dichter als leichten", () => {
    const staerke = (niederschlag: number) => szeneAus(ort({ code: 63, niederschlag }), 0, 0).regen;
    expect(staerke(0.2)).toBeGreaterThan(0.2);
    expect(staerke(3)).toBeGreaterThan(staerke(0.2));
  });

  it("hat für jede Lage eine Vorlage, und mehr Wolken decken mehr zu", () => {
    for (const { id } of lagen) expect(vorlagen[id]).toBeDefined();
    expect(wolkenbild(100).decke).toBeGreaterThan(wolkenbild(10).decke);
  });
});

describe("Landschaft", () => {
  it("hat in der Mitte einen See und dahinter nur im Winter hohe Berge", () => {
    expect(seeabstand(0, SEE.z)).toBeLessThan(1);
    expect(talhoehe(0, SEE.z, 1)).toBeLessThan(0);
    expect(talhoehe(0, 0, 0)).toBeGreaterThan(2);
    const hoechste = (berge: number) => Math.max(...Array.from({ length: 60 }, (_, i) => talhoehe((i - 30) * 80, -2400, berge)));
    expect(hoechste(0)).toBeLessThan(150);
    expect(hoechste(1)).toBeGreaterThan(400);
  });
});

describe("Sonne und Globus", () => {
  it("steht morgens im Osten, mittags im Süden, abends im Westen", () => {
    const berlin = (z: string) => sonnenstand(zeit(z), 52.52, 13.4);
    expect(berlin("2026-06-21T04:00:00Z").richtung).toBeLessThan(-60);
    expect(Math.abs(berlin("2026-06-21T11:08:00Z").richtung)).toBeLessThan(3);
    expect(berlin("2026-06-21T11:08:00Z").hoehe).toBeCloseTo(60.9, 0);
    expect(berlin("2026-06-21T18:00:00Z").richtung).toBeGreaterThan(60);
  });

  it("findet den Ort, über dem die Sonne senkrecht steht", () => {
    const punkt = sonnenpunkt(zeit("2026-12-21T12:00:00Z"));
    expect(punkt.breite).toBeCloseTo(-23.4, 0);
    expect(Math.abs(punkt.laenge)).toBeLessThan(2);
  });

  it("setzt Längen- und Breitengrad richtig auf die Kugel", () => {
    expect(aufKugel(90, 0).x).toBeCloseTo(1);
    expect(aufKugel(0, 90).y).toBeCloseTo(1);
  });

  it("erkennt Punkte in einer Fläche mit Loch", () => {
    const quadrat = (a: number, b: number): [number, number][] => [[a, a], [b, a], [b, b], [a, b], [a, a]];
    const flaeche = [quadrat(0, 10), quadrat(4, 6)];
    expect([istInnen([2, 2], flaeche), istInnen([5, 5], flaeche), istInnen([12, 2], flaeche)]).toEqual([true, false, false]);
  });

  it("liest Karten über die Datumsgrenze hinweg", () => {
    const daten = new Uint8ClampedArray(4 * 2 * 4);
    for (let y = 0; y < 2; y++) daten[(y * 4 + 3) * 4] = 255; // Spalte bei 90° Ost
    const bild = { breite: 4, hoehe: 2, daten };
    expect(lies(bild, 0, 90, 0)).toBeCloseTo(1);
    expect(lies(bild, 0, 135, 0)).toBeCloseTo(0.5);
    expect(lies(bild, 0, -180, 0)).toBeCloseTo(0);
  });

  it("findet jede Stadt in ihrem Land", () => {
    const laender = leseLaender(datei("laender.json") as Topology);
    for (const ort of wetterorte) {
      // Küstenorte liegen in der vereinfachten Karte manchmal knapp im Meer. Winzige Länder fehlen dort ganz.
      if (["Vatikanstadt", "Monaco", "Macau", "Tarawa", "Koror", "Yaren"].includes(ort.name)) continue;
      const schritte = [0, 0.2, -0.2, 0.4, -0.4];
      const nahe = schritte.flatMap((x) => schritte.map((y) => findeLand(laender, ort.laenge + x, ort.breite + y)?.name));
      expect(nahe, ort.name).toContain(ort.land);
    }
  });

  it("teilt sehr große Länder in West, Zentral und Ost", () => {
    const laender = leseLaender(datei("laender.json") as Topology);
    const gebiete = laender.flatMap(teileLand);
    const bei = (laenge: number, breite: number) => findeGebiet(gebiete, laenge, breite)?.name;
    expect(bei(37.6, 55.7)).toBe("Russland West"); // Moskau
    expect(bei(83, 55)).toBe("Russland Zentral"); // Nowosibirsk
    expect(bei(129.7, 62)).toBe("Russland Ost"); // Jakutsk
    expect(bei(-173, 66)).toBe("Russland Ost"); // Tschuktschen, hinter der Datumsgrenze
    expect(bei(0, 67)).toBeUndefined(); // Nordmeer
    expect(bei(-150, 65)).toBe("Alaska");
    expect(bei(-100, 40)).toBe("Vereinigte Staaten Zentral");
    expect(bei(13.4, 52.5)).toBe("Deutschland");
    // Kein Punkt darf durch das Teilen verloren gehen oder doppelt zählen.
    const geteilt = laender.map((land) => ({ land, teile: teileLand(land) })).filter(({ teile }) => teile.length > 1);
    expect(geteilt.map(({ land }) => land.name).sort()).toEqual(["Australien", "Brasilien", "China", "Kanada", "Russland", "Vereinigte Staaten"]);
    for (const { land, teile } of geteilt) {
      for (let l = -179.3; l < 180; l += 2.1)
        for (let b = -45.2; b < 83; b += 2.1) {
          const innen = liegtIn(land, l, b);
          expect(teile.filter((teil) => enthaelt(teil, l, b)).length, `${land.name} ${l} ${b}`).toBe(innen ? 1 : 0);
        }
      for (const teil of teile) {
        const punkte = rasterIn(teil);
        expect(punkte.length, teil.name).toBeGreaterThan(10);
        expect(punkte.every(([l, b]) => enthaelt(teil, l, b)), teil.name).toBe(true);
      }
    }
  });

  it("nennt Himmelsrichtungen", () => {
    expect([0, 90, 200, 350].map(himmelsrichtung)).toEqual(["Nord", "Ost", "Süd", "Nord"]);
  });
});

describe("Wetterdateien", () => {
  it("enthalten alle Orte mit vollständigen, sinnvollen Reihen", () => {
    expect(new Set(wetterorte.map((o) => ortsdatei(o.name))).size).toBe(wetterorte.length);
    for (const { name } of wetterorte) {
      const { beginn, werte } = datei(ortsdatei(name)) as Vorhersage;
      expect(beginn % 3600, name).toBe(0);
      expect(Object.keys(werte)).toEqual(Object.keys(vorhersagefelder));
      for (const reihe of Object.values(werte)) expect(reihe).toHaveLength(werte.temperatur.length);
      expect(werte.chance.every((w) => w === null || (w >= 0 && w <= 100))).toBe(true);
      expect(werte.uv.every((w) => w === null || (w >= 0 && w < 25))).toBe(true);
      expect(werte.temperatur.every((w) => w === null || Math.abs(w) < 65)).toBe(true);
    }
  });
});

describe("Weltkarten", () => {
  it("wählt den Zeitpunkt, der am nächsten liegt", () => {
    const zeiten = [0, 3, 6].map((h) => h * 3600);
    expect([-9999, 5300, 5500, 99999].map((jetzt) => passendeZeit(zeiten, jetzt) / 3600)).toEqual([0, 0, 3, 6]);
  });

  it("liegen für jeden Zeitpunkt vor, immer drei Stunden auseinander", () => {
    const { zeiten, lauf } = datei("welt.json") as Weltverzeichnis;
    expect(zeiten.length).toBeGreaterThan(1);
    zeiten.forEach((zeit, i) => {
      expect(zeit).toBe(zeiten[0] + i * 3 * 3600);
      expect(zeit).toBeGreaterThan(lauf);
      for (const art of ["himmel", "wind"] as const) expect(existsSync(new URL(`../../public/wetter/${weltdatei(art, zeit)}`, import.meta.url))).toBe(true);
    });
  });
});

describe("Antwort von Open-Meteo", () => {
  const berlin = wetterorte[0];
  const antwort = (zeit: number[]) => ({ hourly: { time: zeit, ...Object.fromEntries(Object.values(vorhersagefelder).map((name) => [name, zeit.map(() => 1)])) } });

  it("wird für einen und für mehrere Orte gelesen", () => {
    expect(leseVorhersagen(antwort([3600, 7200]), [berlin])).toMatchObject([{ beginn: 3600, werte: { temperatur: [1, 1], richtung: [1, 1] } }]);
    expect(leseVorhersagen([antwort([0]), antwort([3600])], wetterorte.slice(0, 2)).map((v) => v.beginn)).toEqual([0, 3600]);
    expect(vorhersageAdresse([berlin])).toContain("latitude=52.52&longitude=13.4&");
  });

  it("wird abgewiesen, wenn Orte, Stunden oder Werte fehlen", () => {
    for (const falsch of [null, {}, { error: true }, [], antwort([]), antwort([0, 7200]), { hourly: { time: [0] } }]) expect(() => leseVorhersagen(falsch, [berlin])).toThrow();
  });
});

describe("GRIB", () => {
  it("liest ein Feld mit einfacher Packung", () => {
    expect(leseGrib(kleinesGrib())).toMatchObject({ breite: 2, hoehe: 2 });
    expect([...leseGrib(kleinesGrib()).werte]).toEqual([10, 11, 12, 13]);
  });

  it("weist fremde Dateien ab", () => {
    expect(() => leseGrib(new Uint8Array(64))).toThrow();
  });
});

/** Baut die kleinste mögliche GRIB2-Datei: 2 mal 2 Werte, 10 bis 13, je 8 Bit. */
function kleinesGrib(): Uint8Array {
  const abschnitt = (nummer: number, laenge: number, fuelle: (v: DataView) => void) => {
    const bytes = new Uint8Array(laenge);
    const v = new DataView(bytes.buffer);
    v.setUint32(0, laenge);
    v.setUint8(4, nummer);
    fuelle(v);
    return bytes;
  };
  const teile = [
    abschnitt(1, 21, () => {}),
    abschnitt(3, 72, (v) => {
      v.setUint32(6, 4);
      v.setUint32(30, 2);
      v.setUint32(34, 2);
    }),
    abschnitt(4, 34, () => {}),
    abschnitt(5, 21, (v) => {
      v.setUint32(5, 4);
      v.setFloat32(11, 10);
      v.setUint8(19, 8);
    }),
    abschnitt(6, 6, (v) => v.setUint8(5, 255)),
    abschnitt(7, 9, (v) => [0, 1, 2, 3].forEach((w, i) => v.setUint8(5 + i, w))),
  ];
  const kopf = new Uint8Array(16);
  kopf.set(new TextEncoder().encode("GRIB"));
  kopf[7] = 2;
  const alles = [kopf, ...teile, new TextEncoder().encode("7777")];
  const ergebnis = new Uint8Array(alles.reduce((s, t) => s + t.length, 0));
  let stelle = 0;
  for (const t of alles) {
    ergebnis.set(t, stelle);
    stelle += t.length;
  }
  new DataView(ergebnis.buffer).setUint32(12, ergebnis.length);
  return ergebnis;
}

describe("Stadtsuche", () => {
  const erste = (eingabe: string) => sucheStaedte(eingabe, wetterorte, undefined, (name) => bauplaene[name].bild)[0]?.name;

  it("findet Städte auch ohne Umlaut, auf Englisch, über Land oder Wahrzeichen", () => {
    expect(["munchen", "Muenchen", "TOKYO", "new y", "Shibuya", "big ben", "Ägypten", "york"].map(erste)).toEqual(["München", "München", "Tokio", "New York", "Tokio", "London", "Kairo", "New York"]);
    expect(["Mallorca", "Bali", "Machu Picchu", "Taj Mahal", "Washington DC", "LA", "Kiew", "Nukualofa", "Xian", "Saint Johns", "Uluru", "USA", "Japan", "Holland"].map(erste)).toEqual([
      "Palma de Mallorca", "Denpasar", "Cusco", "Agra", "Washington, D.C.", "Los Angeles", "Kyjiw", "Nukuʻalofa", "Xi’an", "Saint John’s", "Alice Springs", "New York", "Tokio", "Amsterdam",
    ]);
    expect(erste("Wolkenkuckucksheim")).toBeUndefined();
  });

  it("zeigt ohne Eingabe alle, das gewählte Land zuerst", () => {
    const alle = sucheStaedte("", wetterorte, "Japan");
    expect(alle).toHaveLength(wetterorte.length);
    expect(alle[0].name).toBe("Tokio");
  });
});

describe("Stundentabelle", () => {
  it("wählt Symbole passend zu Tag und Nacht", () => {
    expect([symbol(0, false), symbol(0, true), symbol(75, true), symbol(95, false), symbol(null, false)]).toEqual(["☀️", "🌙", "🌨️", "⛈️", "–"]);
  });

  it("schreibt Minusgrade richtig und nie minus null", () => {
    expect([-0.3, -4.6, 0.4, 12].map(ganz)).toEqual(["0", "−5", "0", "12"]);
  });
});
