import * as THREE from "three";
import { weltgrenzen } from "../daten/orte.ts";
import { zufallsfolge } from "./material.ts";
import { findeGebiet, type Gebiet } from "./gebiete.ts";
import type { Bildpunkte, Weltkarte } from "./weltkarte.ts";
import { laufeAus } from "../steuerung.ts";

export type Schicht = "wolken" | "wind" | "regen" | "temperatur";
const GRAD = Math.PI / 180;
const SPUR = 11;

/** Längen- und Breitengrad als Punkt auf der Kugel. Der Nullmeridian zeigt nach +z. */
export function aufKugel(laenge: number, breite: number, radius = 1): THREE.Vector3 {
  const [l, b] = [laenge * GRAD, breite * GRAD];
  return new THREE.Vector3(Math.cos(b) * Math.sin(l), Math.sin(b), Math.cos(b) * Math.cos(l)).multiplyScalar(radius);
}

/** Wo die Sonne gerade senkrecht steht. Danach richten sich Tag und Nacht auf dem Globus. */
export function sonnenpunkt(zeit: number): { laenge: number; breite: number } {
  const tage = zeit / 86_400 - 10_957.5;
  const anomalie = (357.528 + 0.9856003 * tage) * GRAD;
  const bahn = (280.46 + 0.9856474 * tage + 1.915 * Math.sin(anomalie)) * GRAD;
  const breite = Math.asin(Math.sin(23.44 * GRAD) * Math.sin(bahn));
  const aufstieg = Math.atan2(Math.cos(23.44 * GRAD) * Math.sin(bahn), Math.cos(bahn)) / GRAD;
  const laenge = aufstieg - (280.46062 + 360.98564737 * tage);
  return { laenge: ((((laenge + 180) % 360) + 360) % 360) - 180, breite: breite / GRAD };
}

/** Rechnet einen Ort auf der Kugel in eine Stelle der Karte um. Die Karte hat Werte auf beiden Polen. */
const karten = /* glsl */ `
vec2 aufKarte(vec3 p, vec2 masse) {
  float laenge = atan(p.x, p.z) / 6.2831853 + 0.5;
  float breite = asin(clamp(p.y, -1.0, 1.0)) / 3.14159265 + 0.5;
  return vec2(laenge + 0.5 / masse.x, breite * (masse.y - 1.0) / masse.y + 0.5 / masse.y);
}
const vec2 GROB = vec2(720.0, 361.0);
const vec2 FEIN = vec2(1440.0, 721.0);
`;

