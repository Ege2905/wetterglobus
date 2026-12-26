import type { Mix } from "./daten/auswertung.ts";
import { gruppen } from "./daten/quellen.ts";
import { STUNDE, tagVon } from "./daten/zeit.ts";
import { eine, ganz, monatKurz, tagKurz, wochentagKurz } from "./format.ts";
import { achse, stuecke, svg } from "./svg.ts";

const LINKS = 34;
const RECHTS = 6;
const WETTERHOEHE = 34;

/** Der Verlauf: oben gestapelt der Strommix, darunter Wind und Sonne auf derselben Zeitachse. */
export class Verlauf {
  private huelle: HTMLElement;
  private beschreibe: (zeile: number) => string;
  private zeiten: number[] = [];
  private mixe: (Mix | null)[] = [];
  private breite = 0;
  private zeiger = svg("line", { class: "zeiger" });
  private aktiv: number | null = null;

  constructor(
    huelle: HTMLElement,
    beschreibe: (zeile: number) => string,
    melde: (zeile: number | null) => void,
  ) {
    this.huelle = huelle;
    this.beschreibe = beschreibe;
    huelle.tabIndex = 0;
    huelle.setAttribute("role", "slider");
    huelle.setAttribute("aria-label", "Zeitpunkt im Verlauf");
    huelle.setAttribute("aria-valuemin", "0");
    new ResizeObserver(() => {
      if (huelle.clientWidth !== this.breite) this.zeichne();
    }).observe(huelle);

    const beiZeiger = (e: PointerEvent) => {
      if (!this.zeiten.length) return;
      const x = e.clientX - huelle.getBoundingClientRect().left - LINKS;
      melde(this.begrenze(Math.floor((x / this.innen) * this.zeiten.length)));
    };
    huelle.addEventListener("pointermove", beiZeiger);
    huelle.addEventListener("pointerdown", beiZeiger);
    huelle.addEventListener("pointerleave", (e) => {
      // Auf dem Handy bleibt die Auswahl stehen, wenn der Finger weg ist.
      if (e.pointerType === "mouse") melde(null);
    });
    huelle.addEventListener("keydown", (e) => {
      const letzte = this.zeiten.length - 1;
      if (letzte < 0) return;
      const jetzt = this.aktiv ?? letzte + 1;
      const ziel: Record<string, number | null> = {
        ArrowLeft: jetzt - 1,
        ArrowDown: jetzt - 1,
        ArrowRight: jetzt + 1,
        ArrowUp: jetzt + 1,
        PageDown: jetzt - 24,
        PageUp: jetzt + 24,
        Home: 0,
        End: letzte,
        Escape: null,
      };
      if (!(e.key in ziel)) return;
      e.preventDefault();
      const neu = ziel[e.key];
      melde(neu === null ? null : this.begrenze(neu));
    });
  }

  private get innen() {
    return this.breite - LINKS - RECHTS;
  }

  private begrenze(zeile: number) {
    return Math.max(0, Math.min(this.zeiten.length - 1, zeile));
  }

  setze(zeiten: number[], mixe: (Mix | null)[]) {
    this.zeiten = zeiten;
    this.mixe = mixe;
    this.huelle.setAttribute("aria-valuemax", String(Math.max(0, zeiten.length - 1)));
    this.zeichne();
  }

  /** Setzt die senkrechte Linie auf eine Zeile, `null` nimmt sie weg. */
  waehle(zeile: number | null) {
    this.aktiv = zeile;
    this.zeiger.style.display = zeile === null ? "none" : "";
    if (zeile !== null) {
      const x = LINKS + ((zeile + 0.5) / this.zeiten.length) * this.innen;
      this.zeiger.setAttribute("x1", String(x));
      this.zeiger.setAttribute("x2", String(x));
    }
    this.huelle.setAttribute("aria-valuenow", String(zeile ?? Math.max(0, this.zeiten.length - 1)));
    this.huelle.setAttribute("aria-valuetext", zeile === null ? "Ganzer Zeitraum" : this.beschreibe(zeile));
  }

