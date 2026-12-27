import { grad } from "./einheiten.ts";
import { ganz } from "./format.ts";
import { t } from "./sprache.ts";
import { stuecke, svg } from "./svg.ts";

const LINKS = 34;
const RECHTS = 6;
/** Dieselbe Bedingung steht in wetter.css bei `.diagrammwahl`. */
const KLEIN = "(max-width: 44rem), (max-height: 47rem)";

type Reihe = { titel: string; klasse: string; werte: (number | null)[]; marken: number[]; text: (wert: number) => string; von: number; bis: number };
export type Vorhersagewerte = Record<"temperatur" | "chance" | "uv", (number | null)[]>;

/** Drei Diagramme auf einer Zeitachse: Temperatur, Niederschlagswahrscheinlichkeit und UV-Index. */
export class Vorhersagebild {
  private huelle: HTMLElement;
  private beschreibe: (zeile: number) => string;
  private zeiten: number[] = [];
  private reihen: Reihe[] = [];
  /** In kleinen Fenstern ist nur ein Diagramm zu sehen, sonst alle drei. */
  private gezeigt: Reihe[] = [];
  private auswahl = 0;
  private breite = 0;
  private hoehe = 0;
  private jetzt = 0;
  private tagname: (zeit: number) => string = String;
  private aktiv = 0;
  private zeittext: (zeit: number) => string = String;
  private zeiger = svg("path", { class: "zeiger" });
  /** Uhrzeit, die oben am Strich mitläuft. */
  private uhr = svg("text", { y: 15, class: "uhr" });
  private uhrfeld = svg("rect", { y: 0, height: 21, class: "uhrfeld" });
  private felder: [number, number][] = [];
  private werttexte: SVGTSpanElement[] = [];

