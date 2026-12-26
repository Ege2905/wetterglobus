/**
 * Holt Strom- und Wetterdaten und speichert sie als Dateien in `public/daten`.
 * Läuft zweimal am Tag bei GitHub. Von Hand: `npm run daten`
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fuehreZusammen, leseSmard, leseWetter, zaehle, zuTagen, type Reihe } from "../src/daten/aufbereiten.ts";
import { smardNummern, sonnenorte, stromspalten, windorte, type Ort, type Stromspalte } from "../src/daten/quellen.ts";
import { istVollstaendig, verbinde, type Tabelle } from "../src/daten/tabelle.ts";
import { monateZwischen, monatsbeginn, STUNDE } from "../src/daten/zeit.ts";

const ORDNER = new URL("../public/daten/", import.meta.url);
const ERSTER_MONAT = "2025-01";
/** Die Quellen korrigieren Werte nachträglich. Deshalb werden die letzten Monate immer neu geholt. */
const NEU_HOLEN = 3;
const WOCHE = 7 * 24 * STUNDE;

async function hole(adresse: string): Promise<unknown> {
  for (let versuch = 1; ; versuch++) {
    try {
      const antwort = await fetch(adresse, { signal: AbortSignal.timeout(60_000) });
      if (antwort.ok) return await antwort.json();
      throw new Error(`Status ${antwort.status}`);
    } catch (fehler) {
      if (versuch === 4) throw new Error(`${adresse} antwortet nicht`, { cause: fehler });
      await new Promise((weiter) => setTimeout(weiter, versuch * 5000));
    }
  }
}

async function holeStrom(spalte: Stromspalte, von: number, bis: number): Promise<Reihe> {
  const nummer = smardNummern[spalte];
  const basis = `https://www.smard.de/app/chart_data/${nummer}/DE`;
  const { timestamps } = (await hole(`${basis}/index_hour.json`)) as { timestamps: number[] };
  // Jede Datei enthält eine Woche. Eine Stunde Spielraum wegen der Zeitumstellung.
  const wochen = timestamps.filter((t) => t / 1000 < bis && t / 1000 + WOCHE + STUNDE > von);
  const reihe: Reihe = new Map();
  for (const woche of wochen)
    for (const [zeit, wert] of leseSmard(await hole(`${basis}/${nummer}_DE_hour_${woche}.json`))) reihe.set(zeit, wert);
  return reihe;
}

async function holeWetter(orte: Ort[], feld: string, art: "windtempo" | "strahlung", von: number, bis: number) {
  const tag = (zeit: number) => new Date(zeit * 1000).toISOString().slice(0, 10);
  const frage = new URLSearchParams({
    latitude: orte.map((o) => o.breite).join(),
    longitude: orte.map((o) => o.laenge).join(),
    start_date: tag(von),
    end_date: tag(bis), // Einen Tag mehr, weil die letzte Stunde den Wert danach braucht.
    hourly: feld,
    wind_speed_unit: "ms",
    timeformat: "unixtime",
  });
  return leseWetter(await hole(`https://historical-forecast-api.open-meteo.com/v1/forecast?${frage}`), feld, art);
}

async function liesDatei<T>(name: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(new URL(name, ORDNER), "utf8")) as T;
  } catch (fehler) {
    if ((fehler as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw fehler;
  }
}

const schreibe = (name: string, inhalt: unknown) => writeFile(new URL(name, ORDNER), JSON.stringify(inhalt) + "\n");

await mkdir(ORDNER, { recursive: true });
const jetzt = Math.floor(Date.now() / 1000 / STUNDE) * STUNDE;
const monate = monateZwischen(monatsbeginn(ERSTER_MONAT), jetzt);
const tabellen: Tabelle[] = [];
const neu = new Map<string, Tabelle>();

for (const [i, monat] of monate.entries()) {
  const alt = await liesDatei<Tabelle>(`${monat}.json`);
  if (alt && i < monate.length - NEU_HOLEN) {
    tabellen.push(alt);
    continue;
  }
  const von = monatsbeginn(monat);
  const bis = Math.min(jetzt, i + 1 < monate.length ? monatsbeginn(monate[i + 1]) : jetzt);
  const reihen = await Promise.all(stromspalten.map(async (s) => [s, await holeStrom(s, von, bis)] as const));
  const wind = await holeWetter(windorte, "wind_speed_100m", "windtempo", von, bis);
  const strahlung = await holeWetter(sonnenorte, "shortwave_radiation", "strahlung", von, bis);
  const tabelle = fuehreZusammen(von, bis, Object.fromEntries(reihen) as Record<Stromspalte, Reihe>, wind, strahlung);

  // Lieber alte Daten behalten als gute durch lückenhafte ersetzen.
  if (alt && zaehle(tabelle) < zaehle(alt)) {
    console.warn(`${monat}: Quelle liefert weniger Werte als vorher, alte Datei bleibt`);
    tabellen.push(alt);
    continue;
  }
  tabellen.push(tabelle);
  neu.set(monat, tabelle);
  const luecken = tabelle.zeit.filter((_, zeile) => !istVollstaendig(tabelle, zeile)).length;
  console.log(`${monat}: ${tabelle.zeit.length} Stunden, ${luecken} davon unvollständig`);
}

// Erst schreiben, wenn alles geklappt hat.
for (const [monat, tabelle] of neu) await schreibe(`${monat}.json`, tabelle);
await schreibe("tage.json", { geholt: Math.floor(Date.now() / 1000), ...zuTagen(verbinde(tabellen)) });
