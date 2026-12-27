import { anteil, type Mix } from "./daten/auswertung.ts";
import { STUNDE } from "./daten/zeit.ts";
import { beiRueckkehr, fliegeZu, kommtAn, willFliegen, zeigeInhalt } from "./flug.ts";
import type { Punktwolke } from "./punktwolke.ts";
import { sonnenhoehe, strecke, weich } from "./szene/fahrt.ts";
import type { Landschaft, Wetterlage } from "./szene/landschaft.ts";
import { himmelAus } from "./szene/wetterlage.ts";

type Auswahl = { mix: Mix; zeit: number; taeglich: boolean };

/** Verbindet das Scrollen mit der Landschaft: Stelle der Fahrt, Einblenden der Tafeln, Wetter im Bild. */
export class Kapitel {
  private teile = [...document.querySelectorAll<HTMLElement>(".kapitel")];
  private tafeln = this.teile.map((teil) => teil.querySelector<HTMLElement>(".tafel")!);
  private schluss = document.querySelector<HTMLElement>(".schluss")!;
  private landschaft: Landschaft | null = null;
  private stelle = 0;
  private gesamt: Mix | null = null;
  private auswahl: Auswahl | null = null;
  private wind: Punktwolke;
  private sonne: Punktwolke;
  private ruhig = matchMedia("(prefers-reduced-motion: reduce)");

  private laufe: (anteil: number) => void;

  /** `laufe` meldet beim Strommix, wie weit gescrollt ist. Damit laufen die Tage durch. */
  constructor(wind: Punktwolke, sonne: Punktwolke, laufe: (anteil: number) => void) {
    this.laufe = laufe;
    this.wind = wind;
    this.sonne = sonne;
    addEventListener("scroll", () => this.scrolle(), { passive: true });
    const beobachter = new ResizeObserver(() => this.scrolle());
    for (const tafel of this.tafeln) beobachter.observe(tafel);
    addEventListener("resize", () => this.scrolle());
    this.scrolle();
    this.verbindeRueckflug();
    void this.ladeLandschaft();
  }

  zeige(gesamt: Mix | null, auswahl: Auswahl | null) {
    this.gesamt = gesamt;
    this.auswahl = auswahl;
    this.setzeLage();
  }

  zumMix() {
    const [teil, tafel] = [this.teile[3], this.tafeln[3]];
    // Ist die Tafel höher als das Fenster, soll der Balken oben stehen, sonst die Mitte des Zeitraums gewählt sein.
    const zuHoch = tafel.offsetHeight > innerHeight;
    const raster = tafel.querySelector<HTMLElement>(".mixraster")!;
    const abstand = raster.getBoundingClientRect().top - tafel.getBoundingClientRect().top;
    const ziel = teil.offsetTop + (zuHoch ? abstand - 110 : teil.offsetHeight * (0.17 + this.mixende(teil)) * 0.5);
    scrollTo({ top: ziel, behavior: this.ruhig.matches ? "auto" : "smooth" });
  }

  /** Die 3D-Landschaft kommt erst nach den Zahlen. Ohne WebGL bleibt ein ruhiger Verlauf als Hintergrund. */
  private async ladeLandschaft() {
    try {
      const { Landschaft } = await import("./szene/landschaft.ts");
      const leinwand = document.querySelector<HTMLCanvasElement>("#landschaft")!;
      this.landschaft = new Landschaft(leinwand);
      if (kommtAn()) this.landschaft.fliegeAn(zeigeInhalt);
      // Manche Geräte nehmen der Seite die Grafikkarte wieder weg.
      leinwand.addEventListener("webglcontextlost", () => {
        this.landschaft = null;
        leinwand.remove();
        this.ohneBild();
      });
      this.scrolle();
      this.setzeLage();
    } catch (fehler) {
      console.warn("Die Landschaft kann hier nicht gezeichnet werden.", fehler);
      this.ohneBild();
    }
  }

