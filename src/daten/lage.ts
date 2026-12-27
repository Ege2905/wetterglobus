import { t } from "../sprache.ts";
import type { Ortswetter, Warnung } from "./orte.ts";

/** Die Wetterlagen, die die Bodenszene zeigen kann. */
export const lagen = [
  { id: "klar", name: t("Klar", "Clear") },
  { id: "wolkig", name: t("Wolkig", "Partly cloudy") },
  { id: "bedeckt", name: t("Bedeckt", "Overcast") },
  { id: "nebel", name: t("Nebel", "Fog") },
  { id: "regen", name: t("Regen", "Rain") },
  { id: "gewitter", name: t("Gewitter", "Thunderstorm") },
  { id: "schnee", name: t("Schnee", "Snow") },
  { id: "eis", name: t("Glatteis", "Black ice") },
] as const;
export type Lage = (typeof lagen)[number]["id"];

/** Warnungen vor Glätte in allen Formen, die der Wetterdienst benutzt. Frost allein macht noch kein Eis. */
const GLATT = /GLÄTTE|GLATTEIS|EISREGEN|GEFRIERENDER REGEN/i;
export const istGlatt = (w: Warnung) => GLATT.test(w.ereignis);
export const warntVorGlaette = (warnungen: Warnung[], zeit: number) =>
  warnungen.some((w) => istGlatt(w) && w.von <= zeit && zeit < w.bis);

/** Übersetzt die internationalen Wettercodes (WMO) in Text. */
export function codeText(code: number): string {
  const texte: [number, string, string][] = [
    [0, "Klar", "Clear"], [1, "Meist klar", "Mostly clear"], [2, "Wolkig", "Partly cloudy"], [3, "Bedeckt", "Overcast"], [45, "Nebel", "Fog"], [48, "Nebel mit Raureif", "Freezing fog"],
    [51, "Leichter Nieselregen", "Light drizzle"], [53, "Nieselregen", "Drizzle"], [55, "Starker Nieselregen", "Heavy drizzle"],
    [56, "Gefrierender Nieselregen", "Freezing drizzle"], [57, "Gefrierender Nieselregen", "Freezing drizzle"],
    [61, "Leichter Regen", "Light rain"], [63, "Regen", "Rain"], [65, "Starker Regen", "Heavy rain"], [66, "Gefrierender Regen", "Freezing rain"], [67, "Gefrierender Regen", "Freezing rain"],
    [71, "Leichter Schneefall", "Light snow"], [73, "Schneefall", "Snow"], [75, "Starker Schneefall", "Heavy snow"], [77, "Schneegriesel", "Snow grains"],
    [80, "Leichte Schauer", "Light showers"], [81, "Schauer", "Showers"], [82, "Heftige Schauer", "Violent showers"], [85, "Schneeschauer", "Snow showers"], [86, "Starke Schneeschauer", "Heavy snow showers"],
    [95, "Gewitter", "Thunderstorm"], [96, "Gewitter mit Hagel", "Thunderstorm with hail"], [99, "Gewitter mit Hagel", "Thunderstorm with hail"],
  ];
  const [, deutsch, englisch] = texte.find(([nummer]) => nummer === code) ?? [0, "Unbekannt", "Unknown"];
  return t(deutsch, englisch);
}

/** Wettercode als Symbol. Nachts steht der Mond statt der Sonne. */
export function symbol(code: number | null, nacht: boolean): string {
  if (code === null) return "–";
  if (code <= 1) return nacht ? "🌙" : code === 0 ? "☀️" : "🌤️";
  if (code === 2) return nacht ? "☁️" : "⛅";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌁"; // Das eigentliche Nebelsymbol ist unter Windows nur ein graues Quadrat.
  if (code >= 95) return "⛈️";
  if (schneit(code)) return "🌨️";
  return !nacht && (code === 51 || code === 80) ? "🌦️" : "🌧️";
}

export const schneit = (code: number) => (code >= 71 && code <= 77) || code === 85 || code === 86;
export const regnet = (code: number) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;

/** Welche Lage zu einer Stunde der Vorhersage gehört. Gefährliches geht vor. */
export function lageVon(ort: Pick<Ortswetter, "werte" | "warnungen">, zeit: number, zeile: number): Lage {
  const code = ort.werte.code[zeile] ?? 0;
  const gefriert = code === 56 || code === 57 || code === 66 || code === 67;
  if (gefriert || warntVorGlaette(ort.warnungen, zeit)) return "eis";
  if (code >= 95) return "gewitter";
  // Ab 3 cm liegt genug Schnee, dass die Landschaft weiß ist.
  if (schneit(code) || (ort.werte.schneehoehe[zeile] ?? 0) >= 0.03) return "schnee";
  if (regnet(code)) return "regen";
  if (code === 45 || code === 48) return "nebel";
  return code === 3 ? "bedeckt" : code === 2 ? "wolkig" : "klar";
}
