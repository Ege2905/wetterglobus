import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import type { Ort } from "../daten/orte.ts";
import { Bodenszene, type Sonnenstand } from "./bodenszene.ts";
import { strecke, weich } from "./rechnen.ts";
import { Globus, type Schicht } from "./globus.ts";
import { Linse } from "./linse.ts";
import { baueRauschen } from "./rauschen.ts";
import type { Szenenwetter } from "./wetterlage.ts";
import { uebersetze } from "./uebersetzen.ts";
import { bauplaene } from "./wahrzeichen/index.ts";
import { Weltkarte } from "./weltkarte.ts";

/** Bei diesem Teil des Flugs wechselt das Bild vom Boden zum Globus, mitten im Weiß der Wolken. */
const WECHSEL = 0.5;
const FLUGZEIT = 4.2;
const pause = () => new Promise((fertig) => setTimeout(fertig, 40));

/** Verbindet Bodenszene und Globus: ein Bild, eine Grafikkarte, dazwischen der Flug durch die Wolken. */
export class Wetterwelt {
  /** Entsteht erst, wenn sie gebraucht wird oder der Globus schon steht. So ist der Globus schneller da. */
  private boden: Bodenszene | null = null;
  /** Anteil der Höhe, den die Tafeln unten verdecken, und Anteil der Breite, den die Tabelle verdeckt. */
  verdeckt = 0;
  verdecktRechts = 0;
  globus: Globus | null = null;
  karte: Weltkarte | null = null;
  /** Meldet, wenn der Flug beginnt (`null`) und wo er endet. */
  beiWechsel: (ansicht: "boden" | "globus" | null) => void = () => {};
  /** Läuft nach jedem Bild des Globus, zum Beispiel für die Schrift darüber. */
  nachGlobus: () => void = () => {};
  beiFehler: (fehler: unknown) => void = () => {};
  /** Die Landschaft lässt sich auf diesem Gerät nicht bauen. */
  beiAusfall: (fehler: unknown) => void = () => {};

  private renderer: THREE.WebGLRenderer;
  private kartedaten: Promise<Weltkarte> | null;
  private rauschen: THREE.Texture;
  private linse = new Linse();
  private globuslinse = new Linse();
  private bodenbild: EffectComposer | null = null;
  private wetter: [wetter: Szenenwetter, sonne: Sonnenstand, grad: string] | null = null;
  private globusbild: EffectComposer | null = null;
  private globusdran = false;
  private laedt: Promise<void> | null = null;
  private handy = matchMedia("(max-width: 44rem)").matches;
  private ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  private huelle: HTMLCanvasElement;
  private schaerfe: number;
  private letzte = 0;
  private globuszeit = 0;
  private flug: number;
  private flugziel: 0 | 1;
  /** Abstand, aus dem der Globus nach dem Start oder vor der Landung zu sehen ist. */
  private fern = 3;
  private ort = { name: "", laenge: 13.4, breite: 52.5 };
  /** Beim Wechsel der Stadt wird das Bild kurz weiß. Zählt von 1 auf 0, in der Mitte wird umgebaut. */
  private wechsel = 0;
  private gebaut = "";
  private schichten: Record<Schicht, boolean> = { wolken: true, wind: true, regen: true, temperatur: false };
  /** Wie weit die Landschaft ist. Zeichnen lässt sie sich erst, wenn alle Shader übersetzt sind. */
  private bodenstand: "offen" | "laeuft" | "bereit" | "gezeichnet" = "offen";
  private takt = { bilder: 0, zeit: 0 };

