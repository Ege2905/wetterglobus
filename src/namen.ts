import { sprache, t } from "./sprache.ts";
import type { Gebiet } from "./szene/gebiete.ts";

/** Im Programm heißen Städte und Länder immer deutsch, denn danach sind Dateien und Baupläne benannt. Nur die Anzeige wechselt. */
let englisch: typeof import("./daten/englisch.ts") | null = null;

/** Lädt die englischen Namen, aber nur wer sie braucht. Klappt es nicht, stehen dort die deutschen. */
export async function ladeNamen() {
  if (sprache === "de") return;
  englisch = await import("./daten/englisch.ts").catch((fehler: unknown) => {
    console.warn("Keine englischen Namen.", fehler);
    return null;
  });
}

export const stadtname = (name: string) => englisch?.staedte[name] ?? name;
export const landname = (name: string) => englisch?.laender[name] ?? name;
/** Was im Bild einer Stadt zu sehen ist. */
export const bildtext = (stadt: string, deutsch: string) => englisch?.bilder[stadt] ?? deutsch;

/** Aus „Russland West“ wird „Western Russia“. */
export function gebietsname({ name, land }: Pick<Gebiet, "name" | "land">): string {
  if (name === land) return landname(land);
  const teil = name.slice(land.length + 1);
  const davor = name.startsWith(`${land} `) && { West: "Western", Zentral: "Central", Ost: "Eastern" }[teil];
  return davor ? t(name, `${davor} ${landname(land)}`) : name;
}
