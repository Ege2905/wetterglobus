import * as THREE from "three";
import { himmel } from "./glsl.ts";
import { zufallsfolge, type Gemeinsam } from "./material.ts";

type Art = { anzahl: number; kasten: [number, number, number]; tempo: number; trift: number };
const REGEN: Art = { anzahl: 7000, kasten: [26, 18, 26], tempo: 11, trift: 0.55 };
const SCHNEE: Art = { anzahl: 9000, kasten: [24, 15, 24], tempo: 1.15, trift: 0.3 };

/**
 * Regen und Schnee fallen nur in einem Kasten um die Kamera. Verlässt ein Tropfen den Kasten,
 * taucht er auf der anderen Seite wieder auf. So reichen ein paar Tausend für die ganze Welt.
 */
export class Niederschlag {
  readonly objekt = new THREE.Group();
  /** Stärke von 0 bis 1. */
  readonly regen = { value: 0 };
  readonly schnee = { value: 0 };
  private wege: { art: Art; weg: THREE.Vector3; fall: THREE.Vector3; staerke: THREE.IUniform<number>; netz: THREE.Mesh }[];

  constructor(gemeinsam: Gemeinsam, handy: boolean) {
    this.wege = [
      { art: REGEN, staerke: this.regen, flocke: false },
      { art: SCHNEE, staerke: this.schnee, flocke: true },
    ].map(({ art, staerke, flocke }) => {
      const weg = new THREE.Vector3();
      const fall = new THREE.Vector3(0, -1, 0);
      const netz = this.baue(gemeinsam, art, staerke, weg, fall, flocke, handy ? 0.5 : 1);
      this.objekt.add(netz);
      return { art, weg, fall, staerke, netz };
    });
  }

  /** `wind` in m/s treibt die Tropfen zur Seite. */
  bewege(sekunden: number, wind: number) {
    for (const { art, weg, fall, staerke, netz } of this.wege) {
      netz.visible = staerke.value > 0.01;
      fall.set(wind * art.trift, -art.tempo, wind * art.trift * 0.35);
      weg.addScaledVector(fall, sekunden);
      // Ganze Kästen abziehen, sonst werden die Zahlen mit der Zeit zu groß und ungenau.
      weg.set(weg.x % art.kasten[0], weg.y % art.kasten[1], weg.z % art.kasten[2]);
    }
  }

  private baue(gemeinsam: Gemeinsam, art: Art, staerke: THREE.IUniform<number>, weg: THREE.Vector3, fall: THREE.Vector3, flocke: boolean, menge: number) {
    const zufall = zufallsfolge(flocke ? 5 : 6);
    const form = new THREE.InstancedBufferGeometry();
    const ecken = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0];
    form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(ecken), 3));
    const anzahl = Math.round(art.anzahl * menge);
    const saat = Float32Array.from({ length: anzahl * 4 }, zufall);
    form.setAttribute("aSaat", new THREE.InstancedBufferAttribute(saat, 4));
    form.instanceCount = anzahl;
    const material = new THREE.ShaderMaterial({
      uniforms: {
        ...gemeinsam,
        uStaerke: staerke,
        uWeg: { value: weg },
        uFall: { value: fall },
        uKasten: { value: new THREE.Vector3(...art.kasten) },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec4 aSaat;
        uniform vec3 uWeg, uFall, uKasten;
        uniform float uStaerke, uZeit;
        varying vec2 vEcke;
        varying float vDeckung;
        void main() {
          vEcke = position.xy;
          vec3 p = aSaat.xyz * uKasten + uWeg;
          p = mod(p - cameraPosition, uKasten) - uKasten * 0.5;
          float weite = length(p);
          vDeckung = smoothstep(0.5, 1.6, weite) * smoothstep(uKasten.x * 0.5, uKasten.x * 0.32, weite);
          ${
            flocke
              ? /* glsl */ `
          p.x += sin(uZeit * 0.9 + aSaat.w * 40.0) * 0.25;
          p.z += cos(uZeit * 0.7 + aSaat.x * 40.0) * 0.25;
          vec3 rechts = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 hoch = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          float groesse = mix(0.010, 0.032, aSaat.w * aSaat.w) + weite * 0.0006;
          p += (rechts * position.x + hoch * position.y) * groesse;`
              : /* glsl */ `
          vec3 lang = normalize(uFall);
          vec3 quer = normalize(cross(lang, p));
          p += lang * position.y * mix(0.22, 0.5, aSaat.w) + quer * position.x * (0.0018 + weite * 0.0009);`
          }
          // Bei schwachem Niederschlag fällt nur ein Teil der Tropfen.
          if (fract(aSaat.w * 7.13 + aSaat.x) > uStaerke) p = vec3(0.0, 1e5, 0.0);
          gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vEcke;
        varying float vDeckung;
        ${himmel}
        void main() {
          vec3 licht = himmelsfarbe(vec3(0.0, 1.0, 0.0)) * 0.6 + himmelsfarbe(vec3(0.0, 0.1, -1.0)) * 0.7 + vec3(0.6, 0.7, 1.0) * uBlitz * 0.4;
          float form = ${flocke ? "smoothstep(1.0, 0.2, length(vEcke))" : "(1.0 - vEcke.x * vEcke.x) * smoothstep(1.0, 0.3, abs(vEcke.y))"};
          gl_FragColor = vec4(licht * ${flocke ? "1.5 + 0.02" : "1.25 + 0.012"}, form * vDeckung * ${flocke ? "0.9" : "0.42"});
        }`,
    });
    const netz = new THREE.Mesh(form, material);
    netz.frustumCulled = false;
    netz.renderOrder = 5;
    return netz;
  }
}