function textur({ breite, hoehe, daten }: Bildpunkte): THREE.DataTexture {
  // Zeilen umdrehen: In WebGL beginnt eine Textur unten.
  const gedreht = new Uint8Array(daten.length);
  for (let y = 0; y < hoehe; y++) gedreht.set(daten.subarray(y * breite * 4, (y + 1) * breite * 4), (hoehe - 1 - y) * breite * 4);
  const t = new THREE.DataTexture(gedreht, breite, hoehe);
  t.wrapS = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export class Globus {
  readonly szene = new THREE.Scene();
  readonly kamera = new THREE.PerspectiveCamera(38, 1, 0.01, 60);
  /** Abstand der Kamera vom Erdmittelpunkt, die Erde hat den Radius 1. */
  abstand = 3.1;
  /** Höhe des Bildes geteilt durch die Höhe des sichtbaren Teils. */
  ueberhoehe = 1;
  private zielabstand = 3.1;
  private blick = { laenge: 10, breite: 45, zl: 10, zb: 45 };
  /** Womit sich der Globus nach dem Loslassen weiterdreht, in Bildpunkten je Sekunde. */
  private schwung: [number, number] = [0, 0];
  private karte: Weltkarte;
  private uniforms;
  private wolken: THREE.Mesh;
  private windnetz: THREE.LineSegments;
  private auswahl: THREE.LineSegments;
  private teilchen: { orte: Float32Array; alter: Float32Array; spur: Float32Array; kopf: number };
  private zufall = zufallsfolge(77);
  private windtakt = 0;

  constructor(karte: Weltkarte, bodenkarte: THREE.Texture, rauschen: THREE.Texture, handy: boolean) {
    this.karte = karte;
    const sonne = sonnenpunkt(karte.stand.zeit);
    this.uniforms = {
      uHimmel: { value: textur(karte.himmel) },
      uWindkarte: { value: textur(karte.wind) },
      uBoden: { value: bodenkarte },
      uRauschen: { value: rauschen },
      uSonne: { value: aufKugel(sonne.laenge, sonne.breite) },
      uZeit: { value: 0 },
      uWolken: { value: 1 },
      uRegen: { value: 1 },
      uTemperatur: { value: 0 },
    };
    this.wolken = this.baueWolken();
    this.windnetz = this.baueWind(handy ? 2000 : 5200);
    this.teilchen = this.windnetz.userData.teilchen as Globus["teilchen"];
    this.auswahl = linien([], new THREE.Color(1.7, 1.45, 1), 1, 1.0125);
    this.szene.add(
      this.baueSterne(), this.baueErde(), this.wolken, this.baueLuft(),
      linien(karte.grenzen, new THREE.Color(1, 1, 1), 0.34, 1.0115), this.auswahl, this.windnetz,
    );
  }

  /** Übernimmt neue Bilder und den Sonnenstand aus der Karte. */
  zeigeNeueKarte() {
    const { uHimmel, uWindkarte, uSonne } = this.uniforms;
    uHimmel.value.dispose();
    uWindkarte.value.dispose();
    uHimmel.value = textur(this.karte.himmel);
    uWindkarte.value = textur(this.karte.wind);
    const sonne = sonnenpunkt(this.karte.stand.zeit);
    uSonne.value.copy(aufKugel(sonne.laenge, sonne.breite));
  }

  // ---- Bedienung ----

  zeigeSchicht(schicht: Schicht, an: boolean) {
    if (schicht === "wind") this.windnetz.visible = an;
    else if (schicht === "wolken") this.uniforms.uWolken.value = an ? 1 : 0;
    else if (schicht === "regen") this.uniforms.uRegen.value = an ? 1 : 0;
    else this.uniforms.uTemperatur.value = an ? 1 : 0;
  }

  setzeOrt(laenge: number, breite: number) {
    this.schwung = [0, 0];
    Object.assign(this.blick, { laenge, breite, zl: laenge, zb: breite });
  }

  /** Dreht den Globus auf dem kürzesten Weg zu einem Ort. */
  schaueAuf(laenge: number, breite: number) {
    this.schwung = [0, 0];
    const { blick } = this;
    blick.zl = blick.laenge + ((((laenge - blick.laenge + 180) % 360) + 360) % 360) - 180;
    blick.zb = breite;
  }

  /** Dreht den Globus. Weit weg dreht er schneller, nah dran feiner. */
  drehe(dx: number, dy: number) {
    this.schwung = [0, 0];
    this.rolle(dx, dy);
  }

  private rolle(dx: number, dy: number) {
    const tempo = 0.075 * (this.abstand - 0.92);
    this.blick.zl -= dx * tempo * 2;
    this.blick.zb = THREE.MathUtils.clamp(this.blick.zb + dy * tempo * 2, -85, 85);
  }

  /** Lässt den Globus nach dem Loslassen weiterdrehen und langsam auslaufen. */
  wirf(x: number, y: number) {
    this.schwung = [x, y];
  }

  /** Hält den Globus an, wie mit einem Finger auf einer echten Kugel. Meldet, ob er sich noch deutlich gedreht hat. */
  halteAn(): boolean {
    const { blick } = this;
    const drehte = Math.hypot(...this.schwung) > 40;
    this.schwung = [0, 0];
    Object.assign(blick, { zl: blick.laenge, zb: blick.breite });
    return drehte;
  }

  /** Faktor über 1 zoomt heraus. Gibt `false` zurück, wenn es nicht näher geht. */
  zoome(faktor: number): boolean {
    const neu = (this.zielabstand - 1) * faktor + 1;
    this.zielabstand = THREE.MathUtils.clamp(neu, 1.16, 5.2);
    return neu >= 1.16 || this.abstand > 1.25;
  }

  setzeAbstand(abstand: number, sofort: boolean) {
    this.zielabstand = abstand;
    if (sofort) this.abstand = abstand;
  }

  /** Wo ein Klick die Kugel trifft, in Grad. Die Stelle geht von -1 bis 1. */
  trifft(x: number, y: number): { laenge: number; breite: number; gebiet: Gebiet | null } | null {
    const strahl = new THREE.Raycaster();
    strahl.setFromCamera(new THREE.Vector2(x, y), this.kamera);
    const p = strahl.ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(), 1), new THREE.Vector3());
    if (!p) return null;
    const [laenge, breite] = [Math.atan2(p.x, p.z) / GRAD, Math.asin(THREE.MathUtils.clamp(p.y, -1, 1)) / GRAD];
    return { laenge, breite, gebiet: findeGebiet(this.karte.gebiete, laenge, breite) };
  }

  /** Der Punkt in der Bildmitte, in Grad. */
  get mitte() {
    return { zl: this.blick.laenge, zb: this.blick.breite };
  }

  /** Wo ein Ort im Bild liegt, von -1 bis 1. `null`, wenn er auf der Rückseite oder außerhalb liegt. */
  zeigeAuf(laenge: number, breite: number): { x: number; y: number } | null {
    const p = aufKugel(laenge, breite, 1.01);
    // Ab hier verdeckt die Kugel sich selbst. Ein kleiner Rand bleibt frei, dort wäre Schrift schlecht zu lesen.
    if (p.dot(this.kamera.position) < 1 + 0.3 * (this.abstand - 1)) return null;
    const { x, y } = p.project(this.kamera);
    return Math.abs(x) < 1 && Math.abs(y) < 1 ? { x, y } : null;
  }

  /** Zieht den Umriss des Gebiets hell nach. */
  markiere(gebiet: Gebiet | null) {
    this.auswahl.geometry.dispose();
    this.auswahl.geometry = linienform(gebiet?.umriss ?? [], 1.0125);
  }

  // ---- Zeichnen ----

  bewege(dt: number, ruhig: boolean) {
    const folge = ruhig ? 1 : 1 - Math.exp(-dt * 7);
    if (ruhig) this.schwung = [0, 0];
    if (this.schwung[0] || this.schwung[1]) {
      const [[wx, vx], [wy, vy]] = this.schwung.map((tempo) => laufeAus(tempo, dt));
      this.schwung = [vx, vy];
      this.rolle(wx, wy);
    }
    const { blick } = this;
    blick.laenge += (blick.zl - blick.laenge) * folge;
    blick.breite += (blick.zb - blick.breite) * folge;
    this.abstand += (this.zielabstand - this.abstand) * (ruhig ? 1 : 1 - Math.exp(-dt * 4));
    this.kamera.position.copy(aufKugel(blick.laenge, blick.breite, this.abstand));
    this.kamera.lookAt(0, 0, 0);
    // Im Hochformat passt die Kugel sonst nicht ins Bild.
    const seite = this.kamera.aspect * this.ueberhoehe;
    this.kamera.fov = (2 * Math.atan((Math.tan(19 * GRAD) * this.ueberhoehe) / (seite < 1 ? Math.max(0.55, seite) : 1))) / GRAD;
    this.kamera.updateProjectionMatrix();
    this.kamera.updateMatrixWorld();
    if (!ruhig) this.uniforms.uZeit.value += dt;
    if (this.windnetz.visible) {
      this.windtakt += dt;
      // 30 Schritte pro Sekunde reichen. Bei wenig Bewegung wird der Wind einmal gezeichnet und steht dann.
      if (ruhig) {
        if (this.teilchen.kopf < SPUR * 3) this.treibe(1 / 30);
      } else if (this.windtakt > 1 / 32) {
        this.treibe(Math.min(this.windtakt, 0.06));
        this.windtakt = 0;
      }
    }
  }

  private baueErde(): THREE.Mesh {
    return new THREE.Mesh(
      new THREE.SphereGeometry(1, 160, 100),
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader: `varying vec3 vOrt; void main() { vOrt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec3 vOrt;
          uniform sampler2D uHimmel, uWindkarte, uBoden;
          uniform vec3 uSonne;
          uniform float uTemperatur, uWolken;
          ${karten}
          float hoehe(vec3 p) { float h = texture2D(uBoden, aufKarte(p, FEIN)).r; return h * h; }
          // Um 0 Grad dunkel, nach beiden Seiten kräftiger. So bleiben weiße Zahlen und Grenzen überall lesbar.
          vec3 waermefarbe(float grad) {
            vec3 mitte = vec3(0.075, 0.105, 0.150);
            vec3 kalt = mix(vec3(0.30, 0.08, 0.62), vec3(0.03, 0.20, 0.72), smoothstep(-45.0, -20.0, grad));
            kalt = mix(kalt, mitte, smoothstep(-20.0, 0.0, grad));
            vec3 warm = mix(mitte, vec3(0.36, 0.19, 0.035), smoothstep(0.0, 13.0, grad));
            warm = mix(warm, vec3(0.72, 0.30, 0.02), smoothstep(13.0, 25.0, grad));
            warm = mix(warm, vec3(0.60, 0.035, 0.025), smoothstep(25.0, 40.0, grad));
            return grad < 0.0 ? kalt : warm;
          }
          void main() {
            vec3 n = normalize(vOrt);
            vec3 boden = texture2D(uBoden, aufKarte(n, FEIN)).rgb;
            float land = smoothstep(0.35, 0.65, boden.b);
            vec3 ost = normalize(vec3(n.z, 0.0, -n.x) + vec3(1e-5, 0.0, 0.0)), nord = cross(n, ost);
            float h = hoehe(n), e = 0.0045;
            vec3 hang = normalize(n - (ost * (hoehe(normalize(n + ost * e)) - h) + nord * (hoehe(normalize(n + nord * e)) - h)) * 5.5 * land);
            vec3 wueste = mix(vec3(0.46, 0.34, 0.20), vec3(0.30, 0.25, 0.20), smoothstep(0.25, 0.7, h));
            vec3 gruen = mix(vec3(0.115, 0.170, 0.055), vec3(0.030, 0.085, 0.026), smoothstep(0.4, 0.95, boden.g));
            vec3 farbe = mix(wueste, gruen, smoothstep(0.08, 0.55, boden.g));
            vec3 meer = mix(vec3(0.006, 0.026, 0.075), vec3(0.012, 0.060, 0.110), smoothstep(0.0, 0.35, boden.b));
            farbe = mix(meer, farbe, land);
            float weiss = texture2D(uWindkarte, aufKarte(n, GROB)).b;
            farbe = mix(farbe, vec3(0.78, 0.84, 0.90), smoothstep(0.08, 0.7, weiss) * 0.95);
            float grad = mix(${weltgrenzen.temperatur[0].toFixed(1)}, ${weltgrenzen.temperatur[1].toFixed(1)}, texture2D(uHimmel, aufKarte(n, GROB)).b);
            farbe = mix(farbe, waermefarbe(grad) * (0.8 + 0.2 * land), uTemperatur * 0.96);
            // Wolken werfen Schatten, ein Stück versetzt von der Sonne weg.
            float schatten = smoothstep(0.3, 1.0, texture2D(uHimmel, aufKarte(normalize(n + uSonne * 0.012), GROB)).r) * uWolken;
            float licht = dot(hang, uSonne);
            float tag = smoothstep(-0.12, 0.30, licht);
            vec3 blick = normalize(cameraPosition - vOrt);
            float glanz = pow(max(dot(reflect(-uSonne, n), blick), 0.0), 60.0) * (1.0 - land) * (1.0 - weiss) * 0.7;
            // Auch auf der Nachtseite soll man das Wetter noch erkennen.
            vec3 nacht = farbe * vec3(0.20, 0.24, 0.36) * (0.8 + 0.4 * dot(hang, blick));
            vec3 heller = farbe * (0.25 + 1.55 * max(licht, 0.0)) * (1.0 - schatten * 0.45) + vec3(1.0, 0.85, 0.65) * glanz;
            vec3 rand = vec3(0.25, 0.50, 1.0) * pow(1.0 - max(dot(n, blick), 0.0), 3.5) * (0.12 + tag) * 0.75;
            vec3 ergebnis = mix(nacht, heller, tag);
            // Die Temperatur soll bei Tag und Nacht gleich aussehen, sonst stimmt die Farbe nicht mit der Skala überein.
            ergebnis = mix(ergebnis, farbe * (0.75 + 0.25 * dot(hang, blick)), uTemperatur * 0.92);
            gl_FragColor = vec4(ergebnis + rand, 1.0);
          }`,
      }),
    );
  }

  private baueWolken(): THREE.Mesh {
    const netz = new THREE.Mesh(
      new THREE.SphereGeometry(1.0095, 160, 100),
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec3 vOrt; void main() { vOrt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          precision highp sampler3D;
          varying vec3 vOrt;
          uniform sampler2D uHimmel;
          uniform sampler3D uRauschen;
          uniform vec3 uSonne;
          uniform float uZeit, uWolken, uRegen, uTemperatur;
          ${karten}
          float wirbel(vec3 p) {
            p += (texture(uRauschen, p * 2.0 + uZeit * 0.0012).rgb - 0.5).rgr * 0.10;
            return texture(uRauschen, p * 3.0).r * 0.42 + texture(uRauschen, p * 8.0 + 0.3).g * 0.33 + texture(uRauschen, p * 21.0).g * 0.25;
          }
          float dicht(vec3 n) {
            // Verwirbelte Stelle lesen, sonst sieht man die eckigen Felder des Modells.
            vec3 zug = texture(uRauschen, n * 5.0).rgr + texture(uRauschen, n * 13.0).grg * 0.5 - 0.75;
            float menge = texture2D(uHimmel, aufKarte(normalize(n + zug * 0.022), GROB)).r;
            // Das Modell kennt nur ganze Felder von 50 km. Das Rauschen macht daraus Wolken mit Rand.
            return smoothstep(0.30, 1.05, menge * 0.95 + (wirbel(n) - 0.5) * 1.1 * smoothstep(0.02, 0.35, menge));
          }
          void main() {
            vec3 n = normalize(vOrt);
            float d = dicht(n);
            float zurSonne = dicht(normalize(n + uSonne * 0.010));
            float licht = dot(n, uSonne);
            float tag = smoothstep(-0.10, 0.28, licht);
            vec3 farbe = mix(vec3(0.075, 0.095, 0.150), vec3(1.02, 1.0, 0.98) * (0.30 + 0.95 * max(licht, 0.0)), tag);
            farbe = mix(farbe, farbe * vec3(1.10, 0.84, 0.72), smoothstep(0.0, 0.10, tag) * smoothstep(0.55, 0.10, tag)); // Abendrot am Tagesrand
            farbe *= 1.0 - 0.42 * clamp(zurSonne - d * 0.35, 0.0, 1.0);
            float deckung = d * 0.93 * uWolken * (1.0 - 0.72 * uTemperatur); // Sonst verdecken Wolken die Temperaturfarben.
            float regen = texture2D(uHimmel, aufKarte(n, GROB)).g;
            float mm = regen * regen * ${weltgrenzen.niederschlag.toFixed(1)};
            vec3 regenfarbe = mix(vec3(0.10, 0.45, 0.95), vec3(0.42, 0.12, 0.88), smoothstep(0.8, 5.0, mm));
            float nass = smoothstep(0.12, 1.1, mm) * uRegen * 0.86;
            farbe = mix(farbe, regenfarbe * (0.35 + 0.75 * tag), nass);
            deckung = max(deckung, nass);
            gl_FragColor = vec4(farbe, deckung);
          }`,
      }),
    );
    netz.renderOrder = 1;
    return netz;
  }

  /** Der blaue Rand der Lufthülle. */
  private baueLuft(): THREE.Mesh {
    const netz = new THREE.Mesh(
      new THREE.SphereGeometry(1.16, 96, 64),
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `varying vec3 vOrt; void main() { vOrt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec3 vOrt;
          uniform vec3 uSonne;
          void main() {
            vec3 r = normalize(vOrt - cameraPosition);
            float t = -dot(cameraPosition, r);
            vec3 naechster = cameraPosition + r * t;
            float hoehe = max(length(naechster) - 1.0, 0.0); // Wie hoch der Blick über der Erde vorbeigeht
            float tag = smoothstep(-0.35, 0.45, dot(normalize(naechster), uSonne));
            vec3 farbe = mix(vec3(0.10, 0.20, 0.60), vec3(0.28, 0.58, 1.25), tag) * exp(-hoehe * 38.0) * (0.10 + tag);
            gl_FragColor = vec4(farbe * smoothstep(0.16, 0.08, hoehe), 1.0);
          }`,
      }),
    );
    netz.renderOrder = 0;
    return netz;
  }

  private baueSterne(): THREE.Points {
    const orte = new Float32Array(2600 * 3);
    const farben = new Float32Array(2600 * 3);
    for (let i = 0; i < 2600; i++) {
      const p = new THREE.Vector3(this.zufall() - 0.5, this.zufall() - 0.5, this.zufall() - 0.5).normalize().multiplyScalar(30);
      orte.set([p.x, p.y, p.z], i * 3);
      const h = 0.15 + this.zufall() ** 6 * 1.6;
      farben.set([h, h, h * 1.15], i * 3);
    }
    const form = new THREE.BufferGeometry();
    form.setAttribute("position", new THREE.BufferAttribute(orte, 3));
    form.setAttribute("color", new THREE.BufferAttribute(farben, 3));
    return new THREE.Points(form, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true }));
  }

  // ---- Wind ----

  /** Tausende Punkte treiben mit dem Wind. Jeder zieht eine kurze Spur hinter sich her. */
  private baueWind(anzahl: number): THREE.LineSegments {
    const teilchen = {
      orte: new Float32Array(anzahl * 2),
      alter: Float32Array.from({ length: anzahl }, () => this.zufall() * 4),
      spur: new Float32Array(anzahl * SPUR * 3),
      kopf: 0,
    };
    for (let i = 0; i < anzahl; i++) this.streue(teilchen.orte, i);
    const form = new THREE.BufferGeometry();
    const ecken = anzahl * (SPUR - 1) * 2;
    form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(ecken * 3), 3).setUsage(THREE.DynamicDrawUsage));
    form.setAttribute("color", new THREE.BufferAttribute(new Float32Array(ecken * 4), 4).setUsage(THREE.DynamicDrawUsage));
    const netz = new THREE.LineSegments(form, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
    netz.frustumCulled = false;
    netz.renderOrder = 3;
    netz.userData.teilchen = teilchen;
    return netz;
  }

  /** Gleichmäßig über die Kugel, nicht über die Karte. Sonst wäre es an den Polen zu voll. */
  private streue(orte: Float32Array, i: number) {
    orte[i * 2] = this.zufall() * 360 - 180;
    orte[i * 2 + 1] = Math.asin(this.zufall() * 1.98 - 0.99) / GRAD;
  }

  private treibe(dt: number) {
    const { orte, alter, spur } = this.teilchen;
    const kopf = ++this.teilchen.kopf;
    const position = this.windnetz.geometry.getAttribute("position").array as Float32Array;
    const farbe = this.windnetz.geometry.getAttribute("color").array as Float32Array;
    const tempo = dt * 0.95 * Math.min(1.3, 0.25 + (this.abstand - 1) * 0.55); // Grad je m/s, nah dran langsamer
    for (let i = 0; i < alter.length; i++) {
      alter[i] += dt;
      const neu = alter[i] > 4;
      if (neu) {
        alter[i] = this.zufall() * 0.8;
        this.streue(orte, i);
      }
      let [laenge, breite] = [orte[i * 2], orte[i * 2 + 1]];
      const [ost, nord] = this.karte.windBei(laenge, breite);
      if (!neu) {
        laenge += (ost * tempo) / Math.max(0.12, Math.cos(breite * GRAD));
        breite = Math.max(-89, Math.min(89, breite + nord * tempo));
        orte[i * 2] = laenge > 180 ? laenge - 360 : laenge < -180 ? laenge + 360 : laenge;
        orte[i * 2 + 1] = breite;
      }
      const p = aufKugel(laenge, breite, 1.016);
      for (let k = neu || kopf === 1 ? 0 : SPUR - 1; k < SPUR; k++)
        spur.set([p.x, p.y, p.z], (i * SPUR + ((kopf + k + 1) % SPUR)) * 3);

      const staerke = Math.hypot(ost, nord);
      const hell = Math.min(1, 0.22 + staerke / 16) * Math.min(1, alter[i] * 2, (4 - alter[i]) * 2);
      const sturm = Math.min(1, Math.max(0, (staerke - 12) / 12)); // Ab Sturmstärke werden die Linien warm.
      for (let k = 0; k < SPUR - 1; k++) {
        const ziel = (i * (SPUR - 1) + k) * 2;
        for (let ende = 0; ende < 2; ende++) {
          const von = (i * SPUR + ((kopf + 1 + k + ende) % SPUR)) * 3;
          const nach = ziel + ende;
          position[nach * 3] = spur[von];
          position[nach * 3 + 1] = spur[von + 1];
          position[nach * 3 + 2] = spur[von + 2];
          farbe[nach * 4] = 0.75 + sturm * 0.9;
          farbe[nach * 4 + 1] = 0.95 - sturm * 0.25;
          farbe[nach * 4 + 2] = 1.15 - sturm * 0.85;
          farbe[nach * 4 + 3] = hell * ((k + ende) / (SPUR - 1)) ** 1.4 * 0.9;
        }
      }
    }
    this.windnetz.geometry.getAttribute("position").needsUpdate = true;
    this.windnetz.geometry.getAttribute("color").needsUpdate = true;
  }
}

function linienform(ringe: [number, number][][], radius: number): THREE.BufferGeometry {
  const orte: number[] = [];
  for (const ring of ringe)
    for (let i = 1; i < ring.length; i++) {
      // Am Rand der Karte bei 180° laufen künstliche Linien, die gehören nicht auf die Kugel.
      if ([ring[i], ring[i - 1]].every(([l]) => Math.abs(Math.abs(l) - 180) < 0.1)) continue;
      for (const [laenge, breite] of [ring[i - 1], ring[i]]) orte.push(...aufKugel(laenge, breite, radius).toArray());
    }
  return new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
}

function linien(ringe: [number, number][][], farbe: THREE.Color, deckung: number, radius: number): THREE.LineSegments {
  const netz = new THREE.LineSegments(
    linienform(ringe, radius),
    new THREE.LineBasicMaterial({ color: farbe, transparent: true, opacity: deckung, depthWrite: false }),
  );
  netz.renderOrder = 2;
  netz.frustumCulled = false;
  return netz;
}
