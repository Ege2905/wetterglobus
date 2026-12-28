import * as THREE from "three";
import { FullScreenQuad, Pass } from "three/examples/jsm/postprocessing/Pass.js";
import { himmel, wolkendichte } from "./glsl.ts";
import type { Gemeinsam } from "./material.ts";
import { uebersetze, uebersetzeFlaechen } from "./uebersetzen.ts";

const ecken = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`;

/** Rechnet aus Bildpunkt und Tiefe zurück, wo im Raum man gerade hinschaut. */
const strahl = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uTiefe;
uniform mat4 uZurueck;
uniform vec3 uKamera;
vec3 ortAus(vec2 uv, float tiefe) {
  vec4 p = uZurueck * vec4(vec3(uv, tiefe) * 2.0 - 1.0, 1.0);
  return p.xyz / p.w;
}
`;

/**
 * Baut das Bild in drei Schritten: erst die Landschaft, dann die Wolken in kleinerer Auflösung,
 * dann beides zusammen mit Dunst in der Ferne.
 */
export class Bild extends Pass {
  private landschaft: THREE.WebGLRenderTarget;
  private wolken: THREE.WebGLRenderTarget;
  private wolkenschritt: THREE.ShaderMaterial;
  private mischung: THREE.ShaderMaterial;
  private flaeche = new FullScreenQuad();
  private szene: THREE.Scene;
  private kamera: THREE.PerspectiveCamera;

