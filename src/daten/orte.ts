import { weltstaedte } from "./staedte.ts";

export type Ort = { name: string; breite: number; laenge: number };

/** Ein Ort mit seinem Land, wie es in `laender.json` heißt, und seiner Zeitzone. */
export type Wetterort = Ort & { land: string; zone: string };

/** Deutschland: große Städte, dazu Küste und Alpen, weil dort das Wetter oft anders ist. */
const deutscheOrte: Ort[] = [
  { name: "Berlin", breite: 52.52, laenge: 13.4 },
  { name: "Bremen", breite: 53.08, laenge: 8.8 },
  { name: "Dortmund", breite: 51.51, laenge: 7.46 },
  { name: "Dresden", breite: 51.05, laenge: 13.74 },
  { name: "Düsseldorf", breite: 51.23, laenge: 6.78 },
  { name: "Erfurt", breite: 50.98, laenge: 11.03 },
  { name: "Essen", breite: 51.46, laenge: 7.01 },
  { name: "Frankfurt am Main", breite: 50.11, laenge: 8.68 },
  { name: "Freiburg", breite: 47.99, laenge: 7.85 },
  { name: "Garmisch-Partenkirchen", breite: 47.49, laenge: 11.1 },
  { name: "Hamburg", breite: 53.55, laenge: 9.99 },
  { name: "Hannover", breite: 52.37, laenge: 9.73 },
  { name: "Heidelberg", breite: 49.41, laenge: 8.71 },
  { name: "Kassel", breite: 51.31, laenge: 9.48 },
  { name: "Köln", breite: 50.94, laenge: 6.96 },
  { name: "Leipzig", breite: 51.34, laenge: 12.37 },
  { name: "Lübeck", breite: 53.87, laenge: 10.69 },
  { name: "Magdeburg", breite: 52.13, laenge: 11.63 },
  { name: "München", breite: 48.14, laenge: 11.58 },
  { name: "Nürnberg", breite: 49.45, laenge: 11.08 },
  { name: "Potsdam", breite: 52.4, laenge: 13.04 },
  { name: "Rostock", breite: 54.09, laenge: 12.13 },
  { name: "Saarbrücken", breite: 49.24, laenge: 6.99 },
  { name: "Stuttgart", breite: 48.78, laenge: 9.18 },
  { name: "Trier", breite: 49.76, laenge: 6.64 },
  { name: "Ulm", breite: 48.4, laenge: 9.99 },
  { name: "Westerland", breite: 54.91, laenge: 8.31 },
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

/** Amtliche Warnung des Deutschen Wetterdienstes, im Wortlaut übernommen. Die englische Fassung kommt auch von dort, kann aber fehlen. */
export type Warnung = { titel: string; text: string; englisch?: { titel: string; text: string }; ereignis: string; code: number; von: number; bis: number };

/** Inhalt der Datei einer Stadt. `beginn` ist die erste Stunde, danach folgt Stunde auf Stunde. */
export type Vorhersage = { geholt: number; beginn: number; werte: Record<Vorhersagefeld, (number | null)[]>; warnungen: Warnung[] };
/** `warnungenVon` ist der Abruf der Warnungen. Er kann älter sein als die Vorhersage, 0 heißt: keine geladen. */
export type Ortswetter = Ziel & Vorhersage & { warnungenVon: number };

/** Wohin es gehen kann: in eine Stadt oder zum eigenen Standort. Der hat kein eigenes Bild und leiht sich das der nächsten Stadt. */
export type Ziel = Wetterort & { bild?: { name: string; km: number } };

/** Name ohne Sonderzeichen, für Dateien und Links: „São Tomé“ wird „sao-tome“. */
export const kurzname = (name: string) =>
  name.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/ /g, "-");

/** Jede Stadt hat ihre eigene Datei, damit die Seite nur lädt, was sie zeigt. */
export const ortsdatei = (name: string) => `orte/${kurzname(name)}.json`;

/** Für welchen Zeitpunkt eine Weltkarte gilt und wann das Modell gestartet ist. */
export type Weltstand = { zeit: number; lauf: number };
/** Inhalt von `welt.json`: alle Zeitpunkte, für die es Weltkarten gibt. */
export type Weltverzeichnis = { zeiten: number[]; lauf: number };
/** Zu jedem Zeitpunkt gehören zwei Bilder. */
export const weltdatei = (art: "himmel" | "wind", zeit: number) => `welt-${art}-${zeit}.png`;

/** So sind die Werte in den Farben der Weltkarten versteckt. Skript und Globus benutzen dieselben Grenzen. */
export const weltgrenzen = { temperatur: [-60, 60], wind: 45, niederschlag: 12 } as const;
