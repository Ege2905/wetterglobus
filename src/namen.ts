import { sprache, t, woerterbuch } from "./sprache.ts";
import type { Gebiet } from "./szene/gebiete.ts";

/** Im Programm heißen Städte und Länder immer deutsch, denn danach sind Dateien und Baupläne benannt. Nur die Anzeige wechselt. */
let englisch: typeof import("./daten/englisch.ts") | null = null;

/** Lädt die englischen Namen, aber nur wer sie braucht. Andere Sprachen nutzen sie als Ersatz und für die Suche. */
export async function ladeNamen() {
  if (sprache === "de") return;
  englisch = await import("./daten/englisch.ts").catch((fehler: unknown) => {
    console.warn("Keine englischen Namen.", fehler);
    return null;
  });
}

export const stadtname = (name: string) => woerterbuch?.namen.staedte[name] ?? englisch?.staedte[name] ?? name;
export const landname = (name: string) => woerterbuch?.namen.laender[name] ?? englisch?.laender[name] ?? name;
/** Unter diesen Namen findet die Suche eine Stadt oder ein Land immer, egal in welcher Sprache die Seite ist. */
export const auchStadt = (name: string) => `${name} ${englisch?.staedte[name] ?? ""}`;
export const auchLand = (name: string) => `${name} ${englisch?.laender[name] ?? ""}`;
/** Was im Bild einer Stadt zu sehen ist. Das gibt es nur auf Deutsch und Englisch. */
export const hatBildtext = sprache === "de" || sprache === "en";
export const bildtext = (stadt: string, deutsch: string) => englisch?.bilder[stadt] ?? deutsch;

/** Aus „Russland West“ wird „Western Russia“. */
export function gebietsname({ name, land }: Pick<Gebiet, "name" | "land">): string {
  if (name === land) return landname(land);
  const teil = name.slice(land.length + 1);
  if (name.startsWith(`${land} `)) {
    if (teil === "West") return t("{0} West", "Western {0}", landname(land));
    if (teil === "Zentral") return t("{0} Zentral", "Central {0}", landname(land));
    if (teil === "Ost") return t("{0} Ost", "Eastern {0}", landname(land));
  }
  return landname(name);
}