  /** Alle Links zur Startseite und zum Wetter steigen erst durch die Wolken auf. */
  private verbindeRueckflug() {
    for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="./"]'))
      link.addEventListener("click", (e) => {
        const { landschaft } = this;
        if (!landschaft || !willFliegen(e)) return;
        e.preventDefault();
        void import("./szene/wetterwelt.ts"); // Schon während des Flugs laden
        void fliegeZu(link.href, () => landschaft.steigeAuf());
      });
    beiRueckkehr(() => {
      this.landschaft?.lande();
      this.scrolle();
    });
  }

  private ohneBild() {
    zeigeInhalt();
    document.body.classList.add("ohne-bild");
    this.scrolle();
  }

  private scrolle() {
    const fortschritt = this.teile.map((teil, i) => {
      // Ist eine Tafel höher als das Fenster, scrollt sie erst bis unten und bleibt dann stehen.
      this.tafeln[i].style.top = `${Math.min(0, innerHeight - this.tafeln[i].offsetHeight)}px`;
      return strecke(scrollY, teil.offsetTop, teil.offsetTop + teil.offsetHeight);
    });
    this.stelle = fortschritt.reduce((summe, p) => summe + p, 0);

    const [auftakt, wind, sonne, mix] = fortschritt;
    const fest = this.ruhig.matches || document.body.classList.contains("ohne-bild");
    const setze = (i: number, sichtbar: number) => {
      this.tafeln[i].style.opacity = fest ? "1" : sichtbar.toFixed(3);
      this.tafeln[i].inert = !fest && sichtbar < 0.05 && i > 0;
    };
    setze(0, 1 - weich(strecke(auftakt, 0.06, 0.34)));
    setze(1, weich(strecke(wind, 0.1, 0.24)) * (1 - weich(strecke(wind, 0.7, 0.86))));
    setze(2, weich(strecke(sonne, 0.1, 0.24)) * (1 - weich(strecke(sonne, 0.7, 0.86))));
    setze(3, weich(strecke(mix, 0.06, 0.2)));
    this.wind.enthuelle(fest ? 1 : strecke(wind, 0.2, 0.62));
    this.sonne.enthuelle(fest ? 1 : strecke(sonne, 0.2, 0.62));
    if (mix > 0) this.laufe(this.zeitlauf(mix));

    if (this.landschaft) {
      this.landschaft.fahre(this.stelle);
      this.landschaft.verdeckt = this.schluss.getBoundingClientRect().top < -0.4 * innerHeight;
    }
    this.setzeLage();
  }

  /** Steht die Tafel fest, zählt das Kapitel. Am Handy ist sie zu hoch, dort zählt der Weg des Verlaufs. */
  private zeitlauf(mix: number): number {
    const [teil, tafel] = [this.teile[3], this.tafeln[3]];
    if (tafel.offsetHeight < teil.offsetHeight * 0.5) return strecke(mix, 0.17, this.mixende(teil));
    const verlauf = tafel.querySelector(".verlauf")!.getBoundingClientRect();
    return strecke(innerHeight * 0.6 - verlauf.top, 0, innerHeight * 0.55);
  }

  /** Kurz bevor sich die Tafel löst, ist der letzte Tag erreicht. */
  private mixende(teil: HTMLElement) {
    return 1 - innerHeight / teil.offsetHeight - 0.02;
  }

  /** Welches Wetter die Landschaft zeigt. Im Kapitel zählt die Kurve, im Strommix die gewählte Stunde. */
  private setzeLage() {
    if (!this.landschaft || !this.gesamt) return;
    const { stelle, auswahl, gesamt } = this;
    const lage: Wetterlage = { wind: gesamt.windtempo, kohle: anteil(gesamt, "kohle"), sonne: null, himmel: {} };
    if (stelle > 1.05 && stelle < 1.95) {
      lage.wind = this.wind.stand?.x ?? lage.wind;
    } else if (stelle > 2.15 && stelle < 2.85) {
      const kraft = strecke(this.sonne.stand?.x ?? 0, 0, this.sonne.groesstes);
      lage.sonne = 3 + 9 * kraft;
      lage.himmel.decke = 0.58 - 0.24 * kraft;
    } else if (stelle >= 3 && auswahl) {
      const { mix } = auswahl;
      // Bei Tageswerten zeigt die Landschaft den Mittag.
      const hoehe = sonnenhoehe(auswahl.zeit + (auswahl.taeglich ? 12 : 0.5) * STUNDE);
      lage.wind = mix.windtempo;
      lage.kohle = anteil(mix, "kohle");
      lage.sonne = Math.max(-12, hoehe);
      lage.himmel = himmelAus(mix.himmel, auswahl.taeglich);
    }
    this.landschaft.setzeLage(lage);
  }
}