  private zeichne() {
    this.breite = this.huelle.clientWidth;
    const { zeiten, mixe, breite } = this;
    if (!zeiten.length || breite === 0) return;

    const mixhoehe = Math.round(Math.max(150, Math.min(300, innerHeight * 0.25)));
    const oben = 26;
    const wind = oben + mixhoehe + 58;
    const sonne = wind + WETTERHOEHE + 36;
    const unten = sonne + WETTERHOEHE;
    const x = (zeile: number) => LINKS + ((zeile + 0.5) / zeiten.length) * this.innen;
    const bild = svg("svg", { width: breite, height: unten + 4, "aria-hidden": "true" });

    const bereich = (
      titel: string,
      start: number,
      hoehe: number,
      marken: number[],
      text: (wert: number) => string,
    ) => {
      bild.append(svg("text", { x: 0, y: start - 12, class: "titel" }, titel));
      const y = (wert: number) => start + hoehe - (wert / marken.at(-1)!) * hoehe;
      for (const marke of marken)
        bild.append(
          svg("line", { x1: LINKS, x2: breite - RECHTS, y1: y(marke), y2: y(marke), class: "gitter" }),
          svg("text", { x: LINKS - 8, y: y(marke) + 4, class: "marke rechts" }, text(marke)),
        );
      return y;
    };

    const vorhanden = mixe.filter((m) => m !== null);
    const luecken = stuecke(mixe);
    const linie = (y: (mix: Mix) => number) =>
      luecken
        .map(([a, b]) => {
          const punkte = [];
          for (let i = a; i <= b; i++) punkte.push(`${x(i).toFixed(1)} ${y(mixe[i]!).toFixed(1)}`);
          return `M${punkte.join("L")}`;
        })
        .join("");

    // ---- Strommix ----
    const hoechster = Math.max(...vorhanden.map((m) => Math.max(m.erzeugt, m.verbraucht)), 0);
    const y = bereich("Stromerzeugung in Gigawatt", oben, mixhoehe, achse(hoechster, 4), ganz);
    const bis = (mix: Mix, anzahl: number) =>
      gruppen.slice(0, anzahl).reduce((summe, { id }) => summe + mix.leistung[id], 0);
    // Trennlinien nur, wenn genug Platz ist. Sonst verdecken sie dünne Schichten.
    const rand = this.innen / zeiten.length > 2.5 ? " rand" : "";
    gruppen.forEach(({ id }, nummer) => {
      const flaeche = luecken
        .map(([a, b]) => {
          const hin: string[] = [];
          const zurueck: string[] = [];
          for (let i = a; i <= b; i++) {
            hin.push(`${x(i).toFixed(1)} ${y(bis(mixe[i]!, nummer + 1)).toFixed(1)}`);
            zurueck.unshift(`${x(i).toFixed(1)} ${y(bis(mixe[i]!, nummer)).toFixed(1)}`);
          }
          return `M${hin.join("L")}L${zurueck.join("L")}Z`;
        })
        .join("");
      bild.append(svg("path", { d: flaeche, class: `flaeche ${id}${rand}` }));
    });
    bild.append(svg("path", { d: linie((m) => y(m.verbraucht)), class: "verbrauch" }));

    // ---- Wetter ----
    const wetter = (titel: string, start: number, klasse: string, stufe: number, lies: (mix: Mix) => number) => {
      const groesster = Math.max(...vorhanden.map(lies), 0);
      const ende = Math.max(stufe, Math.ceil(groesster / stufe) * stufe);
      const yw = bereich(titel, start, WETTERHOEHE, [0, ende], ganz);
      bild.append(svg("path", { d: linie((m) => yw(lies(m))), class: `linie ${klasse}` }));
    };
    wetter("Wind in 100 m Höhe, m/s", wind, "wind", 5, (m) => m.windtempo);
    wetter("Sonnenstrahlung, W/m²", sonne, "sonne", 100, (m) => m.strahlung);

    // ---- Zeitachse ----
    for (const { zeile, text } of this.zeitmarken()) {
      const px = LINKS + (zeile / zeiten.length) * this.innen;
      bild.append(
        svg("line", { x1: px, x2: px, y1: oben + mixhoehe, y2: oben + mixhoehe + 6, class: "gitter" }),
        svg("text", { x: px + 2, y: oben + mixhoehe + 19, class: "marke" }, text),
      );
    }

    this.zeiger.setAttribute("y1", String(oben));
    this.zeiger.setAttribute("y2", String(unten));
    bild.append(this.zeiger);
    this.huelle.replaceChildren(bild);
    this.waehle(this.aktiv !== null && this.aktiv < zeiten.length ? this.aktiv : null);
  }

  /** Tages- oder Monatsanfänge, so dicht, wie die Breite es erlaubt. */
  private zeitmarken(): { zeile: number; text: string }[] {
    const { zeiten } = this;
    const taeglich = zeiten.length > 1 && zeiten[1] - zeiten[0] > STUNDE;
    const name = taeglich ? (z: number) => tagVon(z).slice(0, 7) : tagVon;
    const text = taeglich ? monatKurz : zeiten.length <= 8 * 24 ? wochentagKurz : tagKurz;
    const anfaenge = zeiten.flatMap((zeit, zeile) =>
      zeile === 0 || name(zeit) !== name(zeiten[zeile - 1]) ? [{ zeile, text: text(zeit) }] : [],
    );
    // Ein angebrochener erster Monat bekommt keine Marke, sie stieße an die nächste.
    if (taeglich && !tagVon(zeiten[0]).endsWith("-01")) anfaenge.shift();
    const platz = this.innen / (zeiten.length / (anfaenge.length > 1 ? anfaenge[1].zeile - anfaenge[0].zeile : 1));
    const schritt = Math.max(1, Math.ceil(44 / platz));
    return anfaenge.filter((marke, i) => i % schritt === 0 && (1 - marke.zeile / zeiten.length) * this.innen > 32);
  }
}

export const mixText = (mix: Mix) =>
  `${eine(mix.erzeugt)} Gigawatt erzeugt, davon ${gruppen.map(({ id, name }) => `${name} ${eine(mix.leistung[id])}`).join(", ")}`;
