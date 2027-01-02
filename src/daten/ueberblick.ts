import { sonnenstand } from "../szene/rechnen.ts";
import type { Vorhersage, Wetterort } from "./orte.ts";
import { STUNDE } from "./zeit.ts";

/**
 * Das Wetter aller Städte in einer kleinen Datei. Daraus nimmt der Globus die Gradzahlen an den Städten
 * und was gerade auf der Welt passiert. Für jede Stadt stehen hier nur Wettercode, Temperatur und Wind für einen Tag ab `beginn`.
 */
export type Ueberblick = { beginn: number; staedte: Record<string, { code: Werte; temperatur: Werte; wind: Werte }> };
type Werte = (number | null)[];

/** So viele Stunden stehen darin. Das reicht auch, wenn ein paar Läufe ausfallen. */
const STUNDEN = 24;

export function baueUeberblick(orte: Wetterort[], vorhersagen: Pick<Vorhersage, "beginn" | "werte">[]): Ueberblick {
  const beginn = Math.max(...vorhersagen.map((v) => v.beginn));
  const staedte = vorhersagen.map(({ beginn: ab, werte }, i) => {
    const erste = (beginn - ab) / STUNDE;
    const kurz = (reihe: Werte) => reihe.slice(erste, erste + STUNDEN);
    const ganz = (reihe: Werte) => kurz(reihe).map((wert) => wert && Math.round(wert));
    // Die Temperatur bleibt genau. Zweimal gerundet stünde bei °F manchmal ein Grad mehr oder weniger da als in der Stadt.
    return [orte[i].name, { code: ganz(werte.code), temperatur: kurz(werte.temperatur), wind: ganz(werte.wind) }];
  });
  return { beginn, staedte: Object.fromEntries(staedte) };
}

const stundeIn = ({ beginn }: Ueberblick, zeit: number) => Math.floor((zeit - beginn) / STUNDE);

/** Die Temperatur einer Stadt zu dieser Zeit, derselbe Wert wie in ihrer Vorhersage. */
export const temperaturIn = (ueberblick: Ueberblick, name: string, zeit: number): number | null =>
  ueberblick.staedte[name]?.temperatur[stundeIn(ueberblick, zeit)] ?? null;

export type Ereignisart = "gewitter" | "starkschnee" | "schnee" | "eisregen" | "starkregen" | "sturm" | "nebel" | "aufgang" | "untergang" | "heiss" | "kalt";
export type Ereignis = { art: Ereignisart; ort: Wetterort; temperatur: number };

/** Ab so viel Wind in m/s stürmt es. Das ist Windstärke 8. */
const STURM = 17.2;

/** Was am Wetter besonders ist, oder `null`. Die Nummern sind die Wettercodes der WMO. */
export function besonderes(code: number, wind: number): Ereignisart | null {
  if (code >= 95) return "gewitter";
  if (code === 75 || code === 86) return "starkschnee";
  if ([71, 73, 77, 85].includes(code)) return "schnee";
  if ([56, 57, 66, 67].includes(code)) return "eisregen";
  if (code === 65 || code === 82) return "starkregen";
  if (wind >= STURM) return "sturm";
  return code === 45 || code === 48 ? "nebel" : null;
}

/** Steht die Sonne am Horizont und ist sie zu sehen? Im Osten geht sie auf, im Westen unter. */
function sonnenereignis(ort: Wetterort, code: number, zeit: number): Ereignisart | null {
  const { hoehe, richtung } = sonnenstand(zeit, ort.breite, ort.laenge);
  if (code > 2 || hoehe < -0.8 || hoehe > 4) return null;
  return richtung < 0 ? "aufgang" : "untergang";
}

/**
 * Wählt bis zu drei Ereignisse in drei verschiedenen Städten: besonderes Wetter, die Sonne am Horizont
 * und den heißesten oder kältesten Ort. Jede Stunde kommt etwas anderes an die Reihe.
 */
export function waehleEreignisse(ueberblick: Ueberblick, orte: Wetterort[], zeit: number): Ereignis[] {
  const { staedte } = ueberblick;
  const nummer = stundeIn(ueberblick, zeit);
  const stunde = Math.floor(zeit / STUNDE);
  const lage = orte.flatMap((ort) => {
    const werte = staedte[ort.name];
    const [code, temperatur, wind] = [werte?.code[nummer], werte?.temperatur[nummer], werte?.wind[nummer]];
    return code == null || temperatur == null ? [] : [{ ort, code, temperatur, wind: wind ?? 0 }];
  });
  if (!lage.length) return [];

  const gewaehlt: Ereignis[] = [];
  /** Nimmt eine Art, die gerade vorkommt, und davon eine Stadt. */
  const waehle = (finde: (l: (typeof lage)[number]) => Ereignisart | null) => {
    const treffer = lage.flatMap((l) => {
      const art = finde(l);
      return art && !gewaehlt.some((e) => e.ort === l.ort) ? [{ art, ort: l.ort, temperatur: l.temperatur }] : [];
    });
    const arten = [...new Set(treffer.map((e) => e.art))].sort();
    const staedteDazu = treffer.filter((e) => e.art === arten[stunde % arten.length]);
    if (staedteDazu.length) gewaehlt.push(staedteDazu[stunde % staedteDazu.length]);
  };
  waehle((l) => besonderes(l.code, l.wind));
  waehle((l) => sonnenereignis(l.ort, l.code, zeit));
  // Eine Stadt, die schon in einer anderen Zeile steht, zählt bei der Temperatur nicht mit.
  const temperaturen = lage.filter((l) => !gewaehlt.some((e) => e.ort === l.ort)).map((l) => l.temperatur);
  const [heiss, kalt] = [Math.max(...temperaturen), Math.min(...temperaturen)];
  if (stunde % 2) waehle((l) => (l.temperatur === heiss ? "heiss" : null));
  else waehle((l) => (l.temperatur === kalt ? "kalt" : null));
  return gewaehlt;
}
