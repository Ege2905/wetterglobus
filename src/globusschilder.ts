import type { Wetterort } from "./daten/orte.ts";
import { temperaturIn, type Ueberblick } from "./daten/ueberblick.ts";
import { gradText } from "./einheiten.ts";
import { stadtname } from "./namen.ts";
import type { Globus } from "./szene/globus.ts";
import type { Weltkarte } from "./szene/weltkarte.ts";
import { html } from "./svg.ts";

/**
 * Diese Städte bekommen ihr Schild zuerst, wenn es eng wird. Palermo, Ajaccio und Fukuoka stehen dabei,
 * weil es sonst aussähe, als fehlten Sizilien, Korsika und Kyushu.
 */
const zuerst = [
  "Berlin", "London", "Paris", "Rom", "Ajaccio", "Palermo", "Madrid", "Moskau", "Istanbul", "Kairo", "New York", "Mexiko-Stadt", "Bogotá", "Lima", "Santiago de Chile",
  "Buenos Aires", "São Paulo", "Lagos", "Nairobi", "Kapstadt", "Riad", "Delhi", "Peking", "Tokio", "Fukuoka", "Singapur", "Sydney", "Auckland",
];

/** Reihenfolge der Schilder: große Namen, dann die Hauptmarke jedes Landes, dann seine zweite Stadt und so weiter. */
export function schildfolge<T extends Wetterort>(orte: T[]): T[] {
  const imLand = new Map<string, number>();
  const rang = orte.map((ort) => {
    const platz = zuerst.indexOf(ort.name);
    // Deutsche Städte stehen alphabetisch in der Liste. Sie sollen den Nachbarländern nicht den Platz nehmen.
    const nummer = (imLand.get(ort.land) ?? 0) + (ort.land === "Deutschland" ? 0.5 : 0);
    imLand.set(ort.land, (imLand.get(ort.land) ?? 0) + 1);
    return { ort, rang: platz >= 0 ? platz - zuerst.length : nummer };
  });
  return rang.sort((a, b) => a.rang - b.rang).map(({ ort }) => ort);
}

type Kasten = [links: number, oben: number, rechts: number, unten: number];
type Schild = { laenge: number; breite: number; ort: Wetterort | null; element: HTMLElement; b: number; h: number; sichtbar: boolean };

/** Überschneiden sich zwei Kästen? */
export const stoesst = (a: Kasten, b: Kasten) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** Alle so viele Grad steht eine Zahl. Nah dran liegen sie enger. */
export const rasterweite = (abstand: number) => (abstand > 3.4 ? 12 : abstand > 2.3 ? 8 : abstand > 1.7 ? 5 : abstand > 1.35 ? 3 : 2);

/**
 * Schrift auf dem Globus: Städte mit Temperatur und, wenn gewünscht, Gradzahlen über den Ländern.
 * Die Schilder sind normales HTML über dem Bild, deshalb bleibt die Schrift scharf.
 */
export class Globusschilder {
  zahlen = false;
  private huelle: HTMLElement;
  private globus: Globus;
  private karte: Weltkarte;
  private staedte: Schild[];
  private raster: Schild[] = [];
  private weite = 0;
  private landpunkte = new Map<string, boolean>();
  private stand = "";

  constructor(huelle: HTMLElement, globus: Globus, karte: Weltkarte, orte: Wetterort[], ueberblick: Ueberblick | null) {
    this.huelle = huelle;
    this.globus = globus;
    this.karte = karte;
    this.staedte = schildfolge(orte).map((ort) => {
      const grad = html("b", {});
      return this.neu(ort.laenge, ort.breite, ort, html("span", { class: "stadt" }, html("i", {}), html("bdi", {}, stadtname(ort.name)), " ", grad));
    });
    this.setzeTemperaturen(ueberblick);
  }

  /**
   * Schreibt an jede Stadt die Temperatur aus ihrer eigenen Vorhersage, dann steht unten dieselbe Zahl.
   * Die Weltkarte ist dafür zu grob: Ihre Werte sind Mittel über viele Kilometer, mit Bergen und Meer.
   */
  setzeTemperaturen(ueberblick: Ueberblick | null) {
    const jetzt = Date.now() / 1000;
    for (const { ort, element, laenge, breite } of this.staedte) {
      const genau = ueberblick && temperaturIn(ueberblick, ort!.name, jetzt);
      element.querySelector("b")!.textContent = genau === null ? this.grad(laenge, breite) : gradText(genau);
    }
    this.messe(this.staedte);
    this.ordneNeu();
  }

  private grad = (laenge: number, breite: number) => gradText(this.karte.wetterBei(laenge, breite).temperatur);

  private neu(laenge: number, breite: number, ort: Wetterort | null, element: HTMLElement): Schild {
    element.style.visibility = "hidden";
    this.huelle.append(element);
    return { laenge, breite, ort, element, b: 0, h: 0, sichtbar: false };
  }