  /** `melde` bekommt die Stunde unter der Maus und ob sie fest gewählt ist. `null` heißt: zurück zur gewählten. */
  constructor(huelle: HTMLElement, beschreibe: (zeile: number) => string, melde: (zeile: number | null, fest: boolean) => void) {
    this.huelle = huelle;
    this.beschreibe = beschreibe;
    huelle.tabIndex = 0;
    huelle.setAttribute("role", "slider");
    huelle.setAttribute("aria-label", t("Stunde der Vorhersage", "Hour of the forecast"));
    huelle.setAttribute("aria-valuemin", "0");
    new ResizeObserver(() => {
      if (huelle.clientWidth !== this.breite || innerHeight !== this.hoehe) this.zeichne();
    }).observe(document.body);

    const stelle = (e: PointerEvent) => {
      const x = e.clientX - huelle.getBoundingClientRect().left - LINKS;
      return this.begrenze(Math.floor((x / this.innen) * this.zeiten.length));
    };
    huelle.addEventListener("pointermove", (e) => melde(stelle(e), e.pointerType !== "mouse"));
    huelle.addEventListener("pointerdown", (e) => melde(stelle(e), true));
    huelle.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") melde(null, false);
    });
    huelle.addEventListener("keydown", (e) => {
      const schritt: Record<string, number> = {
        ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -24, PageUp: 24, Home: -Infinity, End: Infinity,
      };
      const neu = e.key === "Escape" ? this.jetzt : e.key in schritt ? this.aktiv + schritt[e.key] : null;
      if (neu === null) return;
      e.preventDefault();
      melde(this.begrenze(neu), true);
    });
  }

  private get innen() {
    return this.breite - LINKS - RECHTS;
  }

  private begrenze(zeile: number) {
    return Math.max(0, Math.min(this.zeiten.length - 1, zeile));
  }

  setze(zeiten: number[], jetzt: number, { temperatur, chance, uv }: Vorhersagewerte, tagname: (zeit: number) => string, zeittext: (zeit: number) => string) {
    this.zeiten = zeiten;
    this.tagname = tagname;
    this.zeittext = zeittext;
    this.jetzt = jetzt;
    // Bis mindestens 4, damit die Linie ab 3 immer im Bild ist.
    const hoechster = Math.max(4, Math.ceil(uv.reduce<number>((m, w) => Math.max(m, w ?? 0), 0)));
    const waerme = temperatur.map((w) => (w === null ? null : grad(w)));
    const grade = waerme.filter((w) => w !== null);
    // Auf Fünfer gerundet. Der Gefrierpunkt bekommt eine eigene Linie, wenn er nicht zu nah am Rand liegt.
    const frost = grad(0);
    const tief = grade.length ? Math.floor(Math.min(...grade) / 5) * 5 : 0;
    const warm = Math.max(tief + 5, Math.ceil(Math.max(...grade) / 5) * 5);
    const mitFrost = Math.min(frost - tief, warm - frost) > (warm - tief) * 0.25;
    this.reihen = [
      { titel: t("Temperatur", "Temperature"), klasse: "waerme", werte: waerme, marken: mitFrost ? [tief, frost, warm] : [tief, warm], text: (w) => `${ganz(w)}°`, von: tief, bis: warm },
      { titel: t("Niederschlagswahrscheinlichkeit", "Chance of precipitation"), klasse: "wind", werte: chance, marken: [0, 50, 100], text: (w) => `${ganz(w)} %`, von: 0, bis: 100 },
      { titel: t("UV-Index", "UV index"), klasse: "sonne", werte: uv, marken: hoechster > 4 ? [0, 3, hoechster] : [0, 3], text: ganz, von: 0, bis: hoechster },
    ];
    this.huelle.setAttribute("aria-valuemax", String(zeiten.length - 1));
    this.zeichne();
  }

  /** Welches Diagramm in kleinen Fenstern zu sehen ist: 0 Temperatur, 1 Niederschlag, 2 UV-Index. */
  zeigeDiagramm(nummer = this.auswahl) {
    this.auswahl = nummer;
    this.zeichne();
  }

  waehle(zeile: number) {
    this.aktiv = zeile;
    if (!this.zeiten.length) return;
    const x = LINKS + ((zeile + 0.5) / this.zeiten.length) * this.innen;
    // Je Diagramm ein Stück, damit die Linie nicht durch die Überschriften geht.
    this.zeiger.setAttribute("d", this.felder.map(([oben, unten]) => `M${x} ${oben}V${unten}`).join(""));
    this.uhr.textContent = this.zeittext(this.zeiten[zeile]);
    const halb = this.uhr.getComputedTextLength() / 2 + 9;
    const mitte = Math.max(halb, Math.min(this.breite - halb, x));
    this.uhr.setAttribute("x", String(mitte));
    this.uhrfeld.setAttribute("x", String(mitte - halb));
    this.uhrfeld.setAttribute("width", String(2 * halb));
    this.gezeigt.forEach(({ werte, text }, i) => {
      const wert = werte[zeile];
      if (this.werttexte[i]) this.werttexte[i].textContent = wert === null ? t("keine Angabe", "no data") : text(wert);
    });
    this.huelle.setAttribute("aria-valuenow", String(zeile));
    this.huelle.setAttribute("aria-valuetext", this.beschreibe(zeile));
  }

  private zeichne() {
    this.breite = this.huelle.clientWidth;
    this.hoehe = innerHeight;
    const { zeiten, breite } = this;
    if (!zeiten.length || !breite) return;
    const klein = matchMedia(KLEIN).matches;
    this.gezeigt = klein ? [this.reihen[this.auswahl]] : this.reihen;
    const h = Math.round(Math.max(30, Math.min(60, innerHeight * (klein ? 0.085 : 0.056))));
    const [oben, abstand] = [51, 33];
    const alle = this.gezeigt.length * (h + abstand) - abstand;
    const bild = svg("svg", { width: breite, height: oben + alle + 24, "aria-hidden": "true" });
    const x = (zeile: number) => LINKS + ((zeile + 0.5) / zeiten.length) * this.innen;

    this.werttexte = this.gezeigt.map(({ titel, klasse, werte, marken, von, bis }, nummer) => {
      const start = oben + nummer * (h + abstand);
      const y = (wert: number) => start + h - ((wert - von) / (bis - von)) * h;
      const wert = svg("tspan", { class: "wert", dx: 8 });
      // Das unsichtbare Zeichen hält den Wert auch hinter einem arabischen Titel an seinem Platz.
      bild.append(svg("text", { x: 0, y: start - 12, class: "titel" }, `${titel}\u200e`, wert));
      for (const marke of marken)
        bild.append(
          svg("line", { x1: LINKS, x2: breite - RECHTS, y1: y(marke), y2: y(marke), class: "gitter" }),
          svg("text", { x: LINKS - 8, y: y(marke) + 4, class: "rechts" }, ganz(marke)),
        );
      const teile = stuecke(werte).map(([a, b]) => {
        const punkte = [];
        for (let i = a; i <= b; i++) punkte.push(`${x(i).toFixed(1)} ${y(werte[i]!).toFixed(1)}`);
        return { linie: `M${punkte.join("L")}`, flaeche: `M${x(a)} ${y(0)}L${punkte.join("L")}L${x(b)} ${y(0)}Z` };
      });
      // Eine Fläche gibt es nur, wo die 0 unten liegt. Bei Temperaturen wäre sie irreführend.
      if (klasse !== "waerme") bild.append(svg("path", { d: teile.map((s) => s.flaeche).join(""), class: `flaeche zart ${klasse}` }));
      bild.append(
        svg("path", { d: teile.map((s) => s.linie).join(""), class: `linie ${klasse}` }),
      );
      if (klasse === "sonne")
        bild.append(svg("text", { x: breite - RECHTS, y: y(3) - 5, class: "rechts" }, t("Ab 3: Haut schützen", "From 3: protect your skin")));
      return wert;
    });

    const unten = oben + alle;
    const anfaenge = zeiten.flatMap((zeit, i) => (i > 0 && this.tagname(zeit) !== this.tagname(zeiten[i - 1]) ? [i] : []));
    const jeder = this.innen / (zeiten.length / 24) < 58 ? 2 : 1; // Am Handy ist nur für jeden zweiten Tag Platz.
    for (const [nummer, i] of anfaenge.entries()) {
      const px = LINKS + (i / zeiten.length) * this.innen;
      bild.append(svg("line", { x1: px, x2: px, y1: oben, y2: unten + 5, class: "gitter" }));
      if (nummer % jeder === 0 && breite - px > 44) bild.append(svg("text", { x: px + 4, y: unten + 18 }, this.tagname(zeiten[i])));
    }
    this.felder = this.gezeigt.map((_, i) => oben + i * (h + abstand)).map((start) => [start - 4, start + h]);
    bild.append(this.zeiger, this.uhrfeld, this.uhr);
    this.huelle.replaceChildren(bild);
    this.waehle(this.begrenze(this.aktiv));
  }
}
