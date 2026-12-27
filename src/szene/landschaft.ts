import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Bild, baueHimmel } from "./bild.ts";
import { drehzahl, poseAn, strecke, weich } from "./fahrt.ts";
import { baueGelaende } from "./gelaende.ts";
import { neuesGemeinsam, type Gemeinsam } from "./material.ts";
import { Niederschlag } from "./niederschlag.ts";
import { baueRauschen } from "./rauschen.ts";
import { baueSolarfeld } from "./solarfeld.ts";
import { baueStadt } from "./stadt.ts";
import type { Himmel } from "./wetterlage.ts";
import { Windpark } from "./windrad.ts";

/** Was die Daten vorgeben. `null` heißt: Die Kamerafahrt entscheidet. */
export type Wetterlage = {
  wind: number;
  kohle: number;
  sonne: number | null;
  himmel: Partial<Himmel>;
};

/** So lange sinkt die Kamera, wenn man vom Globus kommt, in Sekunden. */
const ANFLUGZEIT = 3;
const AUFSTIEGZEIT = 2;

/** Die Landschaft im Hintergrund. Sie folgt dem Scrollen und den Daten immer etwas verzögert. */
export class Landschaft {
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private kamera = new THREE.PerspectiveCamera(48, 1, 0.5, 14000);
  private park: Windpark;
  private dampf: THREE.IUniform<number>;
  private neigung: THREE.IUniform<number>;
  private gemeinsam: Gemeinsam;
  private niederschlag: Niederschlag;

  private zielstelle = 0;
  private stelle = 0;
  private lage: Wetterlage = { wind: 8, kohle: 0.4, sonne: null, himmel: {} };
  private jetzt = { wind: 8, kohle: 0.4, sonne: 5, richtung: 0, decke: 0.7, grau: 0, regen: 0, flocken: 0, schneedecke: 0 };
  private maus = { x: 0, y: 0, zx: 0, zy: 0 };
  private letzte = 0;
  /** Anflug vom Globus: 1 ist weit über den Wolken, 0 ist angekommen. */
  private anflug = 0;
  private vorlauf = 0;
  private beiSicht: () => void = () => {};
  /** Läuft beim Aufstieg zum Globus, sobald die Kamera oben ist. */
  private beiOben: (() => void) | null = null;
  private schaerfe: number;
  /** Wahr, solange der Schlussteil das Bild ganz verdeckt. Dann wird nichts gezeichnet. */
  verdeckt = false;
  private langsam = 0;
  private bilder = 0;
  private ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  private huelle: HTMLCanvasElement;

  constructor(huelle: HTMLCanvasElement) {
    this.huelle = huelle;
    const handy = matchMedia("(max-width: 44rem)").matches;
    this.renderer = new THREE.WebGLRenderer({ canvas: huelle, antialias: false, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.78;
    this.schaerfe = Math.min(devicePixelRatio, handy ? 1.25 : 1.5);

    this.gemeinsam = neuesGemeinsam(baueRauschen(this.renderer).texture);
    this.niederschlag = new Niederschlag(this.gemeinsam, handy);
    const szene = new THREE.Scene();
    this.park = new Windpark(this.gemeinsam);
    const feld = baueSolarfeld(this.gemeinsam);
    const stadt = baueStadt(this.gemeinsam);
    this.neigung = feld.neigung;
    this.dampf = stadt.dampf;
    szene.add(baueHimmel(this.gemeinsam), baueGelaende(this.gemeinsam), this.park.objekt, feld.objekt, stadt.objekt, this.niederschlag.objekt);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new Bild(szene, this.kamera, this.gemeinsam, handy));
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.28, 0.6, 1.1));
    this.composer.addPass(new OutputPass());