  private messe(schilder: Schild[]) {
    for (const s of schilder) [s.b, s.h] = [s.element.offsetWidth, s.element.offsetHeight];
  }

  /** Legt die Zahlen neu aus, wenn man näher heran oder weiter weg ist. */
  private lege(weite: number) {
    this.weite = weite;
    for (const { element } of this.raster) element.remove();
    this.raster = [];
    const { zl, zb } = this.globus.mitte;
    // Nur der sichtbare Teil, sonst wären es nah dran Tausende.
    const reichweite = weite <= 3 ? 40 : 90;
    for (let breite = -72; breite <= 78; breite += weite) {
      if (Math.abs(breite - zb) > reichweite) continue;
      const schritt = weite / Math.max(0.25, Math.cos((breite * Math.PI) / 180));
      for (let laenge = -180; laenge < 180; laenge += schritt) {
        if (reichweite < 90 && Math.abs(((laenge - zl + 540) % 360) - 180) > reichweite * 1.6) continue;
        const schluessel = `${laenge.toFixed(1)}|${breite}`;
        let land = this.landpunkte.get(schluessel);
        if (land === undefined) this.landpunkte.set(schluessel, (land = this.karte.istLand(laenge, breite)));
        if (land) this.raster.push(this.neu(laenge, breite, null, html("span", { class: "gradzahl" }, this.grad(laenge, breite))));
      }
    }
    this.messe(this.raster);
  }

  /** Setzt alle Schilder an ihren Platz. Wo zwei sich überdecken würden, gewinnt das wichtigere. */
  zeichne() {
    const { globus } = this;
    const { zl, zb } = globus.mitte;
    const stand = [zl.toFixed(2), zb.toFixed(2), globus.abstand.toFixed(3), innerWidth, innerHeight, this.zahlen].join();
    if (stand === this.stand) return;
    this.stand = stand;
    if (this.zahlen) {
      const weite = rasterweite(globus.abstand);
      const verschoben = weite <= 3 && this.legemitte && Math.hypot(zl - this.legemitte[0], zb - this.legemitte[1]) > 12;
      if (weite !== this.weite || verschoben) {
        this.legemitte = [zl, zb];
        this.lege(weite);
      }
    }
    // Auf iPhones ragt das Bild über den Bildschirm hinaus. Gerechnet wird ab der Ecke des Bildes.
    const bild = this.huelle.getBoundingClientRect();
    const belegt: Kasten[] = [...document.querySelectorAll("#globusansicht .ort > *, #legende, #schichten, #ebenen, #suchfeld, #lupe, #standort, #burger, #logo")]
      .filter((e) => getComputedStyle(e).visibility === "visible") // Ein zugeklapptes Fach verdeckt nichts.
      .map((e) => {
        const r = e.getBoundingClientRect();
        return [r.left, r.top - bild.top, r.right, r.bottom - bild.top];
      });
    for (const s of [...this.staedte, ...this.raster]) {
      const p = s.ort || this.zahlen ? globus.zeigeAuf(s.laenge, s.breite) : null;
      let da = false;
      if (p) {
        const [x, y] = [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * bild.height];
        // Bei Städten sitzt der Punkt links auf dem Ort, Zahlen stehen mittig.
        // Ist rechts davon kein Platz, darf der Name einer Stadt auch links vom Punkt stehen.
        const oben = y - s.h / 2;
        for (const links of s.ort ? [x - 4, x + 4 - s.b] : [x - s.b / 2]) {
          const kasten: Kasten = [links - 3, oben - 1, links + s.b + 3, oben + s.h + 1];
          da = kasten[0] > 0 && kasten[2] < innerWidth && !belegt.some((k) => stoesst(k, kasten));
          if (!da) continue;
          belegt.push(kasten);
          s.element.style.transform = `translate(${links.toFixed(1)}px,${oben.toFixed(1)}px)`;
          s.element.classList.toggle("links", links < x - 4);
          break;
        }
      }
      if (da !== s.sichtbar) {
        s.sichtbar = da;
        s.element.style.visibility = da ? "visible" : "hidden";
      }
    }
  }

  /** Beim nächsten Bild alle Schilder neu verteilen, auch wenn sich der Globus nicht bewegt. */
  ordneNeu() {
    this.stand = "";
  }

  private legemitte: [number, number] | null = null;

  /** Die Stadt, deren Schild an dieser Stelle steht. */
  stadtBei(x: number, y: number): Wetterort | null {
    for (const { ort, element, sichtbar } of this.staedte) {
      if (!sichtbar) continue;
      const r = element.getBoundingClientRect();
      if (x > r.left - 8 && x < r.right + 6 && y > r.top - 8 && y < r.bottom + 8) return ort;
    }
    return null;
  }
}
