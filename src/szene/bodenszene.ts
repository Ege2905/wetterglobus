import * as THREE from "three";
import { Bild, baueHimmel } from "./bild.ts";
import { strecke, weich } from "./rechnen.ts";
import { fischwinkel, type Linse } from "./linse.ts";
import { Leben, type Aufbau } from "./leben/index.ts";
import { wetterorte } from "../daten/orte.ts";
import { matt, neuesGemeinsam, zufallsfolge, type Gemeinsam } from "./material.ts";
import { Niederschlag } from "./niederschlag.ts";
import { baueStrasse } from "./strasse.ts";
import { baueTal, neuerBoden } from "./tal.ts";
import { gehhoehe, LANDHOEHE } from "./talform.ts";
import { bodenarten, Wahrzeichen, wasserfarben } from "./wahrzeichen/index.ts";
import { vorlagen, type Szenenwetter } from "./wetterlage.ts";

/** Höhe und Richtung der Sonne in Grad. Richtung 0 liegt vor der Kamera. */
export type Sonnenstand = { hoehe: number; richtung: number };

/** Die Landschaft der Wetterseite. Die Kamera steht am Boden und schaut über den See zum Horizont. */
export class Bodenszene {
  readonly kamera = new THREE.PerspectiveCamera(54, 1, 0.12, 14000);
  readonly bild: Bild;
  private szene = new THREE.Scene();
  private gemeinsam: Gemeinsam;
  private boden = neuerBoden();
  private niederschlag: Niederschlag;
  private tal: ReturnType<typeof baueTal>;
  private strasse: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private leben: Leben;
  private aufbau: Aufbau = { art: "natur", vorne: "natur", kai: 0, tiefe: 0 };
  private wahrzeichen: Wahrzeichen;
  private linse: Linse;

