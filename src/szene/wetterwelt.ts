import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import type { Ort } from "../daten/quellen.ts";
import { Bodenszene, type Sonnenstand } from "./bodenszene.ts";
import { strecke, weich } from "./fahrt.ts";
import { Globus, type Schicht } from "./globus.ts";
import { Linse } from "./linse.ts";
import { baueRauschen } from "./rauschen.ts";
import type { Szenenwetter } from "./wetterlage.ts";
import { Weltkarte } from "./weltkarte.ts";

/** Bei diesem Teil des Flugs wechselt das Bild vom Boden zum Globus, mitten im Weiß der Wolken. */
const WECHSEL = 0.5;
const FLUGZEIT = 4.2;
const START_ABSTAND = 3.5;
const TAUCHZEIT = 2;
const AUFTAUCHZEIT = 3;

const DEUTSCHLAND = { laenge: 10.4, breite: 51.2 };

/** Verbindet Bodenszene und Globus: ein Bild, eine Grafikkarte, dazwischen der Flug durch die Wolken. */
export class Wetterwelt {
  readonly boden: Bodenszene;
  globus: Globus | null = null;
  karte: Weltkarte | null = null;
  /** Meldet, wenn der Flug beginnt (`null`) und wo er endet. */
  beiWechsel: (ansicht: "boden" | "globus" | null) => void = () => {};
  /** Läuft nach jedem Bild des Globus, zum Beispiel für die Schrift darüber. */
  nachGlobus: () => void = () => {};
  beiFehler: (fehler: unknown) => void = () => {};

  private renderer: THREE.WebGLRenderer;
  private rauschen: THREE.Texture;
  private linse = new Linse();
  private globuslinse = new Linse();
  private bodenbild: EffectComposer;
  private globusbild: EffectComposer | null = null;
  private laedt: Promise<void> | null = null;
  private handy = matchMedia("(max-width: 44rem)").matches;
  private ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  private huelle: HTMLCanvasElement;
  private schaerfe: number;
  private letzte = 0;
  private flug: number;
  private flugziel: 0 | 1;
  /** Dreht sich der Globus von selbst? So ist er auf der Startseite zu sehen. */
  kreist = false;
  /** Abstand, aus dem der Globus nach dem Start oder vor der Landung zu sehen ist. */
  private fern = 3;
  private ort = { name: "", laenge: 13.4, breite: 52.5 };
  /** Beim Wechsel der Stadt wird das Bild kurz weiß. Zählt von 1 auf 0, in der Mitte wird umgebaut. */
  private wechsel = 0;
  private gebaut = "";
  private schichten: Record<Schicht, boolean> = { wolken: true, wind: true, regen: true, temperatur: false };
  /** Der Sturzflug zur Energie-Seite oder zurück. `t` ist 0 weit draußen und 1 kurz über Deutschland. */
  private tauchgang: { t: number; hinein: boolean; vorlauf: number; abstand: number; laenge: number; breite: number; fertig: () => void } | null = null;
  private vorgewaermt = false;
  private takt = { bilder: 0, zeit: 0 };

  constructor(huelle: HTMLCanvasElement, beginn: "boden" | "globus") {
    this.huelle = huelle;
    this.flug = this.flugziel = beginn === "globus" ? 1 : 0;
    this.renderer = new THREE.WebGLRenderer({ canvas: huelle, antialias: false, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.schaerfe = Math.min(devicePixelRatio, this.handy ? 1.25 : 1.5);
    this.rauschen = baueRauschen(this.renderer).texture;
    this.boden = new Bodenszene(this.rauschen, this.linse, this.handy);
    this.bodenbild = new EffectComposer(this.renderer);
    this.bodenbild.addPass(this.boden.bild);
    this.bodenbild.addPass(this.linse);
    this.bodenbild.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.26, 0.6, 1.1));
    this.bodenbild.addPass(new OutputPass());
    this.passeAn();
    addEventListener("resize", () => this.passeAn());
    this.renderer.setAnimationLoop((zeit) => this.zeichne(zeit));
  }

  zeige(wetter: Szenenwetter, sonne: Sonnenstand) {
    this.boden.zeige(wetter, sonne);
  }

  setzeOrt(ort: Ort) {
    this.ort = ort;
    if (ort.name === this.gebaut) return;
    if (this.flug > 0 || !this.gebaut || this.ruhig.matches) this.baueStadt();
    else this.wechsel = 1;
  }

  private baueStadt() {
    if (this.gebaut === this.ort.name) return;
    this.gebaut = this.ort.name;
    this.boden.setzeStadt(this.ort.name);
    if (this.flug === 0) this.globus?.setzeOrt(this.ort.laenge, this.ort.breite);
  }

  /** Stürzt vom Globus auf Deutschland zu. Endet kurz über den Wolken, danach übernimmt die Energie-Seite. */
  tauche(): Promise<void> {
    const { globus } = this;
    if (this.ansicht !== "globus" || !globus || this.ruhig.matches) return Promise.resolve();
    const { zl, zb } = globus.mitte;
    return new Promise((fertig) => {
      this.tauchgang = { t: 0, hinein: true, vorlauf: 0, abstand: globus.abstand, laenge: zl, breite: zb, fertig };
    });
  }

  /** Der Rückweg: beginnt kurz über Deutschland und zoomt heraus. `beiSicht` läuft, sobald das Bild flüssig steht. */
  taucheAuf(beiSicht: () => void) {
    const { globus } = this;
    if (!globus || this.ruhig.matches) return beiSicht();
    const { laenge, breite } = this.ort;
    this.tauchgang = { t: 1, hinein: false, vorlauf: 4, abstand: this.kreist ? START_ABSTAND : 3, laenge, breite, fertig: beiSicht };
  }

