import { korrelation, mittelJeStufe, type Punkt } from "./daten/auswertung.ts";
import { eine, ganz, zwei } from "./format.ts";
import { achse, html, svg } from "./svg.ts";

const LINKS = 30;
const RECHTS = 10;
const OBEN = 10;
const UNTEN = 40;

type Einstellung = {
  klasse: "wind" | "sonne";
  titel: string;
  xName: string;
  einheit: string;
  yName: string;
  /** Breite einer Stufe für die Durchschnittslinie. */
  stufe: number;
};

/** Jeder Punkt ist eine Stunde oder ein Tag: rechts viel Wetter, oben viel Strom. */
export class Punktwolke {
  private art: Einstellung;
  private punkte: Punkt[] = [];
  private breite = 0;
  private aktiv: number | null = null;
  private stelle: (punkt: Punkt) => [number, number] = () => [0, 0];
  private marke = svg("circle", { r: 6 });
  private feld = html("div", { class: "feld" });
  private satz = html("p", { class: "leise" });

  constructor(
    huelle: HTMLElement,
    art: Einstellung,
    melde: (zeile: number | null) => void,
  ) {
    this.art = art;
    this.marke.setAttribute("class", `gewaehlt ${art.klasse}`);
    huelle.append(html("figcaption", {}, html("h2", {}, art.titel), this.satz), this.feld);
    new ResizeObserver(() => {
      if (this.feld.clientWidth !== this.breite) this.zeichne();
    }).observe(this.feld);

    const beiZeiger = (e: PointerEvent) => {
      const rahmen = this.feld.getBoundingClientRect();
      const mx = e.clientX - rahmen.left;
      const my = e.clientY - rahmen.top;
      let naechster: Punkt | null = null;
      let abstand = 40 ** 2; // Weiter weg zählt nicht mehr als Treffer.
      for (const punkt of this.punkte) {
        const [x, y] = this.stelle(punkt);
        const d = (x - mx) ** 2 + (y - my) ** 2;
        if (d < abstand) [naechster, abstand] = [punkt, d];
      }
      melde(naechster?.zeile ?? null);
    };
    this.feld.addEventListener("pointermove", beiZeiger);
    this.feld.addEventListener("pointerdown", beiZeiger);
    this.feld.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") melde(null);
    });
  }

  setze(punkte: Punkt[]) {
    this.punkte = punkte;
    this.zeichne();
  }

  waehle(zeile: number | null) {
    this.aktiv = zeile;
    const punkt = this.punkte.find((p) => p.zeile === zeile);
    this.marke.style.display = punkt ? "" : "none";
    if (punkt) {
      const [x, y] = this.stelle(punkt);
      this.marke.setAttribute("cx", String(x));
      this.marke.setAttribute("cy", String(y));
      this.satz.textContent = `${eine(punkt.x)} ${this.art.einheit} und ${eine(punkt.y)} GW`;
      return;
    }
    const r = korrelation(this.punkte);
    this.satz.textContent =
      r === null ? "Zu wenige Daten für einen Vergleich" : `Zusammenhang: ${zwei(r)} (0 wäre keiner, 1 ein perfekter)`;
  }

  private zeichne() {
    this.breite = this.feld.clientWidth;
    if (this.breite === 0) return;
    const { punkte, breite, art } = this;
    const hoehe = Math.min(320, Math.max(240, breite * 0.62));
    const xMarken = achse(Math.max(...punkte.map((p) => p.x), 0), 4);
    const yMarken = achse(Math.max(...punkte.map((p) => p.y), 0), 4);
    const px = (x: number) => LINKS + (x / xMarken.at(-1)!) * (breite - LINKS - RECHTS);
    const py = (y: number) => hoehe - UNTEN - (y / yMarken.at(-1)!) * (hoehe - UNTEN - OBEN);
    this.stelle = (p) => [px(p.x), py(p.y)];

    const bild = svg("svg", {
      width: breite,
      height: hoehe,
      role: "img",
      "aria-label": `${art.titel}. ${ganz(punkte.length)} Punkte.`,
    });
    for (const y of yMarken)
      bild.append(
        svg("line", { x1: LINKS, x2: breite - RECHTS, y1: py(y), y2: py(y), class: "gitter" }),
        svg("text", { x: LINKS - 8, y: py(y) + 4, class: "marke rechts" }, ganz(y)),
      );
    for (const x of xMarken) bild.append(svg("text", { x: px(x), y: hoehe - UNTEN + 17, class: "marke mitte" }, ganz(x)));
    bild.append(svg("text", { x: breite - RECHTS, y: hoehe - 5, class: "marke rechts" }, art.xName));

    const wolke = svg("g", { class: `wolke ${art.klasse}` });
    for (const p of punkte) wolke.append(svg("circle", { cx: px(p.x).toFixed(1), cy: py(p.y).toFixed(1), r: 3.5 }));
    const stufen = mittelJeStufe(punkte, art.stufe);
    const d = `M${stufen.map((s) => `${px(s.x).toFixed(1)} ${py(s.y).toFixed(1)}`).join("L")}`;
    bild.append(wolke);
    if (stufen.length > 1) bild.append(svg("path", { d, class: "schnittrand" }), svg("path", { d, class: "schnitt" }));
    bild.append(this.marke);
    this.feld.replaceChildren(html("p", { class: "achsenname" }, art.yName), bild);
    this.waehle(this.aktiv);
  }
}