  // Zweite Kamera unter dem Wasserspiegel. Ihr Bild ist die Spiegelung im See.
  private spiegelkamera = new THREE.PerspectiveCamera();
  private spiegelbild = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 });
  private spiegelmatrix = new THREE.Matrix4();

  private blitz: THREE.Mesh;
  private zufall = zufallsfolge(99);
  private blitzalter = 9;
  private bisBlitz = 1.5;

  private ziel: Szenenwetter = vorlagen.wolkig;
  private jetzt: Szenenwetter = { ...vorlagen.wolkig };
  private sonnenziel: Sonnenstand = { hoehe: 20, richtung: 0 };
  /** Die Temperatur als Text, für die Werbung am Times Square. */
  private grad = "";
  private sonne: Sonnenstand = { hoehe: 20, richtung: 0 };
  private frisch = true;
  private dran = false;
  private bewegt = false;
  /** Liegt Wasser vor der Kamera? Sonst braucht es kein Spiegelbild. */
  private wasser = true;
  private blick = { x: 0, y: 0, zx: 0, zy: 0 };
  /** Anteil der Höhe, den die Tafeln unten verdecken. Das Motiv rückt entsprechend nach oben. */
  verdeckt = 0;
  /** Höhe des Bildes geteilt durch die Höhe des sichtbaren Teils. */
  private ueberhoehe = 1;
  /** Anteil der Breite, den die Tabelle rechts verdeckt. */
  verdecktRechts = 0;

  constructor(rauschen: THREE.Texture, linse: Linse, handy: boolean) {
    this.linse = linse;
    this.gemeinsam = neuesGemeinsam(rauschen);
    this.gemeinsam.uDunst.value = 0.3;
    this.gemeinsam.uWolkenhoehe.value = 620;
    this.niederschlag = new Niederschlag(this.gemeinsam, handy);
    this.leben = new Leben(this.gemeinsam, this.boden, this.spiegelbild.texture, this.spiegelmatrix, handy);
    this.tal = baueTal(
      this.gemeinsam, this.boden, this.spiegelbild.texture, this.spiegelmatrix, matt(this.gemeinsam), handy, this.leben.licht,
    );
    this.strasse = baueStrasse(this.gemeinsam, this.boden, this.spiegelbild.texture, this.spiegelmatrix, this.leben.licht);
    this.wahrzeichen = new Wahrzeichen(this.gemeinsam);
    this.blitz = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 11, 18), side: THREE.DoubleSide }),
    );
    this.blitz.frustumCulled = false;
    this.blitz.visible = false;
    const { objekt, nurDirekt } = this.tal;
    this.szene.add(baueHimmel(this.gemeinsam), objekt, nurDirekt, this.strasse, this.leben.objekt, this.wahrzeichen.objekt, this.niederschlag.objekt, this.blitz);
    this.bild = new Bild(this.szene, this.kamera, this.gemeinsam, handy);
  }

  zeige(wetter: Szenenwetter, sonne: Sonnenstand, grad: string) {
    this.ziel = wetter;
    this.grad = grad;
    // Tief steht die Sonne vor der Kamera und färbt den Himmel. Steht sie hoch, scheint sie von hinten rechts,
    // sonst wären die Gebäude nur dunkle Umrisse. Die Kamera schaut also nicht immer in dieselbe Himmelsrichtung.
    this.sonnenziel = { hoehe: sonne.hoehe, richtung: sonne.richtung + 118 * weich(strecke(sonne.hoehe, 4, 13)) };
    this.wahrzeichen.werbe(wetter, sonne.hoehe, grad);
  }

  /** Baut die Wahrzeichen einer Stadt auf und passt den Boden an. */
  setzeStadt(name: string) {
    const { wahrzeichen, tal, boden } = this;
    wahrzeichen.setze(name, LANDHOEHE + 4);
    wahrzeichen.werbe(this.ziel, this.sonnenziel.hoehe, this.grad);
    const { plan } = wahrzeichen;
    tal.objekt.visible = tal.nurDirekt.visible = !plan.strasse;
    this.strasse.visible = !!plan.strasse;
    this.strasse.material.uniforms.uKreuzung.value = plan.strasse === "shibuya" ? 1 : 0;
    const grund = plan.grund ?? "see";
    const land = wetterorte.find((o) => o.name === name)?.land ?? "Deutschland";
    const aufbau = (this.aufbau = this.leben.setze({ name, land, grund, boden: plan.boden ?? "wiese", baum: plan.baum, strasse: plan.strasse, form: wahrzeichen.objekt.geometry }));
    const natur = aufbau.vorne === "natur" || aufbau.art === "natur";
    boden.uFlachstrand.value = aufbau.vorne === "strand" ? 1 : 0;
    boden.uKai.value = aufbau.kai;
    boden.uWeg.value = natur ? 1 : 0;
    tal.steine.visible = aufbau.vorne === "natur";
    const { sand, strand, ton, wiese } = bodenarten[plan.boden ?? "wiese"];
    this.wasser = grund === "see" || grund === "meer";
    tal.see.visible = grund === "see";
    tal.meer.visible = grund === "meer";
    tal.gras.visible = !sand && !strand && natur && grund !== "platz";
    tal.setzeBaum(plan.baum === undefined ? "nadel" : plan.baum, grund === "meer", natur);
    boden.uSand.value = sand ? 1 : 0;
    boden.uStrand.value = strand ? 1 : 0;
    boden.uSandton.value.setRGB(...(ton ?? bodenarten.wueste.ton!));
    boden.uWiese.value.setRGB(...(wiese ?? [1, 1, 1]));
    boden.uLand.value = this.wasser ? 0 : 1;
    boden.uMeer.value = grund === "meer" ? 1 : 0;
    boden.uPflaster.value = grund === "platz" ? 1 : 0;
    boden.uPflasterton.value.setRGB(...(plan.pflaster ?? [0.2, 0.19, 0.18]));
    boden.uTief.value.setRGB(...wasserfarben[plan.wasser ?? "klar"]);
    Object.assign(this.blick, { x: 0, y: 0, zx: 0, zy: 0 });
    this.frisch = true;
  }

  /** Wo die Kamera steht: Höhe des Bodens, Augenhöhe darüber und Abstand nach hinten. */
  private get stand(): { grund: number; augen: number; z: number } {
    const { strasse, grund = "see" } = this.wahrzeichen.plan;
    // In Shibuya steht man ein paar Stufen höher, sonst sähe man nur Köpfe.
    if (strasse) return { grund: 0, augen: strasse === "shibuya" ? 3.1 : 1.9, z: 0 };
    const { art, vorne } = this.aufbau;
    const z = art === "natur" ? 4 : art === "strand" ? 0 : 12;
    return { grund: gehhoehe(0, z, grund, vorne), augen: art === "natur" || art === "strand" ? 2.7 : 4.4, z };
  }

  /** Höhe der Fläche, in der sich alles spiegelt: See, Asphalt oder nasser Platz. */
  private get spiegelhoehe(): number {
    return this.wasser || this.wahrzeichen.plan.strasse ? 0 : LANDHOEHE + 0.03;
  }

  /** Umsehen mit Maus oder Finger, in Bogenmaß. */
  schaue(dx: number, dy: number) {
    this.blick.zx = THREE.MathUtils.clamp(this.blick.zx + dx, -1.1, 1.1);
    this.blick.zy = THREE.MathUtils.clamp(this.blick.zy + dy, -0.25, 0.5);
  }

  setzeGroesse(breite: number, hoehe: number, ueberhoehe: number) {
    this.ueberhoehe = ueberhoehe;
    this.kamera.aspect = breite / hoehe;
    this.spiegelbild.setSize(Math.max(64, Math.round(breite * 0.5)), Math.max(64, Math.round(hoehe * 0.5)));
  }

  /** Farbe der Wolken von innen, für den Flug nach oben. */
  get helligkeit(): number {
    return 0.05 + 0.75 * strecke(this.sonne.hoehe, -6, 12) * (1 - 0.4 * this.jetzt.grau);
  }

  /** Übersetzt die Shader im Hintergrund: erst nur, was in dieser Stadt zu sehen ist, später den Rest. */
  async bereiteVor(renderer: THREE.WebGLRenderer, nurSichtbares: boolean) {
    await Promise.all([this.bild.bereiteVor(renderer, this.linse.material, nurSichtbares), this.leben.bereiteVor(renderer)]);
  }

  /** `flug` hebt die Kamera vom Boden (0) bis in die Wolken (1). */
  zeichne(renderer: THREE.WebGLRenderer, dt: number, ruhig: boolean, flug: number) {
    const { jetzt, ziel, gemeinsam, boden, linse, kamera } = this;
    const { plan, sicht } = this.wahrzeichen;
    const folge = (tempo: number) => (ruhig || this.frisch ? 1 : 1 - Math.exp(-dt * tempo));
    // Berge wachsen langsamer als der Regen kommt, sonst springt das Bild.
    for (const feld of Object.keys(jetzt) as (keyof Szenenwetter)[])
      jetzt[feld] += ((feld === "berge" ? Math.max(ziel.berge, plan.berge ?? 0) : ziel[feld]) - jetzt[feld]) * folge(feld === "berge" ? 1.6 : feld === "eis" ? 2 : 2.4);
    this.sonne.hoehe += (this.sonnenziel.hoehe - this.sonne.hoehe) * folge(2.2);
    this.sonne.richtung += (this.sonnenziel.richtung - this.sonne.richtung) * folge(2.2);
    const alles = ruhig || this.frisch || this.bewegt;
    this.bewegt = this.frisch;
    this.frisch = false;

    const zeitschritt = ruhig ? 0 : dt;
    const hoehe = THREE.MathUtils.degToRad(this.sonne.hoehe);
    const seite = THREE.MathUtils.degToRad(this.sonne.richtung);
    gemeinsam.uSonne.value.set(Math.sin(seite) * Math.cos(hoehe), Math.sin(hoehe), -Math.cos(seite) * Math.cos(hoehe));
    gemeinsam.uDecke.value = jetzt.decke;
    gemeinsam.uGrau.value = jetzt.grau;
    gemeinsam.uNebel.value = jetzt.nebel;
    gemeinsam.uSchnee.value = jetzt.schneedecke;
    const nacht = 1 - strecke(this.sonne.hoehe, -9, -1);
    gemeinsam.uNacht.value = nacht;
    // Nachts scheint der Mond, sonst wäre alles schwarz. Seine Stellung ist erfunden.
    gemeinsam.uMond.value.set(0.24, 0.27, -0.93).normalize().multiplyScalar(nacht);
    gemeinsam.uZeit.value += zeitschritt * (1.2 + jetzt.wind * 0.35);
    renderer.toneMappingExposure = 0.78 + 1.7 * nacht;
    // Bei grauem Himmel und nachts gewöhnt sich das Auge an wenig Licht.
    gemeinsam.uAufhellung.value = 1.15 + 1.1 * (1 - nacht) * (1 - strecke(this.sonne.hoehe, 2, 22)) + 2.3 * jetzt.grau * (1 - nacht) + 1.4 * nacht;

    boden.uBerge.value = jetzt.berge;
    boden.uNass.value = jetzt.nass;
    boden.uPfuetzen.value = jetzt.pfuetzen;
    boden.uEis.value = jetzt.eis;
    boden.uWind.value = jetzt.wind;
    boden.uRegen.value = jetzt.regen;
    boden.uFallzeit.value = (boden.uFallzeit.value + zeitschritt) % 3600;
    this.niederschlag.regen.value = jetzt.regen * (1 - flug);
    this.niederschlag.schnee.value = jetzt.flocken * (1 - flug);
    this.niederschlag.bewege(zeitschritt, jetzt.wind);
    this.blitze(zeitschritt, jetzt.gewitter);

    // ---- Kamera ----
    const { blick } = this;
    blick.x += (blick.zx - blick.x) * folge(7);
    blick.y += (blick.zy - blick.y) * folge(7);
    const fisch = weich(strecke(jetzt.eis, 0.25, 1)) * (1 - strecke(flug, 0, 0.25));
    const { grund, augen: stehend, z: hinten } = this.stand;
    const verhaeltnis = kamera.aspect * this.ueberhoehe;
    // Hohe Türme sollen ganz ins Bild passen. Frei ist nur der Teil über dem Diagramm.
    const frei = Math.atan(Math.tan(THREE.MathUtils.degToRad(verhaeltnis < 0.9 ? 29 : 21)) * (1 - this.verdeckt));
    const hinauf = plan.strasse ? 0.13 : THREE.MathUtils.clamp(sicht - frei + 0.05, 0, 0.3);
    // Die Wahrzeichen stehen rechts der Mitte, neben dem Text. Am Handy dreht sich die Kamera zu ihnen.
    const schwenk = verhaeltnis < 0.9 && plan.strasse !== "broadway" ? (plan.strasse ? 0.17 : 0.23) * (1 - fisch) : 0;
    // In der Stadt bleibt man auch bei Glatteis auf Augenhöhe, sonst sähe man nur Pflaster.
    const stadt = plan.strasse || this.aufbau.vorne === "kai" || (this.aufbau.vorne === "eben" && this.aufbau.art !== "natur");
    const augen = THREE.MathUtils.lerp(stehend, stadt ? 1.7 : 0.5, fisch);
    const steigen = flug * flug * 640;
    kamera.position.set(0, grund + augen + steigen, hinten - flug * 60);
    // Am Boden schaut man zum Horizont, bei Glatteis nach unten auf die Pfützen, beim Start in die Wolken.
    const neigung = THREE.MathUtils.lerp(0.02 + Math.max(jetzt.berge * 0.05, hinauf), stadt ? -0.16 : -0.42, fisch) + blick.y + Math.sin(Math.min(1, flug * 1.4) * Math.PI) * 0.5;
    kamera.rotation.set(neigung, -blick.x - schwenk, 0, "YXZ");
    const halb = Math.atan(Math.tan(THREE.MathUtils.degToRad(verhaeltnis < 0.9 ? 29 : 21)) * this.ueberhoehe);
    kamera.fov = THREE.MathUtils.lerp(THREE.MathUtils.radToDeg(2 * halb), fischwinkel(kamera.aspect), fisch);
    const [b, h] = [1000 * kamera.aspect, 1000];
    const hoch = ((this.verdeckt * 0.5 * h) / this.ueberhoehe) * (1 - fisch) * (1 - flug);
    kamera.setViewOffset(b, h, this.verdecktRechts * 0.75 * b * (1 - fisch) * (1 - flug), hoch, b, h);
    kamera.updateMatrixWorld();

    linse.setze("uFisch", fisch);
    linse.setze("uTropfen", ruhig ? 0 : jetzt.regen * (1 - flug));
    linse.setze("uFrost", jetzt.eis * (1 - flug));
    linse.setze("uSekunden", boden.uFallzeit.value);
    this.dran = !this.dran;
    if (flug < 0.6) {
      this.leben.bewege(zeitschritt, jetzt, nacht, kamera.position);
      // Schatten und Spiegelbild wechseln sich ab, das halbiert die Arbeit und fällt nicht auf.
      if (alles || !this.dran) this.leben.zeichneSchatten(renderer);
    }
    // Der Platz spiegelt nur, wenn er nass ist.
    const spiegelt = this.wasser || !!plan.strasse || jetzt.nass > 0.02;
    this.tal.spiegelung.uSpiegelda.value = this.leben.platte.netz.material.uniforms.uSpiegelda.value = spiegelt && !this.wasser ? 1 : 0;
    if (flug < 0.5 && spiegelt && (alles || this.dran)) this.spiegle(renderer);
    else this.tal.nurDirekt.visible = !plan.strasse;
  }

  /** Zeichnet die Landschaft von unterhalb der Wasserfläche. Alles unter Wasser wird weggeschnitten. */
  private spiegle(renderer: THREE.WebGLRenderer) {
    const { kamera, spiegelkamera: k } = this;
    const vorne = new THREE.Vector3(0, 0, -1).applyQuaternion(kamera.quaternion);
    const oben = new THREE.Vector3(0, 1, 0).applyQuaternion(kamera.quaternion);
    const ebenhoehe = this.spiegelhoehe;
    k.position.set(kamera.position.x, 2 * ebenhoehe - kamera.position.y, kamera.position.z);
    k.up.set(-oben.x, oben.y, -oben.z).negate();
    k.lookAt(k.position.x + vorne.x, k.position.y - vorne.y, k.position.z + vorne.z);
    k.updateMatrixWorld();
    k.projectionMatrix.copy(kamera.projectionMatrix);
    // Das Spiegelbild ist seitenverkehrt, also auch die Verschiebung zur Seite.
    k.projectionMatrix.elements[8] *= -1;
    this.spiegelmatrix
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(k.projectionMatrix)
      .multiply(k.matrixWorldInverse);

    // Die vordere Schnittebene wird schräg auf die Wasserfläche gelegt (Verfahren nach Eric Lengyel).
    const ebene = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02 - ebenhoehe).applyMatrix4(k.matrixWorldInverse);
    const c = new THREE.Vector4(ebene.normal.x, ebene.normal.y, ebene.normal.z, ebene.constant);
    const e = k.projectionMatrix.elements;
    const q = new THREE.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    c.multiplyScalar(2 / c.dot(q));
    [e[2], e[6], e[10], e[14]] = [c.x, c.y, c.z + 1, c.w];
    k.projectionMatrixInverse.copy(k.projectionMatrix).invert();

    const { strasse } = this.wahrzeichen.plan;
    this.tal.nurDirekt.visible = this.strasse.visible = false;
    const { platte } = this.leben;
    const mitPlatte = platte.netz.visible;
    if (this.wasser) this.leben.zeigeNurBoote(true);
    else platte.netz.visible = this.tal.land.visible = false;
    this.niederschlag.objekt.visible = false;
    renderer.setRenderTarget(this.spiegelbild);
    renderer.clear();
    renderer.render(this.szene, k);
    renderer.setRenderTarget(null);
    this.tal.nurDirekt.visible = !strasse;
    this.tal.land.visible = true;
    this.leben.zeigeNurBoote(false);
    platte.netz.visible = mitPlatte;
    this.strasse.visible = !!strasse;
    this.niederschlag.objekt.visible = true;
  }

  private blitze(dt: number, staerke: number) {
    const { gemeinsam } = this;
    this.blitzalter += dt;
    if (staerke > 0.5 && dt > 0) {
      this.bisBlitz -= dt;
      if (this.bisBlitz < 0) {
        this.bisBlitz = 4 + this.zufall() * 6;
        this.blitzalter = 0;
        this.schlageEin();
      }
    }
    // Ein Blitz flackert zweimal kurz. Öfter wäre für manche Menschen gefährlich.
    const t = this.blitzalter;
    const licht = Math.exp(-t * 9) + (t > 0.17 ? 0.8 * Math.exp(-(t - 0.17) * 6) : 0);
    gemeinsam.uBlitz.value = licht > 0.01 ? licht * 1.3 : 0;
    this.blitz.visible = t < 0.32;
  }

  /** Baut einen neuen Blitz: eine gezackte Linie, von der kleinere Äste abgehen. */
  private schlageEin() {
    const { zufall } = this;
    const richtung = this.blick.x + (zufall() - 0.5) * 0.8;
    const weite = 700 + zufall() * 900;
    const start = new THREE.Vector3(Math.sin(richtung) * weite, 640, -Math.cos(richtung) * weite);
    this.gemeinsam.uBlitzort.value.copy(start);
    const quer = new THREE.Vector3(Math.cos(richtung), 0, Math.sin(richtung));
    const orte: number[] = [];
    const ast = (von: THREE.Vector3, laenge: number, dicke: number, zug: number, tiefe: number) => {
      let ort = von.clone();
      const schritte = Math.round(laenge / 22);
      for (let i = 0; i < schritte; i++) {
        const neu = ort.clone().addScaledVector(quer, (zufall() - 0.5) * 34 + zug);
        neu.y -= laenge / schritte;
        const [d0, d1] = [i, i + 1].map((k) => dicke * (1 - (tiefe ? k / schritte : 0.3 * (k / schritte))));
        const [a, b] = [ort.clone().addScaledVector(quer, -d0), ort.clone().addScaledVector(quer, d0)];
        const [c, d] = [neu.clone().addScaledVector(quer, -d1), neu.clone().addScaledVector(quer, d1)];
        for (const p of [a, b, c, b, d, c]) orte.push(p.x, p.y, p.z);
        if (tiefe < 2 && zufall() < 0.16) ast(neu, laenge * (0.2 + zufall() * 0.25), dicke * 0.45, (zufall() - 0.5) * 30, tiefe + 1);
        ort = neu;
      }
    };
    ast(start, 620, 2.1 * (weite / 900), 0, 0);
    this.blitz.geometry.dispose();
    this.blitz.geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
  }
}
