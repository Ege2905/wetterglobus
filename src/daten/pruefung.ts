import type { Karte } from "./grib.ts";
import type { Vorhersagefeld, Warnung } from "./orte.ts";
import { STUNDE } from "./zeit.ts";

/**
 * Prüft fremde Daten, bevor sie auf die Seite kommen. Die Grenzen sind großzügig: Sie sollen kein
 * extremes Wetter aussortieren, sondern Unsinn von einem kaputten oder gekaperten Dienst.
 */
type Bereich = readonly [kleinster: number, groesster: number];

const felder: Record<Vorhersagefeld, Bereich> = {
  temperatur: [-100, 70],
  gefuehlt: [-130, 100],
  code: [0, 99],
  chance: [0, 100],
  niederschlag: [0, 500],
  schneehoehe: [0, 100],
  uv: [0, 30],
  wolken: [0, 100],
  wind: [0, 150],
  richtung: [0, 360],
};

/** Fehlende Werte sind erlaubt, alles andere muss eine Zahl im Bereich sein. */
export function pruefeWerte(feld: Vorhersagefeld, werte: unknown[], ort: string): (number | null)[] {
  const [kleinster, groesster] = felder[feld];
  for (const wert of werte)
    if (wert !== null && !(typeof wert === "number" && wert >= kleinster && wert <= groesster))
      throw new Error(`Unmöglicher Wert für ${feld} in ${ort}: ${String(wert).slice(0, 40)}`);
  return werte as (number | null)[];
}

const text = (wert: unknown, laenge: number) => (typeof wert === "string" ? wert.slice(0, laenge) : "");
const sekunden = (wert: unknown) => {
  const zeit = typeof wert === "string" ? Date.parse(wert) / 1000 : NaN;
  return Number.isFinite(zeit) ? zeit : null;
};

/** Bringt die Warnungen von Bright Sky in unsere Form. Übernommen wird nur, was die Seite braucht, und nichts Endloses. */
export function leseWarnungen(antwort: unknown, jetzt: number): Warnung[] {
  const alarme = (antwort as { alerts?: unknown } | null)?.alerts;
  if (!Array.isArray(alarme)) throw new Error("Bright Sky hat ein unbekanntes Format geliefert");
  const englisch = (titel: string, inhalt: string) => (titel && inhalt ? { englisch: { titel, text: inhalt } } : {});
  return (alarme as Record<string, unknown>[]).slice(0, 50).map((a) => ({
    titel: text(a.headline_de, 300),
    text: text(a.description_de, 10_000),
    ...englisch(text(a.headline_en, 300), text(a.description_en, 10_000)),
    ereignis: text(a.event_de, 200),
    code: typeof a.event_code === "number" ? a.event_code : 0,
    von: sekunden(a.onset) ?? sekunden(a.effective) ?? jetzt,
    bis: sekunden(a.expires) ?? jetzt + 24 * STUNDE,
  }));
}

/** Wertebereiche der Weltkarten in den Einheiten des Modells GFS. */
const karten: Record<string, Bereich> = {
  "TCDC:entire atmosphere": [0, 100],
  "PRATE:surface": [0, 0.3],
  "TMP:2 m above ground": [150, 350],
  "UGRD:10 m above ground": [-150, 150],
  "VGRD:10 m above ground": [-150, 150],
  "SNOD:surface": [0, 100],
  "ICEC:surface": [0, 1],
};
/** Schnee und Meereis fehlen dort, wo es sie nicht geben kann. */
const mitLuecken = new Set(["SNOD:surface", "ICEC:surface"]);

export function pruefeKarte(name: string, { breite, hoehe, werte }: Karte): void {
  if (breite !== 720 || hoehe !== 361 || werte.length !== breite * hoehe) throw new Error(`GFS: ${name} hat eine falsche Größe`);
  const [kleinster, groesster] = karten[name];
  const spielraum = (groesster - kleinster) / 1000; // Beim Packen wird gerundet.
  let [min, max] = [Infinity, -Infinity];
  for (const wert of werte) {
    if (Number.isNaN(wert) && mitLuecken.has(name)) continue;
    if (!(wert >= kleinster - spielraum && wert <= groesster + spielraum)) throw new Error(`GFS: Unmöglicher Wert in ${name}: ${wert}`);
    if (wert < min) min = wert;
    if (wert > max) max = wert;
  }
  if (!(max > min)) throw new Error(`GFS: ${name} ist überall gleich`);
}
