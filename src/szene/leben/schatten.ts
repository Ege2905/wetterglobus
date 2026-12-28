import * as THREE from "three";
import type { Gemeinsam } from "../material.ts";
import { uebersetze } from "../uebersetzen.ts";
import type { Lebenslicht } from "./licht.ts";

/**
 * Schatten auf ebenem Boden. Statt einer normalen Schattenkarte wird jede Form gleich auf den Boden gedrückt und
 * von oben in ein Bild gezeichnet: einmal schräg in Richtung der Sonne (rot), einmal senkrecht (grün).
 */
export class Schattenbild {
  private bild: THREE.WebGLRenderTarget;
  private kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private szene = new THREE.Scene();
  private licht: Lebenslicht;
  private gemeinsam: Gemeinsam;

  constructor(gemeinsam: Gemeinsam, licht: Lebenslicht, handy: boolean) {
    this.licht = licht;
    this.gemeinsam = gemeinsam;
    const g = handy ? 1024 : 2048;
    this.bild = new THREE.WebGLRenderTarget(g, g, { format: THREE.RGFormat, type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 });
    licht.uSchatten.value = this.bild.texture;
  }

  /** `stelle` ist GLSL, das aus den Attributen den Punkt `p` in der Welt und die Bodenhöhe `unten` berechnet oder `return` ruft. */
  stoff(kopf: string, stelle: string): (senkrecht: boolean) => THREE.ShaderMaterial {
    return (senkrecht) =>
      new THREE.ShaderMaterial({
        uniforms: { ...this.gemeinsam, ...this.licht },
        side: THREE.DoubleSide,
        depthTest: false,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendEquation: THREE.MaxEquation,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        vertexShader: /* glsl */ `
          ${kopf}
          uniform vec4 uSchattenfeld;
          uniform vec3 uSonne;
          varying float vHoch;
          void main() {
            vHoch = 0.0;
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            vec3 p;
            float unten;
            ${stelle}
            float h = max(p.y - unten, 0.0);
            ${senkrecht ? "vHoch = h;" : "p.xz -= uSonne.xz / max(uSonne.y, 0.09) * h;"}
            gl_Position = vec4((p.xz - uSchattenfeld.xy) / uSchattenfeld.z * 2.0 - 1.0, 0.0, 1.0);
          }`,
        fragmentShader: `varying float vHoch; void main() { if (vHoch > 2.4) discard; gl_FragColor = vec4(${senkrecht ? "0.0, 1.0" : "1.0, 0.0"}, 0.0, 1.0); }`,
      });
  }

  dazu(form: THREE.BufferGeometry, stoffe: THREE.ShaderMaterial[]): THREE.Object3D {
    const gruppe = new THREE.Group();
    for (const s of stoffe) {
      const netz = new THREE.Mesh(form, s);
      netz.frustumCulled = false;
      gruppe.add(netz);
    }
    this.szene.add(gruppe);
    return gruppe;
  }

  /** Fügt fertige Objekte ein, zum Beispiel Bäume mit vielen Exemplaren. */
  setze(objekt: THREE.Object3D) {
    this.szene.add(objekt);
  }

  weg(objekt: THREE.Object3D) {
    this.szene.remove(objekt);
  }

  bereiteVor(renderer: THREE.WebGLRenderer) {
    return uebersetze(renderer, this.szene, this.kamera, this.bild);
  }

  zeichne(renderer: THREE.WebGLRenderer) {
    const farbe = renderer.getClearColor(new THREE.Color());
    const deckung = renderer.getClearAlpha();
    renderer.setClearColor(0, 0);
    renderer.setRenderTarget(this.bild);
    renderer.clear();
    renderer.render(this.szene, this.kamera);
    renderer.setRenderTarget(null);
    renderer.setClearColor(farbe, deckung);
  }
}
