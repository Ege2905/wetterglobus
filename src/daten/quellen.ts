/** Alle Spalten der Datendateien. Strom in Megawatt, Wind in m/s, Strahlung in W/m². */
export const stromspalten = [
  "windLand",
  "windSee",
  "sonne",
  "biomasse",
  "wasser",
  "sonstigeErneuerbare",
  "braunkohle",
  "steinkohle",
  "gas",
  "sonstigeKonventionelle",
  "pumpspeicher",
  "verbrauch",
] as const;

export type Stromspalte = (typeof stromspalten)[number];

/** Wetter für das Bild im Hintergrund: Bewölkung in %, Niederschlag in mm, Schneefall und Schneehöhe in cm. */
export const himmelsspalten = ["bewoelkung", "niederschlag", "schneefall", "schneehoehe"] as const;
export type Himmelsspalte = (typeof himmelsspalten)[number];

export type Spalte = Stromspalte | "windtempo" | "strahlung" | Himmelsspalte;
/** Ohne diese Spalten zählt eine Stunde nicht. Fehlt nur der Himmel, stimmt der Strommix trotzdem. */
export const pflichtspalten: readonly Spalte[] = [...stromspalten, "windtempo", "strahlung"];
export const spalten: readonly Spalte[] = [...pflichtspalten, ...himmelsspalten];

/** Nummern der Zeitreihen bei SMARD. Kernenergie fehlt, sie ist seit April 2023 abgeschaltet. */
export const smardNummern: Record<Stromspalte, number> = {
  windLand: 4067,
  windSee: 1225,
  sonne: 4068,
  biomasse: 4066,
  wasser: 1226,
  sonstigeErneuerbare: 1228,
  braunkohle: 1223,
  steinkohle: 4069,
  gas: 4071,
  sonstigeKonventionelle: 1227,
  pumpspeicher: 4070,
  verbrauch: 410,
};

export type Ort = { name: string; breite: number; laenge: number };

/** Dort stehen viele Windräder. Zwei der zwölf Orte liegen auf See. */
export const windorte: Ort[] = [
  { name: "Nordfriesland", breite: 54.6, laenge: 8.9 },
  { name: "Dithmarschen", breite: 54.1, laenge: 9.1 },
  { name: "Ostfriesland", breite: 53.5, laenge: 7.4 },
  { name: "Emsland", breite: 52.8, laenge: 7.4 },
  { name: "Cuxhaven", breite: 53.7, laenge: 8.8 },
  { name: "Prignitz", breite: 53.1, laenge: 12.0 },
  { name: "Uckermark", breite: 53.2, laenge: 13.9 },
  { name: "Magdeburger Börde", breite: 52.1, laenge: 11.4 },
  { name: "Paderborn", breite: 51.6, laenge: 8.8 },
  { name: "Hunsrück", breite: 50.0, laenge: 7.4 },
  { name: "Nordsee bei Helgoland", breite: 54.4, laenge: 7.7 },
  { name: "Ostsee bei Rügen", breite: 54.8, laenge: 14.0 },
];

/** Über das Land verteilt, mit mehr Orten im Süden, wo mehr Solaranlagen stehen. */
export const sonnenorte: Ort[] = [
  { name: "Niederbayern", breite: 48.7, laenge: 12.9 },
  { name: "Schwaben", breite: 48.2, laenge: 10.6 },
  { name: "Franken", breite: 49.4, laenge: 10.7 },
  { name: "Württemberg", breite: 48.6, laenge: 9.0 },
  { name: "Pfalz", breite: 49.6, laenge: 8.0 },
  { name: "Münsterland", breite: 51.9, laenge: 7.5 },
  { name: "Niedersachsen", breite: 52.6, laenge: 9.0 },
  { name: "Brandenburg", breite: 52.2, laenge: 13.6 },
  { name: "Sachsen-Anhalt", breite: 51.6, laenge: 12.0 },
  { name: "Schleswig-Holstein", breite: 54.3, laenge: 9.4 },
];

/** Aus 12 Stromspalten werden 6 Gruppen, sonst wird das Diagramm unlesbar. */
export type Gruppe = "wind" | "sonne" | "erneuerbar" | "kohle" | "gas" | "sonstige";

export const gruppen: { id: Gruppe; name: string; aus: Stromspalte[] }[] = [
  { id: "wind", name: "Wind", aus: ["windLand", "windSee"] },
  { id: "sonne", name: "Sonne", aus: ["sonne"] },
  { id: "erneuerbar", name: "Biomasse und Wasser", aus: ["biomasse", "wasser", "sonstigeErneuerbare"] },
  { id: "kohle", name: "Kohle", aus: ["braunkohle", "steinkohle"] },
  { id: "gas", name: "Erdgas", aus: ["gas"] },
  { id: "sonstige", name: "Sonstige", aus: ["sonstigeKonventionelle", "pumpspeicher"] },
];