  constructor(szene: THREE.Scene, kamera: THREE.PerspectiveCamera, gemeinsam: Gemeinsam, handy: boolean) {
    super();
    this.szene = szene;
    this.kamera = kamera;
    this.landschaft = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      samples: handy ? 2 : 4,
      depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType),
    });
    this.wolken = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
    const blick = {
      uTiefe: { value: this.landschaft.depthTexture },
      uZurueck: { value: new THREE.Matrix4() },
      uKamera: { value: new THREE.Vector3() },
    };
    this.wolkenschritt = new THREE.ShaderMaterial({
      uniforms: { ...gemeinsam, ...blick },
      depthTest: false,
      depthWrite: false,
      vertexShader: ecken,
      fragmentShader: /* glsl */ `
        ${strahl}
        ${himmel}
        ${wolkendichte}
        uniform vec3 uBlitzort;
        const int SCHRITTE = ${handy ? 28 : 48};
        // Wie viel Sonne an dieser Stelle der Wolke noch ankommt.
        float licht(vec3 p) {
          float summe = 0.0, weg = 9.0;
          for (int i = 0; i < 4; i++) {
            p += uSonne * weg;
            summe += dichte(p, false) * weg;
            weg *= 1.8;
          }
          return summe;
        }
        void main() {
          float tiefe = texture2D(uTiefe, vUv).r;
          vec3 ende = ortAus(vUv, tiefe);
          vec3 r = normalize(ende - uKamera);
          float grenze = tiefe >= 1.0 ? 1e6 : length(ende - uKamera);
          // Nur zwischen Unter- und Oberkante der Wolken rechnen.
          float ry = abs(r.y) < 1e-4 ? 1e-4 : r.y;
          float a = (WOLKE_UNTEN - uKamera.y) / ry, b = (WOLKE_OBEN - uKamera.y) / ry;
          float von = max(min(a, b), 0.0), bis = min(min(max(a, b), grenze), 7000.0);
          gl_FragColor = vec4(0.0);
          if (von >= bis) return;
          float versatz = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          float zurSonne = dot(r, uSonne);
          // Wolken streuen Licht vor allem nach vorn. Das gibt den hellen Rand gegen die Sonne.
          float streuung = mix(0.55, 1.0, zurSonne * 0.5 + 0.5) + 1.5 * pow(max(zurSonne, 0.0), 14.0);
          vec3 sonne = sonnenlicht() * 0.42;
          vec3 oben = himmelsfarbe(vec3(0.0, 1.0, 0.0)) * 1.25 + himmelsfarbe(normalize(vec3(-uSonne.x, 0.25, -uSonne.z))) * 0.30;
          vec3 unten = himmelsfarbe(vec3(r.x, min(r.y, 0.08), r.z)) * 0.42;
          vec3 summe = vec3(0.0);
          float durch = 1.0, weite = 0.0, strecke = bis - von;
          for (int i = 0; i < SCHRITTE; i++) {
            float t0 = float(i) / float(SCHRITTE), t1 = float(i + 1) / float(SCHRITTE);
            float s0 = strecke * t0 * mix(1.0, t0, 0.75), s1 = strecke * t1 * mix(1.0, t1, 0.75);
            float t = von + mix(s0, s1, versatz);
            vec3 p = uKamera + r * t;
            float d = dichte(p, t < 1800.0);
            if (d < 0.004) continue;
            float schwaechung = exp(-d * 0.045 * (s1 - s0));
            float hoehe = (p.y - WOLKE_UNTEN) / (WOLKE_OBEN - WOLKE_UNTEN);
            float weg = licht(p) * 0.045;
            float hell = max(exp(-weg), exp(-weg * 0.22) * 0.24) * (1.0 - 0.5 * exp(-d * 7.0));
            vec3 farbe = sonne * hell * streuung + mix(unten, oben, smoothstep(0.0, 0.8, hoehe));
            if (uBlitz > 0.0) farbe += vec3(0.65, 0.75, 1.0) * uBlitz * 5.0 * exp(-distance(p, uBlitzort) * 0.0016);
            float anteil = durch * (1.0 - schwaechung);
            summe += farbe * anteil;
            weite += t * anteil;
            durch *= schwaechung;
            if (durch < 0.015) break;
          }
          float deckt = 1.0 - durch;
          if (deckt < 0.002) return;
          // Weit entfernte Wolken verschwimmen mit dem Horizont.
          float dunst = 1.0 - exp(-pow(weite / deckt / 6000.0, 1.6));
          vec3 horizont = himmelsfarbe(r);
          gl_FragColor = vec4(mix(summe, horizont * deckt, dunst), deckt);
        }`,
    });
    this.mischung = new THREE.ShaderMaterial({
      uniforms: {
        ...gemeinsam,
        ...blick,
        uBild: { value: this.landschaft.texture },
        uWolken: { value: this.wolken.texture },
        uPunkt: { value: new THREE.Vector2() },
      },
      depthTest: false,
      depthWrite: false,
      vertexShader: ecken,
      fragmentShader: /* glsl */ `
        ${strahl}
        ${himmel}
        uniform sampler2D uBild, uWolken;
        uniform vec2 uPunkt;
        uniform float uNebel, uDunst;
        void main() {
          vec3 farbe = texture2D(uBild, vUv).rgb;
          float tiefe = texture2D(uTiefe, vUv).r;
          vec3 ende = ortAus(vUv, tiefe);
          vec3 r = normalize(ende - uKamera);
          if (tiefe < 1.0) {
            float weite = length(ende - uKamera);
            float tief = exp(-max(ende.y, 0.0) / 190.0); // Im Tal liegt mehr Dunst.
            float dunst = 1.0 - exp(-weite * ((0.00010 + 0.00022 * tief) * uDunst + uNebel * uNebel * 0.0060));
            farbe = mix(farbe, himmelsfarbe(vec3(r.x, min(r.y, 0.03), r.z)), dunst);
          }
          // Die kleinen Wolken weich vergrößern.
          vec4 w = texture2D(uWolken, vUv) * 0.25;
          for (int i = 0; i < 4; i++) {
            vec2 o = vec2(i < 2 ? -1.0 : 1.0, i % 2 == 0 ? -1.0 : 1.0) * uPunkt;
            w += texture2D(uWolken, vUv + o * 0.75) * 0.125 + texture2D(uWolken, vUv + o * vec2(1.5, 0.0)) * 0.03125
               + texture2D(uWolken, vUv + o * vec2(0.0, 1.5)) * 0.03125;
          }
          farbe = farbe * (1.0 - w.a) + w.rgb;
          if (tiefe >= 1.0) {
            float nebel = uNebel * (1.0 - 0.45 * smoothstep(0.0, 1.0, r.y));
            farbe = mix(farbe, himmelsfarbe(vec3(r.x, min(r.y, 0.03), r.z)), clamp(nebel * 1.6, 0.0, 1.0));
          }
          gl_FragColor = vec4(max(farbe, 0.0), 1.0);
        }`,
    });
  }

  /** Übersetzt alle Shader der Landschaft im Hintergrund. */
  async bereiteVor(renderer: THREE.WebGLRenderer, linse: THREE.Material, nurSichtbares: boolean) {
    await Promise.all([
      uebersetze(renderer, this.szene, this.kamera, this.landschaft, nurSichtbares),
      uebersetzeFlaechen(renderer, [this.wolkenschritt, this.mischung, linse], this.wolken),
    ]);
  }

  override setSize(breite: number, hoehe: number) {
    this.landschaft.setSize(breite, hoehe);
    const [b, h] = [Math.max(1, Math.round(breite * 0.5)), Math.max(1, Math.round(hoehe * 0.5))];
    this.wolken.setSize(b, h);
    this.mischung.uniforms.uPunkt.value.set(1 / b, 1 / h);
  }

  override render(renderer: THREE.WebGLRenderer, ziel: THREE.WebGLRenderTarget) {
    const { uZurueck, uKamera } = this.mischung.uniforms;
    uZurueck.value.multiplyMatrices(this.kamera.matrixWorld, this.kamera.projectionMatrixInverse);
    uKamera.value.copy(this.kamera.position);
    renderer.setRenderTarget(this.landschaft);
    renderer.clear();
    renderer.render(this.szene, this.kamera);
    renderer.setRenderTarget(this.wolken);
    this.flaeche.material = this.wolkenschritt;
    this.flaeche.render(renderer);
    renderer.setRenderTarget(this.renderToScreen ? null : ziel);
    this.flaeche.material = this.mischung;
    this.flaeche.render(renderer);
  }
}