  /** `karte` darf schon unterwegs sein, während hier noch gebaut wird. */
  constructor(huelle: HTMLCanvasElement, beginn: "boden" | "globus", karte: Promise<Weltkarte>) {
    this.huelle = huelle;
    this.kartedaten = karte;
    this.kartedaten.catch(() => {}); // Den Fehler meldet erst `holeGlobus`.
    this.flug = this.flugziel = beginn === "globus" ? 1 : 0;
    this.renderer = new THREE.WebGLRenderer({ canvas: huelle, antialias: false, powerPreference: "high-performance" });
    // Die Prüfung auf Tippfehler wartet auf jeden Shader einzeln. Das kostet Sekunden und hilft nur beim Entwickeln.
    this.renderer.debug.checkShaderErrors = import.meta.env.DEV;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.schaerfe = Math.min(devicePixelRatio, this.handy ? 1.25 : 1.5);
    this.rauschen = baueRauschen(this.renderer).texture;
    this.passeAn();
    addEventListener("resize", () => this.passeAn());
    this.renderer.setAnimationLoop((zeit) => this.zeichne(zeit));
  }

  /** `grad` ist die Temperatur als Text, in der Beispielansicht leer. */
  zeige(wetter: Szenenwetter, sonne: Sonnenstand, grad: string) {
    this.wetter = [wetter, sonne, grad];
    this.boden?.zeige(wetter, sonne, grad);
  }

  /** Umsehen in der Landschaft. */
  schaue(dx: number, dy: number) {
    this.boden?.schaue(dx, dy);
  }

  /** Was in einer Stadt zu sehen ist. */
  plan(stadt: string) {
    return bauplaene[stadt];
  }

  setzeOrt(ort: Ort) {
    this.ort = ort;
    if (ort.name === this.gebaut) {
      // Dasselbe Bild, aber vielleicht ein anderer Punkt: Der eigene Standort leiht sich das Bild einer Stadt.
      if (this.flug === 0) this.globus?.setzeOrt(ort.laenge, ort.breite);
      return;
    }
    if (this.flug > 0 || !this.gebaut || this.ruhig.matches) this.baueStadt();
    else this.wechsel = 1;
  }

  private baueStadt() {
    if (!this.boden || this.gebaut === this.ort.name) return;
    this.gebaut = this.ort.name;
    this.boden.setzeStadt(this.ort.name);
    if (this.flug === 0) this.globus?.setzeOrt(this.ort.laenge, this.ort.breite);
  }

  zeigeSchicht(schicht: Schicht, an: boolean) {
    this.schichten[schicht] = an;
    this.globus?.zeigeSchicht(schicht, an);
  }

  get ansicht(): "boden" | "globus" | null {
    if (this.flug !== this.flugziel) return null;
    if (this.flug === 0) return "boden";
    return this.globus ? "globus" : null;
  }

  fliege(ziel: "boden" | "globus") {
    const neu = ziel === "globus" ? 1 : 0;
    if (neu === this.flugziel) return;
    this.flugziel = neu;
    this.beiWechsel(null);
    this.fern = neu ? 3 : (this.globus?.abstand ?? 3);
    if (neu === 0) this.globus?.schaueAuf(this.ort.laenge, this.ort.breite);
    else this.holeGlobus();
  }

  /** Lädt den Globus einmal. Klappt es nicht, geht es zum Boden. */
  holeGlobus() {
    this.globusdran = true;
    this.laedt ??= this.ladeGlobus().catch((fehler: unknown) => {
      this.laedt = this.kartedaten = null;
      this.flugziel = 0;
      this.beiFehler(fehler);
      // Hatte der Flug noch gar nicht begonnen, meldet ihn sonst niemand als beendet.
      if (this.flug === 0) this.beiWechsel("boden");
    });
  }

