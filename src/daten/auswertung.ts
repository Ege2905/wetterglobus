import { mittel } from "./aufbereiten.ts";
import { gruppen, himmelsspalten, type Gruppe, type Himmelsspalte, type Spalte } from "./quellen.ts";
import { istVollstaendig, type Tabelle } from "./tabelle.ts";
import { monatVon, STUNDE, tageImMonat } from "./zeit.ts";

/** Leistung in Gigawatt. */
export type Mix = {
  leistung: Record<Gruppe, number>;
  erzeugt: number;
  verbraucht: number;
  windtempo: number;
  strahlung: number;
  /** Nur für das Bild im Hintergrund. Fehlende Werte zählen dort als 0. */
  himmel: Record<Himmelsspalte, number>;
};

/** Der Strommix einer Zeile, oder `null`, wenn ein Wert fehlt. */
export function mixVon(tabelle: Tabelle, zeile: number): Mix | null {
  if (!istVollstaendig(tabelle, zeile)) return null;
  const wert = (spalte: Spalte) => tabelle.werte[spalte][zeile] as number;
  const leistung = Object.fromEntries(
    gruppen.map(({ id, aus }) => [id, aus.reduce((summe, spalte) => summe + wert(spalte), 0) / 1000]),
  ) as Mix["leistung"];
  return {
    leistung,
    erzeugt: gruppen.reduce((summe, { id }) => summe + leistung[id], 0),
    verbraucht: wert("verbrauch") / 1000,
    windtempo: wert("windtempo"),
    strahlung: wert("strahlung"),
    himmel: Object.fromEntries(himmelsspalten.map((s) => [s, tabelle.werte[s][zeile] ?? 0])) as Mix["himmel"],
  };
}

/** Durchschnitt mehrerer Zeilen. Unvollständige Zeilen zählen nicht mit. */
export function durchschnitt(alle: (Mix | null)[]): Mix | null {
  const mixe = alle.filter((m) => m !== null);
  if (mixe.length === 0) return null;
  const von = (lies: (mix: Mix) => number) => mittel(mixe.map(lies));
  return {
    leistung: Object.fromEntries(gruppen.map(({ id }) => [id, von((m) => m.leistung[id])])) as Mix["leistung"],
    erzeugt: von((m) => m.erzeugt),
    verbraucht: von((m) => m.verbraucht),
    windtempo: von((m) => m.windtempo),
    strahlung: von((m) => m.strahlung),
    himmel: Object.fromEntries(himmelsspalten.map((s) => [s, von((m) => m.himmel[s])])) as Mix["himmel"],
  };
}

/** Anteil an der Erzeugung, von 0 bis 1. */
export function anteil(mix: Mix, ...ids: Gruppe[]): number {
  return ids.reduce((summe, id) => summe + mix.leistung[id], 0) / mix.erzeugt;
}

export type Punkt = { x: number; y: number; zeile: number };

/**
 * Korrelation nach Pearson: 1 heißt, die Punkte liegen auf einer steigenden Geraden, 0 heißt kein
 * gerader Zusammenhang. Ohne Unterschiede in den Werten gibt es kein Ergebnis.
 */
export function korrelation(punkte: Punkt[]): number | null {
  if (punkte.length < 2) return null;
  const mx = mittel(punkte.map((p) => p.x));
  const my = mittel(punkte.map((p) => p.y));
  let xy = 0;
  let xx = 0;
  let yy = 0;
  for (const { x, y } of punkte) {
    xy += (x - mx) * (y - my);
    xx += (x - mx) ** 2;
    yy += (y - my) ** 2;
  }
  return xx === 0 || yy === 0 ? null : xy / Math.sqrt(xx * yy);
}

/** Teilt die x-Achse in gleich breite Stufen und mittelt je Stufe. Stufen mit wenigen Punkten fehlen. */
export function mittelJeStufe(punkte: Punkt[], breite: number, mindestens = 3): { x: number; y: number }[] {
  const stufen = new Map<number, Punkt[]>();
  for (const punkt of punkte) {
    const stufe = Math.floor(punkt.x / breite);
    const liste = stufen.get(stufe);
    if (liste) liste.push(punkt);
    else stufen.set(stufe, [punkt]);
  }
  return [...stufen.values()]
    .filter((liste) => liste.length >= mindestens)
    .map((liste) => ({ x: mittel(liste.map((p) => p.x)), y: mittel(liste.map((p) => p.y)) }))
    .sort((a, b) => a.x - b.x);
}

export type Erkenntnisse = {
  /** Anteil von Kohle und Gas am windigsten und am windstillsten Zehntel der Tage. */
  wind: { windig: number; windstill: number; tage: number; windigsterTag: number };
  /** Monatsmittel in Gigawatt, jeweils der schwächste und der stärkste Monat. */
  jahr: { sonne: [number, number]; wind: [number, number]; zusammen: [number, number]; monate: number };
  /** Der Tag mit dem kleinsten Anteil von Wind und Sonne. */
  flaute: { zeit: number; anteil: number; kohleUndGas: number; luecke: number };
};

export function erkenntnisse(tage: Tabelle): Erkenntnisse | null {
  const liste = tage.zeit
    .map((zeit, zeile) => ({ zeit, mix: mixVon(tage, zeile) }))
    .filter((t): t is { zeit: number; mix: Mix } => t.mix !== null);

  // Nur volle Monate, sonst verzerrt ein halber Monat den Vergleich.
  const monate = new Map<string, Mix[]>();
  for (const { zeit, mix } of liste) {
    // 12 Stunden dazu, weil der deutsche Tag schon vor Mitternacht UTC beginnt.
    const monat = monatVon(zeit + 12 * STUNDE);
    monate.set(monat, [...(monate.get(monat) ?? []), mix]);
  }
  const volle = [...monate]
    .filter(([monat, mixe]) => mixe.length === tageImMonat(monat))
    .map(([, mixe]) => durchschnitt(mixe)!);
  if (volle.length < 2 || liste.length < 60) return null;

  const spanne = (lies: (mix: Mix) => number): [number, number] => {
    const werte = volle.map(lies);
    return [Math.min(...werte), Math.max(...werte)];
  };
  const nachWind = liste.toSorted((a, b) => a.mix.windtempo - b.mix.windtempo);
  const zehntel = Math.floor(liste.length / 10);
  const fossil = (teil: typeof liste) => anteil(durchschnitt(teil.map((t) => t.mix))!, "kohle", "gas");
  const flaute = liste.reduce((a, b) => (anteil(b.mix, "wind", "sonne") < anteil(a.mix, "wind", "sonne") ? b : a));

  return {
    wind: {
      windig: fossil(nachWind.slice(-zehntel)),
      windstill: fossil(nachWind.slice(0, zehntel)),
      tage: zehntel,
      windigsterTag: nachWind.at(-1)!.zeit,
    },
    jahr: {
      sonne: spanne((m) => m.leistung.sonne),
      wind: spanne((m) => m.leistung.wind),
      zusammen: spanne((m) => m.leistung.sonne + m.leistung.wind),
      monate: volle.length,
    },
    flaute: {
      zeit: flaute.zeit,
      anteil: anteil(flaute.mix, "wind", "sonne"),
      kohleUndGas: anteil(flaute.mix, "kohle", "gas"),
      luecke: flaute.mix.verbraucht - flaute.mix.erzeugt,
    },
  };
}