  private taucheWeiter(dt: number, globus: Globus) {
    const flug = this.tauchgang!;
    if (flug.hinein) flug.t = Math.min(1, flug.t + dt / TAUCHZEIT);
    else if (flug.vorlauf === 0) flug.t = Math.max(0, flug.t - dt / AUFTAUCHZEIT);
    else if (--flug.vorlauf === 0) flug.fertig(); // Die ersten Bilder dauern lange, sie bleiben in den Wolken.
    const dreh = weich(strecke(flug.t, 0, 0.75));
    const weg = ((((DEUTSCHLAND.laenge - flug.laenge + 180) % 360) + 360) % 360) - 180;
    globus.setzeOrt(flug.laenge + weg * dreh, flug.breite + (DEUTSCHLAND.breite - flug.breite) * dreh);
    // Die Höhe schrumpft in gleichen Zeiten um den gleichen Faktor. So wirkt der Zoom gleichmäßig.
    globus.setzeAbstand(1 + (flug.abstand - 1) * (0.05 / (flug.abstand - 1)) ** (flug.t ** 1.8), true);
    if (flug.hinein && flug.t === 1) flug.fertig();
    if (!flug.hinein && flug.t === 0) this.tauchgang = null;
  }

  /** Weiter weg und langsam drehend, oder nah am gewählten Ort. */
  lasseKreisen(an: boolean) {
    this.kreist = an;
    this.tauchgang = null;
    if (this.flug !== 1 || !this.globus) return;
    this.globus.setzeAbstand(an ? START_ABSTAND : 3, false);
    if (!an) this.globus.schaueAuf(this.ort.laenge, this.ort.breite);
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
    this.laedt ??= this.ladeGlobus().catch((fehler: unknown) => {
      this.laedt = null;
      this.flugziel = 0;
      this.beiFehler(fehler);
    });
  }

  private async ladeGlobus() {
    const [karte, bodenkarte] = await Promise.all([
      Weltkarte.lade(),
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
    this.globusbild = bild;
    this.globus = globus;
    this.passeAn();
    globus.bewege(0, true); // Kamera schon jetzt richtig stellen
    if (this.flug === 1) this.beiWechsel("globus");
  }

  passeAn() {
    const [b, h] = [innerWidth, innerHeight];
    this.renderer.setPixelRatio(this.schaerfe);
    this.renderer.setSize(b, h, false);
    for (const bild of [this.bodenbild, this.globusbild]) {
      bild?.setPixelRatio(this.schaerfe);
      bild?.setSize(b, h);
    }
    this.boden.setzeGroesse(b * this.schaerfe, h * this.schaerfe);
    if (this.globus) this.globus.kamera.aspect = b / h;
    this.linse.setze("uSeite", b / h);
    this.globuslinse.setze("uSeite", b / h);
  }

  private zeichne(zeit: number) {
    const dt = Math.min(0.1, (zeit - this.letzte) / 1000);
    this.letzte = zeit;
    this.passeQualitaetAn(dt);
    const ruhig = this.ruhig.matches;
    this.fliegeWeiter(dt, ruhig);

    const weiss = this.linse.uniforms.uWolkenfarbe.value as THREE.Color;
    const hell = this.boden.helligkeit;
    weiss.setRGB(hell * 0.92, hell * 0.96, hell * 1.04);
    if (this.flug < WECHSEL) {
      const hoch = weich(this.flug / WECHSEL);
      if (this.wechsel > 0) {
        this.wechsel = Math.max(0, this.wechsel - dt / 0.9);
        if (this.wechsel < 0.5) this.baueStadt();
      }
      const stadtwechsel = weich(Math.min(1, 1.25 * (1 - Math.abs(this.wechsel * 2 - 1))));
      this.linse.setze("uWeiss", Math.max(stadtwechsel, weich(strecke(hoch, 0.55, 0.98))));
      this.boden.zeichne(this.renderer, dt, ruhig, hoch);
      this.bodenbild.render(dt);
    } else if (this.globus && this.globusbild) {
      const weiter = strecke(this.flug, WECHSEL, 1);
      (this.globuslinse.uniforms.uWolkenfarbe.value as THREE.Color).copy(weiss);
      this.globuslinse.setze("uWeiss", 1 - weich(strecke(weiter, 0, 0.5)));
      if (this.flug < 1) this.globus.setzeAbstand(1.04 + (this.fern - 1.04) * weich(weiter) ** 1.5, true);
      this.renderer.toneMappingExposure = 0.92;
      if (this.tauchgang) this.taucheWeiter(dt, this.globus);
      else if (this.kreist && this.flug === 1 && !ruhig) this.globus.drehe(-dt * 9, 0);
      this.globus.bewege(dt, ruhig);
      this.globusbild.render(dt);
      if (this.flug === 1) this.nachGlobus();
    } else {
      // Beim Start am Globus: Solange er lädt, wird die Landschaft einmal unsichtbar gezeichnet. Dann ruckelt die erste Landung nicht.
      if (!this.vorgewaermt) {
        this.vorgewaermt = true;
        this.boden.zeichne(this.renderer, 0, ruhig, 0);
        this.bodenbild.render(0);
      }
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
    this.flug = neu;
    if (this.flug === this.flugziel) {
      if (this.flug === 0) this.globus?.setzeOrt(this.ort.laenge, this.ort.breite);
      this.beiWechsel(this.ansicht);
    }
  }

  /** Läuft es ruckelig, wird das Bild etwas unschärfer gerechnet. */
  private passeQualitaetAn(dt: number) {
    if (dt >= 0.1 || this.flug !== this.flugziel) return;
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
