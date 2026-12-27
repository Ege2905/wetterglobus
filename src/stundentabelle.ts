import { codeText, symbol } from "./daten/lage.ts";
import { gradText } from "./einheiten.ts";
import { t } from "./sprache.ts";
import { html } from "./svg.ts";

export type Stunde = { zeit: number; code: number | null; temperatur: number | null; nacht: boolean; glatt: boolean };
type Texte = { tag: (zeit: number) => string; uhr: (zeit: number) => string };

/** Die Vorhersage als Tabelle: Uhrzeit, Wetter als Symbol und Temperatur. Am Handy liegt sie quer. */
export class Stundentabelle {
  private huelle: HTMLElement;
  private zeilen: HTMLElement[] = [];
  private aktiv = -1;

  constructor(huelle: HTMLElement, waehle: (zeile: number) => void) {
    this.huelle = huelle;
    huelle.addEventListener("wheel", this.rolle, { passive: false });
    huelle.addEventListener("click", (e) => {
      const zeile = (e.target as Element).closest<HTMLElement>("[data-zeile]");
      if (zeile) waehle(Number(zeile.dataset.zeile));
    });
  }

  /** Liegt die Tabelle quer, rollt auch das normale Mausrad sie zur Seite. */
  private rolle = (e: WheelEvent) => {
    if (this.huelle.scrollWidth <= this.huelle.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    this.huelle.scrollLeft += e.deltaY;
  };

  setze(stunden: Stunde[], jetzt: number, { tag, uhr }: Texte) {
    this.zeilen = [];
    this.aktiv = -1;
    const tage: HTMLElement[] = [];
    stunden.forEach(({ zeit, code, temperatur, nacht, glatt }, i) => {
      if (i < jetzt) return;
      if (i === jetzt || tag(zeit) !== tag(stunden[i - 1].zeit))
        tage.push(html("tbody", { role: "rowgroup" }, html("tr", { class: "tag", role: "row" }, html("th", { colspan: 3, scope: "rowgroup", role: "rowheader" }, tag(zeit)))));
      const text = glatt ? t("Glatteis", "Black ice") : codeText(code ?? -1);
      const zeile = html(
        "tr",
        { "data-zeile": i, role: "row" },
        html("th", { scope: "row", role: "rowheader" }, i === jetzt ? t("Jetzt", "Now") : uhr(zeit)),
        html("td", { role: "cell", title: text }, html("span", { role: "img", "aria-label": text }, glatt ? "🧊" : symbol(code, nacht))),
        html("td", { role: "cell" }, temperatur === null ? "–" : gradText(temperatur)),
      );
      this.zeilen[i] = zeile;
      tage.at(-1)!.append(zeile);
    });
    const kopf = html("thead", { class: "unsichtbar", role: "rowgroup" }, html("tr", { role: "row" }, ...[t("Uhrzeit", "Time"), t("Wetter", "Weather"), t("Temperatur", "Temperature")].map((titel) => html("th", { scope: "col", role: "columnheader" }, titel))));
    this.huelle.replaceChildren(html("table", { role: "table", "aria-label": t("Vorhersage je Stunde", "Hourly forecast") }, kopf, ...tage));
    this.huelle.scrollTo(0, 0);
  }

  /** Hebt eine Stunde hervor und holt sie ins Bild. */
  waehle(zeile: number) {
    if (zeile === this.aktiv) return;
    this.zeilen[this.aktiv]?.classList.remove("gewaehlt");
    this.aktiv = zeile;
    const neu = this.zeilen[zeile];
    if (!neu) return;
    neu.classList.add("gewaehlt");
    // Nur die Tabelle selbst rollen, nie die Seite. Steht die Zeile schon im Bild, bleibt alles stehen.
    const [r, h] = [neu.getBoundingClientRect(), this.huelle.getBoundingClientRect()];
    if (r.top < h.top + 40 || r.bottom > h.bottom) this.huelle.scrollTop += r.top - h.top - h.height / 2;
    if (r.left < h.left + 70 || r.right > h.right) this.huelle.scrollLeft += r.left - h.left - h.width / 2;
  }
}