  private async ladeGlobus() {
    const [karte, bodenkarte] = await Promise.all([
      this.kartedaten ?? Weltkarte.lade(),
      new THREE.TextureLoader().loadAsync("./wetter/welt-boden.png"),
    ]);
    bodenkarte.wrapS = THREE.RepeatWrapping;
    bodenkarte.generateMipmaps = false;
    bodenkarte.minFilter = THREE.LinearFilter;
    this.karte = karte;
    const globus = new Globus(karte, bodenkarte, this.rauschen, this.handy);
    globus.setzeOrt(this.ort.laenge, this.ort.breite);
    for (const [schicht, an] of Object.entries(this.schichten)) globus.zeigeSchicht(schicht as Schicht, an);
    const bild = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
    bild.addPass(new RenderPass(globus.szene, globus.kamera));
    bild.addPass(this.globuslinse);
    bild.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.30, 0.7, 0.95));
    bild.addPass(new OutputPass());
    await uebersetze(this.renderer, globus.szene, globus.kamera, bild.renderTarget1);
    this.globusbild = bild;
    this.globus = globus;
    this.passeAn();
    globus.bewege(0, true); // Kamera schon jetzt richtig stellen
    if (this.flug === 1) this.beiWechsel("globus");
  }

  /** Holt die Weltkarte, die gerade am besten passt. Meldet, ob es eine andere war. */
  async frischeKarteAuf(): Promise<boolean> {
    if (!this.globus || !(await this.karte!.frischeAuf())) return false;
    this.globus.zeigeNeueKarte();
    return true;
  }

  passeAn() {
    const [b, h] = [this.huelle.clientWidth || innerWidth, this.huelle.clientHeight || innerHeight];
    // Ragt das Bild über den Bildschirm hinaus, wächst der Blickwinkel mit. Im sichtbaren Teil bleibt alles gleich groß.
    const ueberhoehe = h / innerHeight;
    this.renderer.setPixelRatio(this.schaerfe);
    this.renderer.setSize(b, h, false);
    for (const bild of [this.bodenbild, this.globusbild]) {
      bild?.setPixelRatio(this.schaerfe);
      bild?.setSize(b, h);
    }
    this.boden?.setzeGroesse(b * this.schaerfe, h * this.schaerfe, ueberhoehe);
    if (this.globus) {
      this.globus.kamera.aspect = b / h;
      this.globus.ueberhoehe = ueberhoehe;
    }
    this.linse.setze("uSeite", b / h);
    this.globuslinse.setze("uSeite", b / h);
  }

  /** Baut die Landschaft in kleinen Schritten. Dazwischen kommt die Seite dazu, auf Klicks zu reagieren und den Globus zu zeichnen. */
  private bereiteBoden() {
    if (this.bodenstand !== "offen") return;
    this.bodenstand = "laeuft";
    this.baueBoden().catch((fehler: unknown) => this.beiAusfall(fehler));
  }

  private async baueBoden() {
    const boden = (this.boden = new Bodenszene(this.rauschen, this.linse, this.handy));
    if (this.wetter) boden.zeige(...this.wetter);
    await pause();
    if (this.ort.name) this.baueStadt();
    await pause();
    const bild = (this.bodenbild = new EffectComposer(this.renderer));
    bild.addPass(boden.bild);
    bild.addPass(this.linse);
    bild.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.26, 0.6, 1.1));
    bild.addPass(new OutputPass());
    this.passeAn();
    await boden.bereiteVor(this.renderer, true);
    this.bodenstand = "bereit";
    // Der Rest kommt danach, sonst stockt der erste Besuch in Tokio oder New York.
    setTimeout(() => void boden.bereiteVor(this.renderer, false), 500);
  }

  private get bodenbereit() {
    return this.bodenstand === "bereit" || this.bodenstand === "gezeichnet";
  }

  private zeichne(zeit: number) {
    const dt = Math.min(0.1, (zeit - this.letzte) / 1000);
    this.letzte = zeit;
    this.passeQualitaetAn(dt);
    const ruhig = this.ruhig.matches;
    this.fliegeWeiter(dt, ruhig);

    const weiss = this.linse.uniforms.uWolkenfarbe.value as THREE.Color;
    const { boden, bodenbild } = this;
    if (boden) Object.assign(boden, { verdeckt: this.verdeckt, verdecktRechts: this.verdecktRechts });
    const hell = boden?.helligkeit ?? 0.5;
    weiss.setRGB(hell * 0.92, hell * 0.96, hell * 1.04);
    if (this.flug < WECHSEL) {
      if (!this.bodenbereit || !boden || !bodenbild) return this.bereiteBoden();
      this.bodenstand = "gezeichnet";
      const hoch = weich(this.flug / WECHSEL);
      if (this.wechsel > 0) {
        this.wechsel = Math.max(0, this.wechsel - dt / 0.9);
        if (this.wechsel < 0.5) this.baueStadt();
      }
      const stadtwechsel = weich(Math.min(1, 1.25 * (1 - Math.abs(this.wechsel * 2 - 1))));
      this.linse.setze("uWeiss", Math.max(stadtwechsel, weich(strecke(hoch, 0.55, 0.98))));
      boden.zeichne(this.renderer, dt, ruhig, hoch);
      bodenbild.render(dt);
      if (!this.globusdran) this.holeGlobus(); // Beginnt die Seite in einer Stadt, kommt der Globus erst jetzt dran.
    } else if (this.globus && this.globusbild) {
      if (this.bodenstand === "bereit") {
        // Einmal unsichtbar zeichnen, der Globus kommt gleich darüber. Dann ruckelt die erste Landung nicht.
        this.bodenstand = "gezeichnet";
        boden?.zeichne(this.renderer, 0, ruhig, 0);
        bodenbild?.render(0);
      }
      const weiter = strecke(this.flug, WECHSEL, 1);
      (this.globuslinse.uniforms.uWolkenfarbe.value as THREE.Color).copy(weiss);
      this.globuslinse.setze("uWeiss", 1 - weich(strecke(weiter, 0, 0.5)));
      if (this.flug < 1) this.globus.setzeAbstand(1.04 + (this.fern - 1.04) * weich(weiter) ** 1.5, true);
      this.renderer.toneMappingExposure = 0.92;
      this.globus.bewege(dt, ruhig);
      this.globusbild.render(dt);
      if (this.flug === 1) this.nachGlobus();
      // Erst wenn das Bild eingeblendet ist, sonst ruckelt es dabei. Wer schon losfliegt, wartet nicht.
      this.globuszeit += dt;
      if (this.globuszeit > 1 || this.flugziel === 0) this.bereiteBoden();
    } else {
      return;
    }
    this.huelle.dataset.bereit = "";
  }

  private fliegeWeiter(dt: number, ruhig: boolean) {
    if (this.flug === this.flugziel) return;
    const vorher = this.flug;
    const schritt = ruhig ? 1 : dt / FLUGZEIT;
    let neu = this.flugziel ? Math.min(1, vorher + schritt) : Math.max(0, vorher - schritt);
    // Ist der Globus noch nicht geladen, bleibt die Kamera so lange in den Wolken.
    if (neu >= WECHSEL && !this.globus) neu = WECHSEL - 0.001;
    // Genauso beim Landen, falls die Landschaft noch nicht so weit ist.
    if (neu < WECHSEL && !this.flugziel && !this.bodenbereit && vorher >= WECHSEL) {
      neu = WECHSEL;
      this.bereiteBoden();
    }
    this.flug = neu;
    if (this.flug === this.flugziel) {
      if (this.flug === 0) this.globus?.setzeOrt(this.ort.laenge, this.ort.breite);
      this.beiWechsel(this.ansicht);
    }
  }

  /** Läuft es ruckelig, wird das Bild etwas unschärfer gerechnet. */
  private passeQualitaetAn(dt: number) {
    // Während die Landschaft vorbereitet wird, ruckelt es kurz. Das sagt nichts über den Rechner.
    if (dt >= 0.1 || this.flug !== this.flugziel || this.bodenstand !== "gezeichnet") return;
    const { takt } = this;
    takt.bilder++;
    takt.zeit += dt;
    if (takt.bilder < 45) return;
    if (takt.zeit / takt.bilder > 1 / 42 && this.schaerfe > 0.55) {
      this.schaerfe = Math.max(0.55, this.schaerfe * 0.82);
      this.passeAn();
    }
    takt.bilder = takt.zeit = 0;
  }
}