    this.passeAn();
    addEventListener("resize", () => this.passeAn());
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      this.maus.zx = e.clientX / innerWidth - 0.5;
      this.maus.zy = e.clientY / innerHeight - 0.5;
    });
    this.renderer.setAnimationLoop((zeit) => this.zeichne(zeit));
  }

  /** Stelle der Fahrt, 0 bis 4. */
  fahre(stelle: number) {
    // Bei reduzierter Bewegung springt das Bild von Kapitel zu Kapitel, statt zu fliegen.
    this.zielstelle = this.ruhig.matches ? [0, 1.5, 2.5, 3.6][Math.min(3, Math.floor(stelle + 0.2))] : stelle;
  }

  /** Kommt von oben und hält über der Wolkendecke. `beiSicht` läuft, sobald das Bild flüssig steht. */
  fliegeAn(beiSicht: () => void) {
    this.anflug = 1;
    this.vorlauf = 4;
    this.beiSicht = beiSicht;
  }

  /** Steigt von der aktuellen Stelle durch die Wolken auf. */
  steigeAuf(): Promise<void> {
    this.vorlauf = 0;
    this.verdeckt = false;
    return new Promise((fertig) => (this.beiOben = fertig));
  }

  /** Wieder an der Stelle, die zum Scrollen passt. */
  lande() {
    this.beiOben = null;
    this.anflug = 0;
  }

  setzeLage(lage: Wetterlage) {
    this.lage = lage;
  }

  private passeAn() {
    this.composer.setPixelRatio(this.schaerfe);
    this.renderer.setPixelRatio(this.schaerfe);
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.composer.setSize(innerWidth, innerHeight);
    this.kamera.aspect = innerWidth / innerHeight;
  }

  private zeichne(zeit: number) {
    const dt = Math.min(0.1, (zeit - this.letzte) / 1000);
    this.letzte = zeit;
    if (this.verdeckt) return;
    this.passeQualitaetAn(dt);
    const ruhig = this.ruhig.matches;
    const folge = (tempo: number) => (ruhig ? 1 : 1 - Math.exp(-dt * tempo));
    const { jetzt, lage, maus, gemeinsam } = this;

    this.stelle += (this.zielstelle - this.stelle) * folge(5);
    const pose = poseAn(this.stelle);
    const zu = (name: keyof typeof jetzt, ziel: number, tempo: number) => {
      jetzt[name] += (ziel - jetzt[name]) * folge(tempo);
    };
    zu("wind", lage.wind, 3);
    zu("kohle", lage.kohle, 2);
    zu("sonne", lage.sonne ?? pose.sonne, 4);
    zu("decke", lage.himmel.decke ?? pose.decke, 3);
    for (const teil of ["grau", "regen", "flocken", "schneedecke"] as const) zu(teil, lage.himmel[teil] ?? 0, 3);
    // Am Handy ist das Bild schmal. Die Sonne rückt zur Mitte, damit man sie noch sieht.
    const schmal = this.kamera.aspect < 0.9;
    jetzt.richtung = pose.richtung * (schmal ? 0.45 : 1);

    const hoehe = THREE.MathUtils.degToRad(jetzt.sonne);
    const seite = THREE.MathUtils.degToRad(jetzt.richtung);
    gemeinsam.uSonne.value.set(Math.sin(seite) * Math.cos(hoehe), Math.sin(hoehe), -Math.cos(seite) * Math.cos(hoehe));
    gemeinsam.uDecke.value = jetzt.decke;
    gemeinsam.uGrau.value = jetzt.grau;
    gemeinsam.uSchnee.value = jetzt.schneedecke;
    this.niederschlag.regen.value = jetzt.regen;
    this.niederschlag.schnee.value = jetzt.flocken;
    gemeinsam.uNacht.value = 1 - strecke(jetzt.sonne, -7, 4);
    this.dampf.value = jetzt.kohle;
    // Die Module folgen der Sonne, so wie nachgeführte Anlagen.
    this.neigung.value = 0.02 + 0.06 * strecke(jetzt.sonne, 0, 18);
    if (!ruhig) {
      gemeinsam.uZeit.value += dt * (0.6 + jetzt.wind * 0.13);
      this.niederschlag.bewege(dt, jetzt.wind);
      this.park.drehe(drehzahl(jetzt.wind), dt);
    }

    // ---- Kamera ----
    maus.x += (maus.zx - maus.x) * folge(2.5);
    maus.y += (maus.zy - maus.y) * folge(2.5);
    // Die ersten Bilder dauern lange, weil die Grafikkarte noch lädt. Erst danach geht es los.
    if (this.vorlauf > 0) {
      if (--this.vorlauf === 0) this.beiSicht();
    } else if (this.beiOben) {
      this.anflug = Math.min(1, this.anflug + dt / AUFSTIEGZEIT);
      if (this.anflug === 1) this.beiOben();
    } else this.anflug = Math.max(0, this.anflug - dt / ANFLUGZEIT);
    const hoch = this.anflug ** 3; // Schnell hinein, sanft abgebremst
    this.kamera.position.set(pose.ort[0], pose.ort[1] + 1500 * hoch, pose.ort[2] + 500 * hoch);
    this.kamera.lookAt(...pose.ziel);
    if (!ruhig) {
      this.kamera.rotateY(-maus.x * 0.05);
      this.kamera.rotateX(-maus.y * 0.03);
    }
    // Neben den Diagrammen rückt das Motiv zur freien Seite, am Handy nach oben.
    const kapitel = weich(strecke(this.stelle, 0.9, 1.25)) * (1 - weich(strecke(this.stelle, 2.82, 3.05)));
    this.kamera.fov = schmal ? 62 : 48;
    const [b, h] = [innerWidth, innerHeight];
    // Beim Strommix liegt unten das Diagramm, deshalb wandert die Landschaft nach oben.
    const schluss = weich(strecke(this.stelle, 3.02, 3.25));
    const nachOben = (schmal ? kapitel * 0.2 : 0) + schluss * 0.27;
    this.kamera.setViewOffset(b, h, schmal ? 0 : kapitel * b * 0.2, nachOben * h, b, h);
    this.composer.render(dt);
    this.huelle.dataset.bereit = "";
  }

  /** Läuft es ruckelig, wird das Bild etwas unschärfer gerechnet. */
  private passeQualitaetAn(dt: number) {
    // Bei 0,1 war der Tab wahrscheinlich im Hintergrund. Im Anflug würde man das Umschalten sehen.
    if (dt >= 0.1 || this.anflug > 0) return;
    this.bilder++;
    this.langsam += dt;
    if (this.bilder < 45) return;
    const schnitt = this.langsam / this.bilder;
    this.bilder = 0;
    this.langsam = 0;
    if (schnitt > 1 / 42 && this.schaerfe > 0.55) {
      this.schaerfe = Math.max(0.55, this.schaerfe * 0.82);
      this.passeAn();
    }
  }
}
