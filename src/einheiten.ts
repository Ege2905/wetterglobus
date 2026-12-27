import { eine, ganz, zwei } from "./format.ts";
import { gemerkt } from "./gemerkt.ts";
import { t } from "./sprache.ts";

/** Die Daten sind immer in °C, m/s, mm und km. Umgerechnet wird erst hier, kurz vor der Anzeige. */
export type Einheiten = "metrisch" | "us";

/**
 * Die eigene Wahl geht vor. Sonst gibt es °F und mph nur, wenn Sprache und Zeitzone nach USA aussehen:
 * „en-US“ allein reicht nicht, denn so sind viele Browser überall auf der Welt eingestellt.
 */
export function waehleEinheiten(wahl: string | null, browsersprache: string, zone: string): Einheiten {
  if (wahl === "us" || wahl === "metrisch") return wahl;
  return /-US\b/i.test(browsersprache) && /^(America|Pacific)\//.test(zone) ? "us" : "metrisch";
}

export const einheiten: Einheiten =
  typeof document === "undefined" ? "metrisch" : waehleEinheiten(gemerkt("einheiten"), navigator.language, Intl.DateTimeFormat().resolvedOptions().timeZone ?? "");

export function rechner(art: Einheiten) {
  const us = art === "us";
  const grad = (celsius: number) => (us ? celsius * 1.8 + 32 : celsius);
  return {
    grad,
    gradText: (celsius: number) => `${ganz(grad(celsius))}°`,
    /** Mit Buchstabe, wo nicht aus dem Zusammenhang klar ist, was gemeint ist. */
    gradGenau: (celsius: number) => `${ganz(grad(celsius))} °${us ? "F" : "C"}`,
    tempo: (meterProSekunde: number) => (us ? `${ganz(meterProSekunde * 2.23694)} mph` : `${ganz(meterProSekunde * 3.6)} km/h`),
    regen: (mm: number) => (!us ? `${eine(mm)} mm` : mm < 0.127 ? t("unter {0} in", "under {0} in", zwei(0.01)) : `${zwei(mm / 25.4)} in`),
    strecke: (km: number) => (us ? t("{0} Meilen", "{0} miles", ganz(km * 0.621371)) : `${ganz(km)} km`),
  };
}
export const { grad, gradText, gradGenau, tempo, regen, strecke } = rechner(einheiten);
