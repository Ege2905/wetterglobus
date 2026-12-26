import type { Ortswetter, Warnung } from "./orte.ts";

/** Die Wetterlagen, die die Bodenszene zeigen kann. */
export const lagen = [
  { id: "klar", name: "Klar" },
  { id: "wolkig", name: "Wolkig" },
  { id: "bedeckt", name: "Bedeckt" },
  { id: "nebel", name: "Nebel" },
  { id: "regen", name: "Regen" },
  { id: "gewitter", name: "Gewitter" },
  { id: "schnee", name: "Schnee" },
  { id: "eis", name: "Glatteis" },
] as const;
export type Lage = (typeof lagen)[number]["id"];

/** Warnungen vor Glätte in allen Formen, die der Wetterdienst benutzt. Frost allein macht noch kein Eis. */
const GLATT = /GLÄTTE|GLATTEIS|EISREGEN|GEFRIERENDER REGEN/i;
export const istGlatt = (w: Warnung) => GLATT.test(w.ereignis);
export const warntVorGlaette = (warnungen: Warnung[], zeit: number) =>
  warnungen.some((w) => istGlatt(w) && w.von <= zeit && zeit < w.bis);

/** Übersetzt die internationalen Wettercodes (WMO) in Text. */
export function codeText(code: number): string {
  const texte: [number, string][] = [
    [0, "Klar"], [1, "Meist klar"], [2, "Wolkig"], [3, "Bedeckt"], [45, "Nebel"], [48, "Nebel mit Raureif"],
    [51, "Leichter Nieselregen"], [53, "Nieselregen"], [55, "Starker Nieselregen"],
    [56, "Gefrierender Nieselregen"], [57, "Gefrierender Nieselregen"],
    [61, "Leichter Regen"], [63, "Regen"], [65, "Starker Regen"], [66, "Gefrierender Regen"], [67, "Gefrierender Regen"],
    [71, "Leichter Schneefall"], [73, "Schneefall"], [75, "Starker Schneefall"], [77, "Schneegriesel"],
    [80, "Leichte Schauer"], [81, "Schauer"], [82, "Heftige Schauer"], [85, "Schneeschauer"], [86, "Starke Schneeschauer"],
    [95, "Gewitter"], [96, "Gewitter mit Hagel"], [99, "Gewitter mit Hagel"],
  ];
  return texte.find(([nummer]) => nummer === code)?.[1] ?? "Unbekannt";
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
