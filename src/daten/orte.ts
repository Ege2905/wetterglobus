import type { Ort } from "./quellen.ts";

/** Ein Ort mit seinem Land, wie es in `laender.json` heißt, und seiner Zeitzone. */
export type Wetterort = Ort & { land: string; zone: string };

/** Deutschland: große Städte, dazu Küste und Alpen, weil dort das Wetter oft anders ist. */
const deutscheOrte: Ort[] = [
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

/** Große Städte der Welt. Zu jeder gehört ein Wahrzeichen in `szene/wahrzeichen`. */
const weltstaedte: Wetterort[] = [
  { name: "London", breite: 51.51, laenge: -0.13, land: "Vereinigtes Königreich", zone: "Europe/London" },
  { name: "Paris", breite: 48.86, laenge: 2.35, land: "Frankreich", zone: "Europe/Paris" },
  { name: "Rom", breite: 41.9, laenge: 12.5, land: "Italien", zone: "Europe/Rome" },
  { name: "Barcelona", breite: 41.39, laenge: 2.17, land: "Spanien", zone: "Europe/Madrid" },
  { name: "Lissabon", breite: 38.72, laenge: -9.14, land: "Portugal", zone: "Europe/Lisbon" },
  { name: "Amsterdam", breite: 52.37, laenge: 4.9, land: "Niederlande", zone: "Europe/Amsterdam" },
  { name: "Wien", breite: 48.21, laenge: 16.37, land: "Österreich", zone: "Europe/Vienna" },
  { name: "Zürich", breite: 47.37, laenge: 8.54, land: "Schweiz", zone: "Europe/Zurich" },
  { name: "Prag", breite: 50.08, laenge: 14.44, land: "Tschechien", zone: "Europe/Prague" },
  { name: "Warschau", breite: 52.23, laenge: 21.01, land: "Polen", zone: "Europe/Warsaw" },
  { name: "Kopenhagen", breite: 55.68, laenge: 12.57, land: "Dänemark", zone: "Europe/Copenhagen" },
  { name: "Stockholm", breite: 59.33, laenge: 18.07, land: "Schweden", zone: "Europe/Stockholm" },
  { name: "Athen", breite: 37.98, laenge: 23.73, land: "Griechenland", zone: "Europe/Athens" },
  { name: "Istanbul", breite: 41.01, laenge: 28.98, land: "Türkei", zone: "Europe/Istanbul" },
  { name: "Moskau", breite: 55.76, laenge: 37.62, land: "Russland", zone: "Europe/Moscow" },
  { name: "New York", breite: 40.76, laenge: -73.98, land: "Vereinigte Staaten", zone: "America/New_York" },
  { name: "San Francisco", breite: 37.77, laenge: -122.42, land: "Vereinigte Staaten", zone: "America/Los_Angeles" },
  { name: "Toronto", breite: 43.65, laenge: -79.38, land: "Kanada", zone: "America/Toronto" },
  { name: "Mexiko-Stadt", breite: 19.43, laenge: -99.13, land: "Mexiko", zone: "America/Mexico_City" },
  { name: "Rio de Janeiro", breite: -22.91, laenge: -43.17, land: "Brasilien", zone: "America/Sao_Paulo" },
  { name: "Buenos Aires", breite: -34.6, laenge: -58.38, land: "Argentinien", zone: "America/Argentina/Buenos_Aires" },
  { name: "Kairo", breite: 30.04, laenge: 31.24, land: "Ägypten", zone: "Africa/Cairo" },
  { name: "Nairobi", breite: -1.29, laenge: 36.82, land: "Kenia", zone: "Africa/Nairobi" },
  { name: "Kapstadt", breite: -33.92, laenge: 18.42, land: "Südafrika", zone: "Africa/Johannesburg" },
  { name: "Dubai", breite: 25.2, laenge: 55.27, land: "Vereinigte Arabische Emirate", zone: "Asia/Dubai" },
  { name: "Mumbai", breite: 18.93, laenge: 72.83, land: "Indien", zone: "Asia/Kolkata" },
  { name: "Peking", breite: 39.9, laenge: 116.4, land: "China", zone: "Asia/Shanghai" },
  { name: "Shanghai", breite: 31.23, laenge: 121.47, land: "China", zone: "Asia/Shanghai" },
  { name: "Tokio", breite: 35.68, laenge: 139.69, land: "Japan", zone: "Asia/Tokyo" },
  { name: "Seoul", breite: 37.57, laenge: 126.98, land: "Südkorea", zone: "Asia/Seoul" },
  { name: "Bangkok", breite: 13.75, laenge: 100.5, land: "Thailand", zone: "Asia/Bangkok" },
  { name: "Kuala Lumpur", breite: 3.14, laenge: 101.69, land: "Malaysia", zone: "Asia/Kuala_Lumpur" },
  { name: "Singapur", breite: 1.35, laenge: 103.82, land: "Singapur", zone: "Asia/Singapore" },
  { name: "Sydney", breite: -33.87, laenge: 151.21, land: "Australien", zone: "Australia/Sydney" },
];

export const wetterorte: Wetterort[] = [
  ...deutscheOrte.map((ort) => ({ ...ort, land: "Deutschland", zone: "Europe/Berlin" })),
  ...weltstaedte,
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

export type Ortswetter = Wetterort & { werte: Record<Vorhersagefeld, (number | null)[]>; warnungen: Warnung[] };

/** Inhalt von `vorhersage.json`. `zeit` gilt für alle Orte. */
export type Vorhersage = { geholt: number; zeit: number[]; orte: Ortswetter[] };

/** Inhalt von `welt.json`: für welchen Zeitpunkt die Weltkarte gilt und wann das Modell gestartet ist. */
export type Weltstand = { zeit: number; lauf: number };

/** So sind die Werte in den Farben der Weltkarten versteckt. Skript und Globus benutzen dieselben Grenzen. */
export const weltgrenzen = { temperatur: [-60, 60], wind: 45, niederschlag: 12 } as const;
