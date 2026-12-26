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
  private messwert = html("p", { class: "messwert" });
  private vorhang = svg("rect", { x: 0, y: 0, height: 0, width: 0 });
  private stufen: { x: number; y: number }[] = [];
  private breitePunkte: (x: number) => number = () => 0;
  private offen = 0;

  constructor(
    huelle: HTMLElement,
    art: Einstellung,
    melde: (zeile: number | null) => void,
  ) {
    this.art = art;
    this.marke.setAttribute("class", `gewaehlt ${art.klasse}`);
    huelle.append(html("figcaption", {}, html("h2", { class: "gross" }, art.titel), this.messwert, this.satz), this.feld);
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

  /**
   * Zieht den Vorhang von links nach rechts auf, 0 ist zu, 1 ist ganz offen.
   * So wächst die Kurve beim Scrollen mit dem Wetter mit.
   */
  enthuelle(anteil: number) {
    if (anteil === this.offen) return;
    this.offen = anteil;
    this.waehle(this.aktiv);
  }

  /** Das Wetter, das die Kurve gerade zeigt: der gewählte Punkt oder die Stelle am Vorhang. */
  get stand(): { x: number; y: number } | null {
    const punkt = this.aktiv === null ? undefined : this.punkte.find((p) => p.zeile === this.aktiv);
    return punkt ?? wertAuf(this.stufen, this.offen);
  }

  /** Größter x-Wert im Diagramm. */
  get groesstes(): number {
    return Math.max(...this.punkte.map((p) => p.x), 1);
  }

  waehle(zeile: number | null) {
    this.aktiv = zeile;
    const punkt = this.punkte.find((p) => p.zeile === zeile);
    const stand = this.stand;
    this.vorhang.setAttribute("width", String(this.offen >= 1 || !stand || punkt ? this.breite : this.breitePunkte(stand.x)));
    this.marke.style.display = stand ? "" : "none";
    if (stand) {
      const [x, y] = this.stelle({ ...stand, zeile: 0 });
      this.marke.setAttribute("cx", x.toFixed(1));
      this.marke.setAttribute("cy", y.toFixed(1));
    }
    const { einheit } = this.art;
    this.messwert.replaceChildren(
      html("strong", {}, stand ? (einheit === "m/s" ? eine : ganz)(stand.x) : "–"), ` ${einheit} `,
      html("strong", {}, stand ? eine(stand.y) : "–"), " GW",
    );
    const r = korrelation(this.punkte);
    this.satz.textContent =
      r === null ? "Zu wenige Daten für einen Vergleich" : `Zusammenhang: ${zwei(r)} (0 wäre keiner, 1 ein perfekter)`;
  }

  private zeichne() {
    this.breite = this.feld.clientWidth;
    if (this.breite === 0) return;
    const { punkte, breite, art } = this;
    const hoehe = Math.round(Math.min(340, Math.max(190, Math.min(breite * 0.62, innerHeight * 0.42))));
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

    this.breitePunkte = px;
    const vorhangname = `vorhang-${art.klasse}`;
    this.vorhang.setAttribute("height", String(hoehe));
    bild.append(svg("clipPath", { id: vorhangname }, this.vorhang));
    const sichtbar = svg("g", { "clip-path": `url(#${vorhangname})` });
    const wolke = svg("g", { class: `wolke ${art.klasse}` });
    for (const p of punkte) wolke.append(svg("circle", { cx: px(p.x).toFixed(1), cy: py(p.y).toFixed(1), r: 3.5 }));
    const stufen = (this.stufen = mittelJeStufe(punkte, art.stufe));
    const d = `M${stufen.map((s) => `${px(s.x).toFixed(1)} ${py(s.y).toFixed(1)}`).join("L")}`;
    sichtbar.append(wolke);
    if (stufen.length > 1) sichtbar.append(svg("path", { d, class: "schnittrand" }), svg("path", { d, class: "schnitt" }));
    bild.append(sichtbar, this.marke);
    this.feld.replaceChildren(html("p", { class: "achsenname" }, art.yName), bild);
    this.waehle(this.aktiv);
  }
}

/** Punkt auf der Durchschnittslinie nach `anteil` des Wegs von links nach rechts. */
export function wertAuf(linie: { x: number; y: number }[], anteil: number): { x: number; y: number } | null {
  if (linie.length === 0) return null;
  const x = linie[0].x + (linie.at(-1)!.x - linie[0].x) * anteil;
  const i = Math.max(1, linie.findIndex((p) => p.x >= x));
  const [a, b] = [linie[i - 1], linie[i] ?? linie[i - 1]];
  const t = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x);
  return { x, y: a.y + (b.y - a.y) * t };
}