/** Himmel mit Sonne und Sternen, ganz hinten. */
export function baueHimmel(gemeinsam: Gemeinsam): THREE.Mesh {
  const netz = new THREE.Mesh(
    new THREE.SphereGeometry(9000, 32, 24),
    new THREE.ShaderMaterial({
      uniforms: gemeinsam,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      vertexShader: `varying vec3 vRichtung; void main() { vRichtung = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec3 vRichtung;
        uniform float uNacht;
        ${himmel}
        void main() {
          vec3 r = normalize(vRichtung);
          vec3 farbe = himmelsfarbe(r) + sonnenscheibe(r);
          vec2 netz = vec2(atan(r.x, -r.z) * 130.0, asin(clamp(r.y, -1.0, 1.0)) * 130.0);
          vec2 zelle = floor(netz);
          float los = zufall(zelle);
          vec2 punkt = vec2(zufall(zelle + 1.3), zufall(zelle + 7.1)) * 0.84 + 0.08;
          float stern = smoothstep(0.075, 0.0, length(fract(netz) - punkt)) * step(0.94, los);
          farbe += stern * vec3(0.75, 0.85, 1.0) * (0.4 + 0.6 * sin(uZeit * 1.5 + los * 90.0) * 0.5 + 0.3) * uNacht * (1.0 - uGrau) * smoothstep(0.02, 0.3, r.y);
          gl_FragColor = vec4(farbe, 0.0); // 0 heißt: Hier ist freier Himmel. Das Wasser braucht das beim Spiegeln.
        }`,
    }),
  );
  netz.renderOrder = -1;
  netz.frustumCulled = false;
  return netz;
}
