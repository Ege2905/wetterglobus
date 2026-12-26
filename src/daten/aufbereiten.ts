import { himmelsspalten, spalten, type Himmelsspalte, type Spalte, type Stromspalte } from "./quellen.ts";
import { neueTabelle, type Tabelle, type Wert } from "./tabelle.ts";
import { STUNDE, tagVon } from "./zeit.ts";

/** Zeit in Unix-Sekunden und der Wert dazu. */
export type Reihe = Map<number, number>;

export type Wetterart = "windtempo" | "strahlung" | Himmelsspalte;

/** Außerhalb dieser Grenzen ist ein Wert sicher ein Fehler. */
const grenzen: Record<"strom" | Wetterart, [number, number]> = {
  strom: [0, 120_000],
  windtempo: [0, 60],
  strahlung: [0, 1400],
  bewoelkung: [0, 100],
  niederschlag: [0, 200],
  schneefall: [0, 100],
  schneehoehe: [0, 1000],
};

function pruefe(art: keyof typeof grenzen, wert: unknown): Wert {
  if (typeof wert !== "number" || !Number.isFinite(wert)) return null;
  const [kleinster, groesster] = grenzen[art];
  return wert >= kleinster && wert <= groesster ? wert : null;
}

function objekt(wert: unknown): Record<string, unknown> {
  return typeof wert === "object" && wert !== null ? (wert as Record<string, unknown>) : {};
}

/** Liest eine Wochendatei von SMARD: `{ series: [[Millisekunden, Megawattstunden | null], ...] }`. */
export function leseSmard(antwort: unknown): Reihe {
  const { series } = objekt(antwort);
  if (!Array.isArray(series)) throw new Error("SMARD hat ein unbekanntes Format geliefert");
  const reihe: Reihe = new Map();
  for (const eintrag of series as unknown[]) {
    if (!Array.isArray(eintrag) || typeof eintrag[0] !== "number") continue;
    const wert = pruefe("strom", eintrag[1]);
    if (wert !== null) reihe.set(eintrag[0] / 1000, wert);
  }
  return reihe;
}

/** Liest Open-Meteo und mittelt alle Orte. Fehlt ein Ort, fehlt die ganze Stunde. */
export function leseWetter(antwort: unknown, feld: string, art: Wetterart): Reihe {
  const orte = (Array.isArray(antwort) ? antwort : [antwort]).map((ort) => objekt(objekt(ort).hourly));
  const zeiten = orte[0]?.time;
  if (!Array.isArray(zeiten) || !orte.every((ort) => Array.isArray(ort[feld])))
    throw new Error("Open-Meteo hat ein unbekanntes Format geliefert");
  const reihe: Reihe = new Map();
  (zeiten as number[]).forEach((zeit, i) => {
    const werte = orte.map((ort) => pruefe(art, (ort[feld] as unknown[])[i]));
    if (werte.every((w) => w !== null)) reihe.set(zeit, mittel(werte));
  });
  return reihe;
}

export function mittel(werte: number[]): number {
  return werte.reduce((summe, w) => summe + w, 0) / werte.length;
}

const runde = (wert: number, stellen: number) => Number(wert.toFixed(stellen));
const istHimmel = (spalte: Spalte): spalte is Himmelsspalte => (himmelsspalten as readonly Spalte[]).includes(spalte);
/** Nachkommastellen in den Dateien. Beim Niederschlag zählen schon Zehntel. */
const stellen = (spalte: Spalte) => (spalte === "windtempo" || spalte === "niederschlag" || spalte === "schneefall" ? 2 : 0);

/**
 * Legt Strom und Wetter auf dieselben Stunden. Die Zeile 14 Uhr meint immer 14 bis 15 Uhr.
 * SMARD zählt schon so. Die Strahlung von 15 Uhr ist das Mittel der Stunde davor, passt also zu 14 Uhr.
 * Das Windtempo ist ein Messwert zum Zeitpunkt, deshalb das Mittel aus 14 und 15 Uhr.
 */
export function fuehreZusammen(
  von: number,
  bis: number,
  strom: Record<Stromspalte, Reihe>,
  wind: Reihe,
  strahlung: Reihe,
  himmel: Record<Himmelsspalte, Reihe>,
): Tabelle {
  const zeit = Array.from({ length: Math.max(0, (bis - von) / STUNDE) }, (_, i) => von + i * STUNDE);
  return neueTabelle(zeit, (spalte, zeile) => {
    const start = zeit[zeile];
    const ende = start + STUNDE;
    if (spalte === "windtempo") {
      const a = wind.get(start);
      const b = wind.get(ende);
      return a === undefined || b === undefined ? null : runde((a + b) / 2, 2);
    }
    if (spalte === "strahlung") {
      const wert = strahlung.get(ende);
      return wert === undefined ? null : runde(wert, 1);
    }
    if (istHimmel(spalte)) {
      // Niederschlag ist wie die Strahlung eine Summe der Stunde davor.
      const wert = himmel[spalte].get(spalte === "niederschlag" || spalte === "schneefall" ? ende : start);
      return wert === undefined ? null : runde(wert, stellen(spalte));
    }
    const wert = strom[spalte].get(start);
    return wert === undefined ? null : runde(wert, 0);
  });
}

/**
 * Tagesmittel nach deutscher Zeit. Der Tag der Zeitumstellung hat 23 oder 25 Stunden.
 * Fehlt eine Stunde, bleibt der Tageswert leer: Ein Mittel ohne die Mittagsstunden wäre falsch.
 */
export function zuTagen(stunden: Tabelle): Tabelle {
  const zeilen = new Map<string, number[]>();
  stunden.zeit.forEach((zeit, i) => {
    const tag = tagVon(zeit);
    const liste = zeilen.get(tag);
    if (liste) liste.push(i);
    else zeilen.set(tag, [i]);
  });
  // Am Rand der Daten können Stunden eines Tages ganz fehlen, solche Tage fallen weg.
  const tage = [...zeilen.values()].filter((liste) => {
    const anfang = stunden.zeit[liste[0]];
    const ende = stunden.zeit[liste.at(-1)!] + STUNDE;
    return tagVon(anfang - 1) !== tagVon(anfang) && tagVon(ende) !== tagVon(anfang);
  });
  return neueTabelle(
    tage.map((liste) => stunden.zeit[liste[0]]),
    (spalte: Spalte, tag) => {
      const werte = tage[tag].map((i) => stunden.werte[spalte][i]);
      return werte.every((w) => w !== null) ? runde(mittel(werte), stellen(spalte)) : null;
    },
  );
}

/** Zählt vorhandene Werte. Damit fällt auf, wenn eine Quelle plötzlich weniger liefert. */
export function zaehle(tabelle: Tabelle): number {
  return spalten.reduce((summe, s) => summe + tabelle.werte[s].filter((w) => w !== null).length, 0);
}
