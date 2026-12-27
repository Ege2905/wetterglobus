import type { Mix } from "../daten/auswertung.ts";
import { lageVon, regnet, schneit, type Lage } from "../daten/lage.ts";
import type { Ortswetter } from "../daten/orte.ts";
import { strecke, weich } from "./fahrt.ts";

/** Was am Himmel los ist. Alle Werte gehen von 0 bis 1. */
export type Himmel = {
  /** Wie dicht die Wolken sind. Unter 0,3 ist der Himmel frei, ab 0,8 geschlossen. */
  decke: number;
  /** Wie grau und dunkel das Licht wird. */
  grau: number;
  regen: number;
  flocken: number;
  schneedecke: number;
};

/** Wie viel Wolken in Prozent wie aussehen sollen. */
export function wolkenbild(prozent: number): Pick<Himmel, "decke" | "grau"> {
  const p = strecke(prozent, 0, 100);
  return { decke: 0.26 + 0.54 * p, grau: 0.85 * weich(strecke(p, 0.55, 1)) };
}

/**
 * Das echte Wetter einer Stunde oder eines Tages, gemittelt über Deutschland. Ein Mittel aus zehn Orten
 * ist immer kleiner als ein einzelner Schauer, deshalb zählen schon Zehntelmillimeter als Regen.
 */
export function himmelAus(himmel: Mix["himmel"], taeglich: boolean): Himmel {
  const kraeftig = taeglich ? 0.3 : 0.7;
  // 1 Zentimeter Neuschnee entspricht ungefähr 1,4 Millimeter Wasser.
  const schnee = himmel.schneefall * 1.4;
  const regen = Math.max(0, himmel.niederschlag - schnee);
  return {
    ...wolkenbild(himmel.bewoelkung),
    regen: strecke(regen, 0.02, kraeftig) ** 0.7,
    flocken: strecke(schnee, 0.02, kraeftig * 0.6) ** 0.7,
    schneedecke: strecke(himmel.schneehoehe, 0.3, 4),
  };
}

/** Alles, was die Bodenszene braucht. */
export type Szenenwetter = Himmel & {
  nebel: number;
  gewitter: number;
  eis: number;
  nass: number;
  pfuetzen: number;
  berge: number;
  /** 0 bei T-Shirt-Wetter, 1 wenn alle Mäntel und Mützen tragen. */
  kaelte: number;
  /** Windtempo in m/s. */
  wind: number;
};

const ruhig: Szenenwetter = {
  decke: 0.3, grau: 0, regen: 0, flocken: 0, schneedecke: 0, nebel: 0, gewitter: 0, eis: 0, nass: 0, pfuetzen: 0, berge: 0, kaelte: 0, wind: 3,
};

/** So sieht jede Lage aus, wenn man sie im Menü auswählt. */
export const vorlagen: Record<Lage, Szenenwetter> = {
  klar: { ...ruhig, decke: 0.2 },
  wolkig: { ...ruhig, decke: 0.56, wind: 5 },
  bedeckt: { ...ruhig, decke: 0.8, grau: 0.8, wind: 5 },
  nebel: { ...ruhig, decke: 0.7, grau: 0.75, nebel: 0.8, nass: 0.4, wind: 1 },
  regen: { ...ruhig, decke: 0.84, grau: 0.9, regen: 0.8, nebel: 0.14, nass: 1, pfuetzen: 0.9, wind: 7 },
  gewitter: { ...ruhig, decke: 0.92, grau: 0.97, regen: 1, nebel: 0.12, gewitter: 1, nass: 1, pfuetzen: 1, wind: 13 },
  schnee: { ...ruhig, decke: 0.52, grau: 0.35, flocken: 1, schneedecke: 1, berge: 1, kaelte: 1, wind: 2 },
  eis: { ...ruhig, decke: 0.5, grau: 0.15, eis: 1, pfuetzen: 0.62, kaelte: 0.9, wind: 2 },
};

/** Die Lage einer Stunde, mit den echten Werten für Wolken, Wind und Niederschlag. */
export function szeneAus(ort: Pick<Ortswetter, "werte" | "warnungen">, zeit: number, zeile: number): Szenenwetter {
  const wert = (feld: keyof Ortswetter["werte"]) => ort.werte[feld][zeile] ?? 0;
  const lage = lageVon(ort, zeit, zeile);
  const code = wert("code");
  const menge = strecke(wert("niederschlag"), 0, 4) ** 0.6;
  const weiss = strecke(wert("schneehoehe"), 0.005, 0.03);
  // Hat es in den letzten sechs Stunden geregnet, ist der Boden noch nass.
  const zuletzt = ort.werte.niederschlag.slice(Math.max(0, zeile - 5), zeile + 1).reduce<number>((s, mm) => s + (mm ?? 0), 0);
  const nass = strecke(zuletzt, 0, 1.5);
  return {
    ...vorlagen[lage],
    ...wolkenbild(wert("wolken")),
    // Nebel zählt nicht als Wolke, das Licht ist trotzdem grau.
    ...(lage === "nebel" ? { decke: vorlagen.nebel.decke, grau: vorlagen.nebel.grau } : {}),
    wind: wert("wind"),
    kaelte: 1 - strecke(wert("gefuehlt"), 5, 15),
    regen: regnet(code) && lage !== "schnee" ? 0.25 + 0.75 * menge : 0,
    flocken: schneit(code) ? 0.35 + 0.65 * menge : 0,
    schneedecke: lage === "schnee" ? 1 : weiss,
    nass: Math.max(nass, vorlagen[lage].nass * 0.6),
    // Auf Eis braucht man Pfützen, auch wenn es länger trocken war.
    pfuetzen: lage === "eis" ? 0.62 : nass * 0.9,
  };
}
