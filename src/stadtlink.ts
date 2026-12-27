import { kurzname, type Wetterort } from "./daten/orte.ts";
import { sucheStaedte } from "./stadtsuche.ts";

/** So steht eine Stadt in der Adresse: `#los-angeles`. Was hinter `#` steht, schickt der Browser an keinen Server. */
export const stadtlink = (name: string) => `#${kurzname(name)}`;

/** Welche Stadt die Adresse meint. Von Hand Getipptes wie `#tokyo` oder `#München` findet die Suche. */
export function stadtAus<T extends Wetterort>(anhang: string, orte: T[]): T | undefined {
  let text = anhang.replace(/^#/, "");
  try {
    text = decodeURIComponent(text);
  } catch {
    // Ein kaputtes Prozentzeichen: Dann eben wörtlich suchen.
  }
  if (text.length < 2) return undefined;
  return orte.find((o) => kurzname(o.name) === text) ?? sucheStaedte(text.replace(/[-_+]/g, " "), orte)[0];
}
