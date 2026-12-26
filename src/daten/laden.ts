import { neueTabelle, schneide, verbinde, type Tabelle } from "./tabelle.ts";
import { monateZwischen } from "./zeit.ts";

/** Tageswerte und der Zeitpunkt, zu dem die Daten zuletzt geholt wurden. */
export type Tage = Tabelle & { geholt: number };

const speicher = new Map<string, Promise<Tabelle>>();

async function lade<T>(name: string): Promise<T> {
  // "no-cache" fragt nach, ob es eine neue Fassung gibt, und nutzt sonst die gespeicherte.
  const antwort = await fetch(`./daten/${name}.json`, { cache: "no-cache" });
  if (!antwort.ok) throw new Error(`${name}: Status ${antwort.status}`);
  return (await antwort.json()) as T;
}

export const ladeTage = () => lade<Tage>("tage");

/** Lädt nur die Monate, die der Zeitraum berührt, und jeden nur einmal. */
export async function ladeStunden(von: number, bis: number): Promise<Tabelle> {
  const monate = monateZwischen(von, bis).map((monat) => {
    const bekannt = speicher.get(monat);
    if (bekannt) return bekannt;
    const neu = lade<Tabelle>(monat);
    speicher.set(monat, neu);
    neu.catch(() => speicher.delete(monat)); // Ein Fehler darf den nächsten Versuch nicht blockieren.
    return neu;
  });
  return monate.length ? schneide(verbinde(await Promise.all(monate)), von, bis) : neueTabelle([], () => null);
}
