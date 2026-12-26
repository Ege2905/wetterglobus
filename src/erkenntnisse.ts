import type { Erkenntnisse } from "./daten/auswertung.ts";
import { eine, prozent, tagMitJahr } from "./format.ts";
import { html } from "./svg.ts";

/** Schreibt die drei Erkenntnisse. Alle Zahlen kommen aus den Daten, nur die Sätze stehen fest. */
export function zeigeErkenntnisse(liste: HTMLElement, e: Erkenntnisse, springe: (zeit: number) => void) {
  const punkt = (titel: string, text: string, zeit?: number, tagname = "") => {
    const eintrag = html("li", {}, html("h3", {}, titel), html("p", {}, text));
    if (zeit !== undefined) {
      const knopf = html("button", { type: "button", class: "textknopf" }, `${tagname} ansehen: ${tagMitJahr(zeit)}`);
      knopf.addEventListener("click", () => springe(zeit));
      eintrag.append(knopf);
    }
    return eintrag;
  };
  const spanne = ([klein, gross]: [number, number]) => `${eine(klein)} und ${eine(gross)} GW`;

  liste.replaceChildren(
    punkt(
      `Kohle und Gas: ${prozent(e.wind.windstill)} bei Flaute, ${prozent(e.wind.windig)} bei viel Wind`,
      `Verglichen sind die ${e.wind.tage} windstillsten und die ${e.wind.tage} windigsten Tage. Der Anteil bezieht sich auf den erzeugten Strom.`,
      e.wind.windigsterTag,
      "Windigsten Tag",
    ),
    punkt(
      "Übers Jahr ergänzen sich Wind und Sonne",
      `Im Monatsmittel schwankt die Sonne zwischen ${spanne(e.jahr.sonne)}, der Wind zwischen ${spanne(e.jahr.wind)}. Zusammen liegen sie immer zwischen ${spanne(e.jahr.zusammen)}, weil der Wind im Winter stärker ist.`,
    ),
    punkt(
      `Am schwächsten Tag kamen nur ${prozent(e.flaute.anteil)} aus Wind und Sonne`,
      `Kohle und Gas lieferten an diesem Tag ${prozent(e.flaute.kohleUndGas)} des erzeugten Stroms.` +
        (e.flaute.luecke > 0.5 ? ` Trotzdem fehlten im Schnitt ${eine(e.flaute.luecke)} GW, die vor allem aus dem Ausland kamen.` : ""),
      e.flaute.zeit,
      "Schwächsten Tag",
    ),
  );
}
