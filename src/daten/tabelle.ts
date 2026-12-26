import { pflichtspalten, spalten, type Spalte } from "./quellen.ts";

/** Fehlt ein Wert, steht dort `null`. Nie 0, denn 0 ist eine echte Messung. */
export type Wert = number | null;

/** Zeilen sind Stunden oder Tage. `zeit` ist jeweils der Beginn. */
export type Tabelle = { zeit: number[]; werte: Record<Spalte, Wert[]> };

export function neueTabelle(zeit: number[], fuelle: (spalte: Spalte, zeile: number) => Wert): Tabelle {
  const werte = Object.fromEntries(
    spalten.map((spalte) => [spalte, zeit.map((_, zeile) => fuelle(spalte, zeile))]),
  ) as Tabelle["werte"];
  return { zeit, werte };
}

export function verbinde(tabellen: Tabelle[]): Tabelle {
  const werte = Object.fromEntries(
    spalten.map((spalte) => [spalte, tabellen.flatMap((t) => t.werte[spalte])]),
  ) as Tabelle["werte"];
  return { zeit: tabellen.flatMap((t) => t.zeit), werte };
}

/** Zeilen mit von <= zeit < bis. */
export function schneide(tabelle: Tabelle, von: number, bis: number): Tabelle {
  const anfang = tabelle.zeit.findIndex((z) => z >= von);
  if (anfang < 0) return neueTabelle([], () => null);
  const ende = tabelle.zeit.findIndex((z) => z >= bis);
  const teil = <T>(liste: T[]) => liste.slice(anfang, ende < 0 ? undefined : ende);
  const werte = Object.fromEntries(
    spalten.map((spalte) => [spalte, teil(tabelle.werte[spalte])]),
  ) as Tabelle["werte"];
  return { zeit: teil(tabelle.zeit), werte };
}

export function istVollstaendig(tabelle: Tabelle, zeile: number): boolean {
  return pflichtspalten.every((spalte) => tabelle.werte[spalte][zeile] !== null);
}
