import { vorhersagefelder, type Ort, type Vorhersage, type Vorhersagefeld } from "./orte.ts";
import { pruefeWerte } from "./pruefung.ts";
import { STUNDE } from "./zeit.ts";

/** Adresse der Vorhersage bei Open-Meteo. Das Skript fragt viele Orte auf einmal ab, die Seite nur einen. */
export function vorhersageAdresse(orte: Ort[]): string {
  const frage = new URLSearchParams({
    latitude: orte.map((o) => o.breite).join(),
    longitude: orte.map((o) => o.laenge).join(),
    hourly: Object.values(vorhersagefelder).join(),
    wind_speed_unit: "ms",
    timeformat: "unixtime",
    past_hours: "2",
    forecast_hours: "168",
  });
  return `https://api.open-meteo.com/v1/forecast?${frage}`;
}

/** Prüft die Antwort und bringt sie in unsere Form. Bei einem Ort schickt Open-Meteo keine Liste. */
export function leseVorhersagen(antwort: unknown, orte: Ort[]): Pick<Vorhersage, "beginn" | "werte">[] {
  const liste = (Array.isArray(antwort) ? antwort : [antwort]) as ({ hourly?: Record<string, (number | null)[]> } | null)[];
  if (liste.length !== orte.length) throw new Error("Open-Meteo hat ein unbekanntes Format geliefert");
  return orte.map((ort, i) => {
    const stunden = liste[i]?.hourly;
    const zeit = stunden?.time as number[] | undefined;
    if (!stunden || !zeit?.length || zeit.length > 200 || zeit.some((z, k) => z !== zeit[0] + k * STUNDE)) throw new Error(`Open-Meteo: Stunden fehlen für ${ort.name}`);
    const felder = Object.entries(vorhersagefelder) as [Vorhersagefeld, string][];
    const werte = Object.fromEntries(
      felder.map(([feld, name]) => {
        if (stunden[name]?.length !== zeit.length) throw new Error(`Open-Meteo: ${name} fehlt für ${ort.name}`);
        return [feld, pruefeWerte(feld, stunden[name], ort.name)];
      }),
    ) as Vorhersage["werte"];
    return { beginn: zeit[0], werte };
  });
}
