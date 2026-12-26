import type { Ort } from "./quellen.ts";

/** Orte auf der Wetterseite. Große Städte, dazu Küste und Alpen, weil dort das Wetter oft anders ist. */
export const wetterorte: Ort[] = [
  { name: "Berlin", breite: 52.52, laenge: 13.4 },
  { name: "Bremen", breite: 53.08, laenge: 8.8 },
  { name: "Dortmund", breite: 51.51, laenge: 7.46 },
  { name: "Dresden", breite: 51.05, laenge: 13.74 },
  { name: "Erfurt", breite: 50.98, laenge: 11.03 },
  { name: "Frankfurt am Main", breite: 50.11, laenge: 8.68 },
  { name: "Freiburg", breite: 47.99, laenge: 7.85 },
  { name: "Garmisch-Partenkirchen", breite: 47.49, laenge: 11.1 },
  { name: "Hamburg", breite: 53.55, laenge: 9.99 },
  { name: "Hannover", breite: 52.37, laenge: 9.73 },
  { name: "Kassel", breite: 51.31, laenge: 9.48 },
  { name: "Köln", breite: 50.94, laenge: 6.96 },
  { name: "Leipzig", breite: 51.34, laenge: 12.37 },
  { name: "Magdeburg", breite: 52.13, laenge: 11.63 },
  { name: "München", breite: 48.14, laenge: 11.58 },
  { name: "Nürnberg", breite: 49.45, laenge: 11.08 },
  { name: "Rostock", breite: 54.09, laenge: 12.13 },
  { name: "Saarbrücken", breite: 49.24, laenge: 6.99 },
  { name: "Stuttgart", breite: 48.78, laenge: 9.18 },
  { name: "Westerland", breite: 54.91, laenge: 8.31 },
];

/** Felder der Vorhersage und wie sie bei Open-Meteo heißen. */
export const vorhersagefelder = {
  temperatur: "temperature_2m",
  gefuehlt: "apparent_temperature",
  code: "weather_code",
  chance: "precipitation_probability",
  niederschlag: "precipitation",
  schneehoehe: "snow_depth",
  uv: "uv_index",
  wolken: "cloud_cover",
  wind: "wind_speed_10m",
  richtung: "wind_direction_10m",
} as const;

export type Vorhersagefeld = keyof typeof vorhersagefelder;

/** Amtliche Warnung des Deutschen Wetterdienstes, im Wortlaut übernommen. */
export type Warnung = { titel: string; text: string; ereignis: string; code: number; von: number; bis: number };

export type Ortswetter = Ort & { werte: Record<Vorhersagefeld, (number | null)[]>; warnungen: Warnung[] };

/** Inhalt von `vorhersage.json`. `zeit` gilt für alle Orte. */
export type Vorhersage = { geholt: number; zeit: number[]; orte: Ortswetter[] };

/** Inhalt von `welt.json`: für welchen Zeitpunkt die Weltkarte gilt und wann das Modell gestartet ist. */
export type Weltstand = { zeit: number; lauf: number };

/** So sind die Werte in den Farben der Weltkarten versteckt. Skript und Globus benutzen dieselben Grenzen. */
export const weltgrenzen = { temperatur: [-60, 60], wind: 45, niederschlag: 12 } as const;
